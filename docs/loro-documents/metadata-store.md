# The internal metadata Flock

Use the Flock reader for the tested plaintext bytes. Build the catalogue
separately. A successful room join can publish local state and a successful
lookup can miss part of the history.

## Identity and evidence

**Source.** At [the Lody pin](evidence.md), the daemon creates a repository
with SQLite storage and zero metadata commit debounce, then joins metadata
([E-D41](evidence.md#e-d41), [E-D43](evidence.md#e-d43)). The local data
plane resolves this internal `metaFlock` through `repo.getMeta()`
([E-D260](evidence.md#e-d260)). **Intent.** Opening a named Flock called
`meta` would leave dispatch watching another object.

**Source.** The workspace maps to `<workspaceId>:meta`. Named Flocks
use their own IDs and history rooms have a document mapping
([E-D190](evidence.md#e-d190), [E-D266](evidence.md#e-d266)).
Local window bootstrap stringifies a JSON export for metadata and imports
parsed JSON ([E-D265](evidence.md#e-d265)). Keep that exchange separate
from both history snapshots and the cloud formats below.

**Observed** here means a synthetic call to the
[pinned packages](../flock-protocol/evidence.md#metadata-store-captures).
The [store capture][store] records each operation, raw export, both version
summaries, subscription batches, repository events and query result.
`$undefined` marks JavaScript undefined in this closed fixture vocabulary.
Missing properties stay omitted. The [transport capture][wire] separates
package requests from scripted responses. Neither tests a deployment.
Reader recommendations below are inferences for a native consumer.

## Hydrating a catalogue

Start with [room identifiers](catalogue.md#document-kinds). Preserve the
entire second string, including colons. In
[`identifiers`](../flock-protocol/evidence.md#e-mr31), even the empty
string, `session-` and `session-comment-z` passed the package upsert.
Exclude these from session rows. Require a non-empty session or machine
suffix, keep unknown families for forward compatibility and isolate malformed
known keys. Never open a history document to infer membership.

| Winning key or input | Interpretation |
| --- | --- |
| No `["e", id]` | Unknown membership. No deletion history follows from absence. |
| Boolean true or false | Active or deleted respectively. Fields can survive either state. |
| Clock without data at the existence key | Missing to the watcher. Keep the clock to reject older writes. |
| `["m", id, field]` with data | One JSON value, including explicit null. Preserve unfamiliar fields. |
| Same key with only a clock | Retain a tombstone and omit the projected field. |
| Omitted upsert property | No update to that field in the observed partial writes. |
| Explicit undefined in the tested patch | Clears a previously present field. Its event patch contains null. |

_Table 1: Reader rules from [lifecycle](../flock-protocol/evidence.md#e-mr29),
[E-MR6 to E-MR8](../flock-protocol/evidence.md#e-mr6) and
[E-D263](evidence.md#e-d263)._

**Source.** The daemon filters true existence entries with its room
predicate ([E-D81](evidence.md#e-d81)). The component batch path scans both
prefixes concurrently, iterates metadata and includes only active IDs
([E-D264](evidence.md#e-d264)). An active ID without fields can therefore
appear in the first result alone. Preserve such IDs and field-only orphans
when reconciling the two scans. Reject unsupported existence values for
qualification even if a helper skips them.

The [event helper](evidence.md#e-d263) accepts string IDs. For existence
it takes the last recognized Boolean or undefined per ID in iteration
order. It also accepts longer keys. For metadata it folds own enumerable
fields of a non-null, non-array object at `["m", id]`, or takes the third
string of a longer tuple as the field. Later assignments overwrite earlier
ones within the patch. It converts undefined to null. The patch alone cannot
distinguish a clear from stored null. Re-read the winning raw entry.

**Observed.** In [`synthetic`](../flock-protocol/evidence.md#e-mr26), direct
Flock puts supplied the two-part
object. After querying between puts, the final repository query retained
the first projection in both orders, despite both keys in the export.
Do not generalize this cache observation to a format precedence rule.
No production emitter of the short shape was established. Preserve both
keys and flag mixed input as unsupported for a definitive catalogue.
A helper-compatible event preview can still apply the iteration rule.

For [isLoroRepoDocDeleted](evidence.md#e-d212), use the first Boolean
in this order. Negate `exists`, otherwise negate `e`, otherwise take
`deleted` directly. Default to false. Thus `exists: true` defeats
`e: false` and `deleted: true`, while a non-Boolean `exists` lets
`e: false` win. Apply this to the object actually supplied. Flags inside
`meta` do not override the independent index
([E-MR10](../flock-protocol/evidence.md#e-mr10)).

## Mutation boundaries

**Source.** Activation upserts only `latestUserMsgId`
([E-D262](evidence.md#e-d262)). **Observed.** The
[creation step](../flock-protocol/evidence.md#e-mr30) wrote true and
individual fields. In the [remaining lifecycle
steps](../flock-protocol/evidence.md#e-mr29), deletion changed existence
to false.
Clearing `x` left the record deleted and preserved `extra` and `n`.
Restoration wrote true and exposed the remaining fields. After
`persistMetaNow`, destruction and filesystem reopen, `n` had lost its
explicit null data while retaining its clock. Compare the
[JSON and file import controls](../flock-protocol/evidence.md#e-mr7).
Check presence against the original bytes before relying on a cache.
This run cannot identify the internal conversion step or qualify SQLite.

In [`concurrency`](../flock-protocol/evidence.md#e-mr27), two replicas
imported the same seed. Both added a
distinct field and replaced a shared title and nested object. One also
deleted the document. Replaying full exports in either order and repeating
the last preserved both additions and the deletion. The nested object
came from one winner. Compare each **full tuple** independently by integer
physical time, integer counter and then peer ID in UTF-8 byte order
([clock rules](../flock-protocol/data-model.md#flock-semantics)). Quarantine
unequal entries with identical key and clock. No record-wide winner or
ordering between membership and field visibility follows.

After the second import in both orders,
[`immediate`](../flock-protocol/evidence.md#e-mr27) still held the earlier
metadata fields. The query after one event-loop turn agreed with the raw
winners. This timing sample gives no guaranteed delay. Require an explicit
handoff instead of sleeping before a scan.

The [creation watch](../flock-protocol/evidence.md#e-mr30) emitted an
existence change followed by a metadata patch. The probe forces
Flock `commit()` at each step. One delivered batch can contain multiple
clocks. The [transport trace][wire] likewise groups
entries in a POST. Neither boundary proves atomic remote visibility,
compare-and-swap or crash durability. Require separate writer evidence for
clock allocation across restart, lease ownership, competing restores,
concurrent clears, transaction failure and publication retries.

## Wire and recovery

**Observed.** In [meta and named][wire]
([E-MR28](../flock-protocol/evidence.md#e-mr28)),
the first snapshot PUT carried an identity-coded FLK2 file.
A fresh reader got that snapshot and the
second update, then the live title via a base64 server-sent event.
The POSTs carry a four-byte big-endian length and version-zero JSON.
The independent [Zstandard comparison](../flock-protocol/evidence.md#e-mr16)
also found uncompressed JSON updates. Use the
[framing and history rules](../flock-protocol/replication.md#history-coverage)
and [snapshot decoder](../flock-protocol/snapshot-format.md).
Reassemble split items before decoding. Select snapshot compression by
configuration. Protected rooms select separate payload protection and can
override the snapshot codec ([E-D266](evidence.md#e-d266)).

**Recommended.** Bind the checkpoint to workspace, stream, backend,
protection profile and replica generation. Use a verified origin with no
missing records or a trusted snapshot covering everything before its
offset, followed by every record from that offset through the advertised
next position. Bootstrap's first multipart part holds the snapshot
(empty for `-1`), later parts hold records without individual offsets
([E-F6](../flock-protocol/evidence.md#e-f6)). Treat real positions as
opaque. Byte arithmetic below belongs only to the stand-in.

Keep separate progress for durable contiguous input, applied state and
published projection. Persist bytes and their coverage together before
advancing a raw resume cursor. Replay durable but unapplied input before
serving. If relying on a materialized replica instead, persist it before
its cursor. The [adapter configuration](evidence.md#e-d266) pairs storage
and cursor handling. See the [durability and cursor
interfaces](../flock-protocol/evidence.md#e-mr21). Transactional
restore is [comment intent](evidence.md#e-d98).
A copied cursor without that generation proves nothing.

In [simulation][wire], interrupts are observation points in memory.
Status is consumer policy. Package imports and query results are observed.

| Trace point | Consumer action |
| --- | --- |
| Initial log or matching replacement | Replay retained bytes from the verified origin. Publish only after a stable scan through the target. |
| Before storage or after storage before import | Refetch the first uncommitted range or replay the durable suffix. Stay partial. |
| After import before projection | Rebuild the scan. After publication before checkpoint, tolerate duplicate replay. |
| Last update first | The high vector lacks the earlier existence key. Keep the gap open despite the maximum. |
| Disconnect and reconnect | Mark stale. Revalidate continuity and freshness even if the cutoff appears unchanged. |
| Expired position or worker with cursor alone | Block resume. Obtain covering bootstrap or a verified full log. |
| Unknown codec, protected content or unqualified backend | Report unsupported and retain the last qualified view separately. |

_Table 2: [Scripted recovery](../flock-protocol/evidence.md#e-mr24) and
[vector gap](../flock-protocol/evidence.md#e-mr32). See also the
[retention experiments](../flock-protocol/replication.md#history-coverage)._

Completion means all relevant keys through one proven cutoff, with a
gap-free handoff. In [`handoff`](../flock-protocol/evidence.md#e-mr32),
the previously read row lacked the new field. The `observeDocs`
subscription received the interleaved patch.
Its declared synchronous snapshot and watermark cover the local view
([E-MR22](../flock-protocol/evidence.md#e-mr22)). For a native
scan, subscribe and buffer before freezing a revision, then drain changes
after that revision in order or rescan on overflow. A local watermark
cannot certify cloud coverage. Report freshness separately and require
a comparable current server boundary. Real retention, process crashes,
cursor expiry and uninterrupted reconnect still need deployment tests.

The [replacement experiment](../flock-protocol/evidence.md#e-mr24)
creates a fresh repository before storage and at each storage, import,
publication and checkpoint boundary for three records. Each gets the
durable prefix only, then reads from the old cursor, possibly repeating
a record. `prefixCoverage` describes stored bytes
through the old cutoff. Freshness stays unverified even with all those
bytes. `query` describes the recovered lookup and `record` and `scan` the
resumed view. Reconnect
checks the scripted stream, requested cursor, next offset and freshness
flag. A matching old counter alone cannot clear stale status.

The [nullable control](../flock-protocol/evidence.md#e-mr23) compares
the second framed POST with the imported bootstrap. A snapshot null
survived. Update null and a clear became indistinguishable apart from
their clocks. Preserve raw value presence even on a successful import.

## Strict observer and Murder decision

**Observed.** In [the ahead control](../flock-protocol/evidence.md#e-mr19),
importing a deleted machine into a fresh replica
and joining an empty scripted remote produced a POST. The machine remained
deleted and another lookup was undefined. Even without restoration the
ordinary join failed the read-only requirement.

**Recommended.** Use a receive-only transport and isolated disposable
cache. Permit validated imports and local checkpoints. Deny authoring at
the API and deny outbound writes before attaching transport, including
during retry, reconnect, repair and shutdown. Exclude stream creation,
initial up-sync, dirty retries, snapshot publication, document creation,
registration, metadata patches, deletion, restoration, command processing
and [presence](presence.md). In particular never install the
[machine watcher](evidence.md#e-d261) that restores deleted or missing
machines. Exercise [recovery](persistence-and-sync.md#recovery) with
an ahead cache, absent and deleted machines, and pending local work.
Record attempted calls, local events and every outbound operation.
Require zero mutations and publications and prove the recorder catches
a deliberate write. In [simulation][wire], transport-free readers
guarded upsert, delete, restore, metadata join and named open, and counted
local watch events. No calls or local events were recorded. A separate
deliberate restore tripped the guard
([E-MR20](../flock-protocol/evidence.md#e-mr20)). These controls omit
daemon hooks and cannot qualify a deployed observer.

The [observer experiment](../flock-protocol/evidence.md#e-mr25)
installs repository method guards and a fetch recorder before creation
and retains both through shutdown. Bootstrap and reconnect are scripted
GETs of the captured JSON export, separate from the Streams join control.
The cache starts ahead for a deleted machine. Neither that machine nor
a missing one was restored. Positive controls attempt restoration, stream
creation, append, snapshot upload and presence publication. This covers
the selected APIs and fetch boundary only. The experiment guards public
Flock put and delete during measured creation, then attaches the watcher
and records the initial export before importing the cache. An unguarded
control on a separate repository delivers actual local events to the same
listener ([E-MR25](../flock-protocol/evidence.md#e-mr25)). Internal
operations outside those hooks, other transports and daemon startup still
need qualification.

| Capability | Decision for the tested profile |
| --- | --- |
| Tuple ordering, per-key clocks, tombstones, both version summaries | Reuse the [Flock model](../flock-protocol/data-model.md). Never use a vector as coverage. |
| FLK2, JSON bundles, framing, identity and Zstandard snapshots | Reuse matching named codecs. No additional metadata byte format was observed. |
| Other versions, protection envelopes and backend variants | Unverified. Require explicit format support and independent fixtures before use. |
| Hydration, existence joins, flag handling, subscription and recovery | Implement and qualify in the consumer. |

_Table 3: Compatibility with the [Murder design][design], sections 4 and 5._

This profile excludes `roost` and encrypted workspaces
([scope](README.md#scope)). The Murder design leaves metadata open.
The observations settle codec selection for plaintext.
No Murder implementation was tested.
Require native replay against these independent captures before claiming
Youxia compatibility. Authoring remains separately gated. Independent
Flock, contract-fake and Agent Client Protocol (ACP) work can proceed.

[store]: ../flock-protocol/probes/results-metadata-store.json
[wire]: ../flock-protocol/probes/results-metadata-transport.json
[design]: https://github.com/leynos/murder/blob/b999fdfb9ee9f44925ae3b0d97ca8832305b626f/docs/murder-design.md
