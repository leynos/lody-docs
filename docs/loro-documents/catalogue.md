# Document catalogue

This page lists the Loro documents and related stores that a Lody workspace
holds, how each is named, and who creates and writes it. The session document,
which carries most of the weight, has [its own page](session-document.md).

## One repository per workspace

The daemon hosts one `LoroRepo` per workspace. It creates the repository over
a SQLite storage adapter and joins the workspace's metadata room at once
([E-D41](evidence.md#e-d41), [E-D43](evidence.md#e-d43)).

Every document has two separately stored parts
([E-D59](evidence.md#e-d59), [E-D73](evidence.md#e-d73),
[E-D70](evidence.md#e-d70)):

- **The document itself**, a `LoroDoc`. It is opened by room identifier and
  synchronized by joining that room. Opening one is expensive; see
  [persistence and synchronization](persistence-and-sync.md#joining-and-leaving-session-rooms).
- **Its metadata record**, a small set of plain values kept in the
  repository's metadata store, which replicates through the workspace
  metadata stream. Reading it does not open the document.

The metadata store also holds an existence index. A scan under the tuple
prefix `["e"]` can select live room identifiers by their Boolean values
([E-D81](evidence.md#e-d81), [reader rules](#reading-meta)).
The application also interprets `exists`, `e` and `deleted` flags
([E-D212](evidence.md#e-d212)). These flags are separate from the wire
index.

This split shapes everything else. Lists, scans, and dispatch decisions read
metadata and the existence index; only the handful of sessions that need
work have their documents opened.

For screen readers: the following flowchart shows one workspace repository
on the daemon. It contains a metadata store, which holds metadata records and
the existence index and synchronizes through the workspace metadata stream.
It also contains Loro documents, each synchronized through its own stream,
and named Flock documents, each synchronized through its own stream. An
ephemeral presence channel sits beside the metadata stream and is not stored.

```mermaid
flowchart LR
    subgraph Repo["Workspace repository (daemon: repo.sqlite3)"]
        M["Metadata store<br/>records and existence index"]
        D["Loro documents<br/>session, schedule, …"]
        F["Named Flock documents<br/>machine, workspace, …"]
    end
    MS[("Metadata stream<br/>workspaceId:meta")]
    DS[("One stream per document<br/>workspaceId:s:sessionId, …")]
    FS[("One stream per Flock<br/>workspaceId:mf:machineId, …")]
    P(["Presence channel<br/>ephemeral, not stored"])

    M <--> MS
    D <--> DS
    F <--> FS
    MS -.- P
```

_Figure 1: The parts of a workspace repository and the streams that carry
them._

## Document kinds

A document's room identifier is also its document identifier. The cloud
stream identifier is derived from it by prefix
([E-D191](evidence.md#e-d191)), and the daemon's Streams
adapter uses that mapping for documents, the metadata stream identifier for
metadata, and the Flock document identifier unchanged for Flocks
([E-D99](evidence.md#e-d99)).

| Kind | Room identifier | Cloud stream identifier | Evidence |
| ---- | --------------- | ----------------------- | -------- |
| Session | `session-<sessionId>` | `<workspaceId>:s:<sessionId>` | [E-D188](evidence.md#e-d188) |
| Machine | `machine-<machineId>` | The room identifier | [E-D187](evidence.md#e-d187) |
| Agent configuration | `agent-<agentConfigId>` | The room identifier | [E-D187](evidence.md#e-d187) |
| Schedule | `schedule-<id>` | `<workspaceId>:schedule:<id>` | [E-D213](evidence.md#e-d213) |
| Preview comment | `preview-comment-<sessionId>` | Uses the segment `pc` | [E-D209](evidence.md#e-d209) |
| Prompt shortcut body | `shortcut-body:<documentId>` | The same string | [E-D210](evidence.md#e-d210) |
| Task (legacy) | `task-<taskId>` | `<workspaceId>:tk:<taskId>` | [E-D254](evidence.md#e-d254) |
| Session comment (legacy) | Prefix `session-comment-` | The room identifier | [E-D187](evidence.md#e-d187) |

_Table 1: Kinds of Loro document, with their room and stream identifiers._

The workspace metadata stream is `<workspaceId>:meta`
([E-D186](evidence.md#e-d186), [E-D190](evidence.md#e-d190)).

Notes on individual kinds:

- **Session.** The subject of most of this set. A room identifier counts as
  a session only if it has the `session-` prefix, a non-empty suffix, and
  not the `session-comment-` prefix ([E-D192](evidence.md#e-d192)).
  Session comment documents were removed, but their identifiers persist and
  must never be shown as sessions (**Intent**; [E-D189](evidence.md#e-d189)).
- **Machine.** Metadata only. The wrapper writes the metadata record and
  never opens a document ([E-D74](evidence.md#e-d74)). The
  daemon restores its own machine record if an existence event reports it
  deleted or missing ([E-D55](evidence.md#e-d55)).
- **Schedule.** One document per schedule, with a single `definition` map
  read through a schema mirror that tolerates unknown keys
  ([E-D214](evidence.md#e-d214),
  [E-D215](evidence.md#e-d215)). The list of schedules is a
  Flock, `<workspaceId>:sr`, not a Loro document
  ([E-D213](evidence.md#e-d213)).
- **Prompt shortcut body.** Root maps `revisions` and `contents`. Saves are
  whole immutable values with explicit parent revisions, so concurrent saves
  are both kept instead of one silently winning (**Intent**;
  [E-D211](evidence.md#e-d211)). Its identifier lies
  outside the `<workspaceId>:` namespace so that a workspace-wide Streams
  token cannot read private content (**Intent**;
  [E-D210](evidence.md#e-d210)).
- **Task.** The product surface is gone. The helpers remain so that account
  deletion and stream mapping can still find leftover rooms (**Intent**;
  [E-D254](evidence.md#e-d254)).
- **Agent configuration and preview comment.** These prefixes are handled by
  the stream mapping, but this study did not read their schemas or writers.

## Related Flock documents

These are Flock key-value documents, not Loro documents. They are listed
here because they share the repository and the transport.

| Flock | Identifier | Described in |
| ----- | ---------- | ------------ |
| Machine Flock | `<workspaceId>:mf:<machineId>` | [The Flock protocol](../flock-protocol/README.md) |
| Workspace catalogue | `<workspaceId>:wf:workspace` | [Persistence and synchronization](persistence-and-sync.md#the-workspace-catalogue) |
| Schedule registry | `<workspaceId>:sr` | Not covered |
| Code collaboration file index and signal | `<workspaceId>:fi:<masterSessionId>`, `<workspaceId>:fis:<masterSessionId>` | Not covered |

_Table 2: Flock documents that share the workspace repository._

Sources: [E-D255](evidence.md#e-d255),
[E-D213](evidence.md#e-d213),
[E-D178](evidence.md#e-d178).

## Reading `:meta`

A native named Flock reader can reuse all three layers below for the tested
plaintext configurations. The catalogue projection is specific to `:meta`.
The package declares a Flock handle and documents metadata access before
body access ([E-MR1 and E-MR2](../flock-protocol/evidence.md#e-mr1)).
The transport conclusions come from observations with synthetic rooms.

| Layer | What the reader can reuse | Evidence |
| ----- | ------------------------- | -------- |
| [Snapshot, #8](../flock-protocol/snapshot-format.md) | Apply the configured snapshot decoder, then read the FLK2 file. Both rooms were tested with identity and Zstandard codecs. | [E-MR3](../flock-protocol/evidence.md#e-mr3), [E-MR15](../flock-protocol/evidence.md#e-mr15) |
| [Updates, #9](../flock-protocol/replication.md#json-update-bundles) | Decode each version 0 bundle and merge clocked entries. Preserve value presence before import. | [E-MR4](../flock-protocol/evidence.md#e-mr4) |
| [Framing, #13](../flock-protocol/replication.md#delivery) | Unwrap multipart bootstrap, offset bytes or live events. Read four-byte big-endian lengths on update items only. | [E-MR4 and E-MR5](../flock-protocol/evidence.md#e-mr4) |

_Table 3: Observed compatibility with the named Flock reader._

**Observed.** With Zstandard configured for snapshots, both rooms still
sent uncompressed JSON update items. Independent replay of the decompressed
snapshot and tail agreed with replay from the origin. Both readers also
accepted the stand-in's bootstrap and live events
([E-MR16 to E-MR18](../flock-protocol/evidence.md#e-mr16)).

### From tuples to rows

Decode the whole tuple before matching it. Its second string is the room ID,
including its prefix. For instance, `["e","session-a"]` and
`["m","session-a","x:y"]` refer to the same session. Neither the bare suffix
`a` nor its body stream `w:s:a` occurs in that position. The colon belongs
to one field name. Group `["e","machine-b"]` with
`["m","machine-b","name"]` the same way. Take field values from the entry
data, separate from Flock's optional entry metadata.

Apply the [document kinds](#document-kinds) rule before listing rows.
Require a non-empty suffix after `session-` and exclude `session-comment-`
even with a true existence value. Recognize `machine-<machineId>` without
requiring a body. The observed producer emitted only the two tuple shapes
above ([E-MR6](../flock-protocol/evidence.md#e-mr6)). Other producers or
older stores may differ. Flag unfamiliar shapes that could affect the scan
and withhold a completeness claim until their meaning is known.

Resolve each full key by the named Flock clock rule before grouping fields.
In both replay orders, independent fields of one session survived and the
later clock won the shared title ([E-MR9](../flock-protocol/evidence.md#e-mr9),
observed). Retain clocks even for cleared keys to prevent older data from
resurfacing.

| Winning entry | Reader decision |
| ------------- | --------------- |
| Existence data is Boolean true | Present, even without fields. |
| Existence data is Boolean false | Deleted. Retained fields cannot restore membership. |
| No existence key | Unknown. A covered scan establishes no current entry, with no evidence of a past deletion. |
| Clocked existence key without data | Unknown. Retain the tombstone separately from absence. |
| Other existence value | Unknown. Report the unsupported value. |
| Field with a clock and no data | Cleared. Omit the field from the projected values. |
| Field with explicit JSON `null` | Keep the field and its null value. |

_Table 4: Reader decisions from [observations E-MR6 to
E-MR8](../flock-protocol/evidence.md#e-mr6). Unknown is a conservative
classification. Only the injected control supplied an existence tombstone._

Present and deleted describe index membership. In a separate fixture,
fields named `deleted`, `exists` and `e` disagreed with the index. The
repository still reported a present record
([E-MR10](../flock-protocol/evidence.md#e-mr10), observed). Keep these fields
separate. Which rows a particular application displays under conflicting
flags remains unestablished.

In update JSON, test for a `d` member. In snapshots, test the value presence
bit. In particular, JSON import in the tested package discarded explicit
null while file import preserved it
([E-MR7](../flock-protocol/evidence.md#e-mr7), observed). Compare against the
bytes when checking a native reader.

### Coverage and freshness

Use the [history rules](../flock-protocol/replication.md#history-coverage)
for this stream. Report the applied cutoff alongside the catalogue. A view
is complete through that cutoff only after continuous decoded replay from
the origin, or a trusted covering snapshot followed by a continuous decoded
tail, and a full scan of relevant keys at that same stable revision. Include
field-only IDs among unknowns. An index-only scan cannot find them.

A known gap, uncovered `410`, incomplete item at the cutoff, failed decode
or interrupted scan leaves a partial result. If continuity or snapshot
coverage cannot be established, report coverage as indeterminate. Never
translate a transport error into an empty catalogue. A complete older view
remains complete through its own cutoff and becomes stale when a newer
boundary is known. Without a comparable latest boundary, freshness is
unverified.

Independent replay reproduced the rows on both paths
([E-MR11](../flock-protocol/evidence.md#e-mr11)). The verifier also
identified [partial views](../flock-protocol/evidence.md#e-mr13) and a
[stale view](../flock-protocol/evidence.md#e-mr14).

Hosted retention, snapshot coverage, other codecs and protected streams
remain unestablished by these probes. For Murder this limits session
catalogue coverage only. Machine and workspace Flocks can be read separately.
See the [internal metadata Flock](metadata-store.md) for mutation traces,
flag precedence, recovery and the read-only profile.

## Session lifetime

**Creation.** A session comes into being as a metadata record. On the daemon,
`createSession` mints a UUID, builds the metadata with an `initializing`
status, and upserts it; no document is written
([E-D52](evidence.md#e-d52)). The document is opened lazily,
the first time something needs it ([E-D59](evidence.md#e-d59)).

Clients create sessions too. The renderer's writer interface has an
operation that authors a new session's metadata and first user turn as one
unit, against the renderer's own repository, which it uploads over its own
connection (**Intent**; [E-D177](evidence.md#e-d177),
[E-D177](evidence.md#e-d177)). The daemon expects
this: a failure to join a session's stream, typically because the web client
is still creating it, is retried with capped backoff (**Intent**;
[E-D61](evidence.md#e-d61)).

**History backend.** Session history normally lives in the Loro document. A
metadata field selects the backend, `'loro'` or `'roost'`, defaulting to
`'loro'`; with another backend the daemon composes only the control mirror
and no Loro history reader ([E-D227](evidence.md#e-d227),
[E-D58](evidence.md#e-d58)). This set describes the
Loro backend.

**Deletion.** Hard deletion calls `repo.deleteDoc` on the room, from the
session command and from the renderer's writer
([E-D8](evidence.md#e-d8),
[E-D176](evidence.md#e-d176)).
