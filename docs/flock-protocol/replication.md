# Replication and persistence

Every replica of a Machine Flock holds the whole document and can write to it
offline. This page describes how replicas exchange changes, and the rule that
keeps a replica from silently skipping data after a crash.

## Topology

For screen readers: the following flowchart shows the daemon and the desktop
renderer on the owning machine, a mobile app, and a web tab. Each exchanges
changes with one cloud stream for the Machine Flock. The renderer and the daemon
also exchange changes directly over the local data plane.

```mermaid
flowchart LR
    subgraph Machine["Owning machine"]
        D["Daemon<br/>SQLite replica"]
        R["Desktop renderer<br/>IndexedDB replica"]
    end
    M["Mobile app<br/>cached replica"]
    W["Web tab<br/>IndexedDB replica"]
    S[("Cloud stream<br/>workspaceId:mf:machineId")]

    D <-- "Streams transport" --> S
    R <-- "Streams transport" --> S
    W <-- "Streams transport" --> S
    M <-- "raw Streams client" --> S
    R <-- "local data plane" --> D
```

_Figure 1: Replicas of a Machine Flock and the paths that changes travel between
them._

There are three ways changes travel:

| Path | Participants | State kept between sessions |
| ---- | ------------ | --------------------------- |
| Cloud Streams transport | Daemon, renderer, web | A durable cursor per replica |
| Local data plane | Renderer and the daemon on the same machine | None; a version vector is exchanged at each join |
| Raw Streams client | Mobile | An optional cached replica |

_Table 1: The three paths by which changes travel, and the state each keeps
between sessions._

