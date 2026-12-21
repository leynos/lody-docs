# Replication and persistence

Every replica of a Machine Flock holds the whole document and can write to it
offline. This page describes how replicas exchange changes, and the rule that
keeps a replica from silently skipping data after a crash.

For repository metadata, see the
[internal metadata Flock](../loro-documents/metadata-store.md) for the
tested codec subset, catalogue projection and read-only restrictions.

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

- **Snapshot:** the full binary file from `flock.exportFile()`, whose layout
  the [snapshot format](snapshot-format.md) specifies.
- **Update:** the JSON bundle from `flock.exportJson(fromVersion)`, a delta in
  the sense of delta-state CRDTs [[10]](references.md#ref-10).
- **Live update:** on a local event batch, the bundle of the replica's own
  entries newer than the last export.

Both kinds of update have the format given in
[JSON update bundles](#json-update-bundles). The rest of this section gives
what surrounds a payload on the stream, closely enough to take each payload
out of a stream record. [History coverage](#history-coverage) then gives how
a snapshot relates to the offsets it covers.

Both payloads carry Flock keys, in different forms: a snapshot holds them in
its key table ([E-TK9](evidence.md#e-tk9)), and an update names each entry by
the JSON text of its key ([E-TK7](evidence.md#e-tk7)). The
[tuple key encoding and ordering](data-model.md#tuple-key-encoding-and-ordering)
section gives both forms, the order of keys, and the size of key above which
`exportFile()` was seen to fail on a store filled by writes or by updates
([E-TK11](evidence.md#e-tk11)).

Like the bundle reference, this describes the published packages from
outside: `@loro-dev/streams-client` 0.12.2, `@loro-dev/streams-crdt` 0.20.0
and `loro-repo` 0.25.0, driving `@loro-dev/flock-wasm` 0.5.0. Nothing here
was taken from the implementation of any of them. Each statement cites a row
of the [evidence index](evidence.md#stream-records-and-history), and each row
says whether it rests on observed behaviour, a type declaration, or the
packages' documentation.

The observations were made against a stand-in for the Streams server, written
for this study from the protocol documents that ship in the client package.
They show what the client sends and what it accepts. They do not show what
Lody's hosted gateway does; see
[unknowns about stream records](#unknowns-about-stream-records).

Three terms are used below. A **record** is the bytes that one append stored
on the stream. An **item** is one length-prefixed element of a record. A
**payload** is the Flock data itself: a bundle or a Flock file.

#### Telling the three kinds apart

Nothing in the stored bytes labels a record as a snapshot, an update or a
live update. The kinds differ in where they are kept and how they reach a
reader (Table 2).

| Kind | Where it is kept | How a reader identifies it | How to decode it |
| ---- | ---------------- | -------------------------- | ---------------- |
| Snapshot | Not on the stream. It is a separate object, written by `PUT {stream}/snapshot/{offset}` ([E-F20](evidence.md#e-f20)) | By position: it is the body of the first part of a `GET {stream}/bootstrap` response whose `Stream-Snapshot-Offset` header is not `-1` ([E-F6](evidence.md#e-f6), [E-F18](evidence.md#e-f18)) | [Snapshot objects](#snapshot-objects) |
| Update | On the stream: the body of one `POST {stream}` is one record ([E-F17](evidence.md#e-f17)) | Every record is one. It arrives as a later part of a bootstrap response, or in the body of a read by offset ([E-F18](evidence.md#e-f18)) | [Framing of a record](#framing-of-a-record) |
| Live update | On the stream, written in the same way ([E-F17](evidence.md#e-f17)) | Its bytes do not differ from an update's. "Live" says only that the writer made it from a local event batch, or that the reader received it on the live feed ([E-F18](evidence.md#e-f18)) | The same |

_Table 2: Where each kind of payload is kept, how a reader identifies it, and
where its decoding is given._

A read by offset never returns a snapshot, according to the protocol document
([E-F6](evidence.md#e-f6)). A reader that has taken the bytes out can also
check them: a Flock file begins `46 4c 4b 32` and a bundle begins `7b`
([E-J5](evidence.md#e-j5)).

#### Framing of a record

A record is one or more items, with nothing before, between or after them
([E-F10](evidence.md#e-f10), [E-F17](evidence.md#e-f17)):

```text
record = item, { item }
item   = length, bytes
length = 4 bytes: an unsigned big-endian count of the bytes that follow
```

In a room without content protection, each item is one JSON update bundle.
The framing adds four bytes to each bundle and nothing else
([E-F17](evidence.md#e-f17)).

A commit, whether of one entry or of a transaction of several, produced one
append with one item. While an append is in flight, the client holds later
batches and sends them together as one record of several items
([E-F19](evidence.md#e-f19)). The package's documentation gives 256 KiB as the
size up to which it merges ([E-F10](evidence.md#e-f10)); that limit was not
probed.

Each append carried `Content-Type: application/octet-stream` and three
producer headers, described under
[concurrent appends](#concurrent-appends). It carried no other header. The
client created the stream with a `PUT` that had no body and no headers, so the
stream took the server's default content type ([E-F17](evidence.md#e-f17)).
The protocol document treats such a stream as plain bytes whose framing is
the client's business ([E-F2](evidence.md#e-f2)).

The iOS runtime builds the same framing itself, one item to an append, with
the same content type ([E-T16](evidence.md#e-t16)).

#### Protected content

A room can be opened with a payload protection provider, which seals and
opens bytes for the transport. A record of such a room is still a sequence of
items, but each item is an envelope rather than a bundle. Table 3 gives the
envelope ([E-F11](evidence.md#e-f11), [E-F22](evidence.md#e-f22)).

| Field | Size | Content |
| ----- | ---- | ------- |
| Magic | 4 bytes | `4c 53 43 45`, the text `LSCE` |
| Version | 1 byte | `02` |
| Kind | 1 byte | `01` for a batch of updates, `02` for a snapshot |
| Header length | 2 bytes | Unsigned big-endian; 1 to 512 |
| Reserved | 2 bytes | `00 00` |
| Provider header | As given by the header length | Chosen by the provider |
| Sealed bytes | The rest of the envelope; never empty | Chosen by the provider |

_Table 3: The fields of a protected envelope, in order._

Opening the sealed bytes of a kind `01` envelope gives a second sequence of
items, framed as [above](#framing-of-a-record), and each of those is one
bundle. Every append observed held exactly one envelope, however many bundles
it carried ([E-F22](evidence.md#e-f22), [E-F26](evidence.md#e-f26)).

The provider is also given bytes to authenticate that are not part of what it
seals: a fixed label followed by the envelope from its magic to the end of the
provider header ([E-F11](evidence.md#e-f11), [E-F22](evidence.md#e-f22)). For
a snapshot, the provider is also told the snapshot's offset
([E-F14](evidence.md#e-f14), [E-F23](evidence.md#e-f23)).

These observations used a provider written for the probe, which does no
cryptography. They establish the envelope and the order of the steps, not the
layout of any real provider's header or sealed bytes.

A reader's policy decides what it does with an item that is not an envelope.
Under `encrypted-only` the client refused it before the adapter saw it. Under
`allow-plaintext` it passed the item to the adapter as a bundle. A reader with
no provider, given a protected stream, passed the envelope to the adapter,
which refused it ([E-F12](evidence.md#e-f12), [E-F24](evidence.md#e-f24)).

In a Lody workspace whose content is protected, a Machine Flock room selects
`encrypted-only` reading and encrypted writing
([E-T14](evidence.md#e-t14)).

#### Snapshot objects

A snapshot object is built from the inside out in three steps, of which the
second and third are optional ([E-F20](evidence.md#e-f20),
[E-F23](evidence.md#e-f23)):

1. The Flock file from the adapter's `exportSnapshot()`.
2. If the room has a snapshot codec, the codec's compression of that file.
3. If the room is protected, a kind `02` envelope sealing the result of the
   earlier steps.

The object has no length prefix. It is the whole body of the `PUT`, which
carried `Content-Type: application/octet-stream`. The offset in the path is
the offset the writer's own cursor had reached
([E-F20](evidence.md#e-f20)); see [the offsets involved](#the-offsets-involved).

#### Compression

The client compresses snapshots and nothing else.

- **Snapshots.** The transport layer of `streams-crdt` applies a codec if the
  application supplies one, before any sealing
  ([E-F14](evidence.md#e-f14), [E-F20](evidence.md#e-f20),
  [E-F23](evidence.md#e-f23)). Lody always supplies one. It compresses with
  Zstandard, and when reading it decompresses only bytes that begin with the
  Zstandard frame magic `28 b5 2f fd`, passing anything else through
  unchanged ([E-T13](evidence.md#e-t13), [E-T15](evidence.md#e-t15)). A stream
  may therefore hold a snapshot object of either form. That is Lody's own
  codec. The configuration of protected content may supply a different one
  in its place ([E-T13](evidence.md#e-t13), [E-T14](evidence.md#e-t14)).
  Whether any workspace does, and what such a codec writes, was not
  examined.
- **Updates.** The bytes of an append were the same whether or not a codec
  was configured ([E-F20](evidence.md#e-f20)). No update was compressed.
- **HTTP.** The client put no `Accept-Encoding` or `Content-Encoding` header
  on any request ([E-F18](evidence.md#e-f18)). What the HTTP stack beneath it
  adds, and what the gateway does with it, was not observed.

A reader must match the writer's choice. The package's own Zstandard codec
failed on an uncompressed snapshot, and a reader with no codec failed on a
compressed one ([E-F21](evidence.md#e-f21)).

Lody's daemon asks for a snapshot upload five seconds after its last local
write and sets no size threshold of its own ([E-T13](evidence.md#e-t13)).
Under that configuration the client uploaded nothing until more than 102,400
bytes lay between the last snapshot and the tail, which is the package's
documented default ([E-F13](evidence.md#e-f13), [E-F25](evidence.md#e-f25)).

#### How records are delivered

Records reach a reader along three paths, each with its own outer encoding
(Table 4). The record inside is the same in all three
([E-F10](evidence.md#e-f10), [E-F18](evidence.md#e-f18)).

| Path | Request | What the response holds | Where a record ends |
| ---- | ------- | ----------------------- | ------------------- |
| Bootstrap | `GET {stream}/bootstrap` | A `multipart/mixed` body. The first part is the snapshot object, or is empty when `Stream-Snapshot-Offset` is `-1`. Each later part is one record ([E-F6](evidence.md#e-f6), [E-F18](evidence.md#e-f18)) | At the end of its part |
| Read by offset | `GET {stream}?offset={offset}` | The stored bytes from that offset on, up to a size the server chooses ([E-F3](evidence.md#e-f3)). In the probes each body held whole records, one after another ([E-F18](evidence.md#e-f18), [E-F28](evidence.md#e-f28)) | Not marked. The bytes are a sequence of items, which is all a reader needs. Nothing documented makes a body end at the end of an item, so a reader may have to join the next body before it can split the last one; see [extracting the payloads](#extracting-the-payloads) |
| Live feed | `GET {stream}?offset={offset}&live=sse` | Server-sent events. A `data` event holds the standard base64 text of the bytes, and a `control` event follows with the next offset ([E-F4](evidence.md#e-f4), [E-F18](evidence.md#e-f18)) | At the end of the `data` event, as the stand-in sent one record to an event |

_Table 4: The three paths by which records reach a reader._

The live feed's response must carry the header
`stream-sse-data-encoding: base64`. Without it the client took the base64
text for the bytes themselves and failed ([E-F34](evidence.md#e-f34)). The
base64 text may be split over several `data:` lines of one event
([E-F4](evidence.md#e-f4), [E-F34](evidence.md#e-f34)).

The documentation names a second live path, long polling, as the fallback
when server-sent events are unavailable ([E-F6](evidence.md#e-f6)). When the
stand-in refused the live feed, the client made no long-poll request, so that
path is not described here ([E-F40](evidence.md#e-f40)).

Through `loro-repo` with Lody's settings, the stream's path was
`/ds/{bucket}/{stream}` with the stream identifier percent-encoded, and every
request carried a bearer token ([E-F25](evidence.md#e-f25)). That transport
takes no `fetch` function of its own ([E-F16](evidence.md#e-f16)), so the
probe replaced the global one.

#### Extracting the payloads

This procedure is a recommendation for a host that reads a Machine Flock
stream. It follows from the layout above, and an independent decoder that
implements only these steps reproduced every payload of the
[worked example](#worked-example) byte for byte
([E-F28](evidence.md#e-f28)). It is stricter than the package where the
package is lenient; see
[malformed and unsupported records](#malformed-and-unsupported-records).

To take the bundles out of record bytes, whether they came from one bootstrap
part, the body of a read by offset, or one decoded `data` event:

1. Split the bytes into items. Stop with an error if fewer than four bytes
   remain where a length is due, if a length is zero, or if a length runs
   past the end.
2. In a protected room, require each item to be an envelope of version `02`
   and kind `01` with a header length of 1 to 512 and reserved bytes of zero.
   Open it, and split the result into items by step 1. In a room without
   protection, skip this step.
3. Require each resulting item to begin with `7b`, and read it as a bundle by
   the [bundle reference](#json-update-bundles).

To take the Flock file out of a snapshot object, first establish from the
room's configuration which snapshot codec its writers use. The steps below
apply when that is no codec or Lody's own. The first bytes of the object do
not settle the question, because the output of some other codec could begin
with either of the byte sequences tested below. If the codec is another one,
or cannot be established, stop and report the snapshot as unsupported, and
treat the history as not established.

1. In a protected room, require an envelope of version `02` and kind `02`,
   and open it.
2. If the bytes begin `28 b5 2f fd`, decompress them as one Zstandard frame.
3. Require the result to begin `46 4c 4b 32`. Bytes that do not are in an
   encoding this procedure does not cover, such as the output of a codec
   other than Lody's own. Report them as unsupported; do not pass them on as
   an uncompressed snapshot.

For the live feed, first join the `data:` lines of the event, remove any line
breaks, and decode the text as standard base64. Do not act on a `data` event
until its `control` event has arrived: the client applied nothing from a
`data` event that had none ([E-F34](evidence.md#e-f34)).

If any step fails, apply none of the response and leave the cursor where it
was. The rule in [delivery](#delivery) then makes the next attempt read the
same data again.

The body of a read by offset needs one allowance. The server chooses how much
to return, and the protocol document does not say that a body ends where a
record ends ([E-F3](evidence.md#e-f3)). In every read the probes made, the
body did end there ([E-F28](evidence.md#e-f28)), but the stand-in always
returned everything it held from the offset, so this shows nothing about the
hosted gateway. When step 1 fails only because the bytes end inside an item,
a host should read on from the returned next offset and split the joined
bodies, and treat the item as cut short only once a read returns no further
bytes. The package's client makes no such allowance: it refused a read body
that ended inside an item ([E-F33](evidence.md#e-f33)).

#### Worked example

One writer with the peer identifier `peer-a` made six commits against the
stand-in, and a second replica then read the stream. The stand-in numbers
offsets as 16-digit, zero-padded counts of bytes; Table 5 shows them without
the padding. Lody's gateway may number offsets otherwise
([E-F26](evidence.md#e-f26)).

| Record | Offsets | Bytes | Items | Bundle entries |
| ------ | ------- | ----- | ----- | -------------- |
| 1 | 0 to 69 | 69 | 1 of 65 | `["k"]` set to `"v"` at `1000,0,peer-a` |
| 2 | 69 to 143 | 74 | 1 of 70 | `["n"]` set to `"héllo"` at `2000,0,peer-a` |
| 3 | 143 to 210 | 67 | 1 of 63 | `["x"]` set to `1` at `3000,0,peer-a` |
| 4 | 210 to 338 | 128 | 2, of 63 and 57 | `["y"]` set to `2` at `4000,0,peer-a`; `["k"]` deleted at `5000,0,peer-a` |
| 5 | 338 to 411 | 73 | 1 of 69 | `["live"]` set to `true` at `6000,0,peer-a` |

_Table 5: The five records of the worked example, in a room without content
protection._

Record 1 is four bytes of length, shown here in hexadecimal, and then the 65
bytes of the bundle, shown as text:

```text
00000041  {"version":0,"entries":{"[\"k\"]":{"c":"1000,0,peer-a","d":"v"}}}
```

The stand-in held back its answer to the append of record 3. The two commits
made meanwhile went together as record 4, which therefore holds two items:

```text
0000003f  {"version":0,"entries":{"[\"y\"]":{"c":"4000,0,peer-a","d":2}}}
00000039  {"version":0,"entries":{"[\"k\"]":{"c":"5000,0,peer-a"}}}
```

After record 1 the writer published a snapshot with
`PUT {stream}/snapshot/0000000000000069`. Its Flock file is 301 bytes and
holds the entry of record 1 alone. The second replica's bootstrap response
was this, with the part bodies summarized:

```text
Content-Type: multipart/mixed; boundary=probe-boundary-7f3a
Stream-Snapshot-Offset: 0000000000000069
Stream-Next-Offset: 0000000000000338
Stream-Up-To-Date: true

part 1   301 bytes   the snapshot object, beginning 46 4c 4b 32
part 2    74 bytes   record 2
part 3    67 bytes   record 3
part 4   128 bytes   record 4
```

The replica gave the adapter the 301-byte Flock file, and then, in one call,
the four bundles of records 2 to 4. Record 5 was appended afterwards and came
on the live feed:

```text
event: data
data: AAAARXsidmVyc2lvbiI6MCwiZW50cmllcyI6eyJbXCJsaXZlXCJdIjp7ImMiOiI2MDAwLDAscGVlci1hIiwiZCI6dHJ1ZX19fQ==

event: control
data: {"streamNextOffset":"0000000000000411","streamCursor":"c411","upToDate":true}
```

A read from offset 69 returned 342 bytes: records 2 to 5 with nothing between
them. The two replicas then held the same entries
([E-F26](evidence.md#e-f26), [E-F27](evidence.md#e-f27)).

The same commits were repeated with Lody's Zstandard codec, and again with
the codec and the probe's provider. In the protected run, record 4 is 151
bytes:

```text
00000093                    length of the one item: 147
4c534345 02 01 0008 0000    magic, version, kind, header length 8, reserved
5445535448445231            the probe provider's header, 8 bytes
a5 ff ff ff c0 84 dd ...    sealed bytes, 129 in all
```

Opening the sealed bytes gives the 128 bytes of record 4 as shown above
([E-F27](evidence.md#e-f27)).

#### Bytes at each layer

A host that limits what it reads has four sizes to bound, because each layer
of decoding changes the count. Table 6 gives them for record 4 and for the
snapshot of the worked example ([E-F27](evidence.md#e-f27)).

| Layer | No protection, no codec | No protection, Zstandard | Probe provider, Zstandard |
| ----- | ----------------------- | ------------------------ | ------------------------- |
| Record 4 as live-feed text | 172 characters | 172 characters | 204 characters |
| Record 4 as stored | 128 | 128 | 151 |
| Record 4 after opening | Not sealed | Not sealed | 128 |
| Record 4's bundles | 63 + 57 | 63 + 57 | 63 + 57 |
| Snapshot object as stored | 301 | 228 | 247 |
| Snapshot after opening | Not sealed | Not sealed | 228 |
| Snapshot's Flock file | 301 | 301 | 301 |

_Table 6: Sizes at each layer of the worked example, in bytes unless stated._

The sealed sizes belong to the probe's provider, which adds one byte to what
it seals and has an eight-byte header. A real provider's overhead is not
known. The whole bootstrap body was 863, 790 and 878 bytes in the three runs;
the 293 bytes beyond its four parts are multipart boundaries and part
headers, which a server chooses.

Decompression is the one step that makes bytes grow. Nothing was found that
bounds the size of a snapshot before or after it, so a host should set its
own limit on the decompressed size and stop when it is passed.

#### Malformed and unsupported records

The package does not treat every path alike (Table 7). In each row marked as
an error the client applied nothing from the response and did not save a
cursor ([E-F33](evidence.md#e-f33), [E-F34](evidence.md#e-f34),
[E-F35](evidence.md#e-f35)).

| Input | In a bootstrap part or a live-feed event | In the body of a read by offset |
| ----- | ---------------------------------------- | ------------------------------- |
| A record cut short, or with stray bytes after its last item | The whole part or event went to the adapter as one item, which refused it: error | Refused by the transport: error |
| A bundle with no length before it | Accepted as one update | Refused by the transport: error |
| A zero-length item | Refused by the adapter: error | Refused by the adapter: error |
| An item that is not JSON | Refused by the adapter: error | Not probed |
| A Flock file where a bundle belongs | Refused by the adapter: error | Not probed |
| `{"version":1,"entries":{}}` | Accepted with no effect, and the cursor moved on | Not probed |
| A bundle of `version` 1 with an entry | Not probed through the transport. The adapter, called directly, refused it | Not probed |
| A snapshot object the reader cannot decode | Error | Does not arise: a read by offset carries no snapshot |

_Table 7: What the package did with malformed and unsupported input on each
path._

Two of these rows are leniencies a host need not copy. Accepting a bundle
with no length before it lets a damaged record pass as a different, valid
one. Accepting an empty bundle of an unknown version moves the cursor past a
record whose format the reader does not understand. The procedure
[above](#extracting-the-payloads) refuses both. The iOS runtime is lenient in
its own way: it accepts a body that begins with `7b` as one bundle, and it
skips a zero-length item ([E-T16](evidence.md#e-t16)).

The adapter also treats one call as one import. Given several bundles at
once, it read them all under the `version` of the first
([E-F35](evidence.md#e-f35)). A host should check the `version` of every
bundle for itself.

#### Unknowns about stream records

- **The hosted gateway.** No request was sent to Lody's Streams gateway.
  Every observation shows the client against a stand-in that follows the
  published protocol documents. Whether the gateway keeps each append as one
  record, or sends one record to a live-feed event, is taken from those
  documents, not seen. Whether it ends the body of a read by offset at the
  end of a record is not stated in them and was not seen.
- **Lody's provider.** The layout of the provider header and sealed bytes
  that Lody writes in protected workspaces was not examined. Neither was
  which workspaces are protected.
- **Other snapshot codecs.** Protected content may be configured with a
  snapshot codec other than Lody's Zstandard one. Whether that happens, and
  the form of such a codec's output, is not known. The extraction procedure
  decodes only the two forms observed.
- **HTTP content coding.** Whether a response or a request is compressed in
  transit, beneath the client, is not known.
- **Long polling.** The fallback live path is documented, and was not
  observed.
- **Limits.** The 256 KiB merge size is documented, not probed. No limit on
  the size of a record, a snapshot or a bootstrap response was established.
- **Other configurations.** Lody's plaintext settings were exercised through
  `loro-repo`, with a shorter delay before the snapshot upload than Lody
  sets. The daemon itself was not run.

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
([E-J3](evidence.md#e-j3)). The transport puts a four-byte length before
them, and in a protected room seals them; it does not compress them. See
[framing of a record](#framing-of-a-record).

A snapshot is not JSON. Its first four bytes are `46 4c 4b 32`, where a bundle
begins with `7b` ([E-J5](evidence.md#e-j5)).

#### Shape of a bundle

A bundle is an object with two members ([E-J1](evidence.md#e-j1),
[E-J4](evidence.md#e-j4)):

| Member | Type | Meaning |
| ------ | ---- | ------- |
| `version` | Number | The format marker. It is always `0`. |
| `entries` | Object | One member for each entry. The name is the [key text](#key-text) and the value is a record. |

_Table 8: The members of a bundle._

A record is an object with up to three members, written in this order
([E-J1](evidence.md#e-j1), [E-J22](evidence.md#e-j22)):

| Member | Presence | Meaning |
| ------ | -------- | ------- |
| `c` | Always | The [clock](#clock-text), as a string. |
| `d` | A value entry only | The value: any JSON value, including `null`. A tombstone has no `d`. |
| `m` | Optional | The entry's metadata, an object. |

_Table 9: The members of a record._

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

_Table 10: How a value, a `null` value, and a tombstone are written._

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

Table 11 applies the rule to the example bundle above. Its entries are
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

_Table 11: The entries of the example bundle that each `fromVersion` selects._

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

_Table 12: Selection from a bundle that holds a clock of `0,0`._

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

_Table 13: One number as the package writes it in key text and in a value._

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

- **Transport framing.** The bundle probes observed only the bytes the adapter
  exchanges with the transport. What the transport adds was examined
  separately and is given under [what is appended](#what-is-appended), with
  its own list of
  [unknowns](#unknowns-about-stream-records). No stream of the hosted
  service was read.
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
  and the refusal at 2^53. The rows of Tables 11 and 12 serve as fixed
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

_Table 14: The three values involved in a replica's replication state._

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

The client package ships two protocol documents that say what a server does
about ordering, de-duplication and retention. What they say, what the client
was seen to do, and what remains unknown about the hosted gateway are set out
under [history coverage](#history-coverage) and
[concurrent appends](#concurrent-appends). The protocol described here needs
that an appended update is eventually readable by every replica that keeps
reading, either as a record or folded into a snapshot.

### History coverage

A stream need not keep every record for ever. This section gives how a
snapshot relates to the records it replaces, what a reader can learn about
records that have been dropped, and how a host can decide whether what it was
given is the whole history. Its evidence is of the same kinds, and has the
same limits, as that of [what is appended](#what-is-appended).

#### The offsets involved

An offset names a position between records. The protocol document makes it an
opaque string that a client must not interpret, but two offsets of one stream
can be compared as text to find which is earlier. The offset `-1` stands for
the beginning of the stream ([E-F1](evidence.md#e-f1)). The same document
says that one server implementation writes an offset as a zero-padded decimal
count of bytes ([E-F7](evidence.md#e-f7)), and the stand-in did the same.
The form of the hosted gateway's offsets was not observed.

Three offsets matter to coverage (Table 15).

| Offset | Where a reader finds it | What it means |
| ------ | ----------------------- | ------------- |
| Snapshot offset | The `Stream-Snapshot-Offset` header of a bootstrap response, or of a `HEAD` of the stream; `-1` or absent when there is no snapshot ([E-F5](evidence.md#e-f5), [E-F6](evidence.md#e-f6)) | The snapshot is the result of folding every record before this offset. A record at or after it is not in the snapshot ([E-F5](evidence.md#e-f5)) |
| Next offset | The `Stream-Next-Offset` header of a bootstrap or read response, or the `streamNextOffset` of a `control` event ([E-F3](evidence.md#e-f3), [E-F4](evidence.md#e-f4), [E-F6](evidence.md#e-f6)) | The position after everything the response returned. It is what a reader stores as its cursor |
| Retained floor | No header of a bootstrap, read or `HEAD` response gives it ([E-F3](evidence.md#e-f3), [E-F6](evidence.md#e-f6)) | The earliest position the server still holds. A read from an earlier offset is answered `410 Gone` ([E-F3](evidence.md#e-f3)) |

_Table 15: The offsets that decide whether a snapshot and a tail cover the
history._

The writer was observed to publish a snapshot at the offset its own cursor
had reached, after a `HEAD` of the stream. Commits made while that was under
way were appended as usual, and the snapshot held exactly the writes whose
records lay before its offset ([E-F20](evidence.md#e-f20),
[E-F36](evidence.md#e-f36)). That agrees with the documented meaning.

A snapshot and the retained tail cover the history exactly when the retained
floor is no later than the snapshot offset, or, with no snapshot, when
nothing has been dropped.

The protocol document puts the duty of keeping that true on the server. A
server may keep the records before a snapshot for a time. Once it has dropped
any, a read from before the floor must be answered `410 Gone`, and a bootstrap
must be able to give a snapshot that covers the floor
([E-F5](evidence.md#e-f5), [E-F6](evidence.md#e-f6)). Whether Lody's gateway
honours this, and when it drops records, is not known.

#### What the client checks

The client reads the bootstrap headers and trusts them. A bootstrap part
carries no offset, so nothing in the response shows where the tail begins
([E-F6](evidence.md#e-f6), [E-F30](evidence.md#e-f30)).

In the probes a writer appended four records, `w1` to `w4`, at offsets 0, 77,
154 and 231, ending at 308, and a snapshot at 154 held `w1` and `w2`. A new
replica then joined ([E-F29](evidence.md#e-f29),
[E-F30](evidence.md#e-f30)):

- With no snapshot and nothing dropped, it applied the four records and saved
  the cursor 308.
- With the snapshot and nothing dropped, and again with the records before
  154 dropped, it applied the snapshot and then `w3` and `w4`, and saved 308.
  Both replicas ended equal to the writer.
- With the records before 231 dropped, the bootstrap headers were the same as
  in the previous case. The replica applied the snapshot and `w4`, saved 308,
  and reported no error. It never held `w3`.

The last case is the one a host must guard against: the client cannot detect
a gap between the snapshot and the tail, and it moves its cursor past the
gap.

Table 16 gives what the client did with bootstrap responses whose metadata
was missing or inconsistent ([E-F32](evidence.md#e-f32)).

| Bootstrap response | What the client did |
| ------------------ | ------------------- |
| No `Stream-Next-Offset`, or no `Stream-Snapshot-Offset` | Failed with a protocol error; applied nothing; saved no cursor |
| A `Content-Type` that is not `multipart/mixed`, or a body with no parts | The same |
| `Stream-Snapshot-Offset: -1` with snapshot bytes in the first part | Ignored the snapshot, applied the tail, saved the cursor, and reported no error |
| A snapshot offset with an empty first part | Applied the tail alone, saved the cursor, and reported no error |
| A next offset earlier than the snapshot offset | Accepted it and stored that next offset as the cursor |
| No `Stream-Up-To-Date` | Made one read from the next offset, then went on as usual |

_Table 16: What the client did with missing or inconsistent bootstrap
metadata._

#### Deciding coverage

This is a recommendation, not something the client does. It rests on one
documented rule: a read from an offset is answered `410 Gone` exactly when
that offset lies before the retained floor ([E-F3](evidence.md#e-f3)). A read
from the snapshot offset therefore asks the server the question directly. The
rule was not tested against the hosted gateway.

After a bootstrap, with snapshot offset `S` and next offset `N`:

1. If either header is missing, if the body is not `multipart/mixed` with at
   least one part, if `S` is `-1` while the first part has bytes, if `S` is
   an offset while the first part is empty, or if `N` sorts before `S`, the
   answer is **indeterminate**.
2. Decode the tail by [extracting the payloads](#extracting-the-payloads),
   and, when `S` is an offset, the snapshot too. When `S` is `-1` there is no
   snapshot, and the empty first part is not decoded. Apply nothing yet to
   the durable replica. Keep the bytes of the later parts, joined in order:
   this is the bootstrap tail.
3. Read from `S`, or from `-1` when there is no snapshot. A server may return
   only part of what it holds, and nothing documented makes a body end where
   a record ends ([E-F3](evidence.md#e-f3)). So read again from each
   `Stream-Next-Offset` until both of these hold: a next offset has been
   returned that equals `N` or sorts after it, and the bodies joined so far
   do not end inside an item. They end inside an item when splitting them by
   step 1 of [extracting the payloads](#extracting-the-payloads) leaves
   fewer than four bytes where a length is due, or meets a length that runs
   past the end. Join the bodies in order: this is the read tail. Call the
   last next offset `R`.
4. If any of those reads is answered `410`, records after the snapshot have
   been dropped: the history is **not covered**.
5. If any is answered otherwise than `200` or `410`, or a read returns a next
   offset no later than the one it started from before the reading of step 3
   is complete, the answer is **indeterminate**.
6. Compare the bootstrap tail with the first bytes of the read tail, over the
   whole length of the bootstrap tail. If the read tail is shorter, or the
   bytes differ, the bootstrap and the stream disagree: the history is **not
   covered**.
7. Take the bundles out of the read tail by
   [extracting the payloads](#extracting-the-payloads), as for any body of a
   read by offset. If that fails, the answer is **indeterminate**.
8. Otherwise the snapshot and the read tail **cover** the history. Apply the
   snapshot's Flock file, when `S` is an offset, and then the bundles of
   step 7; when `S` is `-1`, apply the bundles alone. Persist, and save `R`
   as the cursor.

Three points of this procedure are deliberate.

- A `200` in step 3 shows only that the server still holds everything from
  `S` on. It does not show that the bootstrap returned all of it, so the
  comparison in step 6 is required.
- The host applies the bundles of the read tail and saves `R`, not those of
  the bootstrap tail and `N`. A bootstrap that lacks its last records then
  does no harm: those records are in the read tail, and the cursor is the
  offset the server gave for exactly the bytes applied. The read tail may
  also hold records appended after the bootstrap, which `R` accounts for.
  A read that passes `N` may stop part of the way through such a record,
  which is why step 3 reads on to the end of an item: stopping at the first
  offset past `N` could leave a cut item, and a covered history would then
  be reported as indeterminate.
- The only use made of an offset's form is the comparison of two offsets as
  text, which the protocol permits ([E-F1](evidence.md#e-f1)).

The decision has limits, and "covered" should be read with them in mind. It
establishes that the tail is continuous from the snapshot offset and that the
bootstrap agrees with the stream. It takes two things on trust.

- **The snapshot's content.** Nothing a reader can fetch shows that the
  snapshot holds everything that the records before its offset held. Once
  those records are dropped, a snapshot that left out an entry cannot be told
  from a faithful one. The writer was seen to export its snapshot from the
  replica whose cursor stood at the snapshot offset
  ([E-F36](evidence.md#e-f36)), and no snapshot observed lacked an entry, but
  the protocol leaves the content of a snapshot to the client that publishes
  it ([E-F5](evidence.md#e-f5)).
- **The server's answers.** The decision assumes that a read returns the
  stored bytes of the range asked for, and that `410` is answered as
  documented. Neither was tested against the hosted gateway.

Table 17 applies the steps to the stream of the probes. For its first five
rows the bootstrap response and the answer to the read were captured from the
stand-in, which is written to follow the documented rule, and the independent
decoder reached the decision shown from those captures alone
([E-F28](evidence.md#e-f28), [E-F41](evidence.md#e-f41)). The stand-in
answered each successful read in one response, whose next offset was 308.
The last row follows from step 1.

| Case | Snapshot offset | Floor | Read from the snapshot offset | Decision |
| ---- | --------------- | ----- | ----------------------------- | -------- |
| Replay from the original start | `-1` | None | `200` from `-1` | Covered: apply `w1` to `w4` |
| Snapshot, and nothing dropped | 154 | None | `200` | Covered: apply the snapshot, then `w3` and `w4` |
| Snapshot that covers the dropped records | 154 | 154 | `200` | Covered: the same |
| Records dropped beyond the snapshot | 154 | 231 | `410` | Not covered: `w3` is missing |
| Records dropped and no snapshot | `-1` | 77 | `410` from `-1` | Not covered |
| A header missing, or the snapshot offset and the first part in disagreement | Any | Any | Not made | Indeterminate |

_Table 17: Worked coverage decisions for a stream of four records with a
snapshot at offset 154._

In every case that is not "covered", a host should apply nothing to its
durable replica and save no cursor. A fresh bootstrap may succeed where the
first did not, because a snapshot can be published, and records dropped,
between the requests of the procedure.

Two further signals exist and were not relied on. Where a server's offsets
are counts of bytes, the sizes of the tail's records should add up to the
distance from `S` to `N`; that held for the stand-in
([E-F28](evidence.md#e-f28)) but an offset is opaque by the protocol's own
rule. The protocol document also describes an experimental way of reading a
stream backwards, whose response says when it has reached the retained floor
([E-F9](evidence.md#e-f9)). It was not exercised, and whether Lody's gateway
offers it is not known.

#### Testing the decision

Nothing in this repository tests the decision. The independent decoder ran a
fixed set of cases over saved bytes ([E-F28](evidence.md#e-f28)); that is a
check of examples, not a property test, and the worked decisions of Table 17
are examples too. An implementation should carry tests of its own.

- **A property test of the steps.** Generate the bootstrap headers, present
  and absent; a first part that is empty or not; tail parts; and a sequence
  of read responses with their statuses, next offsets and bodies, including
  reads that return only part of the range and reads that stop inside an
  item. Check the result against steps 1 to 8 written out as a reference
  function, with the rows of Table 17 and the variations of
  [E-F28](evidence.md#e-f28) as fixed examples. Properties
  worth stating on their own: the answer is never "covered" when a read was
  answered `410`, or when the bootstrap tail is not the beginning of the
  read tail; nothing reaches the durable replica unless the answer is
  "covered"; and the cursor saved is always the next offset of the last read
  whose bytes were applied.
- **A model check or a proof of the rule beneath them.** The statement that a
  snapshot and the retained tail cover the history exactly when the retained
  floor is no later than the snapshot offset is a lemma about an ideal
  server, not an observation. It suits a bounded model check over a short
  stream, or a proof. Its assumptions should be written as axioms: the
  snapshot is the fold of every record before its offset; a read returns the
  stored bytes of the range asked for; and a read is answered `410` exactly
  when its offset lies before the floor. The first two are the things the
  decision takes on trust above. They stay assumptions in such a model, and
  are not made true by it. The existing
  [formal model](formal-model.md#flockreplication) has no snapshots and does
  not cover the lemma.

#### Recovering from a stale offset

A replica whose stored cursor lies before the retained floor is told so by
the `410` that answers its read. The client recovered without help
([E-F31](evidence.md#e-f31)). The replica in the probe held `w1`, a cursor of
77 and one local write that it had not yet sent; the floor was 154.

1. Its read from 77 was answered `410`.
2. It fetched a bootstrap and applied it to a separate, temporary replica
   made by the adapter, leaving its own replica untouched.
3. It appended its unsent local write.
4. It fetched a second bootstrap, and applied that snapshot and tail to its
   own replica.
5. It saved its cursor once, at the next offset of the second bootstrap.

Afterwards it held every key, its own included. Joining rather than syncing
once took the same course and then opened the live feed from the new cursor.

This recovery inherits the limit of
[what the client checks](#what-the-client-checks): each bootstrap is trusted.

#### Order of apply, persist and cursor

Coverage does not change the rule in [delivery](#delivery). In every probe
that ended in an error, whether from a record that could not be decoded, a
snapshot the reader could not read, or metadata it refused, the client had
saved no cursor ([E-F21](evidence.md#e-f21), [E-F24](evidence.md#e-f24),
[E-F32](evidence.md#e-f32), [E-F33](evidence.md#e-f33)). After a bootstrap it
saved the cursor once, when the snapshot and the whole tail had been applied.

A host should keep the same order and put the coverage decision in front of
it: decide that the history is covered while the bootstrap is still held
apart from the durable replica, and only then apply, persist and save the
cursor. Applying first would leave an incomplete history in the replica
whenever the decision went the other way. The client's own recovery from a
stale offset stages a bootstrap in the same manner, in a temporary replica
([E-F31](evidence.md#e-f31)).

### Concurrent appends

Several replicas append to one stream without coordinating. Table 18
separates what the client was seen to do, what the protocol document says a
server does, and what is not known about Lody's gateway.

| Question | Observed of the client | Documented for a server | Not known |
| -------- | ---------------------- | ----------------------- | --------- |
| Order between writers | No request named an expected offset or a place in a sequence. Two writers' records were stored in the order the stand-in accepted them, which was not the order of the commits ([E-F37](evidence.md#e-f37)) | Offsets strictly increase, and bytes are ordered by offset ([E-F1](evidence.md#e-f1)). A conditional append exists in the client's declarations and was not used ([E-F15](evidence.md#e-f15)) | Which of two concurrent appends the gateway places first |
| Order within a writer | One append at a time. Batches that arrive meanwhile wait and go together in the next append ([E-F19](evidence.md#e-f19)) | A server must handle the appends of one producer one at a time ([E-F8](evidence.md#e-f8)) | Nothing further |
| A retried append | The retry had the same body and the same three producer headers as the first attempt ([E-F38](evidence.md#e-f38)) | A server that tracks producers answers a repeat with `204` and stores nothing ([E-F8](evidence.md#e-f8)) | Whether the gateway tracks producers |
| Duplicates on the stream | When the stand-in ignored the producer headers, the record was stored twice. A reader that applied both ended equal to the writer ([E-F38](evidence.md#e-f38)) | A server that does not store a record and its producer state together may accept a retry twice after a crash, and may forget a producer after a time ([E-F8](evidence.md#e-f8)) | Whether the gateway ever stores a record twice |
| A restarted writer | Each new instance of the client chose a new random producer identifier and began at epoch 0, sequence 0. After an append that was stored but never acknowledged, the restarted replica read its own record back and did not append it again ([E-F39](evidence.md#e-f39)) | A producer that restarts is expected to raise its epoch ([E-F8](evidence.md#e-f8)) | Nothing further |

_Table 18: Ordering and de-duplication of appends: observed, documented and
unknown._

The three producer headers are `Producer-Id`, `Producer-Epoch` and
`Producer-Seq`. The sequence rose by one for each append, not for each item
([E-F17](evidence.md#e-f17), [E-F19](evidence.md#e-f19)).

Two conclusions follow for a host.

- **Order is not meaningful.** Two writers' records for one key were stored
  in one order and resolved by their clocks in the other
  ([E-F37](evidence.md#e-f37)). A reader must merge by clock, as
  [applying a bundle](#applying-a-bundle) describes, and must not treat a
  later record as newer.
- **Duplicates must be harmless.** Because a new producer identifier is
  chosen at each start, no server can recognize a repeat that crosses a
  restart of the client. Merging is idempotent, so a duplicate changes
  nothing in the replica. That also means a reader's state cannot show
  whether the server stored one copy or two.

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
frame ([E-T11](evidence.md#e-t11)), which is a record of one item
([E-T16](evidence.md#e-t16)). It does not wait for the daemon to act on
anything it writes ([E-T10](evidence.md#e-t10)).

## What the model keeps

`FlockReplication.tla` models the cloud path: the stream as a sequence of
deltas, an in-memory and a durable copy per replica, a cursor, crash and
restart, connectivity loss, and the initial join upload. It idealizes delta
export as exact set difference against the stream, so it does not model the
version vector hole. It has no snapshots, no dropped records and no framing,
so [history coverage](#history-coverage) lies outside it. See
[formal model](formal-model.md#flockreplication).
