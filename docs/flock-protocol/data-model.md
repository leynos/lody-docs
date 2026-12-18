# Data model

This page describes what a Flock is, how Lody names its Flock documents, and
the key schema of the Machine Flock.

## Flock semantics

Flock is a last-writer-wins (LWW) key-value map: the map-of-registers
construction that Shapiro et al. catalogue as the LWW-register and
LWW-element-set [[1]](references.md#ref-1) [[2]](references.md#ref-2). The
facts below come from the `@loro-dev/flock-wasm` 0.5.0 package.

**Keys and values.** A key is an array of JSON-serializable parts, encoded so
that keys sort and can be scanned by prefix. A value is any JSON value
([E-U1](evidence.md#e-u1)).

**Clocks and conflict resolution.** Every entry carries a clock
`(physicalTime, logicalCounter, peerId)`. When two replicas hold different
entries for one key, the entry with the higher `physicalTime` wins; on a tie
the higher `logicalCounter` wins; on a further tie the lexicographically
greater `peerId` wins ([E-U1](evidence.md#e-u1)). This is a total order on
clocks. It is a total order on entries only if equal clocks imply equal
entries, that is, if no peer issues two different writes with one clock; the
package states that the local clock advances on every local write
([E-U3](evidence.md#e-u3)), and the [`FlockLWW`](../../tla/FlockLWW.tla)
model assumes the same. Under that assumption, merge is commutative,
associative and idempotent, which is the condition for a state-based CRDT to
converge [[1]](references.md#ref-1). The tie-break by process identifier
follows Lamport's construction of a total order from logical clocks
[[3]](references.md#ref-3).

For screen readers: the following flowchart shows how two different entries for
one key are ordered. If their physical times differ, the entry with the higher
physical time wins. Otherwise, if their logical counters differ, the entry with
the higher counter wins. Otherwise the entry with the lexicographically greater
peer identifier wins.

```mermaid
flowchart TD
    A{"physicalTime<br/>differs?"}
    B{"logicalCounter<br/>differs?"}
    W1["Higher physicalTime wins"]
    W2["Higher logicalCounter wins"]
    W3["Greater peerId wins"]

    A -- yes --> W1
    A -- no --> B
    B -- yes --> W2
    B -- no --> W3
```

_Figure 1: The order in which the parts of a clock decide between two entries
for one key._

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

**Versions.** `version()` returns a per-peer vector of the highest clock among
_visible_ entries; `inclusiveVersion()` also counts overwritten peers.
`exportJson(from)` returns only entries newer than a given vector
([E-U5](evidence.md#e-u5)); the format of the bundle it returns, and the exact
comparison, are given in
[JSON update bundles](replication.md#json-update-bundles). A version vector [[5]](references.md#ref-5)
[[29]](references.md#ref-29) records a maximum per peer, not a set of
entries, which matters in
[replication](replication.md#the-version-vector-hole).

**Events.** A subscription delivers batches synchronously after each change.
A batch has a `source` (`"local"`, or the peer for an import) and one event per
key; a delete arrives with `value: undefined` ([E-U6](evidence.md#e-u6)).

### Local write clock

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

[What was not established](#what-was-not-established) lists the limits.

Throughout this section, a write that _receives_ a clock is one that stores a
new value or tombstone. Two kinds of call receive none: a write that would
[change nothing](#writes-that-change-nothing), and a write refused at the
[counter limit](#limits-of-the-counter-and-the-time). Statements about the
clock a write receives do not apply to those.

#### Inputs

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
  ([E-W2](evidence.md#e-w2)). The
  fractional part of a timestamp is discarded, a timestamp above
  2^63 − 1 is treated as 2^63 − 1, and a timestamp that is
  not a finite number is refused with a `TypeError` before anything changes.
  _Observed_ ([E-W11](evidence.md#e-w11)).
- **The replica's current peer id**, which becomes the clock's `peerId`.
  _Observed_ ([E-W3](evidence.md#e-w3)).

#### The rule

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

#### Worked cases

In Table 1, `T` is 1,700,000,000,000 ms, `F` is `T` + 315,360,000,000 ms (ten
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

_Table 1: Worked local write clocks, each a recorded probe case._

#### Several writes in one millisecond or one commit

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
write receives a clock that was already given out inside the failed
transaction. _Observed_ ([E-W5](evidence.md#e-w5)). The entries that held
those clocks no longer exist, so no two stored entries share a clock unless
one was copied out from inside the callback; that last case is _inferred_ and
was not probed. The type declaration says
the opposite about the data, that it is not rolled back
([E-W14](evidence.md#e-w14)). Lody stages multi-row changes with `commit()`,
not `txn()` ([E-P11](evidence.md#e-p11)), so this path is recorded for an
implementer's benefit and is not one Lody is known to take.

#### After an import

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

#### After a restart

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

#### Limits of the counter and the time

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
- **The largest physical time is 2^63 − 1.** A larger timestamp is
  stored as that value, and later writes count upwards from it. _Observed_
  ([E-W11](evidence.md#e-w11)).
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

#### Writes that change nothing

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

#### What was not established

- **Other releases and builds.** Only release 0.5.0 was run, through the
  Node.js CommonJS entry point, on Node.js 22 and 24. The bundler and browser
  entry points were not run.
- **Other write calls.** `putWithMeta`, `putMvr` and the hook-taking forms of
  `put` were not recorded. Metadata was always empty, so whether a change of
  metadata alone counts as a change is not recorded either.
- **Whether the highest clock is stored or recomputed.** The two could not be
  told apart, and no case needed more than the stored entries.
- **Rounding of negative fractions.** Every timestamp below 1 leaves an empty
  replica at physical time 0, so truncation and rounding down could not be
  told apart there.
- **Lody's own write path.** The probe wrote to a bare Flock. `loro-repo`, the
  Streams transport and the daemon were not involved.
- **Concurrency inside one replica.** Every call was synchronous and made from
  one thread.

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