A desktop renderer whose machine is on the local plane joins a Machine Flock
room over both `local` and `cloud`; rooms for other machines use `cloud` only
([E-T7](evidence.md#e-t7)).

## The cloud stream

The server keeps one append-only stream per document. The Loro team describe
a stream as "like an append-only file": every appended update can be
broadcast, and a client can take an offset and fetch everything after it
([[20]](references.md#ref-20)). This is the log abstraction of Kreps
[[18]](references.md#ref-18), and the client side is the anti-entropy session
of Bayou [[19]](references.md#ref-19): pull what the log has that the replica
lacks, push what the replica has that the log lacks.

### What is appended

For a Flock room, `streams-crdt` uses these payloads
([E-U14](evidence.md#e-u14)):

- **Snapshot:** the full binary file from `flock.exportFile()`.
- **Update:** the JSON bundle from `flock.exportJson(fromVersion)`, a delta in
  the sense of delta-state CRDTs [[10]](references.md#ref-10).
- **Live update:** on a local event batch, the bundle of the replica's own
  entries newer than the last export.

Both kinds of update have the format given in
[JSON update bundles](#json-update-bundles).

Both payloads carry Flock keys, in different forms: a snapshot holds them in
its key table ([E-TK9](evidence.md#e-tk9)), and an update names each entry by
the JSON text of its key ([E-TK7](evidence.md#e-tk7)). The
[tuple key encoding and ordering](data-model.md#tuple-key-encoding-and-ordering)
section gives both forms, the order of keys, and the size of key above which
`exportFile()` was seen to fail on a store filled by writes or by updates
([E-TK11](evidence.md#e-tk11)).

### JSON update bundles

This section gives the format of an update closely enough to write a reader
that applies the retained tail after a snapshot. It describes what
`@loro-dev/flock-wasm` 0.5.0 and the Flock adapter of `@loro-dev/streams-crdt`
0.20.0 produce and accept. Nothing here was taken from the implementation of
either package. Each statement cites a row of the
[evidence index](evidence.md#json-update-bundles), and each row says whether
it rests on observed behaviour, a type declaration, or the package's
documentation.

#### Bytes of an update

An update is one JSON document encoded as UTF-8. It has no byte order mark and
no white space between tokens, and it is exactly the text that
`JSON.stringify` gives for the object `exportJson` returns
([E-J5](evidence.md#e-j5)). The adapter hands these bytes to the transport
([E-J3](evidence.md#e-j3)). Whether the transport then compresses or encrypts
them before they reach the stream was not examined; see
[what was not established](#what-was-not-established).

A snapshot is not JSON. Its first four bytes are `46 4c 4b 32`, where a bundle
begins with `7b` ([E-J5](evidence.md#e-j5)).

#### Shape of a bundle

A bundle is an object with two members ([E-J1](evidence.md#e-j1),
[E-J4](evidence.md#e-j4)):

| Member | Type | Meaning |
| ------ | ---- | ------- |
| `version` | Number | The format marker. It is always `0`. |
| `entries` | Object | One member for each entry. The name is the [key text](#key-text) and the value is a record. |

_Table 2: The members of a bundle._

A record is an object with up to three members, written in this order
([E-J1](evidence.md#e-j1), [E-J22](evidence.md#e-j22)):

| Member | Presence | Meaning |
| ------ | -------- | ------- |
| `c` | Always | The [clock](#clock-text), as a string. |
| `d` | A value entry only | The value: any JSON value, including `null`. A tombstone has no `d`. |
| `m` | Optional | The entry's metadata, an object. |

_Table 3: The members of a record._

The example below is a real bundle, set out on several lines for reading. The
peer `peer-a` wrote three of its entries at one time, so their counters rise:
a value at counter 0, a `null` value at counter 1, and a tombstone at counter
3, left by a write at counter 2 and its deletion. The fourth entry is a value
from a second peer, `peer,b`, whose identifier contains a comma
([E-J4](evidence.md#e-j4)).

```json
{
  "version": 0,
  "entries": {
    "[\"agentConfig\",\"c1\"]": {
      "c": "1766000005000,0,peer,b",
      "d": { "v": 1 }
    },
    "[\"dotlodyPath\"]": {
      "c": "1766000000000,0,peer-a",
      "d": "/home/u/.lody"
    },
    "[\"localProject\",\"p1\"]": {
      "c": "1766000000000,1,peer-a",
      "d": null
    },
    "[\"providerSetup\",\"s1\"]": {
      "c": "1766000000000,3,peer-a"
    }
  }
}
```

A bundle holds at most one record for a key, and that record is the entry that
currently wins on the exporting replica. An entry that was overwritten is
never exported ([E-J12](evidence.md#e-j12)).

Entries are written in ascending order of key text, compared by code point,
and the members of an object inside a value or inside metadata are written in
ascending order of name ([E-J21](evidence.md#e-j21)). A reader should not
depend on either order: member names that look like array indexes are written
first, in numeric order, because the text comes from a JavaScript object.

#### Key text

The name of an entry is itself a JSON document: the key, written as an array
with no white space. `["localProject","p1"]` is the key with those two parts.
Because the name sits inside a JSON string, each `"` and `\` of the key text
is escaped once more in the bundle ([E-J4](evidence.md#e-j4),
[E-J20](evidence.md#e-j20)). A reader decodes the member name as a JSON string
and then parses the result as JSON.

A key part is a string, a finite number, or a boolean. The empty array is a
valid key. `null`, arrays and objects are not key parts: the package refuses
to write them, and refuses a bundle that names one
([E-J15](evidence.md#e-j15)).

Key text is not unique. The package accepts white space and `\u` escapes in a
name and treats the result as the same key as the plain form. It also treats
numbers by value ([E-J16](evidence.md#e-j16)):

- A whole number written in plain digits is read exactly as an integer across
  the signed 64-bit range, so `9007199254740992` and `9007199254740993` are
  different parts.
- A number written with a fraction or an exponent is read as a double. If the
  result is a whole number in that range, it is the same part as the integer:
  `1`, `1.0` and `1e0` are one part, and so are `0` and `-0`.
- A number is never the same part as a string or a boolean: `[1]`, `["1"]` and
  `[true]` are three keys.

The package's reading of a fraction or an exponent in key text is not exact
for long numbers. `[9007199254740991.0]` is read as `[9007199254740990]`,
and `[2240017050394419.0]` as `[2240017050394419.2]`. In a sample of 400
whole numbers below 2^48 written with `.0`, every one was read correctly;
that is a sample, not a bound ([E-J29](evidence.md#e-j29)). The same
looseness affects a key part that is not a whole number: the package writes
`0.9972793262268917` correctly, and then reads its own text back as
`0.9972793262268916`, a different key. In samples of 300 random doubles
about one in ten was affected; none of the sampled numbers with two decimal
places was ([E-J30](evidence.md#e-j30)). A reader that rounds correctly
therefore agrees with the replica that wrote such a key, and can disagree
with package replicas that received it as an update. Keys made of strings,
booleans and whole numbers in plain digits within the signed 64-bit range are
free of the problem. A whole number in plain digits outside that range is not:
from 2^63 to 2^64 − 1 the package refused every one tried, and beyond those
bounds it is converted to a double by the same inexact conversion. The package
refuses it when that conversion gives an infinite result. A 1 followed by 309
zeros is refused, and so is `17976931348623157` followed by 292 zeros,
although that number lies just below the greatest finite double and the
package accepts it written as `1.7976931348623157e308`
([E-TK16](evidence.md#e-tk16)). So the
test is the result of the conversion and not the size of the number. When the
result is finite, it is classed as any double is. It is usually a double, but
`-9223372036854775809` converts to −2^63, a whole number in the range, and so
becomes that integer ([E-TK8](evidence.md#e-tk8)). The data model sets out a
procedure that reproduced the package's reading of every number token it was
compared on, under
[reading a number token](data-model.md#reading-a-number-token)
([E-TK16](evidence.md#e-tk16), [E-TK17](evidence.md#e-tk17)).

On output the package writes a whole number in the signed 64-bit range as
plain digits, and any other number in the shortest form that a correctly
rounding decoder reads back to the same double, with an exponent such as
`e+19` or `e-7` at the extremes ([E-J17](evidence.md#e-j17),
[E-J30](evidence.md#e-j30)). As described above, the package's own reader is
not such a decoder. A whole number written in plain digits was
refused at 2^63 and at 2^64 − 1, and read as a double at 2^64; a reader has
no need to produce such a key.

#### Clock text

`c` is three fields joined by commas: the physical time, the logical counter,
and the peer identifier ([E-J2](evidence.md#e-j2), [E-J4](evidence.md#e-j4)).

- The physical time and the counter are written as decimal digits with no
  sign, no leading zeros, no fraction and no exponent. The package accepts
  each from 0 to 9223372036854775807 and compares them exactly as integers,
  so a reader must not hold them as doubles ([E-J13](evidence.md#e-j13),
  [E-J14](evidence.md#e-j14)).
- The peer identifier is everything after the second comma, taken as it
  stands. It may be empty, and it may itself contain commas, spaces or
  non-ASCII text. It is at most 127 bytes of UTF-8
  ([E-J13](evidence.md#e-j13)).

The package also reads a leading `+` or leading zeros in the two numbers, and
writes them back in the plain form. It refuses a clock with fewer than three
fields, with white space or a sign `-` in a number, or with a number out of
range ([E-J13](evidence.md#e-j13)).

Clocks are ordered as the [data model](data-model.md#flock-semantics) says:
by physical time, then counter, then peer. Peers are compared by code point,
so `9` is greater than `10` and `a` is greater than `B`
([E-J14](evidence.md#e-j14)).

#### Values, `null`, and tombstones

The difference between a tombstone and a `null` value is the presence of the
`d` member ([E-J7](evidence.md#e-j7)):

| Entry | Record | `getEntry` on the writer |
| ----- | ------ | ------------------------ |
| Value | `{"c":"5,0,p","d":"x"}` | `data` is `"x"` |
| `null` value | `{"c":"5,0,p","d":null}` | `data` is `null` |
| Tombstone | `{"c":"5,0,p"}` | No `data` property |

_Table 4: How a value, a `null` value, and a tombstone are written._

A reader must therefore test whether `d` is present, not whether its value is
`null`. Many JSON libraries map an absent member and a `null` member to the
same result unless told otherwise.

The package's own JSON importer does not keep the distinction. Given a record
with `"d":null`, it stores a tombstone: afterwards `getEntry` has no `data`
property, and the entry is exported again with no `d`. This holds for
`importJson`, `importJsonStr`, `Flock.fromJson`, and the adapter's
`applyRemoteUpdates`, which is the path stream updates take
([E-J8](evidence.md#e-j8)). The package's `merge` and its binary file format
do keep a `null` value ([E-J7](evidence.md#e-j7)). Four consequences follow:

- A replica that writes `null` holds a `null` value. A replica that applies
  the update stores a tombstone with the same clock whenever the update's
  record is applied: when the replica has no entry for the key, or holds one
  with an earlier clock. Equal clocks never replace one another
  ([E-J14](evidence.md#e-j14)), so the writer and that replica stay
  different.
- The update's record is not applied to a replica that already holds the
  entry at that clock, so the package's own readers can disagree with each
  other. A replica that loads a snapshot holding the `null` keeps it, and a
  later update for the same entry does not change it. This is the case of a
  retained tail applied after a snapshot. A replica that applies the update
  first holds a tombstone, and a later snapshot does not change that
  ([E-J32](evidence.md#e-j32)).
- A reader that keeps `null` agrees with the writer and with replicas that
  loaded the `null` from a snapshot; a reader that turns it into a tombstone
  agrees with replicas that applied the update first. No choice agrees with
  all of them. The difference is visible: `get` returns `null` on a replica
  that holds the `null`, and `undefined` on one that holds the tombstone
  ([E-J32](evidence.md#e-j32)).
- A round trip through the package's importer cannot be used to test whether
  a reader preserves `null`. The check has to compare against the bundle
  text.

A `null` nested inside an array or an object is an ordinary part of the value
and survives import ([E-J8](evidence.md#e-j8)). Writing `undefined` as a value
stores `null`, not a tombstone ([E-J7](evidence.md#e-j7)).

Metadata is written as `m` after `d`. A plain write has no `m`. A write with
explicit empty metadata is written with `"m":{}`, although the package's
documentation says empty metadata is left out. A reader must accept both
forms. The package keeps them apart: a record imported with `"m":{}` is
exported with `"m":{}`, and one imported with no `m` is exported with none.
A reader that exports again, and must produce the text the package would,
has to record which form it read. A delete drops the entry's metadata, but the
package accepts and keeps `m` on a tombstone it imports
([E-J2](evidence.md#e-j2), [E-J22](evidence.md#e-j22)).

#### What `fromVersion` selects

`fromVersion` is a version vector: an object that maps a peer identifier to
`{ "physicalTime": t, "logicalCounter": c }` ([E-J1](evidence.md#e-j1)). The
package's documentation says the export holds the entries newer than the
vector ([E-J2](evidence.md#e-j2)). The observed rule is as follows
([E-J9](evidence.md#e-j9), [E-J27](evidence.md#e-j27),
[E-J33](evidence.md#e-j33)).

```text
slots := an empty map
for each peer p of fromVersion whose physicalTime and logicalCounter
        are both finite numbers:
    if either number is 2^53 or more, or physicalTime is -2^53 or less:
        fail: the export throws, and nothing is selected
    t0 := physicalTime, with any fraction dropped
    c0 := logicalCounter, with any fraction dropped; 0 if that is negative
    slots[p] := (t0, c0)

if slots is empty:
    select every entry
otherwise, for each entry, with clock (t, c, p):
    (t0, c0) := slots[p] if p has a slot, otherwise (0, 0)
    select the entry if t > t0, or if t = t0 and c > c0
```

The comparison is strict: an entry whose time and counter both equal its
peer's slot is not selected. Each entry is compared only with the slot of its
own peer, and peer identifiers are matched as whole strings, commas included
([E-J28](evidence.md#e-j28)). Tombstones are selected by the same rule as
values.

A peer with no slot is given the threshold `(0, 0)`, so its entries are
selected whatever their clock, with one exception. An entry at time 0 and
counter 0 is not later than `(0, 0)`, and is left out by any vector with at
least one slot, even a slot for a different peer
([E-J27](evidence.md#e-j27)). Two exports include it: one with no slot at
all, which is not filtered, and one whose slot for the entry's own peer has a
time of −1 or less, which every clock is later than
([E-J33](evidence.md#e-j33)). The package accepts a clock of `0,0` in a
bundle, though no local write produced one: a write at time 0 took counter 1.
Apart from this case, a slot for a peer with no entries on the replica
changes nothing.

A slot counts only if both of its members are finite numbers. A slot that is
`null` or `undefined`, lacks a member, or holds a string, a boolean, `NaN` or
an infinity in place of a number is passed over, and can leave the vector
with no slot at all ([E-J10](evidence.md#e-j10),
[E-J33](evidence.md#e-j33)). For a slot that counts, the observed conversions
are these ([E-J33](evidence.md#e-j33)):

- A fraction is dropped, towards zero: a time of 100.9 behaves as 100, and a
  time of −0.5 as 0.
- A negative counter behaved as 0 at every value tried, from −0.5 and −1
  through −2^53 and −2^64 to the most negative finite double, and none was
  refused. The pseudocode extends that to every negative counter, which the
  samples support but do not prove.
- A time of −1 or less stays negative, so every entry of that peer is
  selected, an entry at `0,0` included.
- A time or counter of 2^53 or more, or a time of −2^53 or less, is not
  converted: the export fails. 2^53 − 1 was accepted.

A vector in a JavaScript object therefore cannot name a clock beyond
2^53 − 1, although clock text can hold one. The values between the probed
points were not tested, so the pseudocode is a rule fitted to those points
and not one shown for every number.

Table 5 applies the rule to the example bundle above. Its entries are
`dotlodyPath` at `1766000000000,0,peer-a`, the `null` value `localProject` at
`1766000000000,1,peer-a`, the `providerSetup` tombstone at
`1766000000000,3,peer-a`, and `agentConfig` at `1766000005000,0,peer,b`. Each
vector is written as its slots, in the form `peer: time, counter`
([E-J26](evidence.md#e-j26)).

| `fromVersion` | Entries selected | Why |
| ------------- | ---------------- | --- |
| No slots | All four | Not filtered |
| `peer-a: 1766000000000, 0` | `localProject`, `providerSetup`, `agentConfig` | `dotlodyPath` equals the slot; `peer,b` has no slot |
| `peer-a: 1766000000000, 1` | `providerSetup`, `agentConfig` | Counter 3 is later than 1 |
| `peer-a: 1766000000000, 3` | `agentConfig` | `peer-a` is covered; `peer,b` has no slot |
| `peer-a: 1765999999999, 99` | All four | An earlier time loses, whatever the counter |
| `peer-a: 1766000000001, 0` | `agentConfig` | A later time covers every counter |
| `peer,b: 1766000004999, 7` | All four | `agentConfig` has a later time |
| `peer,b: 1766000005000, 0` | `dotlodyPath`, `localProject`, `providerSetup` | `agentConfig` equals the slot |
| `peer: 3532000000000, 0` | All four | `peer` is not the peer `peer,b` |
| `peer-a: 1766000000000, 3` and `peer,b: 1766000005000, 0` | None | Every entry is covered |

_Table 5: The entries of the example bundle that each `fromVersion` selects._

No entry of that bundle has a clock of `0,0`. For that case, take a bundle
with `zero` at `0,0,A`, `one` at `0,1,A`, the tombstone `zt` at `0,0,T`, and
`b` at `7,0,B` ([E-J27](evidence.md#e-j27)):

| `fromVersion` | Entries selected | Why |
| ------------- | ---------------- | --- |
| No slots | All four | Not filtered |
| `C: 1, 0` | `one`, `b` | `A` and `T` fall back to `(0, 0)`, which `zero` and `zt` equal |
| `A: 0, 0` | `one`, `b` | `zero` equals the slot; `zt` equals the fallback |
| `B: 7, 0` | `one` | `b` equals the slot; `zero` and `zt` equal the fallback |
| `A: 0, 1` | `b` | Both entries of `A` are covered; `zt` equals the fallback |

_Table 6: Selection from a bundle that holds a clock of `0,0`._

The rule compares one maximum for each peer, not a set of entries, which is
the cause of [the version vector hole](#the-version-vector-hole).

`exportJson` has two further filters. A pruning time leaves out tombstones
whose physical time is less than it, and the `peerId` option keeps only the
entries whose clock names that peer ([E-J11](evidence.md#e-j11)).

#### Empty and live-update bundles

An empty bundle is the text below. `exportJson` returns it for a replica with
no entries, and for a vector that already covers every entry
([E-J6](evidence.md#e-j6)).

```json
{"version":0,"entries":{}}
```

A reader must accept an empty bundle, but the adapter does not send one: when
nothing is selected, `exportUpdates` returns no batch at all
([E-J6](evidence.md#e-j6)).

A live-update bundle has the same format as any other. After a local change
the adapter delivers one bundle that holds only records written by the local
peer, and only those past the adapter's frontier
([E-J25](evidence.md#e-j25), [E-J31](evidence.md#e-j31)).

The frontier is where the adapter last exported. A live update moves it, and
so does a call to the adapter's `exportUpdates`, whatever vector it is given
and even when it returns no batch. Calling `exportJson` on the replica
directly does not move it, nor does reading the adapter's version or
exporting a snapshot. Until the adapter has exported once, it has no
frontier: the first live update then carries every entry the local peer
holds, including those written before the adapter was created.

Within those bounds:

- A write appears as a value record, and a delete as a tombstone.
- Changes made together, in one transaction or without a pause, arrive in one
  bundle with one record for each key: the last write to that key.
- Entries imported from other peers are not sent back, and an import by
  itself produces no live update.
- A delete of a key that does not exist produces no live update.

The bundle below is the whole of one live update, as sent. The peer `me`
wrote `t1` and `t2` and then deleted `t1`, in one transaction
([E-J25](evidence.md#e-j25)).

```json
{"version":0,"entries":{"[\"t1\"]":{"c":"2000,2,me"},"[\"t2\"]":{"c":"2000,1,me","d":2}}}
```

The adapter passes a version vector alongside the bytes of each batch. The
vector is not part of the bundle ([E-J3](evidence.md#e-j3),
[E-J25](evidence.md#e-j25)).

#### Numbers

Numbers inside a value are IEEE 754 doubles, written the way JavaScript
writes them ([E-J19](evidence.md#e-j19)):

- The shortest digits that read back to the same double: `0.1`, `1.5`.
- Plain digits for a whole number below 10^21, even past 2^53, where the
  digits no longer name the exact value: 2^64 is written
  `18446744073709552000`.
- An exponent with an explicit sign from 10^21 upwards and below 10^-6:
  `1e+21`, `1e-7`.
- Negative zero is written `0`.

There is no integer type inside a value. On input the package reads every
number as the nearest double, so `9007199254740993` becomes
`9007199254740992`. It drops the sign of `-0`, reads a number too small to
represent as `0`, and reads one too large, such as `1e309`, as `null`
([E-J18](evidence.md#e-j18)). A reader that wants the same values should
parse numbers in a value as doubles.

A bundle never contains `NaN` or an infinity, which JSON cannot express. The
package stores a non-finite number as `null`, at any depth of the value
([E-J2](evidence.md#e-j2), [E-J19](evidence.md#e-j19)).

Numbers in key text and in clock text follow their own rules, given in
[key text](#key-text) and [clock text](#clock-text): both hold exact 64-bit
integers. One number can therefore be written differently in a key and in a
value of the same record ([E-J35](evidence.md#e-j35)):

| Number | In key text | In a value |
| ------ | ----------- | ---------- |
| 2^53 + 2 | `9007199254740994` | `9007199254740994` |
| 2^63 | `9.223372036854776e+18` | `9223372036854776000` |
| 10^19 | `1e+19` | `10000000000000000000` |
| 2^64 | `1.8446744073709552e+19` | `18446744073709552000` |
| 10^21 | `1e+21` | `1e+21` |
| 10^-6 | `1e-6` | `0.000001` |
| 1.5 | `1.5` | `1.5` |

_Table 7: One number as the package writes it in key text and in a value._

The record below shows the 2^64 row on the wire, with the number as the second
key part and as the value:

```json
{"version":0,"entries":{"[\"n\",1.8446744073709552e+19]":{"c":"5,0,w","d":18446744073709552000}}}
```

#### Strings and escaping

Strings are escaped as little as JSON allows ([E-J20](evidence.md#e-j20)):

- `"` and `\` are written `\"` and `\\`.
- The control characters U+0000 to U+001F are escaped: `\b`, `\t`, `\n`,
  `\f` and `\r` where JSON has a short form, and otherwise `\u` with four
  lower-case hexadecimal digits, such as `\u001f`.
- Everything else is written as its own UTF-8 bytes. That includes `/`,
  U+007F, U+2028, U+2029, and characters outside the Basic Multilingual
  Plane, which are written as one four-byte sequence, not as a surrogate
  pair.

The same rules apply to member names, to values, to the peer identifier in
`c`, and, inside the key text, to the strings of a key.

A reader must still accept every escape JSON allows, since nothing prevents
another writer from using them, and the package reads `\u0041` and `\/`
correctly. An unpaired surrogate cannot survive: the package replaces one with
U+FFFD when a string is stored, and reads the escape of one as U+FFFD
([E-J20](evidence.md#e-j20)). No normalization is applied; composed and
decomposed forms of a character stay different.

#### Unknown members and malformed bundles

The package ignores members it does not know, at the top level and inside a
record, and applies the bundle as if they were absent
([E-J23](evidence.md#e-j23)). A reader should do the same.

That rule covers the bundle and its records, not what they carry. Everything
inside `d` and inside `m` is application content, and its members and
structure are kept: nested objects and arrays, nested `null`, and members
that happen to share a name with the format's own, such as `version`,
`entries`, `c`, `d` or `m` ([E-J34](evidence.md#e-j34)). A reader must not
drop a member of it or read one as part of the format.

Kept does not mean byte for byte. The conversions this reference gives for
[numbers](#numbers) and [strings](#strings-and-escaping) apply at every depth
of `d` and `m`: the package reads a nested `9007199254740993` as
`9007199254740992`, `-0.0` as `0`, `1e309` as `null`, and an unpaired
surrogate as U+FFFD, keeps the last of a repeated member name, and writes
members back in its own order ([E-J34](evidence.md#e-j34),
[E-J21](evidence.md#e-j21)).

It refuses a bundle whose `version` is not `0`, including one where `version`
is missing or is not a whole number ([E-J23](evidence.md#e-j23)). The format
has no other marker, so a reader should also refuse any other `version`
instead of guessing at its meaning.

A bundle is refused as a whole. If any record has a bad clock or any member
name is not valid key text, none of its entries is applied
([E-J23](evidence.md#e-j23)). Also refused are a missing `entries` member, a
record with no `c`, and a payload that is empty or holds more than one JSON
document.

If a member name is repeated, the package keeps the last occurrence and
discards the earlier one before it compares clocks
([E-J24](evidence.md#e-j24)). The package never writes a repeated name, so
this matters only to a reader that must match the package on malformed input.

#### Applying a bundle

Applying a bundle merges each record into the replica independently, by the
rules of the [data model](data-model.md#flock-semantics). A record replaces
the entry held for its key only if its clock is greater; with an equal clock
the entry already held stays, whether either is a value or a tombstone
([E-J14](evidence.md#e-j14)). Applying a bundle twice therefore gives the
same result as applying it once, which is what [delivery](#delivery) relies
on.

The order in which bundles are applied does not matter either, on one
condition: no two records for a key carry the same clock and differ in
content. The data model makes the same assumption when it treats merge as
commutative. Where two such records exist, the first to arrive stays, so
replicas that apply them in different orders end up different.

The treatment of `null` can produce such a pair. A replica that turns
`"d":null` into a tombstone and a replica that keeps the `null` hold different
entries under one clock, and each keeps its own
([values, `null`, and tombstones](#values-null-and-tombstones)). A record
later exported by either replica carries that clock, and is not applied by
the other.

#### What was not established

- **Transport framing.** Only the bytes the adapter exchanges with the
  transport were observed. Whether the transport compresses, encrypts or
  frames them before they are stored on the stream was not examined, and no
  stream was read.
- **Lody's writers.** The probes drove the published packages directly. They
  did not establish which peer identifiers Lody uses, whether any Lody writer
  stores `null` or metadata, or whether any uses a pruning time.
- **Other versions.** Only `version` `0` was seen, from one release of each
  package. What a later format would look like is unknown.
- **Limits.** No maximum size, nesting depth or entry count was found or
  sought, beyond values nested 200 arrays deep being accepted.
- **Committed tests.** Nothing in this repository tests these rules. Each
  rests on what its evidence row records and on nothing that can be re-run
  from the checkout: for most rows a probe of the published packages, marked
  Observed, and for the rest a type declaration or a statement in the
  packages' documentation, marked Declared or Documented. The packages are
  the only oracle for the observed rules, and they are kept out of the
  checkout. An implementation of a reader should carry its own tests. The
  selection rule suits a property test: generate bundles and vectors, and
  check the result against the pseudocode, including the `(0, 0)` fallback
  and the refusal at 2^53. The rows of Tables 5 and 6 serve as fixed
  examples for it, and the cases of [E-J13](evidence.md#e-j13),
  [E-J16](evidence.md#e-j16) and [E-J18](evidence.md#e-j18) for the parsing
  of clocks, keys and numbers.
- **Vector slots between the probed points.** The conversions of a slot's
  numbers were observed at the values listed in the evidence, not across the
  whole range. That includes the rule that a negative counter acts as 0:
  it held for each sampled counter, and a counter that was not sampled may
  behave otherwise.
- **Number text in keys.** How the package reads a fraction or an exponent in
  key text was sampled here, not characterized. The data model gives a
  procedure that matched the package on every token it was compared on, under
  [reading a number token](data-model.md#reading-a-number-token)
  ([E-TK16](evidence.md#e-tk16), [E-TK17](evidence.md#e-tk17)); it was fitted
  to results, so a token unlike those compared may behave otherwise.
- **Causes.** These are observations of behaviour. Why the importer turns
  `null` into a tombstone, and whether that is intended, is not known.

### The cursor

Each replica keeps a cursor per stream: the next offset to read, and a version
vector that is a lower bound on what the server holds
([E-U16](evidence.md#e-u16)). The vector has the shape given in the
[data model](data-model.md#the-vector);
[version vectors in the cursor](#version-vectors-in-the-cursor) describes how
it is derived and stored.

- **Bootstrap.** A replica with no stored cursor fetches the snapshot, if any,
  and the retained tail of updates, then follows the live feed
  ([E-U17](evidence.md#e-u17)).
- **Resume.** A replica with a cursor reads from its offset. A replica's
  cursor only moves forward, which gives that replica monotonic reads of the
  stream [[32]](references.md#ref-32).
- **Initial join sync.** In both cases, joining then exports whatever the
  local replica holds beyond the server's lower bound and appends it
  ([E-U13](evidence.md#e-u13)). A daemon that crashed after a local write but
  before uploading it therefore uploads it at its next join, without any
  record of having been "dirty".

#### Version vectors in the cursor

This subsection was established in the same way, and uses the same labels, as
[version summaries](data-model.md#version-summaries) in the data model.

**Three different things.** A replica's replication state involves three
values that are easy to confuse:

| Value | What it is | Where it comes from |
| ----- | ---------- | ------------------- |
| Offset | A position in the stream, held as an opaque string | The server |
| Server lower bound | A version vector over the records this replica knows the stream to hold: those it has read from the stream and those it has appended to it | Inferred by the replica as it reads and appends |
| Version summary | `version()` or `inclusiveVersion()` of the local Flock | The local replica's own state and history |

_Table 8: The three values involved in a replica's replication state._

A _checkpoint_ is a fourth thing: the stored record that binds a cursor to one
replica's copy of the data, described under
[replica-bound checkpoints](#replica-bound-checkpoints).

**Shape.** A cursor has four members: `streamUrl`, a string naming the
stream; `nextOffset`, a string; `serverLowerBoundVersion`, a version vector;
and `updatedAtMs`, a number (declared: [E-U16](evidence.md#e-u16)). The
vector is nested directly as a JSON object. It is not JSON text inside a
string, and it is not the binary vector form. Peer identifiers are its
property names, in no particular order.

```json
{
  "streamUrl": "https://streams.example/ws1:mf:m1",
  "nextOffset": "0000000000000042_0000000000000007",
  "serverLowerBoundVersion": {
    "A": { "physicalTime": 100, "logicalCounter": 1 },
    "B": { "physicalTime": 101, "logicalCounter": 0 }
  },
  "updatedAtMs": 1765929600000
}
```

The stream address and the offset in this example are invented; this study did
not establish the format of an offset. A cursor saved before anything has been
read or appended holds the empty vector, `{}` (observed:
[E-V17](evidence.md#e-v17)).

**How the bound is derived.** The bound is not the local replica's
`version()`, and it is not its `inclusiveVersion()`. Driving the Flock adapter
of `@loro-dev/streams-crdt` 0.20.0 directly, and then its transport against a
stand-in for the stream server, showed the following (declared:
[E-V13](evidence.md#e-v13); observed: [E-V14](evidence.md#e-v14),
[E-V17](evidence.md#e-v17)):

- The adapter reports `version()` as the local replica's current version.
- Applying updates read from the stream returns a new bound: for each peer,
  the greater of the previous bound's pair and the greatest clock among that
  peer's records in the updates. A record counts whether it wins or loses its
  key locally.
- A local write that has not been sent does not enter the bound. Applying the
  same updates again leaves the bound unchanged.
- Applying a snapshot returns the `version()` of the snapshot's state.
- In each one-shot `sync()` that was probed, once the replica's own append
  had succeeded, the cursor it saved next had the offset moved past the
  appended update and the bound raised by the pairs of the records it
  appended. This is an observation of those runs, not a rule shown to hold
  for every append; see the limits below.

The bound can therefore differ from both summaries at once. In one probe a
replica with an unsent write by peer `R` received a record by peer `P` at
`(150, 0)` that lost its key. The bound gained `P:(150, 0)` and lacked `R`;
`version()` held `R` and an older pair for `P`; `inclusiveVersion()` held
both `R` and `P:(150, 0)`. A reader must not substitute either summary for the
stored bound.

**As `fromVersion`.** The initial join sync passes the bound to
`exportJson(fromVersion)` as the decoded object
([E-U13](evidence.md#e-u13), [E-U14](evidence.md#e-u14)), under the rule of
[what `fromVersion` selects](#what-fromversion-selects): a current winner is
sent if its pair is strictly greater than the bound's pair for its peer. The
adapter returns the update together with a vector that covers the exported
records only: for each peer, the greatest pair among that peer's records in
the bundle. That vector can differ from the replica's `version()`, because
it leaves out every peer whose records were not exported (observed:
[E-V14](evidence.md#e-v14)). In the probed
`sync()` runs it is what the bound gained after the append succeeded
(observed: [E-V17](evidence.md#e-v17)). Given the bound in the example above,
a replica holding winners at `(100, 1, A)`, `(101, 5, B)` and `(90, 0, C)`
sends the second, because its pair exceeds B's, and the third, because C has
no pair in the bound; it does not send the first, whose pair equals A's.

**As stored.** `loro-repo` 0.25.0 stored and returned the cursor above
unchanged through both of its named Flock checkpoint stores (observed:
[E-V15](evidence.md#e-v15)):

- **SQLite.** The row of `replica_checkpoints` for the document holds, in its
  `cursors` text column, a JSON array of cursor objects, with each vector
  nested as shown.
- **IndexedDB.** The record of the `replica-checkpoints` object store for the
  document holds a `cursors` array of cursor objects as structured values, not
  as JSON text. This was observed against a simulated IndexedDB, not in a
  browser.

**Not established.** The transport was observed only through one-shot `sync()`
calls against a stand-in server written from the protocol description that
ships with `@loro-dev/streams-client`. The hosted server, the live modes of
`join()`, and browser storage were not exercised. Nor was any case in which
the transport appends an update but holds back the cursor save, so whether the
bound always rises with a successful append was not established.

### Delivery

A replica advances its cursor only after three things have happened, in
order: the remote data was applied locally, the durability hook succeeded, and
the cursor store write succeeded ([E-U12](evidence.md#e-u12)). A crash at any
point before the last step leaves the cursor behind the data, so the replica
re-reads and re-applies some updates. Re-applying is harmless because LWW
merge is idempotent. This is at-least-once delivery to an idempotent receiver
[[14]](references.md#ref-14), and it is the same ordering rule as "process and
persist, then commit the offset" in log consumers
[[17]](references.md#ref-17).

Server-side ordering, de-duplication and retention were not examined; no
server specification ships with the client packages. The protocol described
here needs only that an appended update is eventually readable by every
replica that keeps reading.

### `syncOnce`

`handle.syncOnce()` runs one round against every registered transport and
returns a report listing the transports it attempted. With **no** transport
registered it returns at once with `ok: true`, outcome `no-route` and an empty
transport list ([E-U10](evidence.md#e-u10)). Both the daemon and the renderer
therefore treat "resolved with zero transports" as _not confirmed_
([E-S5](evidence.md#e-s5), [E-T8](evidence.md#e-t8)).

### Room status

A room subscription reports `connecting`, `joined`, `reconnecting`,
`disconnected`, `error` or `detached`. `detached` means the transport is not
attached to the room at all, which reconnecting cannot change. The daemon
treats only `disconnected` and `error` as worth rejoining
([E-S13](evidence.md#e-s13)).

## Replica-bound checkpoints

### The hazard

A cursor asserts that its replica holds everything before an offset. If the
cursor becomes durable while the data it covers is still only in memory, a crash
leaves a replica that resumes _past_ data it never stored. Nothing later repairs
the gap, because the replica never asks for those offsets again.

Lody had three forms of this mismatch ([E-T4](evidence.md#e-t4)):

1. The daemon saved the cursor while the matching SQLite write was only
   scheduled behind a debounce.
2. One-shot CLI commands opened the daemon's database and resumed from the
   daemon's cursor rows, although each had loaded its own, possibly older,
   copy of the data.
3. Web tabs shared one data store and one cursor store.

`FlockReplication_CursorFirst.cfg` and
`FlockReplication_CursorFirstDiverges.cfg` reproduce form 1 in the
[model](formal-model.md#ablations): the durable cursor runs ahead, and after a
crash two replicas that have "exchanged everything" hold different state.

### The rule

> A checkpoint that is behind the data is always safe. A checkpoint must never
> be ahead of the data. ([E-T4](evidence.md#e-t4))

This is the write-ahead rule of database recovery
[[16]](references.md#ref-16) applied to a consumer offset. Lody now gets it
from `loro-repo`'s replica-bound persistence
([E-T1](evidence.md#e-t1), [E-S14](evidence.md#e-s14)):

- **Barrier before cursor.** Every cursor save first awaits a per-resource
  durability barrier (`persistFlockDocNow` for a named Flock), which resolves
  only once storage has the state ([E-U15](evidence.md#e-u15)).
- **Cursor bound to the replica.** A process serves only the cursor it read
  together with its own copy of the data, plus its own later commits. It
  never adopts progress written by another process
  ([E-U8](evidence.md#e-u8)).
- **SQLite.** Cursors live in a `replica_checkpoints` table in the same
  database as the data. A cursor save is a transaction that checks the
  replica's generation after the data barrier has committed. Delete triggers
  drop a checkpoint whenever the data it covers is removed; the stated worst
  case is "one extra bootstrap, never a skipped range"
  ([E-U8](evidence.md#e-u8), [E-U9](evidence.md#e-u9)). The ordering relies
  on SQLite's write-ahead log keeping commits in order across a power loss
  [[30]](references.md#ref-30).
- **IndexedDB.** The renderer keeps checkpoints in the repository database with
  strict durability [[31]](references.md#ref-31), and a lineage marker discards
  a checkpoint whose data was rewritten by an older release
  ([E-U8](evidence.md#e-u8)).

The daemon is the only process with durable cursors for Loro documents;
one-shot commands keep theirs in memory, and Meta and Flock checkpoints are
replica-bound in every process ([E-T2](evidence.md#e-t2),
[E-S14](evidence.md#e-s14)).

`apps/cli/tests/cli-streams-replica-checkpoints.test.ts` asserts the three
behaviours that matter: a process that loaded its data before another process
advanced the file bootstraps instead of resuming at that process's tail; a
failed write followed by a crash leaves the checkpoint unadvanced; and a
normal restart resumes from its own checkpoint ([E-T3](evidence.md#e-t3)).

For screen readers: the following sequence diagram shows an update arriving from
the stream at a replica. The replica merges it in memory, persists the data to
disk, waits for the disk to report it durable, and only then saves the advanced
cursor. A crash before the last step replays the update and cannot skip it.

```mermaid
sequenceDiagram
    participant S as Stream
    participant M as Replica memory
    participant K as Replica disk

    S->>M: update at offset n
    M->>M: merge (LWW)
    M->>K: barrier: persist the data
    K-->>M: durable
    M->>K: save cursor n+1 (checks generation)
    Note over M,K: A crash before the last step replays offset n.<br/>It cannot skip it.
```

_Figure 2: The order in which a replica persists received data and then its
cursor._

### The persistence journal

`loro-repo` persists a named Flock through a journal rather than by comparing
version vectors. Local changes are recorded as exact entries; payloads
received from the stream are appended verbatim; a payload leaves the queue
only once storage reports it durable ([E-U15](evidence.md#e-u15)). The reason
is the next section.

## The version vector hole

A version vector holds, per peer, a maximum over some set of records: the
current winners for `version()`, every observed record for
`inclusiveVersion()`, and, for a cursor's bound, the records received from
the stream together with those the replica was seen to append to it
([version summaries](data-model.md#version-summaries),
[version vectors in the cursor](#version-vectors-in-the-cursor)). Whichever
set it summarizes, it does not say _which_ entries below that maximum a
replica holds. Suppose, writing each clock as a single number for brevity,
that a replica has peer P's entry at clock 20 for one key but lost P's entry
at clock 10 for another key. Its vector says `P: 20`. Any exchange of the form
"send me what is newer than my vector" will never resend the clock-10 entry.

`loro-repo` 0.20.0 used the vector as proof that everything below it had been
saved, which is what the journal replaced ([E-T4](evidence.md#e-t4)). Delta
exchange by version vector is sound only when each replica's state is
_causally closed_ below its vector, the condition delta-CRDT anti-entropy
makes explicit [[10]](references.md#ref-10).

The cloud path no longer depends on this assumption for persistence. The
[local data plane](#the-local-data-plane) still does, by design
([E-T4](evidence.md#e-t4)); see [observations](observations.md).

## The local data plane

On a desktop, the renderer and the daemon exchange Flock changes directly
over an authenticated local socket carrying newline-delimited JSON
([E-T12](evidence.md#e-t12)). There is no log, no offset and no cursor.

1. **Join.** The client sends `join` with `haveVersion`, its Flock version
   vector ([E-T5](evidence.md#e-t5)).
2. **Catch-up.** The server exports what is newer than that vector, and
   reports its own true frontier as `serverVersion`
   ([E-T6](evidence.md#e-t6)).
3. **Up-sync.** The client imports the bundle, then exports what the server
   lacks relative to `serverVersion` and sends it, whether or not it believes
   it has unsent changes. This is what uploads writes made offline by an
   earlier process ([E-T5](evidence.md#e-t5)).
4. **Live.** Local event batches are exported and sent as `update` frames. The
   client advances its view of the server's frontier optimistically; there is
   no per-update acknowledgement, so a lost frame is repaired at the next
   join ([E-T5](evidence.md#e-t5)).

The daemon bridges a renderer-opened Flock room to its own repository, so a
row written by the renderer reaches the daemon's replica locally and then the
cloud through the daemon ([E-T12](evidence.md#e-t12)).

## Clients

**Desktop renderer and web.** A reader scans the local Flock, subscribes to
its events, joins the room, waits for the first remote sync and rescans
([E-T8](evidence.md#e-t8)). A write through the workspace writer is a local
`set` or `delete` plus `commit`; it does not flush, call `syncOnce` or wait
for an acknowledgement ([E-T9](evidence.md#e-t9)). The accept boundary of a
client write is the local CRDT write.

**Mobile.** The iOS runtime has no `loro-repo`. It records `flock.version()`,
mutates, commits, and appends `exportJson(version)` to the stream as one
frame ([E-T11](evidence.md#e-t11)). It does not wait for the daemon to act on
anything it writes ([E-T10](evidence.md#e-t10)).

## What the model keeps

`FlockReplication.tla` models the cloud path: the stream as a sequence of
deltas, an in-memory and a durable copy per replica, a cursor, crash and
restart, connectivity loss, and the initial join upload. It idealizes delta
export as exact set difference against the stream, so it does not model the
version vector hole. See [formal model](formal-model.md#flockreplication).
