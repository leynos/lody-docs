# Data model

This page describes what a Flock is, how Lody names its Flock documents, the
key schema of the Machine Flock, how a Flock key is encoded and ordered, and
how a Flock clock is represented, validated and ordered.

## Flock semantics

Flock is a last-writer-wins (LWW) key-value map: the map-of-registers
construction that Shapiro et al. catalogue as the LWW-register and
LWW-element-set [[1]](references.md#ref-1) [[2]](references.md#ref-2). The
facts below come from the `@loro-dev/flock-wasm` 0.5.0 package.

**Keys and values.** A key is a tuple: an array of parts, encoded so that keys
sort and can be scanned by prefix. The package describes a part as any
JSON-serializable value ([E-U1](evidence.md#e-u1)), but the published build
accepts only strings, finite numbers and booleans
([E-TK3](evidence.md#e-tk3)). The accepted parts, the encoded forms of a key,
the order of keys and the bounds of a prefix scan are specified under
[tuple key encoding and ordering](#tuple-key-encoding-and-ordering); the
[snapshot format](snapshot-format.md#key-part-encoding) gives the bytes of
each kind of part. A value is any JSON value ([E-U1](evidence.md#e-u1)).

**Clocks and conflict resolution.** Every entry carries a clock
`(physicalTime, logicalCounter, peerId)`. When two replicas hold different
entries for one key, the entry with the higher `physicalTime` wins; on a tie
the higher `logicalCounter` wins; on a further tie the lexicographically
greater `peerId` wins ([E-U1](evidence.md#e-u1)). The two numbers are compared
as integers and the two identifiers by their UTF-8 bytes; the type and range
of each part, the form of a clock in a payload and worked examples at each
level are given under
[clock representation and ordering](#clock-representation-and-ordering). This
is a total order on clocks. It is a total order on entries only if equal clocks
imply equal entries: any two entries for one key that carry the same clock are
the same entry. That is the assumption convergence rests on, and the
[`FlockLWW`](../../tla/FlockLWW.tla) model makes it. Under it, merge is
commutative, associative and idempotent, which is the condition for a
state-based CRDT to converge [[1]](references.md#ref-1). A peer that never
issues one clock for two different writes helps to maintain the assumption,
and the package states that the local clock advances on every local write
([E-U3](evidence.md#e-u3)). That is not enough to guarantee it. Two replicas
given one peer identifier can each issue the same clock, and a payload
assembled by other software can pair a clock that a peer issued once with
different data. Where the assumption fails, the published package keeps
whichever entry a replica already holds, so replicas can disagree
([equal clocks on one key](#equal-clocks-on-one-key)). The tie-break by process
identifier follows Lamport's construction of a total order from logical clocks
[[3]](references.md#ref-3).

For screen readers: the following flowchart shows how two entries for one key
are ordered. If their physical times differ, the entry with the higher physical
time wins. Otherwise, if their logical counters differ, the entry with the
higher counter wins. Otherwise, if their peer identifiers differ, the entry
whose peer identifier has the greater UTF-8 bytes wins. Otherwise the two
clocks are equal, and the entry the replica already holds stays.

```mermaid
flowchart TD
    A{"physicalTime<br/>differs?"}
    B{"logicalCounter<br/>differs?"}
    C{"peerId<br/>differs?"}
    W1["Higher physicalTime wins"]
    W2["Higher logicalCounter wins"]
    W3["peerId with the greater<br/>UTF-8 bytes wins"]
    E["Clocks are equal:<br/>the entry already held stays"]

    A -- yes --> W1
    A -- no --> B
    B -- yes --> W2
    B -- no --> C
    C -- yes --> W3
    C -- no --> E
```

_Figure 1: The order in which the parts of a clock decide between two entries
for one key, and what happens when no part differs._

**Deletes.** A delete writes a _tombstone_: an entry with a clock and no data.
A tombstone competes exactly like a value. A delete with a lower clock than an
existing write is ignored during merge, and one with a higher clock wins.
Deleting a key that was never written, or is already deleted, is a no-op
([E-U2](evidence.md#e-u2), [E-U4](evidence.md#e-u4)). Tombstones are the
"death certificates" of Demers et al. [[6]](references.md#ref-6).

**Local writes.** `put`, `set` and `delete` accept an optional explicit
timestamp in milliseconds; when it is omitted, the package reads `Date.now()`
([E-U3](evidence.md#e-u3), [E-W14](evidence.md#e-w14)). The package
documentation says both that an existing key is replaced only by a higher clock
and that a local `put` always replaces it, because the local clock advances
([E-U3](evidence.md#e-u3)). The two statements agree only if the library raises
a local write's clock above the entry it replaces, and the documentation does
not say how. Running the published package settles it: a local write that
stores an entry takes its clock from the replica's highest stored clock, and
the result is greater than every clock the replica holds. The rule is set out
under [local write clock](#local-write-clock). The model keeps the weaker
statement as assumption **A1**: _a local write receives a clock greater than
the entry it supersedes on that replica._ A1 held in every observed case,
including an explicit timestamp lower than the stored one
([E-W2](evidence.md#e-w2), [E-W12](evidence.md#e-w12)).

**Versions.** `version()` and `inclusiveVersion()` each summarize a replica as
a version vector [[5]](references.md#ref-5) [[29]](references.md#ref-29): one
clock maximum per peer. `version()` takes the maximum over the entries that
currently win their keys; `inclusiveVersion()` takes it over every entry the
replica has observed, including entries since overwritten.
[Version summaries](#version-summaries) defines the vector and both rules
exactly. `exportJson(from)` returns only entries newer than a given vector
([E-U5](evidence.md#e-u5)); the format of the bundle it returns, and the exact
comparison, are given in
[JSON update bundles](replication.md#json-update-bundles). A version vector
records a maximum per peer, not a set of entries, which matters in
[replication](replication.md#the-version-vector-hole).

**Events.** A subscription delivers batches synchronously after each change.
A batch has a `source` (`"local"`, or the peer for an import) and one event per
key; a delete arrives with `value: undefined` ([E-U6](evidence.md#e-u6)).

### Consequences Lody relies on

- **No coordination is needed to write.** Any replica can write any key while
  offline. This is the local-first property [[7]](references.md#ref-7).
- **One row is one register.** Two concurrent edits to _different fields_ of
  one row do not merge: one whole row wins. Lody therefore keeps independent
  facts in separate keys (a setup task, its cancellation and the published
  configuration are three rows) and serializes daemon read-modify-write cycles
  on one row ([E-D9](evidence.md#e-d9)).
- **A delete is not final.** A write with a later clock, made by a replica
  that has not seen the delete, brings the row back. Where that would be
  wrong, Lody writes a permanent marker row instead of relying on the delete
  ([durable commands](durable-commands.md#cancellation)).
- **Physical time matters.** Because `physicalTime` is compared first, a
  replica whose clock runs ahead wins conflicts it "should" lose. This is the
  well-known hazard of wall-clock LWW [[8]](references.md#ref-8)
  [[9]](references.md#ref-9). The daemon passes server-synchronized time as
  the explicit timestamp of its writes ([E-S15](evidence.md#e-s15),
  [E-K14](evidence.md#e-k14)). Clients pass none, so their writes offer the
  device clock ([E-T9](evidence.md#e-t9), [E-T10](evidence.md#e-t10)). The
  time a write offers is not always the `physicalTime` it is stored with: an
  entry never takes a time below the highest the replica already holds
  ([local write clock](#local-write-clock)). See
  [observations](observations.md#o5-client-clocks).

### Version summaries

This section specifies the two summaries closely enough for an independent
reader to compute and serialize them. It was established from the published
`@loro-dev/flock-wasm` 0.5.0 package without consulting its implementation
source. Each claim is marked with how it was established, in the terms of the
[evidence index](evidence.md#version-summaries):

- **Declared**: a published TypeScript type declaration, with the comment
  attached to it, says so.
- **Documented**: the package's README says so.
- **Observed**: the published package behaved so when driven through its
  public API with synthetic inputs. The evidence index records the calls,
  inputs and results of each probe.

#### The vector

A version vector is a JSON object. Each property name is a peer identifier,
used exactly as the peer wrote it, and each property value is an object with
two numeric members, `physicalTime` and `logicalCounter` (declared:
[E-V1](evidence.md#e-v1); observed: [E-V4](evidence.md#e-v4)). The peer
identifier is the third part of an entry's clock; it becomes the property name
and is not repeated inside the value. Nothing else about an entry is kept: not
its key, not its data, and not whether it is a tombstone.

```json
{
  "A": { "physicalTime": 100, "logicalCounter": 1 },
  "B": { "physicalTime": 101, "logicalCounter": 0 }
}
```

The following rules complete the representation:

- **Sparse.** A peer with nothing to report has no property. There are no
  null or zero placeholders (observed: [E-V4](evidence.md#e-v4),
  [E-V5](evidence.md#e-v5)).
- **Empty document.** Both summaries of a new, empty Flock are the empty
  object `{}` (observed: [E-V4](evidence.md#e-v4)).
- **Order within a peer.** Two pairs for one peer compare by `physicalTime`
  first and by `logicalCounter` second. This is the entry order of
  [clocks and conflict resolution](#flock-semantics) with the peer tie-break
  left out, because a pair is only ever compared with another pair of the same
  peer (observed: [E-V5](evidence.md#e-v5), [E-V9](evidence.md#e-v9)).
- **No property order.** The order of the properties carries no meaning. A
  reader must accept any order and may write any order (observed:
  [E-V10](evidence.md#e-v10)).
- **Numbers.** Both members were non-negative integers in every vector the
  package returned. They are the `physicalTime` and `logicalCounter` of a
  stored record's clock, copied unchanged. `physicalTime` is in milliseconds,
  but it is not always the timestamp the write passed: the
  [local write clock](#local-write-clock) section gives the rule by which a
  local write receives both members. Two cases were seen here, on empty
  replicas: a `put` at 100.5 was stored with `physicalTime` 100, and a `put`
  at −5 with `physicalTime` 0 (observed: [E-V11](evidence.md#e-v11)).
- **Peer identifiers.** The package documents a peer identifier as a UTF-8
  string of fewer than 128 bytes, generated as 64 hexadecimal characters when
  the caller supplies none (documented: [E-V3](evidence.md#e-v3)).
  Identifiers that look like numbers, contain a comma or a quotation mark, or
  are empty all appeared as ordinary property names (observed:
  [E-V11](evidence.md#e-v11)). The [peer identifiers](#peer-identifiers)
  section gives the limits the package was seen to enforce, and
  [the parts of a clock](#the-parts-of-a-clock) gives the range of the two
  numbers.

The package also exports `encodeVersionVector` and `decodeVersionVector`, a
separate binary form of the same vector (declared:
[E-V1](evidence.md#e-v1); documented: [E-V3](evidence.md#e-v3)). Neither
`exportJson` nor the replication cursor uses it, and this page does not
specify it.

#### What each summary counts

Call an entry together with its key a _record_: a key, a clock
`(physicalTime, logicalCounter, peerId)`, and either data or, for a tombstone,
none. At any moment a replica holds at most one record per key, the _winner_
under [clocks and conflict resolution](#flock-semantics). A winner may be a
tombstone.

**`version()`** considers only the winners the replica holds now. For each
peer that wrote at least one winner, it reports the greatest
`(physicalTime, logicalCounter)` among that peer's winners. A peer that wrote
no current winner is absent (documented: [E-V3](evidence.md#e-v3);
observed: [E-V5](evidence.md#e-v5), [E-V6](evidence.md#e-v6)).

**`inclusiveVersion()`** considers every record the replica instance has
_observed_ since it was constructed. For each peer that wrote at least one
observed record, it reports the greatest `(physicalTime, logicalCounter)`
among them (declared: [E-V2](evidence.md#e-v2); documented:
[E-V3](evidence.md#e-v3); observed: [E-V5](evidence.md#e-v5),
[E-V7](evidence.md#e-v7)). A replica was seen to observe a record in these
ways:

- the record was in the state the instance was constructed from, by
  `Flock.fromJson` or `Flock.fromFile`;
- a local `put`, `set` or `delete` created the record;
- the record was in a bundle, file or other Flock that the replica imported
  or merged, _whether or not it won its key_.

These cases do not count as observing a record (observed:
[E-V7](evidence.md#e-v7)):

- a local call that changes nothing creates no record: a `put` of the value
  already stored, or a `delete` of a key that is missing or already deleted;
- a record that an import hook rejected was not counted;
- `setPeerId` and reads change neither summary.

Four consequences follow, and each was observed
([E-V5](evidence.md#e-v5), [E-V6](evidence.md#e-v6),
[E-V12](evidence.md#e-v12)):

- Tombstones count in both summaries exactly as values do. A deleted key still
  contributes its deleter's clock.
- For every peer, the pair in `inclusiveVersion()` is at least the pair in
  `version()`, and every peer in `version()` is in `inclusiveVersion()`.
- `version()` is not monotonic. When another peer overwrites a peer's
  greatest winner, that peer's pair falls back to its next greatest winner, or
  the peer disappears.
- `inclusiveVersion()` never decreases during the life of one instance.

Both rules were checked against the package by a randomized comparison: four
replicas applying local writes, deletes, full and incremental imports, and
merges, with an independent implementation of the two rules agreeing with the
package after every step (observed: [E-V12](evidence.md#e-v12)).

#### Worked example

Three replicas, with peer identifiers `A`, `B` and `C`, write one key,
`["k"]`. Every write passes an explicit timestamp, so the clocks are
reproducible. A fourth replica, `R`, only reads. In the table a vector is
abbreviated: `A:(100, 1)` stands for
`{"A": {"physicalTime": 100, "logicalCounter": 1}}`.

| Step | Replica | Action | Winner of `["k"]` afterwards | `version()` | `inclusiveVersion()` |
| ---- | ------- | ------ | ---------------------------- | ----------- | -------------------- |
| 1 | A | `put(["k"], "a1", 100)` | `"a1"` at `(100, 0, A)` | `A:(100, 0)` | `A:(100, 0)` |
| 2 | A | `put(["k"], "a2", 100)` | `"a2"` at `(100, 1, A)` | `A:(100, 1)` | `A:(100, 1)` |
| 3 | B | Imports A's full export | `"a2"` at `(100, 1, A)` | `A:(100, 1)` | `A:(100, 1)` |
| 4 | B | `put(["k"], "b1", 101)` | `"b1"` at `(101, 0, B)` | `B:(101, 0)` | `A:(100, 1)`, `B:(101, 0)` |
| 5 | C | Imports A's full export, then B's | `"b1"` at `(101, 0, B)` | `B:(101, 0)` | `A:(100, 1)`, `B:(101, 0)` |
| 6 | C | `delete(["k"], 102)` | Tombstone at `(102, 0, C)` | `C:(102, 0)` | `A:(100, 1)`, `B:(101, 0)`, `C:(102, 0)` |
| 7 | A | Imports C's full export | Tombstone at `(102, 0, C)` | `C:(102, 0)` | `A:(100, 1)`, `C:(102, 0)` |
| 8 | R | Constructed from C's full export | Tombstone at `(102, 0, C)` | `C:(102, 0)` | `C:(102, 0)` |

_Table 1: Both summaries after each step of an overwrite followed by a delete
(observed: [E-V5](evidence.md#e-v5), [E-V8](evidence.md#e-v8))._

The steps show each rule at work:

- **Step 2.** The second write at one timestamp kept `physicalTime` 100 and
  took the next `logicalCounter`. The first record is overwritten by its own
  peer, so the two summaries still agree.
- **Step 4.** The summaries differ for the first time. B's record wins, so A
  wrote no current winner and leaves `version()`. B observed A's record at
  step 3, so A stays in `inclusiveVersion()`.
- **Step 6.** After the delete the key has no readable value, yet neither
  summary is empty. `version()` holds the deleter alone, and
  `inclusiveVersion()` holds all three peers. Replica C then reports:

  ```json
  {
    "version": {
      "C": { "physicalTime": 102, "logicalCounter": 0 }
    },
    "inclusiveVersion": {
      "A": { "physicalTime": 100, "logicalCounter": 1 },
      "B": { "physicalTime": 101, "logicalCounter": 0 },
      "C": { "physicalTime": 102, "logicalCounter": 0 }
    }
  }
  ```

- **Step 7.** Replica A never received B's record: C's export carries only the
  tombstone. A's `inclusiveVersion()` therefore lacks B, although A and C now
  hold identical state. The inclusive summary describes one replica's history,
  not the document.
- **Step 8.** A replica built from the final state alone has observed one
  record, so both of its summaries hold C only.

A second, shorter case shows a peer's pair falling without the peer
disappearing (observed: [E-V6](evidence.md#e-v6)). Peer A writes `["k1"]` at
timestamp 100 and `["k2"]` at timestamp 200, on one replica; peer B then
overwrites `["k2"]` at timestamp 300 on the same replica. Before B's write
both summaries are `A:(200, 0)`. Afterwards `version()` is `A:(100, 0)`,
`B:(300, 0)`, because A's greatest remaining winner is the record for
`["k1"]`, while `inclusiveVersion()` is `A:(200, 0)`, `B:(300, 0)`.

#### What a replica must retain

`version()` needs nothing beyond the current winners, each with its clock.

`inclusiveVersion()` cannot be recomputed from the current winners once a
record has been overwritten, because the overwritten record is no longer
held. It is sufficient to keep one extra map from peer identifier to the
greatest `(physicalTime, logicalCounter)` observed for that peer, and to raise
the peer's pair whenever a record is observed, before deciding whether the
record wins. The overwritten records themselves are not needed. This map is a
sufficient design for a compatible reader; how the package stores the
information was not examined.

None of the package's exchange or snapshot forms carried these maxima
(observed: [E-V8](evidence.md#e-v8)). A fresh replica that received a
history-bearing replica's state through `exportJson`, `kvToJson`, any of the
file exports, or `merge` reported an `inclusiveVersion()` equal to its
`version()`. The package's own description limits the inclusive summary to
the life of one process (declared: [E-V2](evidence.md#e-v2)).

What a restarted replica reports therefore depends on what its storage
replays. Through `loro-repo` 0.25.0 with SQLite storage, a named Flock that
was persisted after each write recovered all three peers of the worked example
on reopening, and one persisted only after the last write recovered the final
peer alone (observed: [E-V16](evidence.md#e-v16)). A compatible reader can
promise only this: starting from the same constructed state and observing the
same records, it reports the same `inclusiveVersion()`. To report an earlier
instance's inclusive summary after a restart, it must persist the maxima map
itself or replay enough history to rebuild it.

#### Serialization and the export baseline

A vector is serialized as the JSON text of the object described in
[the vector](#the-vector). No canonical byte form was found or is needed:
property order and white space are not significant, and a vector survived a
round trip through JSON text unchanged in meaning (observed:
[E-V10](evidence.md#e-v10)).

`exportJson(from)` takes the decoded object, not its JSON text; a vector
passed as text was treated as no baseline at all (observed:
[E-V10](evidence.md#e-v10)). It selects from the current winners, tombstones
included, by comparing each winner's `(physicalTime, logicalCounter)` with
the baseline's pair for the same peer, and exports the winner only if its pair
is strictly greater. A winner whose pair equals the baseline's is not exported
(observed: [E-V9](evidence.md#e-v9), [E-V12](evidence.md#e-v12)).
[What `fromVersion` selects](replication.md#what-fromversion-selects) in
replication gives the complete rule, where a peer's pair is called a _slot_.
That rule also covers the cases this section leaves out: a peer missing from
the baseline, a malformed or fractional pair, and numbers too large to
represent.

The test reads nothing but the winners and the baseline, so the baseline need
not come from the exporting replica: a vector from `version()`, from
`inclusiveVersion()`, or from a
[replication cursor](replication.md#version-vectors-in-the-cursor) serves
equally. Its pairs must still be within the package's numeric limits: an
export was seen to fail outright when the `physicalTime` or `logicalCounter`
of a pair that the rule counts was 2^53 or more
([E-J33](evidence.md#e-j33)). The linked rule gives these limits and their
qualifications in full.

In the probes, exporting from either of a replica's own summaries selected
nothing (observed: [E-V9](evidence.md#e-v9)). This holds only where the
summary names every peer with a winner. A replica writing as the peer
`__proto__` reported empty summaries, and an export from either returned its
record (observed: [E-V11](evidence.md#e-v11)); see
[not established](#not-established).

#### Not established

- **Upper limits.** No vector naming a clock of 2^53 or more was obtained from
  the package or accepted by it. An explicit timestamp of 2^53 was accepted by
  `put`, after which `version()` failed (observed:
  [E-V11](evidence.md#e-v11)), and an export was refused when the
  `physicalTime` or `logicalCounter` of a baseline pair that the rule counts
  was 2^53 or more ([E-J33](evidence.md#e-j33)). This is a limit of
  the package's interface, not of JSON or of the clock text in a bundle, which
  can hold larger numbers ([E-J13](evidence.md#e-j13)). A `logicalCounter` of
  2^32 survived a JSON import and export. What a compatible reader should
  report for a clock beyond 2^53 − 1 was not established.
- **The peer identifier `__proto__`.** A replica writing as this peer returned
  empty vectors although its record carried the identifier. This looks like an
  artefact of building a JavaScript object and not a rule of the format, but
  which was intended could not be established (observed:
  [E-V11](evidence.md#e-v11)).
- **Storage layout.** How the package holds the inclusive maxima, and whether
  an untested persistence path preserves them, was not established.
- **Clock assignment.** This section takes the clock of each record as given.
  The worked example relies on the clocks the package assigned to local
  writes at explicit timestamps; the rule that assigns them, and what was not
  established about it, are set out under
  [local write clock](#local-write-clock).

## Flock documents in a workspace

A Lody workspace holds several named Flock documents next to its Loro
documents. Each is hosted by `loro-repo`, which opens it by id and returns a
handle with the Flock itself, `syncOnce()` and `joinRoom()`
([E-U11](evidence.md#e-u11)).

| Document | Id | Cardinality | Carries commands |
| -------- | -- | ----------- | ---------------- |
| Machine Flock | `<workspaceId>:mf:<machineId>` | One per machine | Yes |
| Workspace Flock | `<workspaceId>:wf:workspace` | One per workspace | No |
| Code collaboration file index | Per owner session | Transient, with a time-to-live | No |

_Table 2: Flock documents in a Lody workspace._

Sources: [E-K1](evidence.md#e-k1), [E-K13](evidence.md#e-k13),
[E-T1](evidence.md#e-t1). The Machine Flock's stream id in the cloud transport
is the document id itself ([E-T1](evidence.md#e-t1)).

## Machine Flock key schema

All keys are built by `machineFlockKeys` and recognized by
`parseMachineFlockKey`; a key that does not parse is ignored
([E-K3](evidence.md#e-k3), [E-K4](evidence.md#e-k4)).

| Key | Value | Written by | Purpose |
| --- | ----- | ---------- | ------- |
| `['dotlodyPath']` | string | Daemon | The daemon's data directory |
| `['localProject', id]` | `LocalProjectMeta` | Daemon and clients | A registered local folder |
| `['cmd', 'deleteLocalProject', id]` | `MachineDeleteLocalProjectCommand` | Clients request; daemon completes or deletes; client acknowledges | [Command](durable-commands.md#delete-local-project) |
| `['providerSetup', id]` | `ProviderSetupTask` | Clients create and retry; daemon advances and deletes | [Command](durable-commands.md#provider-setup) |
| `['providerSetupCancellation', id]` | `ProviderSetupCancellation` | Clients; never deleted | Cancellation marker |
| `['agentConfig', id]` | `AgentConfigMeta` | Daemon, for verified built-in providers; clients for other edits | A usable provider |
| `['builtinAgentOptOut', type]` | `{ v, removedAt }` | Whoever removes a built-in provider | Stops auto-registration re-adding it |
| `['acpCapability', id]` and the `acpModel…` families | Capability caches | Daemon | Probed agent capabilities |
| `['rateLimit', id, cliType, limitId]` | `RateLimit` | Daemon | Provider quota state |
| `['memory', providerId, memoryId]` | `MemoryAssociation` | Not traced | Memory links |
| `['agentConfigIndex', id]` | Summary | Not traced | Listing index |
| `['cmd', 'archiveSession', id]`, `['cmd', 'deleteSession', id]` | Legacy commands | Old clients; daemon discards | [Retired](durable-commands.md#retired-session-commands) |
| `['sessionLaunchConfig', id]` | Legacy | Clean-up only | Deprecated |

_Table 3: Machine Flock keys, their values, writers, and purpose._

Sources: key types [E-K2](evidence.md#e-k2); daemon writers
[E-S15](evidence.md#e-s15), [E-D7](evidence.md#e-d7),
[E-K15](evidence.md#e-k15); client writers [E-D1](evidence.md#e-d1),
[E-D8](evidence.md#e-d8), [E-P13](evidence.md#e-p13),
[E-P14](evidence.md#e-p14). "Not traced" means this study did not establish
the writer.

### Reading

Readers scan by family prefix and parse each row
([E-K5](evidence.md#e-k5)). `parseMachineFlockRow` validates the value against
the key: for example, a `providerSetup` row whose embedded `id` differs from
its key is dropped ([E-K9](evidence.md#e-k9)). A reader therefore never acts on
a malformed or mismatched row; to the protocol it is as if the row were
absent.

Live readers fold event batches into a row map with
`applyMachineFlockRowEvents`: an event with no value, or with a value that
fails validation, removes the row ([E-K8](evidence.md#e-k8)).

### Writing

`writeMachineFlockRowToFlock` normalizes the row, compares it with the stored
row, and writes and commits only if it differs; `deleteMachineFlockRowFromFlock`
deletes only an existing row ([E-K6](evidence.md#e-k6),
[E-K7](evidence.md#e-k7)). Both return whether anything changed, and the
daemon uses that result to decide whether to flush and schedule an upload
([sync coordinator](sync-coordinator.md#the-write-path)). Suppressing no-op
writes keeps idempotent re-processing of a command from producing new clocks.

Multi-row changes that must appear together are staged with several `set` and
`delete` calls and one `commit()`: publishing a provider writes the
configuration and deletes the setup task in one commit
([E-P11](evidence.md#e-p11)). A commit groups the _event batch_ and the
persistence record; it is not a transaction across replicas. After a merge,
each key is still resolved independently.

### Ownership

Flock does not enforce who may write a key; any replica with write access to
the stream can write any row. Ownership is a convention that readers uphold:

- Only the target daemon publishes a built-in provider, by writing
  `agentConfig` and deleting `providerSetup` in one commit
  ([E-P12](evidence.md#e-p12)).
- A daemon launching a process accepts a configuration only from a published
  `agentConfig` row or an uncancelled `providerSetup` row for its own machine,
  never from caller-supplied fields ([E-P16](evidence.md#e-p16)).
- Setup rows must never contain authorization URLs, codes or tokens, because a
  row reaches every member's client ([E-P12](evidence.md#e-p12)).

## Tuple key encoding and ordering

This section specifies Flock keys closely enough for an independent reader to
encode a key, decode an encoded key, order any two keys and bound a prefix
scan. It describes `@loro-dev/flock-wasm` 0.5.0 and nothing later.

Every rule here was established by running the published package and comparing
its inputs with its outputs, by reading its type declarations, or by reading
its README. No upstream source was read, and the WebAssembly binary was not
inspected. Each rule cites a row of the
[tuple key evidence](evidence.md#tuple-keys), whose Basis column says which of
the three it rests on: **Observed** behaviour, a type **Declared** by the
package, or a statement **Documented** in its README. Where the three disagree,
the observed behaviour is what a reader will meet, and the disagreement is
stated. What could not be established is listed under
[what was not established](#what-was-not-established).

A key has three encoded forms, and a reader of Lody's Flock payloads meets all
of them:

- the **sort key**, a byte string that defines the order of keys and appears
  in the index of a binary snapshot;
- the **member name**, the JSON text that names an entry in a JSON update; and
- the **column values** that hold the parts of a key inside a binary snapshot.

In the examples below a key is written as a JSON array. A character that does
not print is written as `\uXXXX`, or as `\u{XXXXX}` above U+FFFF, and bytes are
written in hexadecimal.

### Accepted parts

A key is a tuple of zero or more parts. The empty tuple is a valid key. Each
part is a string, a number or a boolean; nothing else is accepted
([E-TK3](evidence.md#e-tk3)).

| Part | Accepted | Notes |
| ---- | -------- | ----- |
| String | Yes | Any sequence of Unicode scalar values, including the empty string and U+0000 |
| Number | Yes, if finite | Stored as an integer or as a float; see [number classes](#number-classes) |
| Boolean | Yes | `false` and `true` |
| `null` | No | `put` and `delete` fail with `invalid key`; a scan bound or prefix fails with a message naming the three supported types |
| Nested array or object | No | Rejected in the same way as `null`, whether empty or not |
| `NaN`, `Infinity`, `-Infinity` | No | The JavaScript binding throws a `TypeError` before the key reaches the store |
| `undefined`, a hole in a sparse array, `bigint`, function, symbol | No | Rejected by the binding in the same way |
| A key that is not an array | No | `TypeError`; a string, a number, `null`, `undefined` and an array-like object were tried |

_Table 4: Key parts accepted and rejected by the published package._

The type declaration is wider than this: it declares a key part to be any JSON
value, including `null`, arrays and objects
([E-TK1](evidence.md#e-tk1)), and the README describes parts as
JSON-serializable ([E-TK2](evidence.md#e-tk2)). Neither matches the published
build, which rejects those three kinds. `get` is the one call that does not
report the rejection: given an unacceptable key it returns `undefined`, as it
does for a key that is absent.

The JavaScript binding converts some inputs before the store sees them
([E-TK12](evidence.md#e-tk12)). These conversions belong to the binding, not to
the format, and a native reader never meets their inputs:

- A lone surrogate code unit in a string becomes U+FFFD. Two strings that
  differ only in a lone surrogate therefore name the same key. The same
  happens to a lone surrogate inside a member name passed to `importJson`.
- An object with a `toJSON` method, such as a `Date`, and a boxed string or
  number are replaced by their JSON form and then judged as that form.
- Negative zero becomes the integer zero.

Strings are not normalized. The precomposed `"\u00E9"` and the decomposed
`"e\u0301"` are different keys, and the string `"1"`, the number `1` and the
boolean `true` are three different parts ([E-TK6](evidence.md#e-tk6)).

### Number classes

A number part belongs to one of two classes, and the class decides both its
bytes and its place in the order ([E-TK4](evidence.md#e-tk4)).

- An **integer** is a whole number _n_ with −2⁶³ ≤ _n_ <
  2⁶³. It is held exactly, as a signed 64-bit integer.
- A **float** is any other finite number: one with a fractional part, or one
  whose magnitude puts it outside the integer range. It is held as an IEEE 754
  binary64 value.

The class follows from the value alone, not from how the number was spelt. A
JavaScript number is a binary64 value, so a write from JavaScript can produce
only those integers that binary64 represents: every whole number up to
2⁵³ in magnitude, and progressively fewer beyond it. A JSON update
can carry any integer in the range, because the member name spells it in
decimal.

Three consequences follow:

- There is no float zero and no negative zero. Both `0` and `-0` are the
  integer zero.
- No float is a whole number inside the integer range, so the least positive
  whole float is 2⁶³ and every float nearer zero has a fractional
  part.
- A number does not keep its numeric neighbours.
  [All integers sort before all floats](#total-order), so `2` sorts before
  `1.5`.

The binding cannot return a key that holds an integer outside the range
−(2⁵³ − 1) to 2⁵³ − 1: `scan` and `scanValues` throw
when such a key is in the result, although `get`, `exportJson` and
`exportFile` still handle it ([E-TK12](evidence.md#e-tk12)). This is a limit of
the binding. A native reader that holds integers as signed 64-bit values has no
such limit and must expect the full range.

### The sort key

The sort key of a key is the concatenation of the encodings of its parts, in
order. Nothing precedes the first part, separates two parts or follows the
last, and no count of parts is stored. The sort key of the empty tuple is the
empty byte string ([E-TK5](evidence.md#e-tk5)).

Each part starts with a one-byte tag that fixes its type and, with the bytes
that follow, its length.

| Part | Tag | Bytes after the tag |
| ---- | --- | ------------------- |
| String | `02` | The UTF-8 bytes of the string, with each `00` byte written as `00 ff`, then one `00` byte to end the string |
| Negative integer needing _n_ bytes | `14` − _n_, so `0c` to `13` | _n_ bytes, big-endian, holding 256ⁿ − 1 − \|_v_\| |
| Integer zero | `14` | None |
| Positive integer needing _n_ bytes | `14` + _n_, so `15` to `1c` | _n_ bytes, big-endian, holding _v_ |
| Float | `21` | Eight bytes: the binary64 value, big-endian, transformed as described below |
| `false` | `26` | None |
| `true` | `27` | None |

_Table 5: The encoding of each part in a sort key. Tags are in hexadecimal._

**Integers.** For an integer _v_ other than zero, _n_ is the smallest number of
bytes, from one to eight, that holds the magnitude \|_v_\| as an unsigned
number. A positive integer is written as that magnitude. A negative integer is
written as the magnitude with every bit inverted, which is the same as
256ⁿ − 1 − \|_v_\|. So `1` is `15 01`, `256` is `16 01 00`, `-1` is
`13 fe`, `-255` is `13 00`, `-256` is `12 fe ff`, and −2⁶³ is `0c`
followed by `7f ff ff ff ff ff ff ff`.

**Floats.** Take the eight bytes of the binary64 value, most significant byte
first. If the value is positive, invert the sign bit, which is the top bit of
the first byte. If it is negative, invert all 64 bits. No float is zero, so
there is no third case. So `1.5`, which is
`3f f8 00 00 00 00 00 00`, becomes `21 bf f8 00 00 00 00 00 00`, and `-0.5`,
which is `bf e0 00 00 00 00 00 00`, becomes `21 40 1f ff ff ff ff ff ff`.

**Strings.** The bytes are UTF-8. A zero byte inside the string is followed by
`ff`, so that the unescaped `00` that ends the string can be told apart from
it. `"a\u0000b"` is `02 61 00 ff 62 00`.

To **encode** a key, write the encoding of each part in turn.

To **decode** a sort key, repeat the following until no bytes remain; an empty
input is the empty tuple.

1. Read one tag byte.
2. If the tag is `02`, read bytes until a `00` that is not followed by `ff`.
   That `00` ends the string and is consumed. Within the string, replace each
   `00 ff` pair by `00`, and decode the result as UTF-8. Every character
   counts: a leading U+FEFF is part of the string and is not a byte order mark
   to be dropped.
3. If the tag is `14`, the part is the integer zero.
4. If the tag is from `15` to `1c`, read _n_ = tag − `14` bytes as a
   big-endian unsigned number. That number is the integer.
5. If the tag is from `0c` to `13`, read _n_ = `14` − tag bytes as a
   big-endian unsigned number _u_. The integer is _u_ − (256ⁿ − 1).
6. If the tag is `21`, read eight bytes. If the top bit of the first byte is
   set, clear it; otherwise invert all 64 bits. The result is the binary64
   value, most significant byte first.
7. If the tag is `26` or `27`, the part is `false` or `true`.
8. Any other tag, or an input that ends inside a part, is not a key the
   published package was seen to write. A reader should reject it.

The published package was never seen to write a part in more than one way: an
integer always uses the fewest bytes, and a number in the integer range is
never written as a float. For the tested files, both strict loaders rejected
each tested integer written with a redundant leading byte, and all six loaders
accepted a floating-point part holding `3.0`, which the recover loaders gave
as the integer `3` ([E-SF27](evidence.md#e-sf27)); the
[snapshot format](snapshot-format.md#key-part-encoding) records the same
outcomes. Whether the package _accepts_ other spellings from a snapshot was
not tested; see [what was not established](#what-was-not-established).

For the part types Flock accepts, these tags and byte layouts are the same as
those of the FoundationDB tuple layer, whose
[type code list](https://github.com/apple/foundationdb/blob/8d7fadc5f900d98602b0086b98672f28feeb646f/design/tuple.md)
is public. That is an observation about the bytes
([E-TK5](evidence.md#e-tk5)), not a statement by the Flock authors, and Flock
does not accept the other types that list defines.

| Key | Member name | Sort key |
| --- | ----------- | -------- |
| `[]` | `[]` | No bytes |
| `[""]` | `[""]` | `02 00` |
| `["a"]` | `["a"]` | `02 61 00` |
| `["machine", "ab"]` | `["machine","ab"]` | `02 6d 61 63 68 69 6e 65 00 02 61 62 00` |
| `["a\u0000b"]` | `["a\u0000b"]` | `02 61 00 ff 62 00` |
| `["q\"\\\u000A"]` | `["q\"\\\n"]` | `02 71 22 5c 0a 00` |
| `["\u00E9"]` | The character itself, unescaped | `02 c3 a9 00` |
| `["e\u0301"]` | The two characters themselves, unescaped | `02 65 cc 81 00` |
| `["\uE000"]` | The character itself, unescaped | `02 ee 80 80 00` |
| `["\u{10000}"]` | The character itself, unescaped | `02 f0 90 80 80 00` |
| `[0]` | `[0]` | `14` |
| `[-0]` | `[0]` | `14` |
| `[1]` | `[1]` | `15 01` |
| `[-1]` | `[-1]` | `13 fe` |
| `[255]` | `[255]` | `15 ff` |
| `[256]` | `[256]` | `16 01 00` |
| `[-255]` | `[-255]` | `13 00` |
| `[-256]` | `[-256]` | `12 fe ff` |
| `[65536]` | `[65536]` | `17 01 00 00` |
| `[9007199254740992]` | `[9007199254740992]` | `1b 20 00 00 00 00 00 00` |
| `[9223372036854774784]` | `[9223372036854774784]` | `1c 7f ff ff ff ff ff fc 00` |
| `[-9223372036854775808]` | `[-9223372036854775808]` | `0c 7f ff ff ff ff ff ff ff` |
| `[0.5]` | `[0.5]` | `21 bf e0 00 00 00 00 00 00` |
| `[-0.5]` | `[-0.5]` | `21 40 1f ff ff ff ff ff ff` |
| `[1.5]` | `[1.5]` | `21 bf f8 00 00 00 00 00 00` |
| `[0.000001]` | `[1e-6]` | `21 be b0 c6 f7 a0 b5 ed 8d` |
| `[5e-324]` | `[5e-324]` | `21 80 00 00 00 00 00 00 01` |
| `[9223372036854775808]` | `[9.223372036854776e+18]` | `21 c3 e0 00 00 00 00 00 00` |
| `[-9223372036854777856]` | `[-9.223372036854778e+18]` | `21 3c 1f ff ff ff ff ff fe` |
| `[1.7976931348623157e308]` | `[1.7976931348623157e+308]` | `21 ff ef ff ff ff ff ff ff` |
| `[-1.7976931348623157e308]` | `[-1.7976931348623157e+308]` | `21 00 10 00 00 00 00 00 00` |
| `[false]` | `[false]` | `26` |
| `[true]` | `[true]` | `27` |
| `["user", 42, true]` | `["user",42,true]` | `02 75 73 65 72 00 15 2a 27` |
| `[true, "a", 2.5]` | `[true,"a",2.5]` | `27 02 61 00 21 c0 04 00 00 00 00 00 00` |

_Table 6: Worked keys with the member name and the sort key the published
package produced for each._

Sources: [E-TK5](evidence.md#e-tk5), [E-TK7](evidence.md#e-tk7). The member
name column gives the text of the name itself, so an escape shown there is
part of the name. The key
2⁶³, `[9223372036854775808]`, is a float because it lies outside the
integer range, and `[9223372036854774784]` is the largest integer that a
JavaScript number can supply.

### Total order

Key _A_ sorts before key _B_ when the sort key of _A_ is less than the sort key
of _B_, comparing the two byte strings one unsigned byte at a time from the
start, and treating a byte string that is a proper prefix of another as the
lesser ([E-TK6](evidence.md#e-tk6)). Two keys are equal exactly when their sort
keys are equal. Because the encoding is a function of the key and can be
decoded, this is a total order on keys.

The same order can be stated without the bytes. Compare the two keys part by
part from the first.

1. **Between types.** A string sorts before an integer, an integer before a
   float, a float before `false`, and `false` before `true`.
2. **Between strings.** Compare the UTF-8 bytes, which is the same as comparing
   Unicode code points. This differs from comparing UTF-16 code units:
   `"\uE000"` sorts before `"\u{10000}"`, although the surrogate pair that
   spells the latter starts with the lesser code unit. A string that is a
   proper prefix of another sorts first, so `""` is the least string. No
   normalization or case folding is applied.
3. **Between integers.** Numeric order.
4. **Between floats.** Numeric order.
5. **Between an integer and a float.** The integer first, whatever the two
   values. `[10]` sorts before `[-0.5]`, and −2⁶³ as an integer
   sorts before −2⁶⁴, which is a float.
6. **Between keys of different lengths.** If every part of the shorter key
   equals the corresponding part of the longer, the shorter key sorts first.
   The empty tuple is therefore the least key.

Rule 6 has one consequence that a comparison of strings alone would get wrong.
`["a"]` sorts before `["a", x]` for every part _x_, and every such key sorts
before `["a\u0000"]`: a key that extends the _tuple_ sorts before a key that
extends the _string_. In bytes, the part that follows `02 61 00` starts with a
tag no greater than `27`, while the escaped zero continues with `ff`.

| Rank | Key | Sort key |
| ---- | --- | -------- |
| 1 | `[]` | No bytes |
| 2 | `[""]` | `02 00` |
| 3 | `["", ""]` | `02 00 02 00` |
| 4 | `["\u0000"]` | `02 00 ff 00` |
| 5 | `["10"]` | `02 31 30 00` |
| 6 | `["9"]` | `02 39 00` |
| 7 | `["A"]` | `02 41 00` |
| 8 | `["a"]` | `02 61 00` |
| 9 | `["a", ""]` | `02 61 00 02 00` |
| 10 | `["a", "b"]` | `02 61 00 02 62 00` |
| 11 | `["a", 0]` | `02 61 00 14` |
| 12 | `["a", false]` | `02 61 00 26` |
| 13 | `["a\u0000"]` | `02 61 00 ff 00` |
| 14 | `["a\u0001"]` | `02 61 01 00` |
| 15 | `["a!"]` | `02 61 21 00` |
| 16 | `["b"]` | `02 62 00` |
| 17 | `["e\u0301"]` | `02 65 cc 81 00` |
| 18 | `["\u00E9"]` | `02 c3 a9 00` |
| 19 | `["\uE000"]` | `02 ee 80 80 00` |
| 20 | `["\uFFFF"]` | `02 ef bf bf 00` |
| 21 | `["\u{10000}"]` | `02 f0 90 80 80 00` |
| 22 | `[-256]` | `12 fe ff` |
| 23 | `[-255]` | `13 00` |
| 24 | `[-10]` | `13 f5` |
| 25 | `[-1]` | `13 fe` |
| 26 | `[0]` | `14` |
| 27 | `[1]` | `15 01` |
| 28 | `[1, "a"]` | `15 01 02 61 00` |
| 29 | `[1, 2]` | `15 01 15 02` |
| 30 | `[1, true]` | `15 01 27` |
| 31 | `[2]` | `15 02` |
| 32 | `[10]` | `15 0a` |
| 33 | `[255]` | `15 ff` |
| 34 | `[256]` | `16 01 00` |
| 35 | `[9007199254740991]` | `1b 1f ff ff ff ff ff ff` |
| 36 | `[-1e300]` | `21 01 c8 1b c3 77 ff 8a 63` |
| 37 | `[-18446744073709551616]` | `21 3c 0f ff ff ff ff ff ff` |
| 38 | `[-0.5]` | `21 40 1f ff ff ff ff ff ff` |
| 39 | `[-5e-324]` | `21 7f ff ff ff ff ff ff fe` |
| 40 | `[5e-324]` | `21 80 00 00 00 00 00 00 01` |
| 41 | `[0.5]` | `21 bf e0 00 00 00 00 00 00` |
| 42 | `[9223372036854775808]` | `21 c3 e0 00 00 00 00 00 00` |
| 43 | `[1e300]` | `21 fe 37 e4 3c 88 00 75 9c` |
| 44 | `[false]` | `26` |
| 45 | `[false, "z"]` | `26 02 7a 00` |
| 46 | `[true]` | `27` |
| 47 | `[true, "a"]` | `27 02 61 00` |

_Table 7: Forty-seven keys in ascending order, as one scan of the published
package returned them whatever the order of insertion._

This order is the _logical_ order of keys. Three other orders are distinct from
it and must not be confused with it:

- The order of **clocks**, described under [Flock semantics](#flock-semantics)
  and specified under
  [clock representation and ordering](#clock-representation-and-ordering),
  decides which entry wins for one key. It says nothing about the order of
  keys.
- The order of **members** in a JSON update is not the key order. In the
  bundles the package produced, members appeared in the order of their
  member-name text, compared as UTF-8 bytes: `["a",""]` came before `["a"]`,
  because a comma is a lesser character than a closing bracket, and every
  string-led key came before every number-led key only because `"` is a lesser
  character than a digit or a minus sign ([E-TK7](evidence.md#e-tk7),
  [E-TK13](evidence.md#e-tk13)). A reader must sort the keys it
  decodes and must not rely on the order of members, which JSON does not
  define.
- The **physical layout** of a snapshot splits a key across columns and may
  compress them, as described under
  [keys in a binary snapshot](#keys-in-a-binary-snapshot). Rows are stored in
  key order, but the bytes of a column are not sort keys and do not compare
  like them.

### Keys in a JSON update

A JSON update is the bundle that `exportJson` returns. Its `entries` object has
one member for each entry, and the member's name is the key
([E-TK1](evidence.md#e-tk1), [E-TK7](evidence.md#e-tk7)). The rest of the
bundle, with its records, clocks and values, is specified in
[JSON update bundles](replication.md#json-update-bundles). That reference
calls the member name the key text, and its account of
[key text](replication.md#key-text) agrees with this one; this section adds
the exact form of every part and the rules for reading one back.

The member name is the key written as a JSON array. The package writes it in
one form:

- No white space anywhere: the parts are separated by a single comma, and the
  empty tuple is `[]`.
- A string is in double quotes. Inside it, `"` is written `\"`, `\` is written
  `\\`, and the control characters U+0008, U+0009, U+000A, U+000C and U+000D
  are written `\b`, `\t`, `\n`, `\f` and `\r`. Every other character below
  U+0020 is written as `\u00` and two lower-case hexadecimal digits. Every
  other character is written as itself, including U+007F, U+2028, U+2029 and
  characters above U+FFFF, which are not written as surrogate escapes.
- An integer is written in decimal with every digit exact, with a leading `-`
  when negative: `-9223372036854775808`, `9007199254740993`.
- A float is written with the fewest significant digits that identify its
  binary64 value, that is, the shortest decimal that a correctly rounding
  conversion reads back as the same value. Where more than one decimal of
  that length reads back as the value, the package writes the one nearest to
  the exact value: the least positive float, which is close to 4.94 × 10⁻³²⁴,
  is written `5e-324` and not `4e-324`. These are the digits JavaScript
  produces for the same number, and they agreed for every float compared,
  16,495 of which had such a choice ([E-TK15](evidence.md#e-tk15)). No float
  was met that lay exactly half-way between two such decimals, so what the
  package does then is not known. Which form the digits take depends on the
  value itself. When its magnitude is at least 10⁻⁵ and it has a fractional
  part, it is written in positional form, such as `0.00001` or
  `4503599627370495.5`. When its magnitude is less than 10⁻⁵, it is written
  in exponent form with a negative exponent, such as `1e-6` or `9.5e-6`. A
  float at or beyond 2⁶³ in magnitude is written in exponent form with a
  positive exponent, such as `1e+19` or `9.223372036854776e+18`. Exponent form
  is one digit, then a point and further digits if there are any, then a
  lower-case `e`, then `-` or `+`, then the exponent with no leading zero. A
  negative float starts with `-`. This is not the text that JavaScript's
  `JSON.stringify` produces, which writes `0.000001` and
  `100000000000000000000` for the keys that Flock writes as `1e-6` and
  `1e+20`.
- A boolean is `false` or `true`.

When the bundle is serialized, the member name is itself a JSON string, so its
quotes and backslashes are escaped a second time. The key `["a\u0000b"]` has
the member name `["a\u0000b"]`, twelve characters long with a six-character
escape in the middle, and it appears in the serialized bundle as
`"[\"a\\u0000b\"]"`.

To **decode** a member name, first undo the escaping of the JSON string that
holds it, then parse the result as a JSON array and classify each element. The
package is more tolerant on input than it is on output
([E-TK8](evidence.md#e-tk8)), and a reader should accept what it accepts. In
the table, a string is written with the escapes that appear in the member name
itself, not with the notation used elsewhere in this section:

| Member name | Result |
| ----------- | ------ |
| `[1]`, `[1.0]`, `[1e0]`, `[1E0]`, `[10e-1]`, `[0.1e1]`, `[ 1 ]` | The integer 1 |
| `[-0]`, `[-0.0]`, `[0.0]`, `[1e-400]` | The integer 0 |
| `[1e2]`, `[1.0e+2]` | The integer 100 |
| `[9007199254740993]` | That integer exactly, although binary64 cannot hold it |
| `[9223372036854775807]`, `[-9223372036854775808]` | The greatest and least integers |
| `[4611686018427387904.0]` | The integer 2⁶² |
| `[-9223372036854775809]` | The integer −2⁶³: the token rounds to that binary64 value |
| `[18446744073709551616]`, `[1e19]`, `[9223372036854775807.0]` | Floats: 2⁶⁴, 10¹⁹ and 2⁶³ |
| `[9007199254740991.0]` | The integer 9007199254740990, one less than the token says |
| `[4503599627370495.5]` | The integer 4503599627370495, although the token names a float |
| `[1e-23]` | The float that the package itself writes as `1.0000000000000001e-23` |
| `[5e-1]` | The float 0.5 |
| `["\u0061"]`, `["\/"]`, `["\uD83D\uDE00"]` | The strings `a`, `/` and U+1F600 |
| `[ "a" , 1 ]`, with white space before or after the array as well | The key `["a", 1]` |
| `[9223372036854775808]`, `[18446744073709551615]` | Rejected |
| `[1e400]`, `[-1e400]`, `[1.7976931348623158e308]` | Rejected |
| `[01]`, `[.5]`, `[+1]`, `[1.]`, `[NaN]`, `[TRUE]` | Rejected |
| `[null]`, `[[1]]`, `[{}]` | Rejected |
| `["a",]`, `["a"`, `["a"]x`, `"a"`, `1`, `{}`, the empty string | Rejected |
| `["\uD800"]`, where the six characters of the escape stand alone with no low surrogate after them | Rejected |
| A string holding an unescaped tab; a form feed or a no-break space beside the array | Rejected |

_Table 8: Member names given to `importJson` and what the published package
made of each._

The rules behind the table are these. The independent check described in
[E-TK13](evidence.md#e-tk13) tried each against several hundred further member
names.

- The text must be one JSON array in the strict grammar of JSON. The four
  white-space characters of JSON (space, tab, line feed and carriage return)
  may surround the array and its elements. Any other character there,
  including a form feed, a no-break space and a byte order mark, makes the
  text invalid. Invalid text is rejected, and the whole import fails.
- A string element is unescaped as JSON requires. Escapes may use upper-case
  or lower-case hexadecimal digits. A surrogate escape that is not half of a
  well-ordered pair is rejected, and so is any unescaped character below
  U+0020. This is the escape as it stands in the member name. One level out,
  where the member name is itself a string in the text of the bundle, a lone
  surrogate escape is not rejected: it reads as U+FFFD, as
  [strings and escaping](replication.md#strings-and-escaping) records, and the
  key then holds that character.
- A number token with no fraction and no exponent that lies in the integer
  range is that integer, exactly.
- A number token with no fraction and no exponent from 2⁶³ to 2⁶⁴ − 1 was
  rejected in every case tried: both ends of that range and some two thousand
  values inside it. That the whole range is rejected is an inference from
  those cases.
- Any other number token is converted to a binary64 value. If that value is a
  whole number in the integer range, the part is that integer; otherwise it is
  a float. So a token below −2⁶³, a token above 2⁶⁴ − 1, and every token with a
  fraction or an exponent takes this route, whatever its value. The conversion
  is the package's own and is set out under
  [reading a number token](#reading-a-number-token).
- A token too small in magnitude to represent converts to zero, and so to the
  integer zero. The boundary is not the correctly rounded one:
  `[2.4703282292062328e-324]` converts to zero, although the nearest binary64
  value is 5 × 10⁻³²⁴.
- A token is rejected when the multiplication in step 6 of the procedure
  below gives an infinite result, or when its exponent is too great for that
  step. That is not the same as the token exceeding the greatest finite
  binary64 value, 1.7976931348623157 × 10³⁰⁸, and near that value the outcome
  depends on the spelling as well as the magnitude
  ([E-TK16](evidence.md#e-tk16)). `[1.7976931348623157e308]`, which is how the
  package writes the greatest float, is accepted, and so are
  `[17976931348623157e292]` and `[0.17976931348623157e309]`.
  `[1.7976931348623158e308]` is rejected, although correct rounding would
  bring it down to the greatest float; yet `[1.79769313486231580e308]`, the
  same number with a zero added, is accepted as the greatest float, and so is
  `[1.79769313486231571e308]`. In the other direction,
  `[1.797693134862315700e308]`, which names the greatest float itself with two
  more digits, is rejected, and so was a token as low as
  `[1.7976931348623156241e308]`. The procedure gives each of these outcomes.
  The same holds, with a leading `-`, at the negative end.
- An exponent may be spelt with leading zeros, as in `[1e-06]` and `[1e00]`.

<a id="reading-a-number-token"></a>**Reading a number token.** The procedure
that follows gave the package's result for every number token it was compared
on: 88,634 tokens made for the purpose and the 14,500 of
[E-TK14](evidence.md#e-tk14), rejections included
([E-TK16](evidence.md#e-tk16)), and then a further 117,355 chosen by an
independent reader who worked from this text alone
([E-TK17](evidence.md#e-tk17)). It was fitted to what the package returned. It
is not an account of how the package is built, and a token unlike those tried
may behave otherwise.

The procedure reads the characters of the token from left to right and keeps
three things: whether the token is negative, a whole number _m_ that starts at
zero and never exceeds 2⁶⁴ − 1, and a power of ten _e_ that starts at zero. A
token that does not have the form the steps describe is rejected.

1. **Sign.** A leading `-` makes the token negative. A leading `+` is not
   allowed.
2. **Whole part.** The whole part is a single `0`, or a digit from `1` to `9`
   followed by any number of digits. Take its digits in turn. While
   10 × _m_ + digit does not exceed 2⁶⁴ − 1, replace _m_ by that sum. The first
   digit for which the sum would exceed 2⁶⁴ − 1 is discarded, and so is every
   later digit of the whole part, whatever its value; each discarded digit
   adds one to _e_.
3. **Fraction.** If a `.` follows, at least one digit must follow it. Take the
   digits in turn, applying the test afresh even if the whole part lost
   digits. While 10 × _m_ + digit does not exceed 2⁶⁴ − 1, replace _m_ by that
   sum and take one from _e_. The first digit for which the sum would exceed
   2⁶⁴ − 1 is discarded, and so is every later digit of the fraction; these
   leave _e_ alone.
4. **Exponent.** If `e` or `E` follows, then an optional `+` or `-` and at
   least one digit must follow, and nothing may follow the digits. Let _x_ be
   the whole number the digits spell; leading zeros are allowed. If _x_
   exceeds 2³¹ − 1, the token is rejected when _m_, as steps 2 and 3 left it,
   is not zero and the exponent has no `-`, and is otherwise the integer zero;
   in either case the procedure ends here. A token whose exponent is not
   well formed is rejected however large _x_ is. If _x_ does not exceed
   2³¹ − 1, add _x_ to _e_, or subtract it when the exponent has a `-`.
5. **Plain whole numbers.** This step applies only to a token that had no
   fraction and no exponent and lost no digit in step 2. No binary64
   arithmetic is done on such a token when it is not negative: it is the
   integer _m_ when _m_ is below 2⁶³, and is rejected otherwise. A negative
   one is the integer −_m_ when _m_ is at most 2⁶³. When _m_ is greater, _m_
   is converted to the nearest binary64 value, the result is negated, and
   step 7 decides the class.
6. **Scaling.** Every other token comes here, including a whole number that
   lost digits in step 2. Convert _m_ to the nearest binary64 value _f_, once.
   Then apply the first of these cases that fits:
   - If _e_ is from 0 to 308, multiply _f_ by the binary64 value nearest to
     10 to the power _e_. If the product is infinite, the token is rejected.
   - If _e_ is from −308 to −1, divide _f_ by the binary64 value nearest to
     10 to the power −_e_.
   - If _f_ is zero, the result is zero.
   - If _e_ is above 308, the token is rejected.
   - Otherwise _e_ is below −308: divide _f_ by the binary64 value nearest to
     10³⁰⁸, add 308 to _e_, and go through these cases again with the new _f_
     and _e_, without converting _m_ a second time.
7. **Class.** Give the result the sign of the token. If it is a whole number
   in the integer range, the part is that integer, and negative zero is the
   integer zero. Otherwise the part is that float.

Every conversion, multiplication and division in steps 5 and 6 is a single
binary64 operation that rounds to the nearest value, and to the even one of two
equally near. Nothing is carried at a greater precision between operations.
Each power of ten is the binary64 value nearest to the exact power, which is
what a correctly rounding conversion of the text `1e23` gives for 10²³; a power
worked out by repeated multiplication, or by a library power function, can
differ from it and would then give different keys.
The inexactness the next paragraph describes comes from two places: digits
beyond the capacity of _m_ are dropped without rounding, and the result of the
one multiplication or division is rounded after _m_ and the power of ten have
each been rounded already.

Three tokens show the procedure at work:

- `1e-23` has _m_ = 1 and _e_ = −23. The binary64 value nearest to 10²³ is
  a little less than 10²³, so 1 divided by it rounds to the float next above
  the one nearest to 10⁻²³. The package writes that float as
  `1.0000000000000001e-23`.
- `9007199254740991.0` has _m_ = 90071992547409910 and _e_ = −1. The nearest
  binary64 value to _m_ is 90071992547409904, and a tenth of that rounds to
  9007199254740990, a whole number in the integer range. The part is the
  integer 9007199254740990.
- `18446744073709551616`, which is 2⁶⁴, loses its last digit in step 2, leaving
  _m_ = 1844674407370955161 and _e_ = 1. Step 6 converts _m_ and multiplies by
  ten, which gives the float 2⁶⁴. Had the token been `18446744073709551619`,
  the result would have been the same float.

**The conversion is not correctly rounded.** The binary64 value that
`importJson` gives a number token is often not the nearest one
([E-TK14](evidence.md#e-tk14)). Of 14,500 tokens tried, 3,326 were read
differently from correct rounding: 3,307 by one unit in the last place, 17 by
two, and 2 by being rejected. Tokens that the package wrote itself are affected
as much as any other. Three consequences matter to a reader.

- A float key can change in transit. A store that holds `[1e-23]` writes the
  member name `[1e-23]`; a store that imports that update holds a different
  key, the neighbouring float, which it writes as `[1.0000000000000001e-23]`,
  and `get([1e-23])` on it finds nothing. In the independent check, 3,925 of
  19,879 random float keys changed in one export and import
  ([E-TK13](evidence.md#e-tk13)).
- A float key can become an integer key, and so move across the order.
  `[4503599627370495.5]` is read as the integer 4503599627370495.
- A whole number spelt with a fraction or an exponent can arrive as a
  different integer. `[9007199254740991.0]` is read as 9007199254740990.

Integer tokens in the integer range are exact, as are strings and booleans, and
a binary snapshot carries every float exactly. In a JSON update the loss
touches three kinds of token: floats, whole numbers not spelt as plain
integers, and plain integers outside the integer range. Of the last kind,
those from 2⁶³ to 2⁶⁴ − 1 were rejected, and the others go through the same
conversion as a float, so that `[-9223372036854775809]` arrives as the integer
−2⁶³ and `[18446744073709551619]` as the float 2⁶⁴. No Machine Flock key type
declares a number part ([E-K2](evidence.md#e-k2)), so Lody's own keys are not
exposed to it.

A reader has to choose which neighbour to agree with. One that rounds correctly
holds the key the _sender_ holds. One that reproduces the published conversion
holds the key every published _receiver_ holds, and the procedure under
[reading a number token](#reading-a-number-token) is the means of doing that,
as far as it was tested. One further aid is recorded for an implementer: the
JSON parser of the Rust `serde_json` crate, version 1.0.157 with its default
features, read all 14,500 tokens of [E-TK14](evidence.md#e-tk14) to the same
key as `importJson` did, rejections included. That is an agreement between two
sets of outputs over a finite sample, not a statement about how the package is
built.

Several member names can name one key. The package never writes two such names
in one bundle. When a hand-made bundle held both `[1]` and `[1.0]` with equal
clocks, the import succeeded and kept the value of the `[1.0]` member,
whichever of the two came first in the bundle ([E-TK8](evidence.md#e-tk8)). In
ten such pairs the member kept was the one whose name was the lesser text
([E-TK13](evidence.md#e-tk13)). A reader should not rely on that.

### Keys in a binary snapshot

A binary snapshot is the file that `exportFile` returns. It begins with the
four bytes `FLK2`, and for every store tried it was identical, byte for byte,
to the output of `exportFileV2` ([E-TK9](evidence.md#e-tk9)). The container as
a whole is outside this section. What follows is where the bytes of a key are
found inside it and what they mean.

The file carries a JSON description of its tables. Two members of that
description concern keys: `key_plan`, whose `key_column_codecs` array names one
codec for each position of a key up to the longest key in the file, and
`records_by_key`, which gives the offset and length of the table that holds the
keys. A key appears in that table in two forms.

**Index bounds.** The table starts with an index that gives the least and the
greatest key of each record group's rows. Each bound is a length followed by
the complete [sort key](#the-sort-key) of that key. In a file that holds one
key, both bounds are that key. The files examined closely here held at most
seventeen keys, all in one group. The
[snapshot format](snapshot-format.md#records-section) describes record groups,
and [E-SF14](evidence.md#e-sf14) records a 5,000-row export with five record
groups.

**Columns.** The parts of the keys are stored by position: one column for the
first part of every key, one for the second, and so on. A row has a value in a
column only if its key is long enough, and the number of parts in each row's
key is stored separately. A key is rebuilt by taking that many values, one from
each of the leading columns. The empty tuple takes none, and a file whose only
key is the empty tuple has no key columns.

| Codec | Used for a position when | Each value holds |
| ----- | ------------------------ | ---------------- |
| `string` | Every key that reaches the position has a string there | The UTF-8 bytes of the string alone: no tag, no `00 ff` escaping and no closing `00` |
| `flock_key_part` | At least one key has a number or a boolean there | The sort-key encoding of that one part, from [Table 5](#the-sort-key), including its tag; a string in such a column is written `02`, escaped bytes, `00` |

_Table 9: The two key column codecs observed and what a value in each holds._

Each value is preceded by its length, so a `string` value needs no terminator.
The length is a variable-length number: seven bits to a byte, least significant
group first, with the top bit set on every byte but the last.

The following table shows the key bytes in a snapshot of four keys, `["a"]`,
`["a", "b"]`, `["a", 7]` and `["b"]`. Its `key_column_codecs` is
`["string","flock_key_part"]`.

| Bytes | Meaning |
| ----- | ------- |
| `03 02 61 00` | Lower index bound: three bytes, the sort key of `["a"]` |
| `03 02 62 00` | Upper index bound: three bytes, the sort key of `["b"]` |
| `01 61`, `01 62` | First column, `string`: the values `a` and `b`, each one byte long, with a repeat count after each (three and one) |
| `03 02 62 00` | Second column, `flock_key_part`, row `["a", "b"]`: three bytes, the string `b` with its tag and terminator |
| `02 15 07` | Second column, row `["a", 7]`: two bytes, the integer 7 |

_Table 10: Where the bytes of four keys sit in one small snapshot._

The framing around these values is part of the container and is deliberately
not specified here. Three things about it were observed and are stated only as
warnings ([E-TK9](evidence.md#e-tk9)). A `string` column may store a run of
equal values once with a repeat count, as above. A `string` column may be
compressed, in which case its bytes begin with the Zstandard frame magic
`28 b5 2f fd` and no key text is visible in the file. A `flock_key_part` column
begins with a bitmap of the rows that have a value in it. A reader therefore
cannot find keys by searching a snapshot for their bytes.

Rows are stored in ascending key order, whatever the order of the writes.

### Prefix scans and bounds

A scan returns entries in ascending key order. It takes an optional prefix and
optional start and end bounds ([E-TK1](evidence.md#e-tk1),
[E-TK10](evidence.md#e-tk10)).

**Prefix.** A prefix is itself a tuple, _P_. A key _K_ matches when _K_ has at
least as many parts as _P_ and each part of _P_ equals the part of _K_ at the
same position. The key equal to _P_ matches. The match is by whole parts: the
prefix `["a"]` matches `["a"]` and `["a", "b"]`, and matches neither `["ab"]`
nor `["a\u0000"]`.

The matching keys are contiguous in the key order, so a reader can bound a
prefix scan by two byte strings. With _S_ the sort key of _P_:

- the lower bound is _S_, inclusive; and
- the upper bound is _S_ followed by the single byte `ff`, exclusive.

A key matches exactly when its sort key lies in that range. The upper bound
works because, in the sort key of a matching key, _S_ is followed either by
nothing or by a tag, and no tag is as great as `ff`; and it excludes the one
kind of key that starts with the bytes _S_ without matching, a string
continued by an escaped zero, because that continuation starts with `ff` and
has more bytes after it. A plain test that the sort key starts with _S_ is
therefore not enough: the sort key of `["a\u0000"]` starts with the sort key of
`["a"]`. The byte range is derived from the encoding in this section, and it
agreed with every scan observed.

**Empty prefix.** The empty prefix matches every key, including the empty
tuple. Its range runs from the empty byte string, inclusive, to the single byte
`ff`, exclusive, which is above every key. A scan with an empty prefix, with no
prefix and with no options at all returned the same rows.

**Bounds.** Each of `start` and `end` is unbounded, or names a key and is
inclusive or exclusive. Bounds are compared in the
[total order](#total-order). An omitted bound is unbounded. The bound key need
not be present in the store.

**Prefix with bounds.** The result is the intersection: a key is returned when
it matches the prefix and also lies within both bounds. A bound outside the
prefix's range is not an error. It leaves the prefix range untouched if it lies
on the far side, and empties the result if it excludes the range. A start that
lies after the end gives an empty result, as does a pair of exclusive bounds on
the same key.

A prefix and a bound key are validated as keys are: a part that is not a
string, a finite number or a boolean is rejected
([Table 4](#accepted-parts)). A bound whose kind is missing or is not one of
the three is rejected.

A scan also returns deleted keys. A tombstone appears as a row with a key and
no value, in its place in the order ([E-TK10](evidence.md#e-tk10)).

The examples in the following table were run against a store holding these
keys, listed in key order: `[]`, `["a"]`, `["a", ""]`, `["a", "b"]`,
`["a", "b", "c"]`, `["a", 1]`, `["a", true]`, `["a\u0000"]`,
`["a\u0000", "x"]`, `["ab"]`, `["ab", "c"]`, `["b"]`, `["\u{10FFFF}"]`,
`["\u{10FFFF}", "z"]`, `[1]`, `[1, "x"]`, `[10]`, `[1.5]`, `[false]`, `[true]`,
`[true, 1]` and `[true, true]`.

| Scan | Byte range, where one applies | Keys returned |
| ---- | ----------------------------- | ------------- |
| Prefix `[]` | From no bytes to `ff` | All twenty-two |
| Prefix `["a"]` | From `02 61 00` to `02 61 00 ff` | `["a"]`, `["a", ""]`, `["a", "b"]`, `["a", "b", "c"]`, `["a", 1]`, `["a", true]` |
| Prefix `["a", "b"]` | From `02 61 00 02 62 00` to `02 61 00 02 62 00 ff` | `["a", "b"]`, `["a", "b", "c"]` |
| Prefix `["a\u0000"]` | From `02 61 00 ff 00` to `02 61 00 ff 00 ff` | `["a\u0000"]`, `["a\u0000", "x"]` |
| Prefix `["ab"]` | From `02 61 62 00` to `02 61 62 00 ff` | `["ab"]`, `["ab", "c"]` |
| Prefix `["zz"]` | From `02 7a 7a 00` to `02 7a 7a 00 ff` | None |
| Prefix `[1]` | From `15 01` to `15 01 ff` | `[1]`, `[1, "x"]` |
| Prefix `[0]` | From `14` to `14 ff` | None |
| Prefix `[true]` | From `27` to `27 ff` | `[true]`, `[true, 1]`, `[true, true]` |
| Prefix `["a", "b", "c", "d"]` | One part longer than any stored key | None |
| End inclusive `["a"]` | Not applicable | `[]`, `["a"]` |
| End exclusive `["a"]` | Not applicable | `[]` |
| End exclusive `[]` | Not applicable | None |
| Start exclusive `[]` | Not applicable | Every key but `[]` |
| Start inclusive `["a", "b"]`, end exclusive `["b"]` | Not applicable | `["a", "b"]`, `["a", "b", "c"]`, `["a", 1]`, `["a", true]`, `["a\u0000"]`, `["a\u0000", "x"]`, `["ab"]`, `["ab", "c"]` |
| Start inclusive `["a", "zzz"]`, a key not in the store | Not applicable | `["a", 1]` and every later key |
| Start inclusive `[1.5]`, end inclusive `[true]` | Not applicable | `[1.5]`, `[false]`, `[true]` |
| Start inclusive `["b"]`, end inclusive `["a"]` | Not applicable | None |
| Prefix `["a"]`, start exclusive `["a"]` | Not applicable | `["a", ""]`, `["a", "b"]`, `["a", "b", "c"]`, `["a", 1]`, `["a", true]` |
| Prefix `["a"]`, start inclusive `["a", "b"]`, end exclusive `["a", 1]` | Not applicable | `["a", "b"]`, `["a", "b", "c"]` |
| Prefix `["a"]`, end inclusive `["a", "b"]` | Not applicable | `["a"]`, `["a", ""]`, `["a", "b"]` |
| Prefix `["a"]`, start inclusive `[]`, end inclusive `[true]` | Not applicable | The six keys of prefix `["a"]` |
| Prefix `["a"]`, start inclusive `["b"]` | Not applicable | None |
| Prefix `["a"]`, end exclusive `[]` | Not applicable | None |

_Table 11: Prefix and bounded scans over one store, with the keys the published
package returned._

### Limits

No limit on a key was found in the format itself. One limit was found in a
single export call, and only for stores filled in two of the ways tried
([E-TK11](evidence.md#e-tk11)).

| What was varied | Calls that accepted it | Largest size tried |
| --------------- | ---------------------- | ------------------ |
| Number of parts | `put`, `get`, `scanValues`, prefix scan, `exportJson`, `importJson`, `exportFileV2`, `strictFromFile` | 4,096 parts |
| Size of one string part | The same calls | 1,048,576 bytes of UTF-8 (1 MiB) |
| Total size of a key | The same calls | 4,194,304 bytes of UTF-8 in 64 parts (4 MiB) |
| Sort key size, through `exportFile` on a store filled by `put` or `importJson` | Accepted up to 512 bytes; rejected above 512 bytes | See below |

_Table 12: Sizes of key tried and the calls that accepted them._

No call in the first three rows rejected a key, so these figures are ceilings
of the test and not limits of the format. Nothing larger was tried.

The fourth row is a real boundary, for a store whose contents arrived by `put`
or by `importJson`. On such a store `exportFile`, the call that produces
Lody's snapshot payload ([E-U14](evidence.md#e-u14)), failed with
`key too large` when any key had a **sort key** longer than 512 bytes, and one
such key was enough to fail the export of the whole store. The measure is the
sort key, not the text and not the number of parts: the boundary fell between
512 and the next reachable size in each of nine shapes of key, among them a
string of 510 one-byte characters (accepted, 512 bytes) against 511 (rejected,
513 bytes), 255 zero characters (accepted, 512 bytes, because each is escaped
to two) against 256 (rejected, 514 bytes), and 512 `true` parts (accepted, 512
bytes) against 513 (rejected, 513 bytes).

The boundary belongs to that call and not to the file format:

- `exportFileV2` exported the same stores without error, and `strictFromFile`
  read the results back, up to the ceilings in Table 12. A snapshot can
  therefore hold a key with a sort key longer than 512 bytes, and a reader
  must not assume otherwise.
- The limit did not apply to the stores that took their keys from a snapshot.
  Five `exportFileV2` files were tried, each holding one oversized key: sort
  keys of 513 and 2,002 bytes, a key of 4,096 parts, and keys of 1 MiB and
  4 MiB. A store opened from each with `fromFile` exported again through
  `exportFile` without error, both unchanged and after one further write, and
  so did a new store that had read each file with `importFile`. So
  `exportFile` was seen to fail on an oversized key when the store was filled
  by `put` or by `importJson`, and seen not to fail in those five cases of a
  store filled from a snapshot. No other snapshot was tried this way, and no
  other way of filling a store.
- `exportJson` is unaffected: a key of any size tried appears in a JSON
  update.

A JSON update can thus carry a key that its sender, if it was filled by
writes or by updates, could not have put in a snapshot through `exportFile`.

The JavaScript binding adds a limit of its own on integers, described under
[number classes](#number-classes).

### What was not established

- **Other tags and other spellings in a snapshot.** The public interface offers
  no way to make the package read a sort key of its caller's choosing, so it is
  not known what the package does with a tag outside Table 5, with a zero, an
  infinity or a NaN, or with string bytes that are not UTF-8. For the tested
  files, the [snapshot format](snapshot-format.md#what-the-package-does)
  records the response to an integer written in more bytes than it needs and
  to a float that holds a whole number in the integer range: both strict
  loaders rejected the two non-minimal integer fixtures, and all six loaders
  accepted the `3.0` float fixture ([E-SF27](evidence.md#e-sf27)). The package
  was never seen to write any of them.
- **Limits above the ceilings.** Whether a key of more than 4,096 parts, a
  string part of more than 1 MiB or a key of more than 4 MiB is accepted was
  not tried.
- **The snapshot container.** This section does not specify the framing of the
  key table: its index, its length directory, its run-length and compressed
  forms and its bitmaps. The [snapshot format](snapshot-format.md) specifies
  the container and the column encodings. Whether a third key column codec
  exists was not established; two were seen.
- **The float text between 2⁵³ and 2⁶³.** No float exists
  in that range of magnitudes, because every binary64 value there is a whole
  number in the integer range. The magnitude at which the package would switch
  a float from positional to exponent form therefore cannot be observed.
- **The conversion of a number token beyond the tokens tried.** The procedure
  under [reading a number token](#reading-a-number-token) reproduced the
  package on every token compared, but it was fitted to results, and the
  package's own rule was not seen. The longest token tried had 38,452
  characters and the longest exponent 60 digits.
- **Committed tests.** Nothing in this repository tests these rules, and the
  package that serves as their oracle is kept out of the checkout. Each rule
  rests on what its evidence row records, and the scripts on the evidence page
  repeat the main observations beside an unpacked copy of the package. No
  test is planned here: writing them falls to whoever implements a reader,
  which for Murder is its tuple-key work. The rules suit property tests over
  generated keys of the accepted part types. Three properties cover the
  codec: decoding the sort key of a key gives back that key; the unsigned
  bytewise order of two sort keys agrees with the part-by-part statement of
  the [total order](#total-order); and the byte range of a prefix holds
  exactly the keys whose leading parts are the parts of the prefix. Tables 6
  and 7 serve as fixed examples for the first two and Table 11 for the
  third. The number-token procedure was fitted to results, so its test is of
  another kind: run it over generated tokens against the published package,
  as the script of [E-TK16](evidence.md#e-tk16) does, with Table 8 and the
  three worked tokens as fixed examples.
- **Other versions.** Every statement here is about 0.5.0.

## Local write clock

This section gives the clock that a local `put`, `set` or `delete` receives,
in enough detail to compute it. It describes `@loro-dev/flock-wasm` 0.5.0
through its Node.js CommonJS entry point, and only the calls named here. It
was established by black-box observation: a probe called the published entry
point with public arguments and read public outputs, and nothing was taken
from the package's implementation ([E-W0](evidence.md#e-w0)). Each statement
is tagged with its basis:

- _Observed_: behaviour recorded by the probe.
- _Declared_: the published type declarations.
- _Documented_: the package documentation.

[What was not established about the clock](#what-was-not-established-about-the-clock)
lists the limits.

Throughout this section, a write that _receives_ a clock is one that stores a
new value or tombstone. Two kinds of call receive none: a write that would
[change nothing](#writes-that-change-nothing), and a write refused at the
[counter limit](#limits-of-the-counter-and-the-time). Statements about the
clock a write receives do not apply to those.

### Inputs

A local write's clock depends on three inputs and on nothing else that the
probe could detect.

- **The replica's highest clock**, written `(highTime, highCounter)`. It is
  the greatest `(physicalTime, logicalCounter)` pair among all the entries the
  replica stores, comparing `physicalTime` first and `logicalCounter` second.
  Every key counts, whoever wrote the entry, and a tombstone counts like a
  value. `peerId` plays no part. An empty replica starts at `(0, 0)`, so its
  first write receives `(0, 1)` when the offered time is 0 or less.
  _Observed_ ([E-W3](evidence.md#e-w3), [E-W7](evidence.md#e-w7),
  [E-W11](evidence.md#e-w11)).
- **The offered time.** This is the explicit timestamp when the caller passes
  one, and `Date.now()` otherwise. _Documented_ ([E-U3](evidence.md#e-u3)),
  _declared_ ([E-W14](evidence.md#e-w14)) and _observed_
  ([E-W1](evidence.md#e-w1)). When a timestamp is passed, the wall clock
  plays no part. None of the 206 recorded writes that passed a timestamp
  called `Date.now()`, and the same timestamp gave the same clock with the
  wall clock a minute ahead and a minute behind. _Observed_
  ([E-W2](evidence.md#e-w2)). A `put` or `delete` whose timestamp is `NaN`
  or an infinity throws a `TypeError`, and the replica's whole export is the
  same afterwards. The fractional part of a positive timestamp is discarded.
  _Observed_ ([E-W11](evidence.md#e-w11)). A timestamp below 0 is treated
  here as losing its fraction too. That is a convention, not an observation:
  no stored time is below 0 ([E-W10](evidence.md#e-w10),
  [E-W11](evidence.md#e-w11)), so every timestamp of 0 or less gives the same
  clock however it is rounded. A timestamp above 2^63 − 1 is treated as
  2^63 − 1: this is _inferred_ from the one such timestamp tried, 1e300,
  which was stored as 2^63 − 1 ([E-W11](evidence.md#e-w11)). In the rest of
  this section, _the offered time_ means the whole number that results, so a
  timestamp of 100.9 offers 100.
- **The replica's current peer id**, which becomes the clock's `peerId`.
  _Observed_ ([E-W3](evidence.md#e-w3)).

### The rule

1. If the offered time is greater than `highTime`, the clock is
   `(offered time, 0, peerId)`.
2. Otherwise the clock is `(highTime, highCounter + 1, peerId)`. If
   `highCounter` is already 2^63 − 1, the call throws and nothing
   changes.

The write is then stored with that clock, unless it would
[change nothing](#writes-that-change-nothing). _Observed_: all 254 writes the
probe recorded, and a seeded history of 4,000 further operations, match this
rule ([E-W13](evidence.md#e-w13)).

The same rule as steps, for an implementer:

```plaintext
offered := the explicit timestamp, or Date.now() when none is passed
if offered is not a finite number:
    fail with a TypeError, changing nothing
offered := the integer part of offered, capped at 2^63 - 1
(highTime, highCounter) := the greatest (physicalTime, logicalCounter)
                           among the stored entries, or (0, 0) if none

if offered > highTime:
    clock := (offered, 0, peerId)
else if highCounter = 2^63 - 1:
    fail, changing nothing
else:
    clock := (highTime, highCounter + 1, peerId)

if the write would change nothing:
    store nothing
else:
    store the entry under clock
```

Four properties follow from the rule.

- **The clock depends on the replica's highest clock overall, not only on the
  superseded entry.** With an unrelated key holding the replica's highest
  clock, a `put` at a time above the target key's `physicalTime` but below the
  unrelated key's takes the unrelated key's `physicalTime` and the next
  counter; raising the unrelated key's time raises the result, with the
  target and the write held fixed. A `put` to a key never written before
  behaves the same way. _Observed_ ([E-W3](evidence.md#e-w3)).
- **The clock is greater than every clock the replica stores**, so it is
  greater than the entry it supersedes. This is assumption A1, and more. A
  second replica that held the old row adopted a replacement and a tombstone
  that were each written with a lower timestamp. _Observed_
  ([E-W12](evidence.md#e-w12)).
- **An entry's `physicalTime` is not always the time its writer offered.** It
  is the greater of the offered time and `highTime`. A write offered at an
  accurate time, over a row from a device whose clock ran ten years ahead,
  was stored with the fast device's `physicalTime` and the next counter.
  _Observed_ ([E-W12](evidence.md#e-w12)).
- **Nothing beyond the stored entries was needed to predict a clock.** In
  every observed case the highest clock could be recovered from the entries
  alone. This is why an import raises it, a restart preserves it, and a write
  that stores nothing leaves it unchanged. Whether the package also keeps it
  as separate state could not be told apart from recomputing it. _Inferred_
  from the observations.

The rule matches the local-event rule of a hybrid logical clock
[[4]](references.md#ref-4): keep the larger of the physical time and the
clock's own time, and count upwards while the two are equal.

### Worked cases

In Table 13, `T` is 1,700,000,000,000 ms, `F` is `T` + 315,360,000,000 ms (ten
365-day years later), and the writer's peer id is `peer-a`. Each row is a
recorded case, or a set of them, in the
[probe results](probes/results-local-write-clock.json); the last column names
them. Where a row replaces an existing value, a `delete` of that value
receives the same clock as the `put`. A `delete` of a key that holds no value
[stores nothing](#writes-that-change-nothing).

| Situation | Highest clock before | Offered time | Clock received | Cases |
| --------- | -------------------- | ------------ | -------------- | ----- |
| No timestamp, wall clock ahead | `(T, 0)` | `T + 5` from the wall clock | `(T + 5, 0, peer-a)` | `W-AHEAD-PUT`, `W-AHEAD-DELETE` |
| No timestamp, wall clock equal | `(T, 0)` | `T` from the wall clock | `(T, 1, peer-a)` | `W-EQUAL-PUT`, `W-EQUAL-DELETE` |
| No timestamp, wall clock behind | `(T, 0)` | `T − 5` from the wall clock | `(T, 1, peer-a)` | `W-BEHIND-PUT`, `W-BEHIND-DELETE` |
| Explicit timestamp lower than the superseded entry's `physicalTime` | `(T, 0)`, held by the target | `T − 5` | `(T, 1, peer-a)` | `X-LOWER-…` |
| Explicit timestamp equal to it | `(T, 0)`, held by the target | `T` | `(T, 1, peer-a)` | `X-EQUAL-…` |
| Explicit timestamp higher than it | `(T, 0)`, held by the target | `T + 5` | `(T + 5, 0, peer-a)` | `X-HIGHER-…` |
| Explicit timestamp above the target's time, below an unrelated key's | `(T + 100, 0)`, held by the unrelated key; the target is at `(T, 0)` | `T + 50` | `(T + 100, 1, peer-a)` | `S-UNRELATED-100`, `S-UNRELATED-DELETE` |
| The same, with the unrelated key 100 ms later | `(T + 200, 0)`, held by the unrelated key; the target is at `(T, 0)` | `T + 50` | `(T + 200, 1, peer-a)` | `S-UNRELATED-200` |
| Several writes within one millisecond, to one key or to several | Empty replica | `T` each time | `(T, 0)`, `(T, 1)`, `(T, 2)` and so on, in call order | `B-SAME-KEY`, `B-DIFFERENT-KEYS` |
| Three writes in one commit | Empty replica | `T` each time | `(T, 0)`, `(T, 1)`, `(T, 2)`, in call order | `B-TXN`, `B-COMMIT` |
| After importing an entry with clock `(F, 2, peer-r)`, on any key | `(F, 2)` | `T` | `(F, 3, peer-a)`, then `(F, 4, peer-a)` | `I-JSON-UNRELATED`, `I-JSON-TARGET-PUT` |
| The same, once the wall clock passes `F` | `(F, 4)` | `F + 1` | `(F + 1, 0, peer-a)` | `I-TIME-PASSES` |
| After a restart, wall clock equal or behind | `(T, 2)`, read back from the saved replica | `T` or `T − 5` | `(T, 3, peer-a)` | `R-FILE-EQUAL`, `R-FILE-BEHIND` |
| After a restart, wall clock ahead | `(T, 2)`, read back from the saved replica | `T + 5` | `(T + 5, 0, peer-a)` | `R-FILE-AHEAD` |
| At the counter limit | `(T, 2^63 − 1)` | `T` or lower | None: the call throws and nothing changes | `O-COUNTER-2^63-1-…` |
| At the counter limit, time advancing | `(T, 2^63 − 1)` | `T + 1` | `(T + 1, 0, peer-a)` | `O-COUNTER-2^63-1-…` |

_Table 13: Worked local write clocks, each a recorded probe case._

### Several writes in one millisecond or one commit

Each write takes its clock when `put`, `set` or `delete` is called, from the
entries stored at that moment, so consecutive writes at one offered time count
upwards whether they touch one key or several. Grouping does not change this.
Inside `txn()`, and between `autoDebounceCommit()` and `commit()`, each entry
is readable with its final clock as soon as its call returns, and the commit
only delivers the pending events as one batch. A write in the middle of a
group whose offered time is above `highTime` starts the counter again at 0, as
the rule says; a wall clock that advances but stays at or below `highTime`
does not. _Observed_ ([E-W4](evidence.md#e-w4), [E-W7](evidence.md#e-w7)).

A `txn()` whose callback throws is the exception. Its writes are removed, the
highest clock falls back to what the remaining entries give, and the next
write is allocated from that. It can therefore receive a clock that was
already given out inside the failed transaction: in the recorded case, the
next write at the same offered time did. _Observed_
([E-W5](evidence.md#e-w5)). By the rule, a write offered above the remaining
`highTime` would instead receive its offered time and counter 0; that was not
probed after a failed transaction. The entries that held
those clocks no longer exist, so no two stored entries share a clock unless
one was copied out from inside the callback; that last case is _inferred_ and
was not probed. The type declaration says
the opposite about the data, that it is not rolled back
([E-W14](evidence.md#e-w14)). Lody stages multi-row changes with `commit()`,
not `txn()` ([E-P11](evidence.md#e-p11)), so this path is recorded for an
implementer's benefit and is not one Lody is known to take.

### After an import

`importJson`, `importFile` and `merge` add the other replica's entries to the
store, and so can raise the highest clock. The rule then applies unchanged, to
whatever the highest clock is at each write. When an imported entry far in the
future holds the replica's highest clock, a local write offered at or below
its `physicalTime` receives that time with the next counter, on the imported
key and on every other key, with or without an explicit timestamp. A write
offered above it receives the offered time and counter 0. An imported entry
below the replica's highest clock leaves the highest clock as it was. It can
still change the value a key holds, and so whether a later `put` or `delete`
of that key changes anything. The imported entry's peer id makes no
difference, even when it is the writer's own. An imported
entry at the same `physicalTime` with a higher counter raises the counter; one
at a lower `physicalTime` is ignored however large its counter. An entry that
an import hook refuses is not stored and has no effect. _Observed_
([E-W7](evidence.md#e-w7)).

### After a restart

A replica saved with `exportFile()` and reopened with `Flock.fromFile()` in a
fresh process continues from the highest clock among the saved entries. The
first write after the restart received the clock that the same write received
on the replica that was never closed. A saved tombstone counts. Reopening
under a different peer id, or with none (the package then generates one),
continues the same counter under the new id; so does `setPeerId()` on a live
replica. Reopening from a JSON export with `Flock.fromJson()` behaves the same
way. _Observed_ ([E-W8](evidence.md#e-w8), [E-W3](evidence.md#e-w3)).

Nothing here covers Lody's persistence layer: the restart is a saved replica
reopened in a new process, and whether a write survives a crash is a question
for [replication](replication.md#replica-bound-checkpoints).

### Limits of the counter and the time

- **The counter does not wrap at 32 bits.** With the highest counter seeded at
  2^31 − 1 and at 2^32 − 1, the next writes received the
  next integers. A counter above 2^32 survived a restart. _Observed_
  ([E-W9](evidence.md#e-w9)).
- **The largest counter is 2^63 − 1.** With the highest counter
  there, a write whose offered time is not above `highTime` throws an error
  that names a logical counter overflow, and stores nothing. It does not wrap,
  saturate, or advance the physical time by itself. The next write whose
  offered time is above `highTime` succeeds with counter 0. _Observed_
  ([E-W9](evidence.md#e-w9)).
- **The largest physical time is 2^63 − 1.** The larger timestamp tried,
  1e300, was stored as that value, and the next write counted upwards from
  it. _Observed_ ([E-W11](evidence.md#e-w11)). That every larger timestamp is
  treated alike is _inferred_.
- **Clock text outside those ranges cannot be imported.** A JSON import of a
  counter or physical time of 2^63 or more, a negative one, or a
  fractional one is refused. This shows what an import accepts, not how the
  allocator overflows; the allocator's limit is the item above. _Observed_
  ([E-W10](evidence.md#e-w10)).
- **Reading is narrower than writing.** `getEntry()` returns the clock as
  JavaScript numbers ([E-W14](evidence.md#e-w14)), and throws for an entry
  whose `physicalTime` or `logicalCounter` is 2^53 or more. The
  write itself succeeds, and `exportJson()` gives the clock as exact text.
  _Observed_ ([E-W9](evidence.md#e-w9), [E-W11](evidence.md#e-w11)).

Counter values were seeded through a JSON import, because reaching them by
writing is not feasible. The seeds were read back before each write, and the
seed's peer id made no difference.

### Writes that change nothing

Three writes store nothing and leave the highest clock as it was. They take
no clock: the next write is allocated exactly as if they had not been made.
They are:

- a `delete` of a key that was never written;
- a `delete` of a key that already holds a tombstone;
- a `put` or `set` of a value equal to the one the key holds. Equality is
  structural: an object with its keys in another order is equal. It applies
  whoever wrote the stored entry, and whatever timestamp is passed.

A `put` over a tombstone is an ordinary write. _Observed_
([E-W6](evidence.md#e-w6)); the declarations describe the first and third as
skipped ([E-W14](evidence.md#e-w14)).

The clock is worked out before this check, which shows in one place only: at
the counter limit, a write that would change nothing throws like any other
write offered at or below `highTime`. _Observed_ ([E-W9](evidence.md#e-w9)).

### What was not established about the clock

- **Other releases and builds.** Only release 0.5.0 was run, through the
  Node.js CommonJS entry point, on Node.js 22 and 24. The bundler and browser
  entry points were not run. Lody's mobile apps depend on release 0.4.3
  ([E-W15](evidence.md#e-w15)), which was not run, so the rule is not
  established for writes made by those clients.
- **Other write calls.** `putWithMeta`, `putMvr` and the hook-taking forms of
  `put` were not recorded. Metadata was always empty, so whether a change of
  metadata alone counts as a change is not recorded either.
- **Whether the highest clock is stored or recomputed.** The two could not be
  told apart, and no case needed more than the stored entries.
- **Rounding of negative fractions.** Every timestamp below 1 leaves an empty
  replica at physical time 0, so truncation and rounding down could not be
  told apart there. The choice cannot change a clock, because no offered time
  of 0 or less exceeds a `highTime`.
- **A non-finite timestamp passed to `set`.** Only `put` and `delete` were
  tried with `NaN` and the infinities.
- **Lody's own write path.** The probe wrote to a bare Flock. `loro-repo`, the
  Streams transport and the daemon were not involved.
- **Concurrency inside one replica.** Every call was synchronous and made from
  one thread.

## Clock representation and ordering

This section specifies a Flock clock closely enough for an independent reader
to validate a clock read from a JSON update and to order any two clocks. It
describes `@loro-dev/flock-wasm` 0.5.0, the version Lody pins
([E-U0](evidence.md#e-u0)).

Every statement here was established in one of three ways, and its citation
says which: **observed** behaviour of the published package, called through its
public interface with synthetic inputs; a **type declaration** shipped in the
package; or the package's **documentation**. No implementation file was read.
The [evidence index](evidence.md#clocks) records the inputs, the outputs and a
script that repeats the central cases. The scope is the clock string of a JSON
update, which is the form an update takes on the stream
([what is appended](replication.md#what-is-appended)). The bundle that carries
the string is specified under
[JSON update bundles](replication.md#json-update-bundles), whose
[clock text](replication.md#clock-text) subsection states these rules in
brief; this section gives them in full. The clock a replica gives its own
writes is specified under [local write clock](#local-write-clock);
[local clock assignment](#local-clock-assignment) below relates the two. How a
binary snapshot lays out a clock was not examined.

### The parts of a clock

A clock has three parts. Table 14 gives the type and range of each.

| Part | Type | Accepted |
| ---- | ---- | -------- |
| `physicalTime` | Integer | Every value from `0` to `9223372036854775807` (2⁶³ − 1), inclusive |
| `logicalCounter` | Integer | Every value from `0` to `9223372036854775807` (2⁶³ − 1), inclusive |
| `peerId` | Unicode string | Every string whose UTF-8 encoding is from 0 to 127 bytes long, inclusive |

_Table 14: The parts of a clock, with what the published package accepts for
each. The bound on a peer identifier is a length; which of two identifiers is
the greater is a separate matter, covered under
[ordering two clocks](#ordering-two-clocks)._

Sources: [E-CL4](evidence.md#e-cl4), [E-CL6](evidence.md#e-cl6), both observed.

The bounds in Table 14 are observed: each number was accepted at `0` and at
2⁶³ − 1 and refused at 2⁶³, and a peer identifier was accepted at 0 and at 127
bytes and refused at 128. That _every_ value between the bounds is accepted is
an inference. It rests on the values sampled inside each range, and on 1,390
generated clock strings that the rule accepted and the package accepted too
([E-CL16](evidence.md#e-cl16), observed); no finite set of probes can
establish it outright. The same holds for the grammar in the next subsection,
which states the simplest rule that fits every string tried.

Each number is a whole number in the non-negative half of a signed 64-bit
integer. The two numbers have the same range, and each was accepted at both
ends of it independently of the other. A reader can hold each in an unsigned
64-bit integer, provided it refuses a value above 2⁶³ − 1.

The documentation calls `physicalTime` a wall-clock time in milliseconds and
`logicalCounter` a counter that breaks ties ([E-CL2](evidence.md#e-cl2),
documentation). Nothing ties an accepted `physicalTime` to the present: `0`
and 2⁶³ − 1 were both accepted ([E-CL4](evidence.md#e-cl4), observed).

The type declarations give both numbers the JavaScript type `number` and the
peer identifier the type `string` ([E-CL1](evidence.md#e-cl1), type
declaration). A JavaScript `number` tells every whole number from its
neighbours only up to 2⁵³ − 1, which is `9007199254740991`, the greatest _safe
integer_. Above that, some whole numbers can still be held exactly, 2⁵³ among
them, but others cannot: 2⁵³ + 1 becomes 2⁵³. The package stores values above
the safe range exactly and orders them exactly, but does not hand them back as
numbers: for an entry with either part above 2⁵³ − 1, including 2⁵³ itself,
`getEntry()`, `version()` and `inclusiveVersion()` each threw an error, while
`exportJson()` and the `raw` record of `scan()` still returned the exact digits
in the clock string ([E-CL5](evidence.md#e-cl5), observed). A reader must
therefore treat the clock string as the authoritative form, and must not parse
either number into a floating-point value.

### The clock string

In a JSON update each entry is a record whose member `c` holds the clock as
one string ([E-CL1](evidence.md#e-cl1), type declaration;
[E-CL2](evidence.md#e-cl2), documentation):

```plaintext
physicalTime,logicalCounter,peerId
```

A reader validates and decodes a clock string in four steps. Every step is
observed behaviour ([E-CL3](evidence.md#e-cl3), [E-CL4](evidence.md#e-cl4),
[E-CL6](evidence.md#e-cl6)).

1. Require `c` to be a JSON string. A number, `null`, a boolean, an array, an
   object and a missing member were each refused.
2. Split the string at its first two commas. The text before the first comma
   is `physicalTime`, the text between the first and second is
   `logicalCounter`, and everything after the second is `peerId`. A string
   with fewer than two commas is refused. Later commas belong to the peer
   identifier, so `1,2,a,b` has the peer identifier `a,b`.
3. Read each number with the grammar below, then require its value to be at
   most 2⁶³ − 1.
4. Require the peer identifier to be at most 127 bytes long in UTF-8. It may be
   empty. If the JSON text spelt the identifier with an escape for an unpaired
   surrogate, replace each such surrogate with U+FFFD before measuring; see
   [unpaired surrogates](#peer-identifiers).

For screen readers: the following grammar, in the notation of
[RFC 5234](https://www.rfc-editor.org/rfc/rfc5234), says that a number is
either an optional plus sign followed by one or more ASCII digits, or a minus
sign followed by one or more zeros.

```plaintext
number = [ "+" ] 1*DIGIT / "-" 1*"0"
DIGIT  = %x30-39
```

The grammar admits three spellings that the package never writes itself: a
leading plus sign, leading zeros, and a negative zero. Each is read as the
plain value, and the package writes every clock back in one canonical form: no
sign and no leading zeros. Two spellings of one value are the same clock: an
entry sent as `+07,003,p` tied with a resident entry at `7,3,p`
([E-CL10](evidence.md#e-cl10), observed). No clock string that the package
produced contained a sign or a leading zero, so a reader that refuses the three
spellings is stricter than the package but loses nothing the package writes.
The minus sign is accepted before zero alone: the brief statement in the
bundle reference, that a minus sign in a number is refused, holds for every
value but zero. So does the remark under
[limits of the counter and the time](#limits-of-the-counter-and-the-time)
that a negative counter or time cannot be imported.

Nothing else is a number. In particular, the package refused each of these in
either numeric position: a negative value other than zero, a fraction
(including `1.0`), an exponent, a hexadecimal prefix, a digit separator,
leading or trailing white space, an empty field, the words `NaN` and
`Infinity`, and decimal digits from outside ASCII such as U+0661 and U+FF11.

| Clock string | Result | Read as |
| ------------ | ------ | ------- |
| `0,0,` | Accepted | Time `0`, counter `0`, empty peer identifier |
| `9223372036854775807,9223372036854775807,p` | Accepted | Both numbers at their greatest value |
| `1,2,a,b` | Accepted | Peer identifier `a,b` |
| `1,2,,` | Accepted | Peer identifier `,` |
| `1,2, a` followed by a space | Accepted | Peer identifier of three characters: space, `a`, space |
| `+5,007,p` | Accepted | `5,7,p` |
| `-0,0,p` and `-00,0,p` | Accepted | `0,0,p` |
| `00000000000000000000000000000007,0,p` | Accepted | `7,0,p` |
| `9223372036854775808,0,p` | Refused | Above the greatest value |
| `0,18446744073709551615,p` | Refused | Above the greatest value |
| `-1,0,p` | Refused | Negative |
| `1.5,0,p`, `1.0,0,p` and `1e3,0,p` | Refused | Not a whole number in decimal digits |
| `1 ,2,a` and `1, 2,a` | Refused | White space in a number |
| `,,` | Refused | Empty numbers |
| `0,0` | Refused | Fewer than two commas |
| `1,2,` followed by 128 bytes | Refused | Peer identifier too long |

_Table 15: Clock strings given to the published package in a JSON update, and
how it read them._

Sources: [E-CL3](evidence.md#e-cl3), [E-CL4](evidence.md#e-cl4),
[E-CL6](evidence.md#e-cl6), all observed.

The package reports a bad number or a missing comma as an invalid clock string
and an over-long peer identifier as an invalid peer identifier. In the three
cases tried, a bundle holding one invalid clock beside a valid entry was
refused as a whole: no entry was applied and no event was delivered
([E-CL15](evidence.md#e-cl15), observed). `importJson`, `importJsonStr` and
`Flock.fromJson` gave the same result for every clock string tried on all
three.

### Peer identifiers

A peer identifier is a string of Unicode scalar values whose UTF-8 encoding is
at most 127 bytes long ([E-CL1](evidence.md#e-cl1), type declaration;
[E-CL2](evidence.md#e-cl2), documentation; [E-CL6](evidence.md#e-cl6),
observed). The limit counts bytes, not characters: Table 16 shows the boundary
for characters of one, two and four bytes.

| Peer identifier | UTF-8 bytes | UTF-16 code units | Result |
| --------------- | ----------- | ----------------- | ------ |
| The empty string | 0 | 0 | Accepted |
| `a` repeated 127 times | 127 | 127 | Accepted |
| `a` repeated 128 times | 128 | 128 | Refused |
| U+00E9 repeated 63 times, then `a` | 127 | 64 | Accepted |
| U+00E9 repeated 64 times | 128 | 64 | Refused |
| U+1F600 repeated 31 times, then `aaa` | 127 | 65 | Accepted |
| U+1F600 repeated 32 times | 128 | 64 | Refused |

_Table 16: Peer identifiers at the length limit. Each gave the same result as a
constructor argument, in `setPeerId`, in `Flock.fromJson` and inside an
imported clock string._

Source: [E-CL6](evidence.md#e-cl6), observed.

**Permitted characters.** No alphabet narrower than "any Unicode scalar value"
was observed. An identifier containing commas, spaces, U+0000, a line feed, a
tab, U+007F, upper-case letters, a combining mark or a character outside the
Basic Multilingual Plane was accepted and came back unchanged
([E-CL6](evidence.md#e-cl6), observed). The package does not fold case and does
not normalize: `ABC` and `abc` are different peers, and so are U+00E9 and the
pair `e`, U+0301 that renders identically.

**Unpaired surrogates.** A JavaScript string may hold a surrogate code unit
with no partner, which no UTF-8 string can. The package replaced each such
unit with U+FFFD wherever an identifier entered it, so `a`, U+D800, `b` became
`a`, U+FFFD, `b` ([E-CL6](evidence.md#e-cl6), observed). A stored peer
identifier is therefore always valid Unicode.

A reader of JSON text can still meet the case, because JSON can spell a lone
surrogate with an escape, as in `"c": "1,2,a\ud800b"`, in text that is itself
valid UTF-8. Given such text through `importJsonStr`, the package accepted the
clock and stored the identifier with U+FFFD in place of the surrogate. It did
the same for a lone low surrogate, and replaced each of two surrogates in the
wrong order separately; an escaped pair in the right order was read as the one
character it encodes ([E-CL17](evidence.md#e-cl17), observed). Three
consequences follow for a reader that is to agree with the package:

- It must not refuse the payload. A JSON parser that rejects an unpaired
  surrogate escape, as some do by default, refuses a clock the package accepts.
- It must apply the length limit after the replacement. U+FFFD is three bytes
  in UTF-8: 124 `a` characters and one lone surrogate made 127 bytes and were
  accepted; 125 and one made 128 and were refused.
- It must compare the replaced identifier as U+FFFD, bytes `EF BF BD`. A clock
  whose peer was sent as a lone U+D800 tied with a clock whose peer was sent as
  U+FFFD, lost to the peer U+FFFE and beat the peer U+FFFC.

A lone surrogate in either numeric position made the clock string invalid
([E-CL17](evidence.md#e-cl17), observed).

**How an identifier is supplied.** The caller may pass one to the constructor
or to `Flock.fromFile`, must pass one to `Flock.fromJson`, and may change it
later with `setPeerId`; later local writes carry the new identifier
([E-CL1](evidence.md#e-cl1), type declaration; [E-CL2](evidence.md#e-cl2),
documentation). A number, `null`, a boolean or an object in place of the
string was refused with a `TypeError` ([E-CL6](evidence.md#e-cl6), observed).

**How an identifier is generated.** When the caller passes none, the
documentation says the package generates 64 hexadecimal characters at random
([E-CL2](evidence.md#e-cl2), documentation). Forty identifiers generated this
way were 40 different strings, each of exactly 64 characters from `0`–`9` and
`a`–`f` ([E-CL7](evidence.md#e-cl7), observed). The generator, and any
guarantee that two replicas never draw one identifier, were not established.
A generated identifier is not special once issued: it is compared like any
other.

### Ordering two clocks

To order clocks `A` and `B`, a reader applies three comparisons in turn and
stops at the first that finds a difference.

1. Compare `physicalTime` as integers. The greater is the greater clock.
2. Compare `logicalCounter` as integers. The greater is the greater clock.
3. Compare the UTF-8 encodings of the two peer identifiers byte by byte, each
   byte as an unsigned value from 0 to 255. At the first position where the
   bytes differ, the identifier with the greater byte is the greater clock. If
   one encoding ends first and matches the other up to that point, the longer
   identifier is the greater clock.

If no comparison finds a difference, the clocks are equal. The greater clock
wins the key, whether its entry is a value or a tombstone
([E-CL8](evidence.md#e-cl8), [E-CL9](evidence.md#e-cl9), observed).

The first two comparisons are exact at any size and are numeric, not textual.
`9007199254740993` beat `9007199254740992` in both numeric positions, although
the two become the same JavaScript `number`; `10` beat `9`, although `9` sorts
later as text ([E-CL8](evidence.md#e-cl8), observed). The peer identifier is
never read as a number: the peer `9` beat the peer `10`
([E-CL9](evidence.md#e-cl9), observed).

#### What the peer comparison compares

"Lexicographic" could mean three things for a string: comparing UTF-8 bytes,
comparing Unicode code points, or comparing UTF-16 code units, which is what
the JavaScript `<` operator does. The first two always agree, because UTF-8
was designed so that byte order and code point order coincide. UTF-16 order
differs from both in one situation: a character at or above U+10000 is written
in UTF-16 as two surrogates, each between `D800` and `DFFF`, so it sorts
_below_ every character from U+E000 to U+FFFF, although its code point is
greater.

Table 17 shows the case that separates them. The published package chose the
peer U+10000 over the peer U+E000, in both arrival orders and through three
import paths ([E-CL9](evidence.md#e-cl9), observed). That is the UTF-8 and
code point answer, and the opposite of the UTF-16 answer.

| Encoding | U+E000 | U+10000 | Greater in this encoding |
| -------- | ------ | ------- | ------------------------ |
| UTF-8 bytes | `EE 80 80` | `F0 90 80 80` | U+10000 |
| Code points | `E000` | `10000` | U+10000 |
| UTF-16 code units | `E000` | `D800 DC00` | U+E000 |

_Table 17: Two peer identifiers of one character each, in three encodings. The
published package treats U+10000 as the greater._

A reader must therefore compare UTF-8 bytes or, equivalently, code points. In
Rust, the built-in ordering of `str` and of byte slices both give this order.
An implementation in a language whose strings are UTF-16, such as JavaScript,
Java or C#, must not use its native string comparison. Whether the package
itself compares bytes or code points could not be established and does not
matter: every stored identifier is valid Unicode, and on valid Unicode the two
orders are the same.

#### Examples at each level

Table 18 gives pairs of clocks, the comparison that decides each pair, and the
winner. Every row was observed with the two entries arriving in both orders,
and through `importJson`, `merge` and `importFile`. For every row but the last,
all six runs left the same entry.

| Clock A | Clock B | Decided by | Winner | Why |
| ------- | ------- | ---------- | ------ | --- |
| `2,0,a` | `1,9,z` | `physicalTime` | A | 2 > 1; the later parts are not consulted |
| `10,0,a` | `9,0,z` | `physicalTime` | A | Numeric: 10 > 9 |
| `9007199254740993,0,a` | `9007199254740992,9,z` | `physicalTime` | A | Exact above 2⁵³ |
| `9223372036854775807,0,a` | `9223372036854775806,9,z` | `physicalTime` | A | The greatest value beats its predecessor |
| `1,2,a` | `1,1,z` | `logicalCounter` | A | Times tie; 2 > 1 |
| `1,10,a` | `1,9,z` | `logicalCounter` | A | Numeric: 10 > 9 |
| `1,9007199254740993,a` | `1,9007199254740992,z` | `logicalCounter` | A | Exact above 2⁵³ |
| `1,9223372036854775807,a` | `1,9223372036854775806,z` | `logicalCounter` | A | The greatest value beats its predecessor |
| `1,1,a` | `1,1,b` | `peerId` | B | Byte `62` > `61` |
| `1,1,a` | `1,1,ab` | `peerId` | B | A is a prefix of B, so the longer wins |
| `1,1,` | `1,1,a` | `peerId` | B | The empty identifier is the least of all |
| `1,1,` | `1,1,` then U+0000 | `peerId` | B | Even one zero byte is longer than nothing |
| `1,1,B` | `1,1,a` | `peerId` | B | Byte `61` > `42`: upper case sorts first |
| `1,1,10` | `1,1,9` | `peerId` | B | Byte `39` > `31`: not read as a number |
| `1,1,a,b` | `1,1,a` | `peerId` | A | The comma is part of the identifier |
| `1,1,ab` | `1,1,a,b` | `peerId` | A | Byte `62` > `2C` |
| `1,1,z` | `1,1,` then U+00E9 | `peerId` | B | Byte `C3` > `7A` |
| `1,1,` then U+007F | `1,1,` then U+0080 | `peerId` | B | Byte `C2` > `7F` |
| `1,1,` then U+00E9 | `1,1,e` then U+0301 | `peerId` | A | Byte `C3` > `65`: no normalization |
| `1,1,` then U+E000 | `1,1,` then U+10000 | `peerId` | B | Byte `F0` > `EE`; UTF-16 order says A |
| `1,1,` then U+FFFF | `1,1,` then U+10000 | `peerId` | B | Byte `F0` > `EF`; UTF-16 order says A |
| `7,3,p` | `7,3,p` | Nothing | Neither | Equal clocks; see below |

_Table 18: Pairs of clocks and the winner the published package chose._

Sources: [E-CL8](evidence.md#e-cl8), [E-CL9](evidence.md#e-cl9),
[E-CL10](evidence.md#e-cl10), all observed.

As a check that these rules are sufficient, a validator and a comparator
written from this section alone were run against the package on 4,000 generated
clock strings, 4,000 pairs of valid clocks, and 4,000 further pairs that the
peer identifier decides. They agreed with it on every one. Twelve copies of
the check, each with one rule deliberately changed, all failed
([E-CL16](evidence.md#e-cl16), observed).

The script for that check is not a committed test, and nothing in this
repository can re-run it: it calls the published package, which is kept out
of the checkout. The
[evidence](evidence.md#how-the-clock-observations-were-made) gives the whole
script, its fixed seed and the output to expect, so a reader who installs the
package as described there can repeat the same 12,000 cases.

An implementation of a clock validator and comparator should carry its own
tests, and both suit a property test, with a library such as Hypothesis,
proptest or fast-check. Two input spaces matter:

- **Clock strings.** Generate each number across the whole range, from `0` to
  `9223372036854775807`, weighted towards `0`, `9007199254740991`,
  `9007199254740992`, the greatest value and the first value above it, in
  every spelling of the grammar and in the refused forms of Table 15. Generate
  peer identifiers of 0 to 127 UTF-8 bytes and of 128 bytes and more, drawn
  from characters of one, two, three and four bytes, with commas and with
  unpaired surrogates. Check that the validator accepts exactly the strings
  the [clock string](#the-clock-string) steps accept, and that an accepted
  string yields the canonical form.
- **Pairs of valid clocks.** Check that the comparator agrees with the three
  steps of [ordering two clocks](#ordering-two-clocks): that it compares peer
  identifiers as UTF-8 bytes, not UTF-16 code units; that it is a total
  order, so exactly one of two unequal clocks wins and the answer does not
  depend on the order of the arguments; and that two clocks compare equal
  only when all three parts match after decoding, as
  [equal clocks on one key](#equal-clocks-on-one-key) requires.

The rows of Tables 15 to 18 serve as fixed examples beside the properties, as
do the cases of [E-CL8](evidence.md#e-cl8), [E-CL9](evidence.md#e-cl9),
[E-CL10](evidence.md#e-cl10), [E-CL11](evidence.md#e-cl11),
[E-CL12](evidence.md#e-cl12), [E-CL13](evidence.md#e-cl13),
[E-CL14](evidence.md#e-cl14), [E-CL15](evidence.md#e-cl15) and
[E-CL16](evidence.md#e-cl16).

A tombstone takes part in the same comparison. A tombstone at `2,0,a` replaced
a value at `1,0,a`, a value at `2,0,a` replaced a tombstone at `1,0,a`, and a
value at `1,1,b` replaced a tombstone at `1,1,a`
([E-CL8](evidence.md#e-cl8), [E-CL9](evidence.md#e-cl9), observed).

### Equal clocks on one key

Two entries for one key have equal clocks when all three parts are equal. What
a reader observes then depends on whether the rest of the entry matches
([E-CL10](evidence.md#e-cl10), observed).

- **The entries are identical.** Nothing changes, no event is delivered and no
  error is raised. This is the ordinary case of an update arriving twice.
- **The entries differ.** The replica keeps the entry it already holds and
  discards the arrival. No error is raised and no event is delivered. The
  package does not treat this as an error on any path tried: `importJson`,
  `merge` and `importFile` all returned normally, both for two different
  values and for a value and a tombstone. Two entries with one value and
  different metadata, tried through `importJson` only, behaved the same way.

Because the resident entry stays, the outcome depends on arrival order. One
replica given data `A` then data `B` at clock `7,3,p` held `A`; another given
`B` then `A` held `B`. The disagreement does not heal by synchronization.
After three rounds of merging in both directions each replica still held its
own data. Their version vectors were equal, so an export from one of them of
everything newer than the other's version vector was empty. A later write to
the key with a greater clock, once merged, replaced both and ended the
disagreement.

Arrival order here means the order of separate imports or merges. Inside one
JSON update, two member names can name one key
([keys in a JSON update](#keys-in-a-json-update)). One bundle that held `[1]`
and `[1.0]` with equal clocks and different values imported without error and
kept the value of the `[1.0]` member ([E-TK8](evidence.md#e-tk8), observed).
In each of ten such pairs tried in both member orders, the member kept was
the same whichever came first ([E-TK13](evidence.md#e-tk13), observed). Those
ten pairs are all that was tried.

This is the failure the convergence argument excludes by assumption: a peer
that issues one clock for two different writes to a key breaks it. Local
writes through the package did not do so in any case tried
([local clock assignment](#local-clock-assignment)). The remaining sources of
equal clocks with different data are ones the package does not prevent. Two
new replicas that were both given the peer identifier `p`, and each wrote one
key at time `5`, both issued `5,0,p`, and each still held its own data after
merging in both directions ([E-CL10](evidence.md#e-cl10), observed). A payload
assembled by other software is another such source.

### One clock on two keys

A clock identifies one write to one key. Local writes never gave two keys the
same clock: five `put` calls on five keys with one timestamp took counters `0`
to `4` ([E-CL12](evidence.md#e-cl12), observed). Two keys may share
`physicalTime` and `logicalCounter` when their peer identifiers differ, because
those are different clocks; both entries were kept unchanged
([E-CL11](evidence.md#e-cl11), observed).

A payload may nonetheless carry one whole clock on two keys. The package
accepted it without an error but did not keep the same clock twice. The entry
that arrived second kept its data and was moved to the next unused counter for
that time and peer ([E-CL11](evidence.md#e-cl11), observed):

- With key `a` at `7,3,p` resident, key `b` arriving at `7,3,p` was stored at
  `7,4,p`. With the arrivals reversed, `b` kept `7,3,p` and `a` was stored at
  `7,4,p`.
- A counter already in use was skipped: with `7,4,p` held by a third key, the
  arrival was stored at `7,5,p`. An entry at `7,4,q` did not block `7,4,p`.
- The moved entry is exported, and counted in the version vector, under its new
  clock, which its supposed writer never issued.
- At the greatest counter there is no next value. A second key arriving at
  `7,9223372036854775807,p` raised an error. When both keys arrived in one
  bundle, the first was stored, the others were not, including a valid third
  entry, and no event was delivered for the stored entry.

Two replicas that receive the keys in opposite orders therefore hold different
clocks for the same data. Whether further merging brings them together depended
on the order of the merges. When `X` merged `Y` and then `Y` merged `X`, both
settled at once on `a` at `7,5,p` and `b` at `7,4,p`. When `Y` merged `X` first,
each merge moved both entries on again, and after four rounds the counters had
reached `7,12,p` without the replicas agreeing.

A reader should treat one clock on two keys as a malformed history. The
package's repair is not a rule a second implementation can reproduce from this
description: which key keeps the clock within one bundle, and whether repeated
merging always settles, were not established.

### Local clock assignment

This subsection concerns the clock a replica gives its own writes. It matters
to a reader in two ways: it shows which clocks a well-behaved peer can
produce, and it is where the numeric limits bite. The rule itself is specified
under [local write clock](#local-write-clock), from a separate and larger set
of probes. The cases below were probed independently for this section. They
agree with that rule, and add the treatment of some timestamps it does not
list.

**The timestamp argument.** `put` and `delete` take an optional `now`, a
JavaScript `number` ([E-CL1](evidence.md#e-cl1), type declaration). Unlike a
clock string, it is not validated against the range of `physicalTime`: a
timestamp outside the range is still accepted. Table 19 gives the clock a new
replica with peer `local` gave a `put` at each timestamp tried, and the whole
number that, offered as the time, gives that clock under the rule.

| `now` | Clock the write received | Equivalent time |
| ----- | ------------------------ | --------------- |
| Omitted, `undefined` or `null` | The wall-clock time, counter `0` | The current time in milliseconds |
| `0` | `0,1,local` | `0` |
| `1` | `1,0,local` | `1` |
| `1.9` | `1,0,local` | `1` |
| `0.5`, `-0.5`, `-1`, `-1000` | `0,1,local` | `0`, or any time below it |
| `9007199254740992` | `9007199254740992,0,local` | `9007199254740992` |
| `2 ** 63`, `1e20`, `1e300` | `9223372036854775807,0,local` | `9223372036854775807` |
| `NaN`, `Infinity`, `-Infinity` | None: a `TypeError`, and nothing stored | None |
| The string `"5"` | None: a `TypeError`, and nothing stored | None |

_Table 19: Timestamps passed to `put` on a new replica of the published
package, with the clock each write received._

The second column is observed. The third is a reading of it, not an
observation of a conversion inside the package. For `1.9` and for the values
above the range the reading is forced: the clock holds the whole number below
`1.9`, and the greatest value. For `0.5` and the negative timestamps it is not.
A new replica gives every offered time of `0` or less the same clock, so
dropping a fraction, rounding down and raising a negative number to zero
cannot be told apart, and a negative timestamp never exceeds a replica's
highest time. Table 19 therefore gives `0`, or any time below it. The local
write clock section adopts a convention of its own for these timestamps, that
a negative one loses its fraction, and so becomes zero or remains negative
([inputs](#inputs)); it predicts the same clocks, because no stored time is
below `0`. A `delete` given the same timestamps agreed with the same readings.

Source: [E-CL12](evidence.md#e-cl12), observed.

**The clock assigned.** Every observation made here agrees with
[the rule](#the-rule) of the local write clock section. In this section's
terms, let the replica's _high-water mark_ be the greatest pair of
`physicalTime` and `logicalCounter` among the clocks it holds, from any peer,
taking a new replica to hold `0,0`; that section calls it the replica's highest
clock. The rule gives the clock of a write that stores an entry. A write that
would [change nothing](#writes-that-change-nothing) receives no clock, and nor
does one refused at the
[counter limit](#limits-of-the-counter-and-the-time). For a write that stores
an entry, offered at time `t`:

- if `t` is greater than the mark's time, the clock is `t`, counter `0`;
- otherwise the clock is the mark's time with the mark's counter plus one.

The peer identifier is the replica's own. On a new replica, writes at times
`1000`, `1000`, `500`, `1000`, `1001`, `1001` and `0` took the clocks `1000,0`,
`1000,1`, `1000,2`, `1000,3`, `1001,0`, `1001,1` and `1001,2`. After importing
an entry at `5000,7,zed`, two writes at time `1000` took `5000,8` and `5000,9`.
The first write of a new replica at time `0` took `0,1`, so a local write did
not produce the clock `0,0` in any case tried, although a payload may carry it
([E-CL12](evidence.md#e-cl12), observed). These few cases would not establish
the rule alone. The local write clock section rests it on 254 recorded writes
and a seeded history of 4,000 further operations, all of which it predicted
([E-W13](evidence.md#e-w13), observed).

A local write that stored an entry thus took a clock above every clock the
replica held.
That observed rule is stronger than assumption A1, which asks only for a clock
above the entry the write supersedes. The observed rule implies A1, and it
also keeps a peer from issuing one clock for two entries it holds. A1 alone
does not: it says nothing about a write to a key that holds no entry. One
recorded case gave a clock out a second time: after a `txn()` whose callback
threw, the next write received a clock that a write inside the failed
transaction had been given. The entries written inside it had been removed
([E-W5](evidence.md#e-w5), observed), so the replica still held no two entries
with one clock.

**At the greatest counter.** When the mark's counter is
`9223372036854775807` and the write's time does not exceed the mark's time,
there is no next counter. `put` and `delete` then raised an error, changed
nothing and delivered no event. A write with a later time succeeded with
counter `0` ([E-CL13](evidence.md#e-cl13), observed). The package fails the
write; it does not wrap the counter round or reuse a clock.

**At the greatest time.** With the mark at `9223372036854775807,5`, the next
write took counter `6`. With both parts at their greatest value,
every local write tried failed, and no timestamp can exceed the mark because
`now` is capped at the same value. This held when the entry at the mark came
from another peer ([E-CL13](evidence.md#e-cl13), observed). One accepted entry
at `9223372036854775807,9223372036854775807` therefore stops local writes on
every replica that merges it, for as long as the tested behaviour holds. A
valid clock is not necessarily a harmless one, and a reader that also writes
may want a tighter bound on the clocks it accepts than the package applies.

### Snapshots

A binary snapshot was checked only through the public round trip. A store
held five entries: at `9223372036854775807,9223372036854775807,p`; at `0,0,`
with the empty peer identifier; at `9007199254740993,1,` with the peer U+10000;
and at `1,1,` and `1,2,` with two peer identifiers of 127 bytes, one of `a`
repeated and one mostly of four-byte characters. It was written with
`exportFile()` and read with `Flock.fromFile()`, and the copy exported the same
five clock strings ([E-CL14](evidence.md#e-cl14), observed). The snapshot
format therefore carried both numbers at each end of their range, one number
above 2⁵³, and peer identifiers of the least and the greatest length. That it
carries every clock between those is an inference from the five. Its layout is
outside this section.

### What was not established about clocks

- **Whether the package compares peer identifiers as bytes or as code
  points.** The two orders are identical on valid Unicode, and no public call
  was found that stores an identifier that is not valid Unicode.
- **How a default peer identifier is generated**, and what guarantees its
  uniqueness. Only its shape and the documentation's description are known.
- **The general rule for a clock reused on two keys**: the order in which the
  entries of one bundle are taken, whether the repair always terminates across
  replicas, and what state an error leaves beyond the cases in
  [one clock on two keys](#one-clock-on-two-keys).
- **Whether a refused bundle is always refused as a whole.** It was in three
  cases of an invalid clock string; the duplicate at the greatest counter left
  an earlier entry in place.
- **The rule for a local clock beyond the writes recorded.** The rule fits
  every write tried here and every write recorded under
  [local write clock](#local-write-clock); it was fitted to observations and
  not derived from a specification. That section lists what was not
  established about it.
- **That every value within the stated ranges is accepted.** The bounds were
  observed at both ends; the interior was sampled, not exhausted.
- **How a clock is laid out in a binary snapshot or an encoded version
  vector**, and whether the binary import paths validate raw bytes as the JSON
  path validates text. Only round trips of valid clocks were tried.
- **Other versions and builds.** Every observation used version 0.5.0 under
  Node.js. The package's Node.js and bundler entry points gave identical
  results; its browser build was not run.
- **`putMvr` and `putWithMeta` with hooks.** Their clocks were not probed.
  Transactions were not probed for this section; the local write clock
  section records them.
