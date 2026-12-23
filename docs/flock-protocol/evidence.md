# Evidence index

Every citation of the form `E-…` in this documentation resolves to a row below.
Lody sources are linked at commit
[`61bd9701a`](https://github.com/LodyAI/Lody/tree/61bd9701a5ed6899a9f42787df682acfc3fd7d4b);
line numbers refer to that commit. Upstream sources are files inside the
published npm packages, linked through unpkg, with line numbers from the package
as published.

The **Basis** column says how each row was established:

- **Read**: the cited lines were read directly during this study.
- **Checked**: reported by a research pass, then the cited lines were read to
  confirm them.
- **Reported**: reported by a research pass and not independently re-read.
  Treat the line numbers as approximate.

The rows under [JSON update bundles](#json-update-bundles),
[tuple keys](#tuple-keys), [local write clock](#local-write-clock),
[clocks](#clocks), [version summaries](#version-summaries),
[stream records and history](#stream-records-and-history) and
[snapshot format probes](#snapshot-format-probes), and row [E-U3](#e-u3),
were established without reading any upstream implementation, and use three
further labels:

- **Observed**: behaviour seen by calling the public interface of the
  published package and comparing inputs with outputs.
- **Declared**: read from a type declaration file in the published package.
- **Documented**: read from the README in the published package.

Rows with these labels summarize the upstream material in this study's own
words and quote none of it.

The [hand-made snapshot files](#hand-made-snapshot-files) section records the
files that the snapshot format probes assembled by hand.

## Keys and rows

| Id | Location | Shows | Basis |
| -- | -------- | ----- | ----- |
| <a id="e-k1"></a>E-K1 | `packages/shared/src/machine-flock.ts` [44–47](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/shared/src/machine-flock.ts#L44-L47) | Machine Flock document id `<workspaceId>:mf:<machineId>`. | Read |
| <a id="e-k2"></a>E-K2 | `packages/shared/src/machine-flock.ts` [183–235](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/shared/src/machine-flock.ts#L183-L235) | The key types of every row family. | Read |
| <a id="e-k3"></a>E-K3 | `packages/shared/src/machine-flock.ts` [312–387](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/shared/src/machine-flock.ts#L312-L387) | `machineFlockKeys`: the only key builders. | Read |
| <a id="e-k4"></a>E-K4 | `packages/shared/src/machine-flock.ts` [389–595](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/shared/src/machine-flock.ts#L389-L595) | `parseMachineFlockKey`: recognizes keys; anything else is ignored. | Read |
| <a id="e-k5"></a>E-K5 | `packages/shared/src/machine-flock.ts` [668–686](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/shared/src/machine-flock.ts#L668-L686), [710–727](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/shared/src/machine-flock.ts#L710-L727) | Family prefixes and prefix-scan reading. | Read |
| <a id="e-k6"></a>E-K6 | `packages/shared/src/machine-flock.ts` [1253–1282](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/shared/src/machine-flock.ts#L1253-L1282) | `writeMachineFlockRowToFlock`: normalize, skip no-op writes, set, commit. | Read |
| <a id="e-k7"></a>E-K7 | `packages/shared/src/machine-flock.ts` [1355–1368](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/shared/src/machine-flock.ts#L1355-L1368) | `deleteMachineFlockRowFromFlock`: delete only an existing row. | Read |
| <a id="e-k8"></a>E-K8 | `packages/shared/src/machine-flock.ts` [1370–1410](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/shared/src/machine-flock.ts#L1370-L1410) | `applyMachineFlockRowEvents`: fold event batches into a row map. | Read |
| <a id="e-k9"></a>E-K9 | `packages/shared/src/machine-flock.ts` [1412–1490](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/shared/src/machine-flock.ts#L1412-L1490) | `parseMachineFlockRow`: per-family validation; key and embedded id must agree. | Read |
| <a id="e-k10"></a>E-K10 | `packages/shared/src/machine-flock.ts` [121–164](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/shared/src/machine-flock.ts#L121-L164) | `ProviderSetupStatus`, `ProviderSetupTask` and `ProviderSetupCancellation`, with their design comments. | Read |
| <a id="e-k11"></a>E-K11 | `packages/shared/src/machine-flock.ts` [72–114](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/shared/src/machine-flock.ts#L72-L114) | The command value types, including `MachineDeleteLocalProjectCommand`. | Read |
| <a id="e-k12"></a>E-K12 | `packages/shared/src/machine-flock.ts` [993–1032](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/shared/src/machine-flock.ts#L993-L1032) | `applyProviderSetupCancellationToFlock`: given a marker, delete setup, config and rate limits in one commit. | Read |
| <a id="e-k13"></a>E-K13 | `packages/shared/src/workspace-flock.ts` [17–57](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/shared/src/workspace-flock.ts#L17-L57) | Workspace Flock id and key families. | Checked |
| <a id="e-k14"></a>E-K14 | `packages/shared/src/time-sync.ts` [98–100](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/shared/src/time-sync.ts#L98-L100); `packages/components/src/atoms/agents.ts` [120](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/components/src/atoms/agents.ts#L120); `packages/components/src/hooks/use-remove-local-project.ts` [88](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/components/src/hooks/use-remove-local-project.ts#L88) | `getServerNow()` and its use for `cancelledAt` and `requestedAt` on the desktop. | Read |
| <a id="e-k15"></a>E-K15 | `apps/cli/src/lib/loro/doc.ts` [4081–4112](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/loro/doc.ts#L4081-L4112), [4116–4230](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/loro/doc.ts#L4116-L4230) | Daemon writers of rate-limit and capability rows. | Read |

_Table 1: Evidence for keys and rows._

## Sync coordinator

| Id | Location | Shows | Basis |
| -- | -------- | ----- | ----- |
| <a id="e-s1"></a>E-S1 | `apps/cli/src/lib/loro/machine-flock-sync-coordinator.ts` [27–43](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/loro/machine-flock-sync-coordinator.ts#L27-L43) | Per-document coordinator state; all in memory. | Read |
| <a id="e-s2"></a>E-S2 | `apps/cli/src/lib/loro/machine-flock-sync-coordinator.ts` [101–126](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/loro/machine-flock-sync-coordinator.ts#L101-L126) | `markDirty`: set dirty, bump `dirtyVersion`, join, `syncNow`. | Read |
| <a id="e-s3"></a>E-S3 | `apps/cli/src/lib/loro/machine-flock-sync-coordinator.ts` [128–145](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/loro/machine-flock-sync-coordinator.ts#L128-L145) | `syncNow`: single-flight; callers share `activeSync`. | Read |
| <a id="e-s4"></a>E-S4 | `apps/cli/src/lib/loro/machine-flock-sync-coordinator.ts` [147–164](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/loro/machine-flock-sync-coordinator.ts#L147-L164) | `retryDirtyNow`: clear timer, reset backoff, sync every dirty document. | Read |
| <a id="e-s5"></a>E-S5 | `apps/cli/src/lib/loro/machine-flock-sync-coordinator.ts` [183–244](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/loro/machine-flock-sync-coordinator.ts#L183-L244) | A sync: timeout, confirmation test, the zero-transport case, the `dirtyVersion` comparison. | Read |
| <a id="e-s6"></a>E-S6 | `apps/cli/src/lib/loro/machine-flock-sync-coordinator.ts` [245–256](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/loro/machine-flock-sync-coordinator.ts#L245-L256) | Failure path: stay dirty, schedule a retry. | Read |
| <a id="e-s7"></a>E-S7 | `apps/cli/src/lib/loro/machine-flock-sync-coordinator.ts` [259–318](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/loro/machine-flock-sync-coordinator.ts#L259-L318) | `ensureStateJoined`: join, capture the `streams` binding, rejoin a recoverable room. | Read |
| <a id="e-s8"></a>E-S8 | `apps/cli/src/lib/loro/machine-flock-sync-coordinator.ts` [320–341](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/loro/machine-flock-sync-coordinator.ts#L320-L341) | Room status change: release and, if dirty, schedule a retry. | Read |
| <a id="e-s9"></a>E-S9 | `apps/cli/src/lib/loro/machine-flock-sync-coordinator.ts` [358–392](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/loro/machine-flock-sync-coordinator.ts#L358-L392) | `scheduleRetry`: one timer, backoff from 1 s to 60 s. | Read |
| <a id="e-s10"></a>E-S10 | `apps/cli/src/lib/loro/connection-recovery.ts` [65–77](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/loro/connection-recovery.ts#L65-L77) | `computeLoroReconnectDelayMs`: exponential backoff with jitter. | Read |
| <a id="e-s11"></a>E-S11 | `apps/cli/src/lib/loro/doc.ts` [815–829](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/loro/doc.ts#L815-L829) | Wiring of `onStreamsOnline` to `retryDirtyNow`, with the "ONLY wake-up" comment. | Read |
| <a id="e-s12"></a>E-S12 | `apps/cli/src/lib/loro/timeout-utils.ts` [7](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/loro/timeout-utils.ts#L7) | `SYNC_CONFIRMATION_TIMEOUT_MS = 30_000`. | Read |
| <a id="e-s13"></a>E-S13 | `apps/cli/src/lib/loro/streams-room-binding.ts` [6–26](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/loro/streams-room-binding.ts#L6-L26), [41–53](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/loro/streams-room-binding.ts#L41-L53) | Detached-aware room binding; only `disconnected` and `error` are recoverable. | Read |
| <a id="e-s14"></a>E-S14 | `apps/cli/src/lib/loro/AGENTS.md` [58–63](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/loro/AGENTS.md#L58-L63), [119–124](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/loro/AGENTS.md#L119-L124) | "Streams cursors are replica-bound" and "Machine Flock writes for this machine are local-first". | Read |
| <a id="e-s15"></a>E-S15 | `apps/cli/src/lib/message-handler.ts` [4634–4668](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/message-handler.ts#L4634-L4668) | Daemon row write and delete: change, `repo.flush()`, `markMachineFlockDocDirty`. | Read |
| <a id="e-s16"></a>E-S16 | `apps/cli/src/lib/local-project-meta.ts` [157–166](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/local-project-meta.ts#L157-L166) | Fallback when no coordinator is supplied: one best-effort `syncOnce()`. | Read |
| <a id="e-s17"></a>E-S17 | `apps/cli/src/lib/loro/AGENTS.md` [140–158](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/loro/AGENTS.md#L140-L158) | The two recovery signals, `onStreamsOnline` and `onMetaRoomSynced`, and why they stay separate. | Read |

_Table 2: Evidence for the sync coordinator._

## Command watcher

| Id | Location | Shows | Basis |
| -- | -------- | ----- | ----- |
| <a id="e-c1"></a>E-C1 | `apps/cli/src/lib/loro/machine-flock-command-watcher.ts` [28–35](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/loro/machine-flock-command-watcher.ts#L28-L35) | The watcher's contract: scan-based reconnect correctness. | Read |
| <a id="e-c2"></a>E-C2 | `apps/cli/src/lib/loro/machine-flock-command-watcher.ts` [126–164](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/loro/machine-flock-command-watcher.ts#L126-L164) | `connect`: subscribe to events, join, wait for `firstSyncedWithRemote` when required. | Read |
| <a id="e-c3"></a>E-C3 | `apps/cli/src/lib/loro/machine-flock-command-watcher.ts` [166–181](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/loro/machine-flock-command-watcher.ts#L166-L181) | `markReady` and `releaseRoom`: `ready` is set on authority and cleared on release. | Read |
| <a id="e-c4"></a>E-C4 | `apps/cli/src/lib/loro/machine-flock-command-watcher.ts` [183–192](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/loro/machine-flock-command-watcher.ts#L183-L192) | Rejoin with bounded backoff. | Read |
| <a id="e-c5"></a>E-C5 | `apps/cli/src/lib/message-handler.ts` [3592–3601](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/message-handler.ts#L3592-L3601) | Watcher wiring: `waitForRemoteAuthority: cloudPort.kind !== 'local'`; both paths call `rescanMachineCommands`. | Read |
| <a id="e-c6"></a>E-C6 | `apps/cli/src/lib/message-handler.ts` [4578–4597](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/message-handler.ts#L4578-L4597) | `rescanMachineCommands`: per-family drain and the authority gate on provider setup. | Read |
| <a id="e-c7"></a>E-C7 | `apps/cli/src/lib/message-handler.ts` [589–609](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/message-handler.ts#L589-L609) | `getMachineCommandEventImpact`: which families an event batch touched. | Read |
| <a id="e-c8"></a>E-C8 | `apps/cli/src/lib/loro/AGENTS.md` [126–138](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/loro/AGENTS.md#L126-L138) | "Durable commands are scanned, not evented". | Read |

_Table 3: Evidence for the command watcher._

## Provider setup

| Id | Location | Shows | Basis |
| -- | -------- | ----- | ----- |
| <a id="e-p1"></a>E-P1 | `apps/cli/src/lib/provider-setup-manager.ts` [51–55](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/provider-setup-manager.ts#L51-L55) | `RESUMABLE_STATUSES`. | Read |
| <a id="e-p2"></a>E-P2 | `apps/cli/src/lib/provider-setup-manager.ts` [110–126](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/provider-setup-manager.ts#L110-L126) | `kick`: single-flight drain with a re-request flag. | Read |
| <a id="e-p3"></a>E-P3 | `apps/cli/src/lib/provider-setup-manager.ts` [136–148](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/provider-setup-manager.ts#L136-L148) | `resumeAfterAuthentication`: `awaiting-auth` to `queued`, `attempt + 1`. | Read |
| <a id="e-p4"></a>E-P4 | `apps/cli/src/lib/provider-setup-manager.ts` [156–174](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/provider-setup-manager.ts#L156-L174) | `drain`: reconcile cancellations, then process resumable setups oldest first. | Read |
| <a id="e-p5"></a>E-P5 | `apps/cli/src/lib/provider-setup-manager.ts` [176–186](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/provider-setup-manager.ts#L176-L186) | `processOne` entry guards. | Read |
| <a id="e-p6"></a>E-P6 | `apps/cli/src/lib/provider-setup-manager.ts` [189–238](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/provider-setup-manager.ts#L189-L238) | Runtime preparation and its failure codes. | Read |
| <a id="e-p7"></a>E-P7 | `apps/cli/src/lib/provider-setup-manager.ts` [240–279](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/provider-setup-manager.ts#L240-L279) | Verification: forced live probe, publish, `awaiting-auth` or failure. | Read |
| <a id="e-p8"></a>E-P8 | `apps/cli/src/lib/provider-setup-manager.ts` [293–316](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/provider-setup-manager.ts#L293-L316) | `reconcileCancellations`: apply every marker for this machine at `max(now, cancelledAt)`. | Read |
| <a id="e-p9"></a>E-P9 | `apps/cli/src/lib/provider-setup-manager.ts` [357–371](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/provider-setup-manager.ts#L357-L371) | `readSetup`: a cancelled setup reads as absent. | Read |
| <a id="e-p10"></a>E-P10 | `apps/cli/src/lib/provider-setup-manager.ts` [384–414](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/provider-setup-manager.ts#L384-L414) | `updateStatus` and `fail`: re-read, require the same `attempt`. | Read |
| <a id="e-p11"></a>E-P11 | `apps/cli/src/lib/provider-setup-manager.ts` [447–497](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/provider-setup-manager.ts#L447-L497) | `publishVerifiedConfig`: the four branches; publish is one commit. | Read |
| <a id="e-p12"></a>E-P12 | `.agents/docs/cli-lib-provider-setup.md` [9–35](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/.agents/docs/cli-lib-provider-setup.md#L9-L35), [37–49](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/.agents/docs/cli-lib-provider-setup.md#L37-L49), [51–55](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/.agents/docs/cli-lib-provider-setup.md#L51-L55) | Design rules: rows and ownership, when the queue may start, secrets. | Read |
| <a id="e-p13"></a>E-P13 | `packages/components/src/atoms/agents.ts` [119–160](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/components/src/atoms/agents.ts#L119-L160) | Client cancellation: marker first and awaited, then best-effort deletes. | Checked |
| <a id="e-p14"></a>E-P14 | `packages/components/src/atoms/agents.ts` [398–408](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/components/src/atoms/agents.ts#L398-L408), [418–430](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/components/src/atoms/agents.ts#L418-L430) | Client create (`queued`, attempt 1) and retry (`attempt + 1`). | Checked |
| <a id="e-p15"></a>E-P15 | `apps/cli/src/lib/provider-setup-manager.test.ts` [515–577](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/provider-setup-manager.test.ts#L515-L577) | Test: "converges cancellation over a config published concurrently on another replica". | Read |
| <a id="e-p16"></a>E-P16 | `apps/cli/src/lib/loro/doc.ts` [2004–2033](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/loro/doc.ts#L2004-L2033) | `getAgentConfigForMachineLaunch`: daemon-authoritative sources only; a cancelled setup is rejected. | Read |

_Table 4: Evidence for provider setup._

## Local projects and retired commands

| Id | Location | Shows | Basis |
| -- | -------- | ----- | ----- |
| <a id="e-d1"></a>E-D1 | `packages/components/src/hooks/use-remove-local-project.ts` [77–102](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/components/src/hooks/use-remove-local-project.ts#L77-L102) | Client request: write the command with `requestedAt`, resync in the background, return. | Checked |
| <a id="e-d2"></a>E-D2 | `packages/components/src/hooks/use-remove-local-project.ts` [121–179](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/components/src/hooks/use-remove-local-project.ts#L121-L179) | Client acknowledgement of a completed command. | Checked |
| <a id="e-d3"></a>E-D3 | `apps/cli/src/lib/message-handler.ts` [5029–5065](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/message-handler.ts#L5029-L5065) | `processDeleteLocalProjectRequests`: skip completed and in-flight, process, complete or delete. | Read |
| <a id="e-d4"></a>E-D4 | `apps/cli/src/lib/message-handler.ts` [5120–5205](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/message-handler.ts#L5120-L5205) | `deleteLocalProjectResources`: stale request, still referenced, or removable. | Read |
| <a id="e-d5"></a>E-D5 | `apps/cli/src/lib/local-project-meta.ts` [63–68](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/local-project-meta.ts#L63-L68) | `shouldApplyMachineDeleteLocalProjectCommand`: `createdAtMs <= requestedAt`. | Read |
| <a id="e-d6"></a>E-D6 | `apps/cli/src/lib/local-project-meta.ts` [197–232](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/local-project-meta.ts#L197-L232) | `removeMachineLocalProject`. | Read |
| <a id="e-d7"></a>E-D7 | `apps/cli/src/lib/message-handler.ts` [11554–11587](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/message-handler.ts#L11554-L11587) | Daemon registration keeps an existing `createdAtMs`. | Read |
| <a id="e-d8"></a>E-D8 | `packages/components/src/lib/local-project-import.ts` [60–79](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/components/src/lib/local-project-import.ts#L60-L79), [139–158](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/components/src/lib/local-project-import.ts#L139-L158) | Client row rewrite for visibility; client registration by put-if-absent. | Read |
| <a id="e-d9"></a>E-D9 | `apps/cli/src/lib/local-project-meta.ts` [29–50](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/local-project-meta.ts#L29-L50); `apps/cli/src/lib/local-project-history-sync-service.ts` [923–953](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/local-project-history-sync-service.ts#L923-L953) | The machine catalogue write lock and the history rewrite that re-reads under it. | Read |
| <a id="e-d10"></a>E-D10 | `packages/components/src/lib/machine-flock-machine-meta-overlay.ts` [53–66](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/components/src/lib/machine-flock-machine-meta-overlay.ts#L53-L66), [82](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/components/src/lib/machine-flock-machine-meta-overlay.ts#L82) | Clients hide a project that has a delete command row. | Checked |
| <a id="e-d11"></a>E-D11 | `apps/cli/src/lib/message-handler.ts` [621–628](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/message-handler.ts#L621-L628), [4686–4692](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/message-handler.ts#L4686-L4692), [4966–5008](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/message-handler.ts#L4966-L5008) | Session archive and delete are observed, not commanded; legacy command rows are discarded. | Read |
| <a id="e-d12"></a>E-D12 | `apps/mobile/ios/packages/cloud-runtime/src/runtime/archive-session.ts` [270–289](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/mobile/ios/packages/cloud-runtime/src/runtime/archive-session.ts#L270-L289) | iOS still writes `['cmd','archiveSession', id]` and ignores an append failure. | Checked |
| <a id="e-d13"></a>E-D13 | `packages/components/src/hooks/use-session-actions.ts` [782–795](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/components/src/hooks/use-session-actions.ts#L782-L795) | Client whole-row `put` of a project row to record imported history. | Read |

_Table 5: Evidence for local projects and retired commands._

## Transports and clients

| Id | Location | Shows | Basis |
| -- | -------- | ----- | ----- |
| <a id="e-t1"></a>E-T1 | `apps/cli/src/lib/loro/streams-transport.ts` [86–99](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/loro/streams-transport.ts#L86-L99) | Stream id equals the Flock document id; `createRepoStreamsPersistence`; barrier before cursor. | Checked |
| <a id="e-t2"></a>E-T2 | `apps/cli/src/lib/loro/sqlite-repo-store.ts` [84–105](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/loro/sqlite-repo-store.ts#L84-L105), [145–167](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/loro/sqlite-repo-store.ts#L145-L167) | Reading `replica_checkpoints`; cursor scopes for the daemon and one-shot commands. | Read |
| <a id="e-t3"></a>E-T3 | `apps/cli/tests/cli-streams-replica-checkpoints.test.ts` [242–265](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/tests/cli-streams-replica-checkpoints.test.ts#L242-L265), [289–320](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/tests/cli-streams-replica-checkpoints.test.ts#L289-L320), [322–332](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/tests/cli-streams-replica-checkpoints.test.ts#L322-L332) | Tests: stale one-shot replica bootstraps; failed write then crash; normal restart. | Checked |
| <a id="e-t4"></a>E-T4 | `.agents/notes/implemented/architecture/2026-09-27-loro-repo-flock-persistence-migration.md` [10](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/.agents/notes/implemented/architecture/2026-09-27-loro-repo-flock-persistence-migration.md#L10), [66–80](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/.agents/notes/implemented/architecture/2026-09-27-loro-repo-flock-persistence-migration.md#L66-L80), [229](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/.agents/notes/implemented/architecture/2026-09-27-loro-repo-flock-persistence-migration.md#L229), [259–266](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/.agents/notes/implemented/architecture/2026-09-27-loro-repo-flock-persistence-migration.md#L259-L266) | The migration note: the mismatches found, the "behind is always safe" rule, the local-plane limit, the test ablations. | Read |
| <a id="e-t5"></a>E-T5 | `packages/shared/src/local-loro-transport.ts` [385–402](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/shared/src/local-loro-transport.ts#L385-L402), [575–618](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/shared/src/local-loro-transport.ts#L575-L618), [794–816](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/shared/src/local-loro-transport.ts#L794-L816) | Local plane client: join with `haveVersion`, optimistic up-sync, reconcile after join. | Checked |
| <a id="e-t6"></a>E-T6 | `packages/shared/src/local-loro-data-plane-server.ts` [1085–1114](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/shared/src/local-loro-data-plane-server.ts#L1085-L1114) | Local plane server: catch-up export and the true `serverVersion`. | Checked |
| <a id="e-t7"></a>E-T7 | `packages/components/src/providers/workspace-target-router.ts` [244–270](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/components/src/providers/workspace-target-router.ts#L244-L270) | Which transports a room mounts. | Checked |
| <a id="e-t8"></a>E-T8 | `packages/components/src/hooks/use-machine-flock-rows.ts` [576–593](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/components/src/hooks/use-machine-flock-rows.ts#L576-L593), [905–1003](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/components/src/hooks/use-machine-flock-rows.ts#L905-L1003) | Renderer: zero-transport report is unconfirmed; snapshot, subscribe, join, first sync, rescan. | Checked |
| <a id="e-t9"></a>E-T9 | `packages/components/src/providers/workspace-writer-impl.ts` [124–162](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/components/src/providers/workspace-writer-impl.ts#L124-L162); `packages/components/src/providers/workspace-writer.ts` [8–16](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/components/src/providers/workspace-writer.ts#L8-L16); `packages/components/src/atoms/agents.ts` [55–56](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/components/src/atoms/agents.ts#L55-L56) | The renderer's writer: local `set`/`delete` and `commit` with no explicit timestamp and no wait; the dual-author header; the stale comment. | Read |
| <a id="e-t10"></a>E-T10 | `apps/mobile/ios/packages/cloud-runtime/src/runtime/provider-settings.ts` [529–558](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/mobile/ios/packages/cloud-runtime/src/runtime/provider-settings.ts#L529-L558) | iOS cancellation: marker append, then clean-up; `Date.now()` timestamps. | Checked |
| <a id="e-t11"></a>E-T11 | `apps/mobile/ios/packages/cloud-runtime/src/runtime/archive-session.ts` [96–104](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/mobile/ios/packages/cloud-runtime/src/runtime/archive-session.ts#L96-L104) | iOS append of one JSON frame to the stream. | Checked |
| <a id="e-t12"></a>E-T12 | `.agents/docs/cli-lib-local-loro-data-plane.md` [30–33](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/.agents/docs/cli-lib-local-loro-data-plane.md#L30-L33), [86–89](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/.agents/docs/cli-lib-local-loro-data-plane.md#L86-L89), [102–105](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/.agents/docs/cli-lib-local-loro-data-plane.md#L102-L105) | Local data plane rules: authentication, room bridging, no cloud status forwarding. | Read |
| <a id="e-t13"></a>E-T13 | `apps/cli/src/lib/loro/streams-transport.ts` [100–112](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/loro/streams-transport.ts#L100-L112) | The daemon's transport always has a snapshot codec: Lody's own, unless protected content supplies one. For plaintext content, snapshot upload is always permitted, with `debounceMs: 5_000`. The daemon passes no byte threshold, so the package's default stays in force ([E-F13](#e-f13), [E-F25](#e-f25)). | Read |
| <a id="e-t14"></a>E-T14 | `apps/cli/src/lib/loro/streams-transport.ts` [113–125](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/cli/src/lib/loro/streams-transport.ts#L113-L125); `packages/shared/src/workspace-streams-content.ts` [13–25](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/shared/src/workspace-streams-content.ts#L13-L25), [50–94](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/shared/src/workspace-streams-content.ts#L50-L94) | Content is `plaintext` or `protected`. Protected content must resolve every room, a Machine Flock room of the workspace included, to a provider with `readPolicy: 'encrypted-only'` and `writePolicy: 'encrypt'`. | Read |
| <a id="e-t15"></a>E-T15 | `packages/shared/src/streams-snapshot-codec.ts` [7–33](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/packages/shared/src/streams-snapshot-codec.ts#L7-L33) | Lody's snapshot codec: compress with Zstandard; decompress only bytes that begin `28 b5 2f fd`, and return anything else unchanged, for snapshots written before compression was introduced. | Read |
| <a id="e-t16"></a>E-T16 | `apps/mobile/ios/packages/cloud-runtime/src/frames.ts` [1–21](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/mobile/ios/packages/cloud-runtime/src/frames.ts#L1-L21); `apps/mobile/ios/packages/cloud-runtime/src/runtime/archive-session.ts` [96–104](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/mobile/ios/packages/cloud-runtime/src/runtime/archive-session.ts#L96-L104) | iOS frames an append as a four-byte big-endian length and the bytes, sent as `application/octet-stream`. Its reader returns a body that begins with `{` as one item, throws on a truncated length or body, and skips a zero-length item. | Read |
| <a id="e-t17"></a>E-T17 | `pnpm-workspace.yaml` [29](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/pnpm-workspace.yaml#L29), [33–34](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/pnpm-workspace.yaml#L33-L34), [57](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/pnpm-workspace.yaml#L57), [218–220](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/pnpm-workspace.yaml#L218-L220) | Lody pins `@loro-dev/streams-client` 0.12.2, `@loro-dev/streams-crdt` 0.20.0 and `loro-repo` 0.25.0, takes `@loro-dev/flock-wasm` at `^0.5.0`, and overrides `loro-repo`'s own dependencies to those versions. | Read |

_Table 6: Evidence for transports and clients._

## Upstream packages

| Id | Location | Shows | Basis |
| -- | -------- | ----- | ----- |
| <a id="e-u0"></a>E-U0 | `pnpm-workspace.yaml` [29](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/pnpm-workspace.yaml#L29), [34](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/pnpm-workspace.yaml#L34), [57](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/pnpm-workspace.yaml#L57) | Pinned versions of `@loro-dev/flock-wasm`, `@loro-dev/streams-crdt` and `loro-repo`. The published packages are on npm; see [[33]](references.md#ref-33). | Read |
| <a id="e-u1"></a>E-U1 | [`@loro-dev/flock-wasm@0.5.0` `README.md`](https://unpkg.com/@loro-dev/flock-wasm@0.5.0/README.md) lines 55–61, 65–66 | Conflict resolution order and the informal convergence claim; keys and values. | Checked |
| <a id="e-u2"></a>E-U2 | [`@loro-dev/flock-wasm@0.5.0` `README.md`](https://unpkg.com/@loro-dev/flock-wasm@0.5.0/README.md) lines 70–74 | Tombstones. | Checked |
| <a id="e-u3"></a>E-U3 | [`@loro-dev/flock-wasm@0.5.0` `README.md`](https://unpkg.com/@loro-dev/flock-wasm@0.5.0/README.md) lines 328–335 | `now` defaults to `Date.now()`. An existing key is said to be replaced only by a higher clock, and a local `put` is said always to replace it because the local clock advances. | Documented |
| <a id="e-u4"></a>E-U4 | [`@loro-dev/flock-wasm@0.5.0` `README.md`](https://unpkg.com/@loro-dev/flock-wasm@0.5.0/README.md) lines 385–386 | Deletes compete by clock; deleting a missing or deleted key is a no-op. | Checked |
| <a id="e-u5"></a>E-U5 | [`@loro-dev/flock-wasm@0.5.0` `README.md`](https://unpkg.com/@loro-dev/flock-wasm@0.5.0/README.md) lines 616–620, 632–638, 670 | `version()`, `inclusiveVersion()` and `exportJson(from)`. | Checked |
| <a id="e-u6"></a>E-U6 | [`@loro-dev/flock-wasm@0.5.0` `README.md`](https://unpkg.com/@loro-dev/flock-wasm@0.5.0/README.md) lines 827, 836 | Synchronous event delivery; batch `source`. | Checked |
| <a id="e-u8"></a>E-U8 | [`loro-repo@0.25.0` `README.md`](https://unpkg.com/loro-repo@0.25.0/README.md) lines 409–431, 452–456, 518–524, 573–577 | Replica-bound checkpoints: IndexedDB capture and lineage marker, strict durability, SQLite generation check, the `replica_checkpoints` table. | Read |
| <a id="e-u9"></a>E-U9 | [`loro-repo@0.25.0` `dist/storage/sqlite.js`](https://unpkg.com/loro-repo@0.25.0/dist/storage/sqlite.js) lines 249–252, 258–283 | Delete triggers; "one extra bootstrap, never a skipped range". | Checked |
| <a id="e-u10"></a>E-U10 | [`loro-repo@0.25.0` `dist/index.js`](https://unpkg.com/loro-repo@0.25.0/dist/index.js) lines 2301–2316 | `sync()` with no transport returns `{ ok: true, outcome: "no-route", transports: [] }` at once. | Read |
| <a id="e-u11"></a>E-U11 | [`loro-repo@0.25.0` `dist/index.js`](https://unpkg.com/loro-repo@0.25.0/dist/index.js) lines 3729–3737 | `openFlockDoc` returns `{ flock, syncOnce, joinRoom }`. | Read |
| <a id="e-u12"></a>E-U12 | [`@loro-dev/streams-crdt@0.20.0` `README.md`](https://unpkg.com/@loro-dev/streams-crdt@0.20.0/README.md) lines 1459–1465 | The cursor advances only after apply, durability hook and cursor store write. | Checked |
| <a id="e-u13"></a>E-U13 | [`@loro-dev/streams-crdt@0.20.0` `dist/stream-id-DDGs_Rtv.js`](https://unpkg.com/@loro-dev/streams-crdt@0.20.0/dist/stream-id-DDGs_Rtv.js) lines 1853–1874 | `performInitialJoinSyncExclusive`: export local updates beyond the server's lower bound and append them. | Read |
| <a id="e-u14"></a>E-U14 | [`@loro-dev/streams-crdt@0.20.0` `dist/flock.js`](https://unpkg.com/@loro-dev/streams-crdt@0.20.0/dist/flock.js) lines 109–124 | Flock adapter payloads: snapshot by `exportFile`, updates by `exportJson(fromVersion)`. | Read |
| <a id="e-u15"></a>E-U15 | [`loro-repo@0.25.0` `dist/index.d.ts`](https://unpkg.com/loro-repo@0.25.0/dist/index.d.ts) lines 246–258; [`loro-repo@0.25.0` `dist/utils.js`](https://unpkg.com/loro-repo@0.25.0/dist/utils.js) lines 144–276 | The durability barrier contract; `FlockPersistenceJournal`. | Checked |
| <a id="e-u16"></a>E-U16 | [`@loro-dev/streams-crdt@0.20.0` `dist/ephemeral-effect-CG31W4Zr.d.ts`](https://unpkg.com/@loro-dev/streams-crdt@0.20.0/dist/ephemeral-effect-CG31W4Zr.d.ts) lines 13–22 | `RemoteCursor`: `nextOffset` and `serverLowerBoundVersion`. | Checked |
| <a id="e-u17"></a>E-U17 | [`@loro-dev/streams-crdt@0.20.0` `README.md`](https://unpkg.com/@loro-dev/streams-crdt@0.20.0/README.md) lines 434, 1752 | Bootstrap and resume. | Checked |

_Table 7: Evidence from upstream packages._

## JSON update bundles

These rows support the
[JSON update bundles](replication.md#json-update-bundles) reference. They were
established without reading the implementation of either package: only the
published type declarations, the published `README.md`, and the behaviour of
the public interface were used. The packages were `@loro-dev/flock-wasm` 0.5.0
and `@loro-dev/streams-crdt` 0.20.0, installed from npm into a scratch
directory and run under Node.js 22.23.4.

The **Basis** column uses three further values:

- **Observed**: the listed public calls were run with the listed input, and the
  outcome is what the package returned.
- **Declared**: the published type declarations say so.
- **Documented**: the package's `README.md` says so.

The rows use this shorthand:

- `F(p)` is `new Flock(p)`, a replica with peer identifier `p`.
- `B(…)` is the bundle text `{"version":0,"entries":{…}}`. What stands between
  its parentheses is the literal text of the `entries` members, not a
  JavaScript string, so `\"` there is a backslash followed by a quotation
  mark.
- A clock is written as it appears in a record, `time,counter,peer`.
- `W(f, v)` is the first byte array of
  `createFlockAdapter(f).exportUpdates(v).updates`, decoded as UTF-8. These are
  the bytes the adapter hands to the stream.

| Id | Source, or public calls and input | Shows, or outcome | Basis |
| -- | --------------------------------- | ----------------- | ----- |
| <a id="e-j1"></a>E-J1 | [`@loro-dev/flock-wasm@0.5.0` `bundler/index.d.ts`](https://unpkg.com/@loro-dev/flock-wasm@0.5.0/bundler/index.d.ts) lines 12–18, 21–23, 31, 33–41, 214–217, 226 | A bundle has a numeric `version` and an `entries` map from a string to a record. A record has a string `c` and optional `d` and `m`. A version vector maps a peer to `physicalTime` and `logicalCounter`, and a peer's slot may be `undefined`. `exportJson` takes nothing, a vector, a vector and a pruning time, or an options object; `importJsonStr` takes a string. | Declared |
| <a id="e-j2"></a>E-J2 | [`@loro-dev/flock-wasm@0.5.0` `README.md`](https://unpkg.com/@loro-dev/flock-wasm@0.5.0/README.md) lines 66, 68, 72, 664–665, 670–673, 687, 697, 1137–1145 | The package's own account: entry names are stringified key arrays; `c` joins physical time, logical counter and peer with commas; `d` is left out of a tombstone; `m` is left out when empty; `version` is a format number; a vector export holds what the other side has not seen; pruning drops tombstones older than a time; `peerId` limits an export to one writer; non-finite numbers in stored values become `null`. | Documented |
| <a id="e-j3"></a>E-J3 | [`@loro-dev/streams-crdt@0.20.0` `dist/flock.d.ts`](https://unpkg.com/@loro-dev/streams-crdt@0.20.0/dist/flock.d.ts) line 9; [`dist/ephemeral-effect-CG31W4Zr.d.ts`](https://unpkg.com/@loro-dev/streams-crdt@0.20.0/dist/ephemeral-effect-CG31W4Zr.d.ts) lines 811–814, 859, 874, 893 | `createFlockAdapter(flock)` returns an adapter. `exportUpdates(fromVersion)` returns a batch of byte arrays with a version, or nothing when there is no update; `applyRemoteUpdates` takes byte arrays; `subscribeLocalUpdates` delivers the same batch type for local changes. | Declared |
| <a id="e-j4"></a>E-J4 | `a = F("peer-a")`; `a.put(["dotlodyPath"], "/home/u/.lody", T)`; `a.put(["localProject","p1"], null, T)`; `a.put(["providerSetup","s1"], {id:"s1",state:"pending"}, T)`; `a.delete(["providerSetup","s1"], T)`; `b = F("peer,b")`; `b.put(["agentConfig","c1"], {v:1}, T+5000)`; `a.merge(b)`; then `W(a, {})`, with `T` = 1766000000000 | The text `{"version":0,"entries":{"[\"agentConfig\",\"c1\"]":{"c":"1766000005000,0,peer,b","d":{"v":1}},"[\"dotlodyPath\"]":{"c":"1766000000000,0,peer-a","d":"/home/u/.lody"},"[\"localProject\",\"p1\"]":{"c":"1766000000000,1,peer-a","d":null},"[\"providerSetup\",\"s1\"]":{"c":"1766000000000,3,peer-a"}}}`. Four writes at one time by one peer take counters 0 to 3. Only the delete survives for the last key. The peer `peer,b` is written into `c` as it stands. | Observed |
| <a id="e-j5"></a>E-J5 | For every replica probed, compare the bytes of `W(f, v)` with `JSON.stringify(f.exportJson(v))` encoded as UTF-8 | Identical. The first byte is `7b` and the last `7d`; there is no byte order mark and no white space between tokens. A snapshot from the adapter's `exportSnapshot()` is binary and begins with the bytes `46 4c 4b 32`, so it cannot be mistaken for a bundle. | Observed |
| <a id="e-j6"></a>E-J6 | `F("peer-a").exportJson()`; `f.exportJson(f.version())` on a replica with entries; the adapter's `exportUpdates` for the same two cases | Both exports return `{"version":0,"entries":{}}`. The adapter returns `undefined` in both cases, so it produces no bytes for an empty selection. | Observed |
| <a id="e-j7"></a>E-J7 | `f = F("r")`; `f.put(["b"], null, 1000)`; `f.put(["c"], 1, 1000)`; `f.delete(["c"], 1000)`; `f.put(["u"], undefined, 3000)`; `f.exportJson()`; `f.getEntry` on each key. Then `g = F("s")`; `g.merge(f)`; and `Flock.fromFile(f.exportFile(), "s")` | `["b"]` and `["u"]` are written with `"d":null`; `["c"]` is written with no `d` member. `getEntry` returns `data: null` for the first two and no `data` property for the third. `merge` and the binary file both keep `data: null`. | Observed |
| <a id="e-j8"></a>E-J8 | `g = F("reader")`; `g.importJsonStr(B("[\"k\"]":{"c":"5,0,p","d":null}))`; then `g.getEntry(["k"])`, `g.scan()`, `g.exportJson()`. Repeated with `importJson` on the parsed object, with `Flock.fromJson`, and with the adapter's `applyRemoteUpdates` on the bytes of a bundle whose writer had stored `null` | In all four routes the reader holds a tombstone: `getEntry` has no `data` property, `scan` gives `value: undefined`, and the re-export is `{"c":"5,0,p"}` with no `d`. A `null` nested inside an array or object survives. An import round trip therefore cannot show that a top-level `null` is preserved. | Observed |
| <a id="e-j9"></a>E-J9 | `f = F("local")`; import one bundle with `k1` at `100,5,A`, `k2` at `100,6,A`, `t` (no `d`) at `100,7,A`, `n` at `100,8,A`, `k3` at `101,0,A`, `k4` at `99,9,A` and `kb` at `50,0,B`; then `f.exportJson(v)` for each vector, written `A:t,c` | `{}`: all seven. `A:100,5`: all but `k1`, `k4`. `A:100,6`: `k3`, `kb`, `n`, `t`. `A:100,8` and `A:100,99`: `k3`, `kb`. `A:100,0`, `A:99,9` and `A:99,100`: all but `k4`. `A:99,8` and `A:0,0`: all seven. `A:101,0` and `A:101,1`: `kb` only. `B:50,0` and `B:999,0`: the six `A` entries. `B:49,999`: all seven. `C:999,0`: all seven. `A:101,0` with `B:50,0`, and `f.version()`: none. | Observed |
| <a id="e-j10"></a>E-J10 | The replica of [E-J9](#e-j9); `f.exportJson(v)` with `v.A` set to `undefined`, `null`, `{physicalTime:100}`, `{logicalCounter:6}`, `{physicalTime:"100",logicalCounter:"5"}`, `{physicalTime:-1,logicalCounter:0}`, `{physicalTime:100,logicalCounter:5,x:1}`, and `{physicalTime:100.5,logicalCounter:0}`; also `f.exportJson(null)` and `f.exportJson(undefined)` | The first six slots select all seven entries. The slot with an extra member behaves as `A:100,5`. The slot with a time of 100.5 behaves as `A:100,0`: it selects `k1` at `100,5,A`. A `null` or `undefined` vector gives the full export. | Observed |
| <a id="e-j11"></a>E-J11 | The replica of [E-J9](#e-j9); `f.exportJson({}, 100)`, `f.exportJson({}, 101)`; `await f.exportJson({peerId:"A"})`, `{peerId:"B"}`, `{peerId:"Z"}`, and `{peerId:"A", from:{A:{physicalTime:100,logicalCounter:6}}}` | A pruning time of 100 keeps the tombstone at `100,7,A`; 101 drops it and nothing else. `peerId` keeps only entries whose clock names that peer (six, one, none), and combines with `from` (`k3`, `n`, `t`). Every result has `version` 0. | Observed |
| <a id="e-j12"></a>E-J12 | `f = F("A")`; `f.put(["k"], "v1", 10)`; `f.put(["k"], "v2", 20)`; `f.exportJson()`. Then `h = F("A")`; `h.put(["k"], "v1", 10)`; `h.setPeerId("B")`; `h.put(["k"], "v2", 5)`; `h.exportJson({A:{physicalTime:10,logicalCounter:0}})` | Each export has one record for the key: `20,0,A` with `v2`, and `10,1,B` with `v2`. A replaced entry is never exported. | Observed |
| <a id="e-j13"></a>E-J13 | `importJsonStr(B(…))` with one record whose `c` is each string in turn, then `exportJson()` | Accepted and re-emitted unchanged: `0,0,p`; `9223372036854775807,0,p`; `5,9223372036854775807,p`; `5,0,` (empty peer); `5,0,a,b` (peer `a,b`); `5,0, sp` with its spaces; peers holding non-ASCII text, a double quote or a line feed. Accepted and re-emitted as `5,0,p`: `+5,0,p`, `05,00,p`, `0005,0,p`. Rejected with `invalid clock string`: `5`, `5,0`, the empty string, `a,0,p`, `5,b,p`, `5.5,0,p`, `1.0,0,p`, `5e2,0,p`, `-5,0,p`, `5,-1,p`, `5,0,p` after a leading space, `5, 0,p`, `5,0x10,p`, `5_0,0,p`, `9223372036854775808,0,p`, `5,9223372036854775808,p`. A peer of 127 UTF-8 bytes is accepted; one of 128 bytes is rejected with `invalid peer id in bundle`, and `new Flock` refuses it too. | Observed |
| <a id="e-j14"></a>E-J14 | Two `importJsonStr` calls into one replica, each with one record for `["k"]`, the first with `d` `"first"` and the second `"second"`, for pairs of clocks; then `exportJson()` | The greater clock is kept whichever arrives first. `9007199254740993,0,p` beats `9007199254740992,0,p`; `5,10,p` beats `5,9,p`. On equal time and counter the peer decides: `b` beats `a`, `a` beats `B`, `aa` beats `a`, `9` beats `10`, and U+1F600 beats U+FFFF. With equal clocks the first arrival stays, including a value followed by a tombstone and a tombstone followed by a value. | Observed |
| <a id="e-j15"></a>E-J15 | `f.put(key, 1, 5)` then the entry name in `f.exportJson()`, for each key; and `importJsonStr(B(…))` with each entry name in turn | `put` gives `["a"]`, `[]`, `[""]`, `[1]`, `[-1]`, `[1.5]`, `[true,false]`, `["a",1,true,"b"]`; a key part of `null`, an array or an object throws `invalid key`. Import rejects the names `k`, `"k"`, `{}`, `[null]`, `[[1]]`, `[{"a":1}]` and `[1e309]` with `key is not an array json`. Import accepts `[ "k" ]` and `["\u0061"]` and re-emits them as `["k"]` and `["a"]`. | Observed |
| <a id="e-j16"></a>E-J16 | `importJsonStr` of one bundle text with two entry names, the first at clock `5,0,p` and the second at `6,0,p`; then `exportJson()` | One entry, the second, for the pairs `[1]` and `[1.0]`; `[1000]` and `[1e3]`; `[0]` and `[-0]`; `[0]` and `[-0.0]`; `[9007199254740992]` and `[9007199254740992.0]`; `[1e21]` and `[1000000000000000000000]`; `["k"]` and `[ "k" ]`; `["a"]` and `["\u0061"]`. Two entries for `[1]` and `[1.5]`; `[1]` and `["1"]`; `[true]` and `[1]`; `[9007199254740992]` and `[9007199254740993]`. | Observed |
| <a id="e-j17"></a>E-J17 | `importJsonStr(B(…))` with each entry name, then the name in `exportJson()`; and `put([n], 1, 5)` for JavaScript numbers | Re-emitted: `[1e15]` as `[1000000000000000]`; `[4.0e15]` as `[4000000000000000]`; `[100.0]` as `[100]`; `[9223372036854775807]` and `[-9223372036854775808]` unchanged; `[1e19]` as `[1e+19]`; `[123456789012345680000]` as `[1.2345678901234567e+20]`; `[18446744073709551616]` as `[1.8446744073709552e+19]`; `[1.5e300]` as `[1.5e+300]`; `[0.1]` unchanged; `[1e-5]` as `[0.00001]`; `[0.000001]` as `[1e-6]`; `[1e-7]` unchanged; `[-9223372036854775809]` as `[-9223372036854775808]`. Rejected: `[9223372036854775808]` and `[18446744073709551615]`. From `put`: 2^60 gives `[1152921504606846976]`, 2^63 gives `[9.223372036854776e+18]`, and −0 gives `[0]`. | Observed |
| <a id="e-j18"></a>E-J18 | `importJsonStr(B(…))` with one record whose `d` is each JSON number text, then `get` and `exportJson()` | `1.0` and `1e2` read as 1 and 100. `-0` and `-0.0` read as 0, without the sign. `9007199254740993` reads as 9007199254740992; `9223372036854775807` and `18446744073709551615` read as the nearest double; a 30-digit integer reads as `1.2345678901234568e+29`. `1.7976931348623157e308`, `5e-324` and `0.30000000000000004` are exact. `1e-400` reads as 0. `1e309` and `-1e309` read as `null`. The texts `NaN` and `Infinity` fail to parse. | Observed |
| <a id="e-j19"></a>E-J19 | `f.put(["k"], v, 5)` then `W(f, {})`, for `v` in turn: `1`, `1.5`, `0.1`, `1e-7`, `Number.MIN_VALUE`, `2**53 + 2`, `2**64`, `1e21`, `1e300`, `Number.MAX_VALUE`, `-0`; `NaN`, `Infinity`, `-Infinity`, `[NaN, 1]`, `{a: Infinity}`; the `bigint` values `5n`, `9007199254740991n`, `-9007199254740991n`, `9007199254740992n`, `2n**64n` and `[5n, 2n**64n]`; `{a: undefined, b: 1}`, `[undefined]`; and `1` wrapped in 200 arrays | The numbers are written as `1`, `1.5`, `0.1`, `1e-7`, `5e-324`, `9007199254740994`, `18446744073709552000`, `1e+21`, `1e+300` and `1.7976931348623157e+308`; −0 is written `0`. `NaN`, `Infinity` and `-Infinity` are written `null`, and `[NaN, 1]` and `{a: Infinity}` as `[null,1]` and `{"a":null}`, each with a console warning. `5n` is written `5`, and `9007199254740991n` and its negative as those integers. `9007199254740992n` and `2n**64n` are written `null` with a console warning, and the array as `[5,null]`. `{a: undefined, b: 1}` is written `{"b":1}` and `[undefined]` as `[null]`. The value nested 200 arrays deep is stored and written. As a key part, `5n` is refused. | Observed |
| <a id="e-j20"></a>E-J20 | `g = F("pé😀")`; `g.put([K, 7, -1.5, true], V, 5)` where `K` is `k`, `"`, `\`, `/`, U+0000, U+000A, U+001F, U+007F, U+2028, `é`, U+1F600 and `V` is `v`, `"`, `\`, `/`, U+0000, U+0008, U+0009, U+000A, U+000C, U+000D, U+001F, U+007F, U+2028, U+2029, `é`, U+1F600; then `W(g, {})` | In the value, `"` and `\` are written `\"` and `\\`; `/` is not escaped; the control characters are written `\u0000`, `\b`, `\t`, `\n`, `\f`, `\r` and `\u001f`; U+007F, U+2028, U+2029, `é` and U+1F600 are written as their own UTF-8 bytes. The peer in `c` is written raw. The entry name applies the same rules twice: the key text holds `\"`, `\\`, `\u0000`, `\n` and `\u001f`, and each of its `\` and `"` is escaped again in the member name. No byte below `20` appears. A lone surrogate in a stored string or key is replaced by U+FFFD, and the escape `\ud83d` on its own in imported text reads as U+FFFD. Imported text `A\/` reads as `A/`. `e` followed by U+0301 and the single character `é` are stored as given and stay distinct. | Observed |
| <a id="e-j21"></a>E-J21 | `put` of keys `["b"]`, `["a","z"]`, `["a"]`, `[2]`, `[10]`, `[-1]`, `[1.5]`, `[true]`, `[false]`, `[]`, `["B"]`, `["a",1]`, `["é"]`, `["😀"]`, `["\uffff"]`, `[""]`, `["aa"]` in that order, then the member order of `exportJson().entries`. `importJsonStr` with `d` set to `{"b":1,"a":2,"B":3,"aa":4,"":5}`, to `{"a":1,"a":2}`, and to an object with members U+FFFF, U+1F600, `z` and `é`; `putWithMeta` with metadata `{who:"x",n:1}` | Entries appear as `[""]`, `["B"]`, `["a","z"]`, `["a",1]`, `["a"]`, `["aa"]`, `["b"]`, `["é"]`, `["\uffff"]`, `["😀"]`, `[-1]`, `[1.5]`, `[10]`, `[2]`, `[]`, `[false]`, `[true]`: ascending by the code points of the name. Object members come back as `""`, `B`, `a`, `aa`, `b`, and as `z`, `é`, U+FFFF, U+1F600; metadata comes back as `n`, `who`. A repeated member name keeps the last value. Member names that look like array indexes (`2`, `10`) come first in numeric order, which is how a JavaScript object lists them. | Observed |
| <a id="e-j22"></a>E-J22 | `putWithMeta(["e"], "m", {metadata:{who:"x",n:1}, now:2000})`; `putWithMeta(["em"], 1, {metadata:{}, now:42})`; `putWithMeta(["mm"], 1, {metadata:{s:"x"}, now:43})` then `delete(["mm"], 44)`; `importJsonStr(B(…))` with `m` set to `{}`, `null`, `[1]`, and with `m` `{"a":1}` on a record with no `d` | Written `"m":{"n":1,"who":"x"}` after `d`. Explicit empty metadata is written `"m":{}`; a plain `put` writes no `m`. The delete writes a record with neither `d` nor `m`. On import `m:{}` is re-emitted as `m:{}`, a record with no `m` is re-emitted with no `m`, `m:null` reads as no metadata, `m:[1]` is refused, and a tombstone keeps its `m`. | Observed |
| <a id="e-j23"></a>E-J23 | `importJsonStr` and `importJson` of variations on `B("[\"k\"]":{"c":"5,0,p","d":1})` | Accepted with the same result as the plain bundle: an extra top-level member; extra record members `z` and `data`; a leading byte order mark or surrounding white space on the bytes given to `applyRemoteUpdates`. Refused: `version` 1, 2, 7 or 99 (`unsupported version`); `version` −1, 0.5, `"0"`, `null` or missing; `entries` missing or `null`; no `c`; a numeric `c`; a record that is `null` or a string; a top-level array; zero bytes; two bundles in one payload. `entries` as an empty array reads as no entries. A refused bundle applies none of its entries. | Observed |
| <a id="e-j24"></a>E-J24 | `importJsonStr` of `B(…)` with the entry name `["k"]` twice, first at `5,0,p` and then at `4,0,p`; and one record with `c` twice, `5,0,p` then `9,0,p` | The later member replaces the earlier before clocks are compared: the replica holds `4,0,p` in the first case and `9,0,p` in the second. No exported bundle contained a repeated name. | Observed |
| <a id="e-j25"></a>E-J25 | `f = F("me")`; `a = createFlockAdapter(f)`; `a.subscribeLocalUpdates(listener)`; then, letting the adapter settle after each step: `f.put(["one"], 1, 10)`; `f.put(["two"], 2, 20)`; `f.importJson` of `["r"]` at `30,0,other` and `["one"]` at `31,0,other`; `f.put(["three"], 3, 5)`; `f.delete(["two"], 40)`; `f.put(["n"], null, 41)`; `f.delete(["missing"], 50)`. Separately, two `put` calls with no pause, and three writes inside `f.txn` | Each local step delivers one batch holding one bundle with only that step's entries: `{"version":0,"entries":{"[\"one\"]":{"c":"10,0,me","d":1}}}`, then `two` at `20,0,me`, then `three` at `31,1,me`, then `two` with no `d` at `40,0,me`, then `n` with `"d":null` at `41,0,me`. The import delivers nothing, and its entries appear in no later batch. Deleting a missing key delivers nothing. Writes made without a pause, or in one transaction, arrive as one bundle with the surviving record for each key: `f.txn` around `put(["t1"], 1, 2000)`, `put(["t2"], 2, 2000)` and `delete(["t1"], 2000)` delivers `{"version":0,"entries":{"[\"t1\"]":{"c":"2000,2,me"},"[\"t2\"]":{"c":"2000,1,me","d":2}}}`. The batch's version vector is a separate property, not part of the bytes. | Observed |
| <a id="e-j26"></a>E-J26 | Text and results produced by the packages, decoded with Python 3's `json` module by a program that implements only the rules of the reference: the bytes of [E-J4](#e-j4) and [E-J20](#e-j20); the result of `createFlockAdapter(a).exportUpdates(v)` on the replica of [E-J4](#e-j4) for the ten vectors of the reference's selection table; the bundles and vectors of [E-J27](#e-j27) and [E-J33](#e-j33); and the transaction bundle of [E-J25](#e-j25) | The second decoder finds the same keys, clocks, values and escapes as the replica's `getEntry` and `scan`. It classifies the entries of [E-J4](#e-j4) as two values, a `null` and a tombstone by the presence of `d`, and those of the transaction bundle as a tombstone and a value. Applying the reference's selection rule to the full bundle, it picks the same entries as the package for all ten vectors. Nine vectors gave bytes, which hold exactly the predicted entries. The tenth, which covers every entry, gave no batch, as in [E-J6](#e-j6); for it the prediction of no entries was compared with `exportJson(v)`, which returned the empty bundle. For 46 further vectors over two bundles that contain clocks of `0,0`, including every slot listed in [E-J27](#e-j27) and [E-J33](#e-j33) that JSON can carry and the non-finite ones, the rule predicts the package's selection, or its refusal, in every case. | Observed |
| <a id="e-j27"></a>E-J27 | `z = F("reader")`; import one bundle with `zero` at `0,0,A`, `one` at `0,1,A`, `zt` (no `d`) at `0,0,T` and `b` at `7,0,B`; then `z.exportJson(v)` for each vector, written `P:t,c`. Also `F("A").put(["k"], 1, 0)` and the same with a time of −5 | All four entries: no vector, `null`, `{}`, and a vector whose only slot is unusable (`B` set to `null`, `undefined`, `{}`, or strings). `one` and `b` only, so neither entry at time 0 and counter 0: `B:1,0`, `C:1,0`, `C:0,0`, `A:0,0`, `B:1,0` with `A` set to `null`, and `C:1,0` with `A` set to `{physicalTime:5}`. `one` only: `B:7,0`. `b` only: `A:0,1`. None: `z.version()`. The options form and the adapter's `exportUpdates` give the same results for `{}` and `C:1,0`. A local `put` at time 0 or −5 takes the clock `0,1,A`, so no local write produced a clock of `0,0`. | Observed |
| <a id="e-j28"></a>E-J28 | `f = F("r")`; import `["k"]` at `5,0,a,b`; `f.exportJson(v)` with the single slot `a,b` at 5,0, `a,b` at 4,9, `a` at 9,0, and `b` at 9,0 | The first selects nothing. The other three select the entry: a slot named `a` or `b` is not the slot of peer `a,b`. | Observed |
| <a id="e-j29"></a>E-J29 | `importJsonStr` of one bundle text with two entry names, the first at `1,0,A` and the second at `2,0,A`, then `exportJson()`; and single names spelt with a fraction or an exponent | One entry for `[9007199254740992]` with `[9007199254740992.0]`, and for `[4611686018427387904]` with `[4611686018427387904.0]`. Two entries for `[9007199254740993]` with `[9007199254740993.0]`, the second re-emitted as `[9007199254740994]`; for `[9007199254740991]` with `[9007199254740991.0]`, re-emitted as `[9007199254740990]`; and for `[9223372036854775807]` with `[9223372036854775807.0]`, re-emitted as `[9.223372036854776e+18]`. Single names: `[9999999999999999.0]` is re-emitted as `[9999999999999998]`, `[9999999999999999e0]` as `[10000000000000000]`, and `[2240017050394419.0]` as `[2240017050394419.2]`. Of 400 random whole numbers below 2^48 written with `.0`, all were re-emitted as the plain integer; of 400 below 2^52, 52 were not. | Observed |
| <a id="e-j30"></a>E-J30 | `w = F("w")`; `w.put([x], 1, 5)` for a JavaScript number `x` with a fraction; `r = F("r")`; `r.importJsonStr(JSON.stringify(w.exportJson()))`; compare the entry names of the two replicas, for 300 random `x` in each of several ranges. The same for a value: `d` set to `x`, then `r.get` | The writer's entry name always parses, with a correctly rounding decoder, to `x`. The reader's name differs for about one in ten `x` drawn evenly from 0 to 1, from 0 to 10^6, from 0 to 10^15 and from 0 to 10^30, and for about half of those from 0 to 10^-9: `[0.9972793262268917]` becomes `[0.9972793262268916]`, and `[205136.21257261318]` becomes `[205136.2125726132]`. Numbers with two decimal places, and whole numbers plus 0.5, never differed. As a value, every `x` was read back exactly. | Observed |
| <a id="e-j31"></a>E-J31 | `f = F("me")`; `f.put(["old"], 1, 10)`; import `["theirs"]` at `11,0,other`; `a = createFlockAdapter(f)`; `a.subscribeLocalUpdates(listener)`; one of the calls listed in the outcome; then `f.put(["new"], 2, 20)`, let the adapter settle, `f.put(["newer"], 3, 30)` | With no call, or after `f.exportJson(f.version())`, `f.exportJson()`, `a.getCurrentVersion()` or `a.exportSnapshot()`, the first live bundle holds `new` and `old`. After `a.exportUpdates(f.version())`, which returns `undefined`, after `a.exportUpdates({})`, and after `a.exportUpdates({me:{physicalTime:10,logicalCounter:0}})`, it holds `new` only. In every case the second live bundle holds `newer` only, and `theirs` appears in no live bundle. The vector delivered with a batch has a slot for `me` only. | Observed |
| <a id="e-j32"></a>E-J32 | `w = F("w")`; `w.put(["n"], null, 5)`; `w.put(["v"], 1, 6)`; `S` = the adapter's `exportSnapshot()`; `U` = `W(w, {})`. On a new replica, through its adapter: `applySnapshot(S)` then `applyRemoteUpdates([U], …)`; and on another, the same two calls in the opposite order. `getEntry(["n"])` and `get(["n"])` after each call | Snapshot first: `data: null` after the snapshot, and still `data: null` after the update. Update first: no `data` property after the update, and still none after the snapshot. Both replicas hold the clock `5,0,w` for the key. `get` returns `null` at both steps on the first replica and `undefined` at both steps on the second; on the writer it returns `null`. | Observed |
| <a id="e-j33"></a>E-J33 | `f = F("local")`; import `a` at `100,5,A`, `b` at `100,6,A`, `c` at `101,0,A`, `a00` at `0,0,A`, `a03` at `0,3,A`, `a50` at `50,0,A` and `z` at `0,0,Z`; then `f.exportJson({A: slot})` for each slot, written `time,counter` | A fraction is dropped: `100.5,0` and `100.9,0` behave as `100,0`; `100,5.5` and `100,5.9` as `100,5`; `100,6.1` as `100,6`; `0.9,0` and `-0.5,0` as `0,0`; `-0.5,5` as `0,5`. A negative counter behaves as 0: `100,-1`, `100,-0.5` and `100,-5` behave as `100,0`, and `0,-1` as `0,0`. So do counters of −1.5, −2147483648, −4294967297, −9007199254740991, −9007199254740992, −9007199254740994, −2^63, −2^64, −10^30, −10^100 and `-Number.MAX_VALUE` beside a time of 100; none is refused. These are samples: no counter between them was tried. A time of −1 or less selects every entry of `A`, `a00` included, whatever the counter, and still leaves out `z`. A slot with `NaN`, `Infinity` or `-Infinity` in either member, or with booleans, counts for nothing: all seven entries are selected, `z` included. A time or counter of 9007199254740991 is accepted and selects nothing of `A`. A time of 2^53, −2^53 or 10^30, or a counter of 2^53, makes `exportJson` throw. | Observed |
| <a id="e-j34"></a>E-J34 | `r = F("reader")`; `r.importJsonStr` of `{"version":0,"future":{"x":1},"entries":{"[\"k\"]":{"c":"5,0,p","d":{"version":9,"entries":{},"c":"x","m":1,"unknown":{"deep":[1,{"z":null}]}},"m":{"c":"y","d":2,"nested":{"a":[1,null]}},"extra":true}}}`; then `r.exportJson()` and `r.getEntry(["k"])`. The same bytes through the adapter's `applyRemoteUpdates`, then `W` | The top-level member `future` and the record member `extra` are gone. Everything inside `d` and inside `m` is kept, including members named `version`, `entries`, `c`, `d` and `m`, nested objects and arrays, and nested `null`: the re-export is `{"version":0,"entries":{"[\"k\"]":{"c":"5,0,p","d":{"c":"x","entries":{},"m":1,"unknown":{"deep":[1,{"z":null}]},"version":9},"m":{"c":"y","d":2,"nested":{"a":[1,null]}}}}}`, by both routes. A second import, of a record whose `d` is `{"n":9007199254740993,"s":"a\ud83db","z":-0.0,"big":1e309}` and whose `m` is `{"n":9007199254740993,"s":"a\ud83db","dup":1,"dup":2}`, is re-exported with `d` as `{"big":null,"n":9007199254740992,"s":"a\ufffdb","z":0}` and `m` as `{"dup":2,"n":9007199254740992,"s":"a\ufffdb"}`, where `\ufffd` stands for the character U+FFFD written raw. | Observed |
| <a id="e-j35"></a>E-J35 | `f = F("w")`; `f.put(["n", x], x, 5)`; `W(f, {})`, for `x` in turn: `2**64`, `2**63`, `1e19`, `1e21`, `2**53 + 2`, `0.000001`, `1e-5`, `1.5`, `-0` | Key text and value for the same number: `1.8446744073709552e+19` and `18446744073709552000`; `9.223372036854776e+18` and `9223372036854776000`; `1e+19` and `10000000000000000000`; `1e+21` and `1e+21`; `9007199254740994` and `9007199254740994`; `1e-6` and `0.000001`; `0.00001` and `0.00001`; `1.5` and `1.5`; `0` and `0`. For 2^64 the wire text is `{"version":0,"entries":{"[\"n\",1.8446744073709552e+19]":{"c":"5,0,w","d":18446744073709552000}}}`. | Observed |

_Table 8: Evidence for the JSON update bundle._

## Tuple keys

These rows support the
[tuple key encoding and ordering](data-model.md#tuple-key-encoding-and-ordering)
section. They come from black-box observation of
`@loro-dev/flock-wasm` 0.5.0, from its type declarations and from its README.
No implementation file of the package was read, and its WebAssembly binary was
not disassembled.

### How the observations were made

The package tarball was fetched from the npm registry and unpacked without
running any install script. Its SHA-512 digest matched the integrity value the
registry publishes for 0.5.0,
`sha512-gfjAXSd/OewCCH1wVnOhmFdXD40p0ZPGHfGW/tIxBvqO+qcvtdH37QTYWi4PQdKXMHHH7jfGXX4Oitguf+0pkg==`.

```sh
curl -fsS -o flock-wasm-0.5.0.tgz \
  https://registry.npmjs.org/@loro-dev/flock-wasm/-/flock-wasm-0.5.0.tgz
echo "sha512-$(openssl dgst -sha512 -binary flock-wasm-0.5.0.tgz | base64 -w0)"
mkdir -p node_modules/@loro-dev/flock-wasm
tar -xzf flock-wasm-0.5.0.tgz -C node_modules/@loro-dev/flock-wasm \
  --strip-components=1
```

Every observation used Node.js 22.23.4 on Linux and the package's Node.js entry
point, `nodejs/index.js`, which is what `require("@loro-dev/flock-wasm")`
resolves to. Each probe built a new `Flock` with a fixed peer id, wrote with
explicit timestamps starting at 1000, and used small distinct values to tell
rows apart, so that a run is repeatable.

Three outputs of the package served as oracles:

- **The member name** of a key is the name of its member in
  `exportJson().entries`.
- **The sort key** of a key is the lower index bound of the key table in the
  snapshot of a store holding that key alone. The snapshot's own JSON
  description gives the table's position.
- **The order** of keys is the order of rows from `scanValues()`. For two keys
  that the binding cannot return, the lesser is the lower index bound of the
  snapshot of a store holding both.

The following script prints the first two for one key. It is original to this
study. Run beside the unpacked package, `node probe.cjs` prints
`["user",42,true] 027573657200152a27`, and `node probe.cjs '["a\u0000b"]'`
prints `["a\u0000b"] 026100ff6200`.

```js
// probe.cjs: prints the member name and the sort key of one key.
const { Flock } = require("@loro-dev/flock-wasm");

function store(key) {
  const flock = new Flock("p");
  flock.put(key, 1, 1000);
  return flock;
}

function memberName(key) {
  return Object.keys(store(key).exportJson().entries)[0];
}

// In a snapshot of one key, the key table starts with four bytes, then the
// length of the lower index bound, then that bound: the sort key.
function sortKeyHex(key) {
  const file = Buffer.from(store(key).exportFileV2());
  const body = file.readUInt32LE(13);
  const metaLength = file.readUInt32LE(body);
  const meta = JSON.parse(file.subarray(body + 4, body + 4 + metaLength).toString("utf8"));
  const table = file.subarray(body + meta.records_by_key.offset);
  let at = 4;
  let length = 0;
  for (let shift = 0; ; shift += 7) {
    const byte = table[at++];
    length |= (byte & 0x7f) << shift;
    if ((byte & 0x80) === 0) break;
  }
  return table.subarray(at, at + length).toString("hex");
}

const key = JSON.parse(process.argv[2] ?? '["user",42,true]');
console.log(memberName(key), sortKeyHex(key));
```

The script reads the index of a file that holds one key. The same reading
gives the lesser key of a file that holds two. It does not apply to larger
files, whose index is laid out differently. It takes the snapshot with
`exportFileV2()` so that it also works for a key whose sort key is longer than
512 bytes, which `exportFile()` refuses ([E-TK11](#e-tk11)); for a key within
that limit the two calls return the same bytes ([E-TK9](#e-tk9)).

The number tokens of [E-TK14](#e-tk14) were drawn at random. The following
script, also original to this study, prints the same 14,500 tokens in the same
order, so that row can be repeated exactly. The SHA-256 digest of its output,
ending in a line feed, is
`4e511514d173168dae96d019e8a49c2506d6856dc247f576c83b04a7475567f8`.

```js
// tokens.cjs: prints the 14,500 number tokens of E-TK14, one to a line.
const { Flock } = require("@loro-dev/flock-wasm");

let state = 0x7e57c0de;
function random() {
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const below = (n) => Math.floor(random() * n);
function digits(n) {
  let text = String(1 + below(9));
  for (let i = 1; i < n; i++) text += below(10);
  return text;
}
function written(x) {
  const flock = new Flock("p");
  flock.put([x], 1, 1000);
  return Object.keys(flock.exportJson().entries)[0].slice(1, -1);
}

const tokens = new Set();
const view = new DataView(new ArrayBuffer(8));
for (let i = 0; i < 6000; i++) {
  view.setUint32(0, below(2 ** 32));
  view.setUint32(4, below(2 ** 32));
  const x = view.getFloat64(0);
  if (Number.isFinite(x)) tokens.add(written(x));
}
for (let i = 0; i < 3000; i++) tokens.add(written((random() - 0.5) * 10 ** (below(40) - 20)));
for (let i = 0; i < 4000; i++) {
  const sign = random() < 0.3 ? "-" : "";
  const whole = digits(1 + below(20));
  const fraction = random() < 0.6 ? `.${digits(1 + below(20))}` : "";
  const exponent = random() < 0.6 ? `e${below(700) - 350}` : "";
  tokens.add(sign + whole + fraction + exponent);
}
for (let i = 0; i < 1500; i++) {
  const sign = random() < 0.3 ? "-" : "";
  tokens.add(sign + digits(15 + below(8)) + ["", ".0", "e0", ".5"][below(4)]);
}
const chosen = `1e-23 4503599627370495.5 9007199254740991.0 9007199254740993.0 9.223372036854775e18
  1.7976931348623157e308 1.7976931348623158e308 17976931348623158e292 2.4703282292062328e-324 5e-324
  4.9e-324 1e-400 -1e400 0e999 1e00 1e-06 18446744073709553665 9223372036854775808
  9223372036854775808.0 0.1 0.3 1e23 8.5e-5`;
for (const token of chosen.split(/\s+/)) tokens.add(token);
console.log([...tokens].join("\n"));
```

The other probe scripts, the independent checker and their logs are not kept
in this repository. Rows E-TK3 to E-TK12 give their inputs and calls, which
are enough to repeat them. Row E-TK13 reports an independent check over random
samples: it gives the generator, the seeds and the shape of each sample, but
not the checker itself, so a repeat can be expected to agree in kind and in
rate and not in its exact totals.

The [number-token procedure](data-model.md#reading-a-number-token) of the data
model was compared with the package by the following script, also original to
this study. Its `procedure` function is that procedure and nothing else; the
rest makes tokens and asks the package to import each one. Run beside the
unpacked package with a seed, as `node numbers.cjs 0x51ed2701`, it prints one
line for each group of tokens and a total. [E-TK16](#e-tk16) gives the two
seeds used and the output of each.

```js
// numbers.cjs: compares the number-token procedure of the data model with the package.
const { Flock } = require("@loro-dev/flock-wasm");

const MAX = 2n ** 64n - 1n;
const TEN = Array.from({ length: 309 }, (_, k) => Number(`1e${k}`));
const isDigit = (c) => c !== undefined && c >= "0" && c <= "9";
const classify = (f) =>
  Number.isInteger(f) && f >= -(2 ** 63) && f < 2 ** 63 ? `integer ${BigInt(f)}` : `float ${bits(f)}`;
function bits(x) {
  const bytes = Buffer.alloc(8);
  bytes.writeDoubleBE(x);
  return bytes.toString("hex");
}
function scale(negative, m, e) {
  let f = Number(m);
  for (;;) {
    if (e >= 0 && e <= 308) f *= TEN[e];
    else if (e < 0 && e >= -308) f /= TEN[-e];
    else if (f !== 0 && e > 308) return "rejected";
    else if (f !== 0) {
      f /= TEN[308];
      e += 308;
      continue;
    }
    return Number.isFinite(f) ? classify(negative ? -f : f) : "rejected";
  }
}
function procedure(token) {
  let i = 0;
  let m = 0n;
  let e = 0;
  let discarded = false;
  let plain = true;
  const negative = token[i] === "-";
  if (negative) i++;
  if (token[i] === "0") {
    if (isDigit(token[++i])) return "rejected";
  } else if (isDigit(token[i])) {
    for (; isDigit(token[i]); i++) {
      if (!discarded && m * 10n + BigInt(token[i]) > MAX) discarded = true;
      if (discarded) e++;
      else m = m * 10n + BigInt(token[i]);
    }
  } else return "rejected";
  if (token[i] === ".") {
    plain = false;
    let full = false;
    const first = ++i;
    for (; isDigit(token[i]); i++) {
      if (!full && m * 10n + BigInt(token[i]) > MAX) full = true;
      if (full) continue;
      m = m * 10n + BigInt(token[i]);
      e--;
    }
    if (i === first) return "rejected";
  }
  if (token[i] === "e" || token[i] === "E") {
    plain = false;
    const down = token[++i] === "-";
    if (token[i] === "+" || token[i] === "-") i++;
    const first = i;
    while (isDigit(token[i])) i++;
    if (i === first || i !== token.length) return "rejected";
    const x = BigInt(token.slice(first));
    if (x > 2n ** 31n - 1n) return m !== 0n && !down ? "rejected" : "integer 0";
    e += down ? -Number(x) : Number(x);
  }
  if (i !== token.length) return "rejected";
  if (!plain || discarded) return scale(negative, m, e);
  if (!negative) return m < 2n ** 63n ? `integer ${m}` : "rejected";
  return m <= 2n ** 63n ? `integer ${-m}` : classify(-Number(m));
}
function published(token) {
  const flock = new Flock("r");
  try {
    flock.importJsonStr(`{"version":0,"entries":{"[${token}]":{"c":"1000,0,p","d":1}}}`);
  } catch {
    return "rejected";
  }
  const name = Object.keys(flock.exportJson().entries)[0].slice(1, -1);
  return /^-?\d+$/.test(name) ? `integer ${BigInt(name)}` : `float ${bits(Number(name))}`;
}

let state = Number(process.argv[2]) | 0;
function random() {
  state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const below = (n) => Math.floor(random() * n);
const pick = (list) => list[below(list.length)];
const zeros = (n) => "0".repeat(n);
function digits(n) {
  let text = "";
  for (let i = 0; i < n; i++) text += below(10);
  return text;
}
const whole = (n) => (n === 0 ? "0" : String(1 + below(9)) + digits(n - 1));
const sign = () => (random() < 0.3 ? "-" : "");
const power = (limit) => pick(["e", "E"]) + pick(["", "+", "-"]) + pick(["", "0", "00"]) + below(limit);
const mark = () => pick(["e", "e+", "e-"]);
const NEAR = ["1844674407370955161", "184467440737095516", "9223372036854775", "1844674407370955"];
const HEADS = ["1", "9", "1.5", "17976931348623157", "1.7976931348623157", "4.9", "5", "2.4703282292062328"];
const EDGES = [290, 291, 292, 300, 305, 306, 307, 308, 309, 310, 315, 320, 323, 324, 325, 330, 340, 600, 616, 617];
const HUGE = ["2147483646", "2147483647", "2147483648", "2147483649", "4294967296", "21474836470", "99999999999"];
const CHOSEN = `0e400 -0e400 0.0e99999999999 1e-99999999999 1e99999999999 0e99999999999 1e-400 1e400 -1e400
  18446744073709551616 18446744073709551616.0 18446744073709551615.0 18446744073709551610 -9223372036854775808
  -9223372036854775809 -18446744073709551615 -18446744073709551616 9223372036854775807 9223372036854775808
  18446744073709551615 1.7976931348623157e308 1.7976931348623158e308 17976931348623158e292
  1.797693134862315700e308 1.7976931348623156241e308 01 1. .5 +1 1e 1e+ - -.5 1.e5 0x10 1_0 00 -00 0. 1e1.5
  Infinity NaN`;
const view = new DataView(new ArrayBuffer(8));
function written() {
  view.setUint32(0, below(2 ** 32));
  view.setUint32(4, below(2 ** 32));
  const x = view.getFloat64(0);
  if (!Number.isFinite(x)) return "0.5";
  const flock = new Flock("p");
  flock.put([x], 1, 1000);
  return Object.keys(flock.exportJson().entries)[0].slice(1, -1);
}
const fraction = (most) => `.${digits(1 + below(most))}`;
const tail = (chance, limit) => (random() < chance ? power(limit) : "");
const groups = [
  [
    "general",
    12000,
    () => sign() + whole(below(41)) + (random() < 0.6 ? fraction(40) : "") + tail(0.6, pick([30, 400, 700])),
  ],
  ["short", 6000, () => sign() + whole(below(18)) + (random() < 0.7 ? fraction(17) : "") + tail(0.5, 40)],
  [
    "near 2^64",
    5000,
    () => sign() + pick(NEAR) + digits(below(6)) + pick(["", "", fraction(5), ".0"]) + pick(["", "", power(20)]),
  ],
  ["plain whole", 4000, () => sign() + whole(15 + below(30))],
  ["exponent near 308", 4000, () => sign() + pick([...HEADS, whole(1 + below(25))]) + mark() + pick(EDGES)],
  [
    "zero digits",
    3000,
    () =>
      sign() +
      pick(["0", "0.0", `0.${zeros(1 + below(30))}`]) +
      pick(["", mark() + below(1000), mark() + whole(10 + below(5))]),
  ],
  [
    "huge exponent",
    3000,
    () =>
      sign() +
      pick(["1", "0.1", "12.5", `0.${zeros(below(20))}1`, whole(1 + below(22))]) +
      mark() +
      pick([...HUGE, whole(9 + below(6))]),
  ],
  [
    "leading fraction zeros",
    3000,
    () =>
      sign() +
      pick(["0", whole(1 + below(3))]) +
      `.${zeros(below(330))}${digits(1 + below(25))}` +
      pick(["", "", power(400)]),
  ],
  [
    "long whole part",
    2500,
    () => sign() + whole(20 + below(300)) + pick(["", fraction(10), `e-${below(400)}`, `.5e-${below(400)}`]),
  ],
  ["written by the package", 8000, written],
];
let total = 0;
let agreed = 0;
function compare(name, tokens) {
  let same = 0;
  let rejected = 0;
  for (const token of tokens) {
    const outcome = published(token);
    if (outcome === "rejected") rejected++;
    if (outcome === procedure(token)) same++;
    else console.log(`differs: ${token} package ${outcome}, procedure ${procedure(token)}`);
  }
  total += tokens.size;
  agreed += same;
  console.log(`${name}: ${tokens.size} tokens, ${same} agree, ${rejected} rejected`);
}
for (const [name, count, make] of groups) {
  const tokens = new Set();
  for (let i = 0; i < count; i++) tokens.add(make());
  compare(name, tokens);
}
compare("chosen", new Set(CHOSEN.split(/\s+/)));
console.log(`total ${total}, agree ${agreed}`);
```

### Findings

| Id | Probe | Outcome | Basis |
| -- | ----- | ------- | ----- |
| <a id="e-tk1"></a>E-TK1 | [`@loro-dev/flock-wasm@0.5.0` `nodejs/index.d.ts`](https://unpkg.com/@loro-dev/flock-wasm@0.5.0/nodejs/index.d.ts) lines 21–23, 31, 38–41, 114–128 | `KeyPart` is declared equal to `Value`, a recursive JSON value that includes `null`, arrays and objects. A bundle's `entries` is a record keyed by string. A scan bound is `inclusive` or `exclusive` with a key, or `unbounded`; scan options take `start`, `end` and `prefix`. The declaration file under `base64/` is identical. | Declared |
| <a id="e-tk2"></a>E-TK2 | [`@loro-dev/flock-wasm@0.5.0` `README.md`](https://unpkg.com/@loro-dev/flock-wasm@0.5.0/README.md) lines 65, 68, 498–513, 560–570, 958–959 | Keys are described as arrays of JSON-serializable parts in an order-preserving binary encoding; keys, bounds and prefixes are said to be validated strictly, with non-JSON values rejected; scans are said to return rows sorted by key; `exportFile` is said to write a file with the `FLK2` magic. The README does not give the encoding, the order between types, or any size limit. | Documented |
| <a id="e-tk3"></a>E-TK3 | `put(key, "v", 1000)`, then `get`, `delete`, `scanValues({ prefix: key })` and `scanValues({ start: { kind: "inclusive", key } })` on new stores, for 47 keys covering every row of [Table 4](data-model.md#accepted-parts) | The empty tuple, strings, finite numbers and booleans were accepted by every call. `[null]`, `[["a"]]`, `[[]]`, `[{"a":1}]` and `[{}]` failed `put` and `delete` with `invalid key`, and failed as a prefix or bound with a message naming number, string and boolean as the only supported types. `NaN`, both infinities, `undefined`, a sparse array, `1n`, a function and a symbol failed with a `TypeError` saying the value is not JSON-serializable. A string, a number, `null`, `undefined` and an array-like object given as the key failed with a `TypeError` saying the key must be an array. `get` returned `undefined` for every rejected key. | Observed |
| <a id="e-tk4"></a>E-TK4 | Member name and sort key for 44 numbers written with `put`, among them `0`, `-0`, `2**53 - 1`, `2**53`, `2**53 + 2`, `2**62`, `2**63 - 1024`, `2**63`, `2**63 + 2048`, `2**64`, `-(2**63)`, `-(2**63) - 2048`, `1e15` to `1e19`, `5e-324` and `Number.MAX_VALUE` | Every whole number from −2⁶³ up to but not including 2⁶³ had a decimal member name with every digit exact (`2**62` gave `4611686018427387904`) and a sort key with a tag from `0c` to `1c`. Every other number had a tag of `21`. `-0` gave the member name `[0]` and the sort key `14`, and a later write to `[0]` replaced it. | Observed |
| <a id="e-tk5"></a>E-TK5 | Sort key, by the method above, of each key in [Table 6](data-model.md#the-sort-key) and of `[-257]`, `[65535]`, `[0.1]`, `[1e21]`, `["a", "b"]`, `["a", ""]` and `["a\u0000"]` | The bytes in Table 6. `[-257]` gave `12 fe fe`, `[65535]` gave `16 ff ff`, `[0.1]` gave `21 bf b9 99 99 99 99 99 9a`, `[1e21]` gave `21 c4 4b 1a e4 d6 e2 ef 50`, `["a", "b"]` gave `02 61 00 02 62 00`, `["a", ""]` gave `02 61 00 02 00` and `["a\u0000"]` gave `02 61 00 ff 00`. For these part types the bytes equal those of the FoundationDB tuple layer type codes `02`, `0c` to `1c`, `21`, `26` and `27`. | Observed |
| <a id="e-tk6"></a>E-TK6 | The 47 keys of [Table 7](data-model.md#total-order) written to three stores in three different shuffled orders, then `scanValues()`; the same store exported with `exportFile` and reopened with `strictFromFile`, and exported with `exportJson` and imported into a new store; and the lesser of eight pairs involving integers beyond 2⁵³, such as `[2**62]` against `[0.5]`, `["a"]` and `[false]`, and `[-(2**63)]` against `[-(2**64)]` | All three stores, the reopened snapshot and the imported bundle returned the order of Table 7. In each pair the lesser key was the one with the lesser sort key: `[2**62]` before `[0.5]` and `[false]` and after `["a"]`, and the integer `[-(2**63)]` before the float `[-(2**64)]`. A store given `[1]`, `["1"]`, `["\u00E9"]`, `["e\u0301"]` and `[true]` held five rows. | Observed |
| <a id="e-tk7"></a>E-TK7 | Member name of a one-part key for each UTF-16 code unit from U+0000 to U+024F and for U+2028, U+2029, U+D7FF, U+E000, U+FEFF, U+FFFD and U+FFFF; of 28 floats from `5e-324` to `1e300`; of `["a", 1, true, "b c", -2.5, false]`; and the order of member names in the bundle of the Table 7 store | Only `"`, `\` and the characters below U+0020 were escaped, in the forms the [member name rules](data-model.md#keys-in-a-json-update) give; every other character was written as itself. `0.00001` and `0.000012345678901234568` were positional; `0.0000099`, `9.999e-6`, `0.000001` and `1.5e-10` gave `9.9e-6`, `9.999e-6`, `1e-6` and `1.5e-10`; `1e19`, `1e20`, `2**63` and `1.25e25` gave `1e+19`, `1e+20`, `9.223372036854776e+18` and `1.25e+25`. The six-part key gave `["a",1,true,"b c",-2.5,false]`. The bundle's members began `["",""]`, `[""]`, `["10"]`, `["9"]`, `["A"]`, `["\u0000"]`, `["a!"]`, `["a",""]`, `["a","b"]`, `["a",0]`, `["a",false]`, `["a"]`, which is the order of the member-name text and not the key order. | Observed |
| <a id="e-tk8"></a>E-TK8 | `importJson({ version: 0, entries: { [name]: { c: "1000,0,peer-a", d: 1 } } })` into a new store for 70 hand-written member names, among them every name in [Table 8](data-model.md#keys-in-a-json-update); then the store's member name and sort key. Also one bundle holding `[1]` and `[1.0]` with equal clocks and different values | The results in Table 8. Rejected names failed the import with an error saying the key is not array JSON. `[9007199254740993]` gave the sort key `1b 20 00 00 00 00 00 01`; `[-9223372036854775809]` gave `0c 7f ff ff ff ff ff ff ff`; `[-9223372036854777856]` gave the float `21 3c 1f ff ff ff ff ff fe`. The two-member bundle imported without error, left one row named `[1]`, and `get([1])` returned the value of the `[1.0]` member. | Observed |
| <a id="e-tk9"></a>E-TK9 | `exportFile()` of stores holding one key, for 26 keys, and of 23 stores holding two to seventeen keys with shared prefixes, mixed types, repeated parts, differing lengths and strings of 130 to 200 bytes; compared with `exportFileV2()`; the `records_by_key` table located from the file's JSON description | Every file began `FLK2` and equalled the `exportFileV2()` output. `key_column_codecs` was `[]` for the empty tuple alone, `"string"` for a position holding only strings and `"flock_key_part"` for a position holding any number or boolean. Values were as [Table 9](data-model.md#keys-in-a-binary-snapshot) describes, each after a variable-length length (`ca 01` for 202). The four-key store of [Table 10](data-model.md#keys-in-a-binary-snapshot) gave the table bytes `04 01 00 04 03 02 61 00 03 02 62 00 00 03 03 09 0c 09 15 0a 01 02 69 00 01 02 01 61 03 01 62 01 01 06 03 02 62 00 02 15 07`, followed by the values. Stores written as `["b"]` then `["a"]` and as `["a"]` then `["b"]` gave the same key bytes. A column of equal strings was stored once with a count; columns of long strings began with `28 b5 2f fd`. | Observed |
| <a id="e-tk10"></a>E-TK10 | `scanValues` over the 22-key store of [Table 11](data-model.md#prefix-scans-and-bounds) with 14 prefixes and 25 combinations of prefix, `start` and `end`; each prefix result compared with a filter that keeps the keys whose leading parts equal the prefix. A further store with `["a"]` written and `["a", "x"]` written then deleted | Every prefix result equalled the filter's, including the empty prefix (all 22 keys) and `["a"]` (which excluded `["a\u0000"]`, `["a\u0000", "x"]` and `["ab"]`). An omitted prefix, `{}` and no argument each returned all 22. The bounded results are those of Table 11. A bound with no `kind`, with an unknown `kind`, or given as a bare array failed with a `TypeError`. The deleted key was returned as a row with a key and no value. | Observed |
| <a id="e-tk11"></a>E-TK11 | In a separate process for each size: `put`, `get`, `scanValues`, a prefix scan, `exportJson`, `importJson`, `exportFile` and `strictFromFile` for keys of 1 to 4,096 parts, one string of 1,024 to 1,048,576 bytes, and 16 to 64 strings of 65,536 bytes. Then a bisection of `exportFile` followed by `strictFromFile` over _n_ from 1 to 4,096 for nine shapes: one string of _n_ one-byte characters, of _n_ U+0000, of _n_ U+00E9; _n_ parts each `"p"`, `""`, `true`, `0`, `0.5` or `2**40`. Then `exportFileV2` and `strictFromFile` for sort keys of 513 and 2,002 bytes, 4,096 parts, 1 MiB and 4 MiB | Every call but `exportFile` succeeded at every size. `exportFile` failed with `key too large`; the last accepted and first rejected sort key sizes in bytes were 512 and 513 (one-byte characters, `true`, `0`), 512 and 514 (U+0000, U+00E9, `""`), 510 and 513 (`"p"`), 504 and 513 (`0.5`), and 511 and 518 (`2**40`). With one 2,000-byte key beside a small one, `exportFile`, `strictExportFile`, `validatedExportFile`, `recoverExportFile` and `exportFileDeprecatedV1` all failed, while `exportFileV2` and `exportJson` succeeded; a store filled by `importJson` failed in the same way. `exportFileV2` output was read back by `strictFromFile` and `fromFile` at every size, and at each of those five sizes a store opened from the file with `fromFile` exported through `exportFile` without error, unchanged and after one more `put`, as did a new store that had read the file with `importFile`. | Observed |
| <a id="e-tk12"></a>E-TK12 | `put` with the keys `[new Date(0)]`, `[new String("a")]`, `[new Number(1)]`, `["\uD800"]`, `["\uDFFF"]` and `["a\uD800b"]`; `scanValues`, `get` and `exportJson` on a store holding `["a", 2**53]` | The date was stored as the string `1970-01-01T00:00:00.000Z` and the boxed values as `"a"` and `1`. `["\uD800"]` and `["\uDFFF"]` became one row, `["\uFFFD"]`, with the sort key `02 ef bf bd 00`. `scanValues` threw an error saying 9007199254740992 cannot be represented as a JavaScript number, while `get` returned the value and `exportJson` gave the member name `["a",9007199254740992]`. | Observed |
| <a id="e-tk13"></a>E-TK13 | An independent check. A second encoder, decoder, member-name writer and reader, comparator and prefix range were written from the text of the tuple key section alone, without sight of the probes above, and compared with the package: every vector of Tables 4, 6, 7, 8, 10 and 11 and the 512-byte limit in six shapes; 4,000 random keys of mixed types and zero to six parts; 24 shuffled stores of 200 keys, with 400 pairs of keys in which at least one held an integer beyond 2⁵³; 1,020 scans over 12 stores, each predicted both from the prefix rule and from the byte range; 4,199 member names given to `importJson`; and 260 keys and 6 stores through the package's `base64` entry point. Node.js 22.23.4. Samples were drawn with the same 32-bit generator as the script above (`mulberry32`), seeded with `0x5EED0B01` for the keys, `0x5EED0C02` for the stores, `0x5EED0D03` for the scans, `0x5EED0E04` and `0x5EED0E05` for the member names and `0x5EED0F06` for `base64`. After the draft was corrected, the check was repeated with the seeds `0x2B5EED02`, `0x2C5EED03`, `0x2D5EED04`, `0x2E5EED05`, `0x2F5EED06` and `0x265EED07` in the same order, the last for float text, and with the table vectors parsed from the document: 934 table and limit checks in the nine shapes of [E-TK11](#e-tk11), 5,000 keys, 24 stores with 500 pairs, 1,190 scans over 14 stores, 5,232 member names, 300 keys and 6 stores through `base64`, and the member-name text of 6,714 floats | Sort keys, decoding, member-name text, the total order by both statements of it, prefix and bounded scans, the rejections and the limit agreed with the package in every case: 19,999 of 19,999 checks on the random keys and 2,040 of 2,040 on the scans. The `base64` entry point agreed with the Node.js entry point throughout. The check found four faults in the draft, all since corrected: the conversion of number tokens ([E-TK14](#e-tk14)), which accounted for every other disagreement (24 of the 24 stores after an export and import, and 359 of 4,199 member names); the rejection of `[1.7976931348623158e308]`; a miscounted length; and an ambiguous row of Table 8. It also confirmed points the draft had left open: all 2,083 whole-number tokens tried from 2⁶³ to 2⁶⁴ − 1 were rejected; `[-1e400]` was rejected; white space other than the four JSON characters, including U+000B, U+000C, U+00A0, U+2028 and U+FEFF, was rejected; each of the 32 characters below U+0020, unescaped in a string, was rejected; upper-case hexadecimal escapes and well-ordered surrogate pairs were accepted. The second pass agreed with the package on every sort key, decoding, member name, order, scan and float text (24,999 of 24,999 checks on the keys, 2,380 of 2,380 on the scans, 33,546 of 33,546 on float text) and found two further faults, also corrected: tokens at or just below the greatest finite value are rejected in some spellings (`[1.797693134862315700e308]` and `[1.7976931348623156241e308]` rejected; `[1.79769313486231570e308]`, `[17976931348623157e292]` and `[0.17976931348623157e309]` accepted), and of two member names for one key with equal clocks the one kept was the lesser text in each of ten pairs, whatever their order, including through `importJsonStr`. It also found that members of a bundle are ordered by the UTF-8 bytes of their names, that `[1e-06]` and `[1e00]` are accepted, and that a lone surrogate passed unescaped in a member name becomes U+FFFD. In a fresh sample of 14,500 tokens shaped like those of [E-TK14](#e-tk14), 2,975 differed from correct rounding. The first pass also measured how often a float key survives the journey between stores: of 19,879 random float keys, each written by the package as a member name and that name given to `importJson`, 3,925 came back as a different key, 7 of them as an integer. A fresh sample in the second pass gave 3,807 of 19,875, with 9 integers. | Observed |
| <a id="e-tk14"></a>E-TK14 | The 14,500 number tokens that `tokens.cjs` above prints, each imported alone as `[token]` with `importJson`, and the sort key of the resulting key read back: 8,998 member names the package itself wrote for random floats, 3,979 random decimal tokens of up to 20 digits before and after the point with exponents from −350 to 349, 1,500 whole numbers of 15 to 22 digits spelt plainly or with `.0`, `e0` or `.5`, and 23 chosen cases. Each result compared with correct rounding, and with the reading of the same text by `serde_json` 1.0.157 with default features, where a value it reports as a signed 64-bit integer is that integer, a value it reports only as unsigned is a rejection, and a float is classed by the [number class](data-model.md#number-classes) rule | 11,174 tokens agreed with correct rounding and 3,326 did not: 1,688 one unit in the last place above, 1,619 one below, 11 two above, 6 two below, and 2 rejected (`1.7976931348623158e308` and `17976931348623158e292`). 47 of 175 plain whole-number tokens outside the range −2⁶³ to 2⁶⁴ − 1 were among those misread. `1e-23` gave `21 bb 28 2d b3 40 12 b2 52`, one above the correct `…51`; `4503599627370495.5` gave the integer `1b 0f ff ff ff ff ff ff`; `9007199254740991.0` gave `1b 1f ff ff ff ff ff fe`; `2.4703282292062328e-324` gave `14`. All 14,500 agreed with the `serde_json` reading, rejections included. | Observed |
| <a id="e-tk15"></a>E-TK15 | For each of 53,794 floats, `put([x], 1)` on a new store, then the member name from `exportJson()`, reduced to its significant digits and decimal exponent and compared with the same reduction of JavaScript's `String(x)`. The floats were 40,000 random bit patterns and 10,000 random subnormal patterns from a 32-bit xorshift generator (shifts 13, 17 and 5, seed `0x9e3779b9`, two draws for each float, high word first, the high word masked with `0x800fffff` for the subnormals), then _k_ × 2⁻¹⁰⁷⁴ for _k_ from 1 to 2,000 and every power of two from 2⁻¹⁰⁷⁴ to 2¹⁰²³; values that were not finite, or that fell in the integer class, were left out. A float was counted as having a choice when the digit string one above or one below in the last place, of the same length, also read back as the same value under `Number()`. Node.js 22.23.4 | The digits and exponent were the same for all 53,794. Of these, 16,495 had a choice, and in each the package wrote the decimal that JavaScript writes, which is the one nearest the exact value. | Observed |
| <a id="e-tk16"></a>E-TK16 | `node numbers.cjs 0x51ed2701` and `node numbers.cjs 0x0badc0de`, with the script above: every token imported alone as `[token]` through `importJsonStr`, the resulting key read from the member name of `exportJson()`, and compared with what the [procedure](data-model.md#reading-a-number-token) gives for the same token. Ten groups of generated tokens and 42 chosen ones, among them whole parts of up to 319 digits, fractions led by up to 329 zeros, exponents around ±308 and ±616, exponents of up to 14 digits, tokens with no digit but zero, tokens near 2⁶⁴, and malformed tokens. Separately, the same `procedure` function over the 14,500 tokens of [E-TK14](#e-tk14), compared with the sort keys recorded there. Node.js 22.23.4 | First seed: 44,329 tokens, all agreeing, of which the package rejected 3,160; by group, 11,907 general, 5,916 short, 4,204 near 2⁶⁴, 4,000 plain whole numbers, 1,381 with an exponent near 308, 2,016 with only zero digits, 1,366 with a huge exponent, 3,000 with leading fraction zeros, 2,500 with a long whole part, 7,997 written by the package, and the 42 chosen. The SHA-256 digest of the output, ending in a line feed, is `e3612ba77767969e69824a20c232bb143fc1e0879e96868ae5394e214b555ab8`. Second seed: 44,305 tokens, all agreeing, of which the package rejected 3,132; digest `92a0cbab2e1f379776fb3574d79c924fde41f1c21c2fd86d060d25550e6355f4`. Over the tokens of E-TK14: 14,500 of 14,500 agreed. No token was found on which the procedure and the package differ. Three plain whole numbers were also imported apart from the script: a 1 followed by 309 zeros was rejected, with and without a leading `-`, and a 1 followed by 308 zeros gave the float written `1e+308`; the procedure gives the same three outcomes. So were nine spellings near the greatest float, again with the procedure agreeing on each: `1.7976931348623157e308`, `17976931348623157e292`, `0.17976931348623157e309`, `1.79769313486231571e308` and `1.79769313486231580e308` gave the greatest float, and `1.7976931348623158e308`, `1.797693134862315700e308`, `1.797693134862315708e308` and `1.7976931348623156241e308` were rejected. `18446744073709551619` gave the float written `1.8446744073709552e+19`. The plain whole number `17976931348623157` followed by 292 zeros, and `1797693134862315700` followed by 290, were both rejected, as the procedure gives. | Observed |
| <a id="e-tk17"></a>E-TK17 | A third independent check, made after the last corrections to the text and after the [number-token procedure](data-model.md#reading-a-number-token) was added. A reader given the tuple key section alone, with no sight of the script above, of the earlier probes or of the earlier checks, wrote an encoder, decoder, member-name writer and reader, comparator and prefix range from it, and compared each with the package. Node.js 22.23.4, entry point `nodejs/index.js`. Each of `node abc.cjs`, `node d.cjs` and `node e.cjs` was run with two seeds for the `mulberry32` generator: `0xa11ce001` and `0x5eed0002` for keys, order and scans; `0xd161700d` and `0x0dd5eed2` for number tokens; `0xe5ca9e01` and `0x00e5eed2` for whole member names. `node f.cjs` checked the vectors of Tables 4 and 6 to 12 and the examples in the prose, and `node x.cjs 0x10e6` tried long tokens. The checker's scripts are not kept in this repository | No disagreement with the package in any comparison. For the two seeds in turn: 6,000 and 6,000 keys, agreeing on sort key, decoding and member name; 24 and 24 stores of 200 writes in scan order, and 3,000 and 3,000 pairs holding an integer beyond 2⁵³ − 1, ordered by the lower index bound of a two-key snapshot; 1,200 and 1,200 prefix scans, each predicted by the prefix rule and by the byte range, and 480 and 480 bounded scans; 56,697 and 56,658 number tokens, of which the package rejected 9,995 and 10,054, and of which 7,509 and 7,367 accepted tokens were read differently from correct rounding, each as the procedure predicted; 5,823 and 5,805 whole member names, of which 3,112 and 3,146 were rejected. All 359 table and prose vectors agreed. All 4,000 long tokens agreed, the longest of 38,452 characters, with exponents of up to 60 digits and fractions led by up to 500 zeros; the package rejected 1,744 of them. Of 9,000 floats the package wrote under each seed, 2,113 and 2,171 changed on being imported again, all as predicted. The reader reported four wordings of the procedure that needed interpretation, each of which it had read as intended; they have since been made explicit. Not checked: sort keys the package never writes, the snapshot container beyond Table 10, and the 4 MiB row of Table 12. | Observed |

_Table 9: Evidence for tuple keys._

## Local write clock

| Id | Location | Shows | Basis |
| -- | -------- | ----- | ----- |
| <a id="e-w0"></a>E-W0 | [`probes/local-write-clock.mjs`](probes/local-write-clock.mjs), its modules in [`probes/local-write-clock/`](probes/local-write-clock/), and its [results](probes/results-local-write-clock.json) | The probe and what it ran: release 0.5.0, its `nodejs/index.js` entry, the registry integrity value of the installed tarball, and Node.js 22.23.4. A second run, and a run on Node.js 24.24.0, gave the same cases. `Date.now()` was replaced before the package loaded; case `STUB` confirms that a write with no timestamp reads the replacement. | Observed |
| <a id="e-w1"></a>E-W1 | Cases `STUB`, `W-AHEAD-…`, `W-EQUAL-…`, `W-BEHIND-…` in the [results](probes/results-local-write-clock.json) | With no timestamp, a `put` or `delete` offers the wall clock: ahead of the highest clock it takes the wall time and counter 0; equal to it or behind it, it keeps the highest physical time and takes the next counter. | Observed |
| <a id="e-w2"></a>E-W2 | Cases `X-LOWER-…`, `X-EQUAL-…`, `X-HIGHER-…` in the [results](probes/results-local-write-clock.json) | In these fixtures the superseded entry holds the replica's highest clock. An explicit timestamp lower than or equal to its `physicalTime` keeps that time and takes the next counter; a higher one is used with counter 0. Each result is the same with the wall clock a minute ahead and a minute behind, and the `summary` records that no write with an explicit timestamp called `Date.now()`. | Observed |
| <a id="e-w3"></a>E-W3 | Cases `S-UNRELATED-100`, `S-UNRELATED-200`, `S-UNRELATED-DELETE`, `S-NEW-KEY`, `S-TOMBSTONE-HIGHEST`, `S-LOWER-TIME-COUNTER`, `S-PEER-CHANGE` in the [results](probes/results-local-write-clock.json) | The clock follows the replica's highest clock on any key, including an unrelated key, a tombstone and a key written under an earlier peer id. A counter reached at a lower physical time is not carried over. The clock's `peerId` is the replica's current one. | Observed |
| <a id="e-w4"></a>E-W4 | Cases `B-SAME-KEY`, `B-DIFFERENT-KEYS`, `B-TXN`, `B-COMMIT` in the [results](probes/results-local-write-clock.json) | Writes at one offered time count upwards in call order, on one key or several. Inside `txn()` and before `commit()` each entry already has its final clock; the commit delivers one event batch. | Observed |
| <a id="e-w5"></a>E-W5 | Case `B-TXN-THROWS` in the [results](probes/results-local-write-clock.json) | When the callback of `txn()` throws, the writes made inside it are gone afterwards, and the next write receives a clock that one of them had been given. | Observed |
| <a id="e-w6"></a>E-W6 | Cases `N-DELETE-MISSING`, `N-DELETE-TOMBSTONE`, `N-PUT-SAME-VALUE`, `N-PUT-SAME-OBJECT`, `N-PUT-SAME-VALUE-REMOTE`, `N-PUT-OVER-TOMBSTONE`, `N-SET` in the [results](probes/results-local-write-clock.json) | A `delete` of a missing or deleted key, and a `put` or `set` of a structurally equal value, store nothing whatever the timestamp, and the next write's counter shows that no clock was used. The exception is at the counter limit, where such a call offered at or below the highest time throws ([E-W9](#e-w9)). A `put` over a tombstone is stored. `set` allocates as `put` does. | Observed |
| <a id="e-w7"></a>E-W7 | Cases `I-JSON-…`, `I-FILE-UNRELATED`, `I-MERGE-UNRELATED`, `I-TIME-PASSES`, `I-SAME-TIME-HIGHER-COUNTER`, `I-LOWER-TIME-HIGHER-COUNTER`, `I-OWN-PEER-ID`, `I-SKIPPED-BY-HOOK` in the [results](probes/results-local-write-clock.json) | After `importJson`, `importFile` or `merge` brings in an entry far in the future that becomes the replica's highest clock, a local write on any key that stores an entry and is offered at or below its physical time takes that time and the next counter; one offered above it takes the offered time and counter 0. The imported entry's peer id does not matter. An entry refused by an import hook has no effect. | Observed |
| <a id="e-w8"></a>E-W8 | Cases `R-FILE-…`, `R-JSON` in the [results](probes/results-local-write-clock.json) | A replica saved with `exportFile()` and reopened with `Flock.fromFile()` in a fresh process gives its first write the clock the live replica gives the same write. A saved tombstone and a saved far-future entry count. A different or omitted peer id continues the counter. `Flock.fromJson()` behaves the same way. | Observed |
| <a id="e-w9"></a>E-W9 | Cases `O-COUNTER-…`, `O-LIMIT-NO-OPS`, `O-COUNTER-RESTART` in the [results](probes/results-local-write-clock.json) | The counter continues past 2^31 − 1, 2^32 − 1 and 2^53 − 1. At 2^63 − 1 a write offered at or below the highest physical time throws and stores nothing, even one that would otherwise change nothing; a write offered above it succeeds with counter 0. From 2^53 upwards `getEntry()` throws while `exportJson()` still gives the clock text. | Observed |
| <a id="e-w10"></a>E-W10 | Case `O-IMPORT-REJECTED` in the [results](probes/results-local-write-clock.json) | `importJson` refuses clock text whose counter or physical time is 2^63 or more, negative, or fractional. | Observed |
| <a id="e-w11"></a>E-W11 | Cases `T-FRACTION`, `T-FRESH-ZERO`, `T-FRESH-NEGATIVE`, `T-FRESH-FRACTION`, `T-NOT-FINITE`, `T-MAX-SAFE-INTEGER`, `T-ABOVE-SAFE-INTEGER`, `T-ENORMOUS` in the [results](probes/results-local-write-clock.json) | A positive fractional timestamp loses its fraction. On an empty replica a timestamp of 0, below 0 or below 1 gives physical time 0 and counter 1, so the rounding of a negative fraction does not show. A `put` or a `delete` with `NaN` or an infinity throws a `TypeError`, and the replica's whole JSON export is the same afterwards. A timestamp of 2^53 is stored exactly, and 1e300 is stored as 2^63 − 1. | Observed |
| <a id="e-w12"></a>E-W12 | Cases `M-LOWER-PUT`, `M-LOWER-DELETE`, `M-FAST-CLIENT` in the [results](probes/results-local-write-clock.json) | A replacement and a tombstone written with a lower timestamp are adopted by a second replica that held the old row. A write offered at an accurate time over a row from a clock ten years ahead is stored at the fast clock's physical time with the next counter, and the fast replica adopts it. | Observed |
| <a id="e-w13"></a>E-W13 | `summary` and `replay` in the [results](probes/results-local-write-clock.json); `predictWrite` in [`probes/local-write-clock/rule.mjs`](probes/local-write-clock/rule.mjs) | The rule in `predictWrite`, which loads nothing from the package, predicted all 254 recorded writes. It was written from these observations, so the agreement shows that the documented rule is consistent with every recorded write; it is not a second, independent source. A seeded history of 4,000 operations on two replicas (3,194 write calls, 584 imports, and 222 reopenings) matched it after every operation, comparing each replica's whole export. | Observed |
| <a id="e-w14"></a>E-W14 | [`@loro-dev/flock-wasm@0.5.0` `bundler/index.d.ts`](https://unpkg.com/@loro-dev/flock-wasm@0.5.0/bundler/index.d.ts) lines 33–37, 66–75, 163, 167–190, 299–326 | `put`, `set` and `delete` take an optional numeric `now`. An entry's clock is two numbers and a peer id string; an export record carries the clock as a string. `getEntry` tells a missing key from a tombstone. The comments describe a `put` of an existing entry and a `delete` of a missing one as skipped, and say that a failed `txn()` does not roll data back. | Declared |
| <a id="e-w15"></a>E-W15 | `apps/mobile/android/runtime/package.json` [11](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/mobile/android/runtime/package.json#L11); `apps/mobile/ios/apps/ios/package.json` [18](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/mobile/ios/apps/ios/package.json#L18); `apps/mobile/ios/packages/cloud-runtime/package.json` [20](https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/apps/mobile/ios/packages/cloud-runtime/package.json#L20) | The mobile apps depend on `@loro-dev/flock-wasm` 0.4.3, not the 0.5.0 that the workspace pins ([E-U0](#e-u0)). | Read |

_Table 10: Evidence for the local write clock._

Each row describes the fixtures of the cases it cites. A statement about the
clock a write takes concerns a write that stored a new value or tombstone;
rows E-W6 and E-W9 cover the writes that stored nothing or were refused.

The probe was run from a scratch project holding only the pinned package, as
the [developer's guide](../developers-guide.md#5-the-probes) describes. Case
names ending in `…` stand for every case with that prefix.

## Clocks

These rows support the section on [clock representation and
ordering](data-model.md#clock-representation-and-ordering). They come from
black-box observation of `@loro-dev/flock-wasm` 0.5.0, from its type
declarations and from its README. No implementation file of the package was
read, and its WebAssembly binary was not disassembled. The package is published
under `AGPL-3.0-only`; nothing here is copied or translated from it, and the
descriptions are this study's own. For that reason the declared and documented
rows cite line numbers and describe what the lines say in original words; they
do not quote the lines, unlike the rows of the generated indexes elsewhere in
this documentation.

### How the clock observations were made

The package was installed from the npm registry into an empty directory
outside this repository, with install scripts disabled. The lock file npm wrote
recorded the integrity value the registry publishes for 0.5.0,
`sha512-gfjAXSd/OewCCH1wVnOhmFdXD40p0ZPGHfGW/tIxBvqO+qcvtdH37QTYWi4PQdKXMHHH7jfGXX4Oitguf+0pkg==`.

```sh
npm init -y
npm install --ignore-scripts @loro-dev/flock-wasm@0.5.0
grep integrity package-lock.json
```

Every observation used Node.js 22.23.4 and npm 10.9.9 on Linux, and the
package's Node.js entry point, `nodejs/index.js`, which is what
`require("@loro-dev/flock-wasm")` resolves to. The whole set was run a second
time through the bundler entry point, `bundler/index.js`, and gave the same
results. Each probe built new stores with fixed peer identifiers, passed
explicit clocks or timestamps, and used small distinct values to tell entries
apart, so a run is repeatable. The only outputs that vary between runs are the
generated peer identifiers of E-CL7 and the wall-clock times of writes made
without a timestamp.

An entry was given a chosen clock by importing a one-entry bundle: a JSON
update whose `c` member is the clock string under test. The outcome was read
back from `scan()`, whose `raw` record holds the stored clock string, and from
the batches delivered to a `subscribe` listener.

The following script repeats the central cases: validation at both ends of
each range, for each number and for the length of the peer identifier, one
pair at each level of the comparison, the pair that separates
UTF-8 order from UTF-16 order, an equal clock with different data, and one
clock on two keys. It is original to this study. Save it as `clock-probe.cjs`
beside `node_modules` and run `node clock-probe.cjs`.

```js
// clock-probe.cjs: validates clock strings and orders pairs of clocks.
const { Flock } = require("@loro-dev/flock-wasm");

const KEY = '["k"]';
const show = (text) => JSON.stringify(text).replace(/[^\x20-\x7e]/gu, (c) => `\\u{${c.codePointAt(0).toString(16)}}`);
const bundle = (c, d) => ({ version: 0, entries: { [KEY]: { c, d } } });

// Prints how a new store reads one clock string, or that it refuses it.
function validate(c) {
  const flock = new Flock("reader");
  try {
    flock.importJson(bundle(c, "x"));
    console.log(`${show(c)} accepted as ${show(flock.exportJson().entries[KEY].c)}`);
  } catch (error) {
    console.log(`${show(c)} rejected: ${error.message}`);
  }
}

// Prints the entry one key holds after two entries arrive in each order.
function order(a, b) {
  const held = [[a, b], [b, a]].map(([first, second]) => {
    const flock = new Flock("reader");
    flock.importJson(bundle(first, `data of ${first}`));
    flock.importJson(bundle(second, `data of ${second}`));
    return flock.exportJson().entries[KEY].d;
  });
  console.log(`${show(a)} then ${show(b)} holds ${show(held[0])}`);
  console.log(`${show(b)} then ${show(a)} holds ${show(held[1])}`);
}

const MAX = "9223372036854775807";
const OVER = "9223372036854775808";
for (const c of ["0,0,", "+5,007,a,b", "-0,0,p", `${MAX},${MAX},p`]) {
  validate(c);
}
for (const c of [`${OVER},0,p`, `0,${OVER},p`, "-1,0,p", "0,-1,p", "1.5,0,p", "0,1.5,p"]) {
  validate(c);
}
validate(`1,0,${"\u{e9}".repeat(63)}p`);
validate(`1,0,${"\u{e9}".repeat(64)}`);
order("2,0,a", "1,9,z");
order("1,2,a", "1,1,z");
order("1,1,\u{e000}", "1,1,\u{10000}");
order("1,1,a", "1,1,ab");
order("9007199254740993,0,a", "9007199254740992,9,z");

// One clock with different data on one key, and one clock on two keys.
const same = new Flock("reader");
same.importJson(bundle("7,3,p", "first"));
same.importJson(bundle("7,3,p", "second"));
console.log(`equal clocks hold ${show(same.get(["k"]))}`);
const shared = new Flock("reader");
shared.importJson({ version: 0, entries: { '["a"]': { c: "7,3,p", d: 1 } } });
shared.importJson({ version: 0, entries: { '["b"]': { c: "7,3,p", d: 2 } } });
console.log(JSON.stringify(shared.exportJson().entries));
```

For screen readers: the following block is the script's output. The eleventh
and twelfth lines are abridged here. Where an ellipsis stands, the script
prints `\u{e9}` 63 times in the eleventh line, a peer identifier of 127 bytes,
and 64 times in the twelfth, one of 128 bytes.

```plaintext
"0,0," accepted as "0,0,"
"+5,007,a,b" accepted as "5,7,a,b"
"-0,0,p" accepted as "0,0,p"
"9223372036854775807,9223372036854775807,p" accepted as "9223372036854775807,9223372036854775807,p"
"9223372036854775808,0,p" rejected: invalid clock string
"0,9223372036854775808,p" rejected: invalid clock string
"-1,0,p" rejected: invalid clock string
"0,-1,p" rejected: invalid clock string
"1.5,0,p" rejected: invalid clock string
"0,1.5,p" rejected: invalid clock string
"1,0,\u{e9}…\u{e9}p" accepted as "1,0,\u{e9}…\u{e9}p"
"1,0,\u{e9}…\u{e9}" rejected: invalid peer id in bundle
"2,0,a" then "1,9,z" holds "data of 2,0,a"
"1,9,z" then "2,0,a" holds "data of 2,0,a"
"1,2,a" then "1,1,z" holds "data of 1,2,a"
"1,1,z" then "1,2,a" holds "data of 1,2,a"
"1,1,\u{e000}" then "1,1,\u{10000}" holds "data of 1,1,\u{10000}"
"1,1,\u{10000}" then "1,1,\u{e000}" holds "data of 1,1,\u{10000}"
"1,1,a" then "1,1,ab" holds "data of 1,1,ab"
"1,1,ab" then "1,1,a" holds "data of 1,1,ab"
"9007199254740993,0,a" then "9007199254740992,9,z" holds "data of 9007199254740993,0,a"
"9007199254740992,9,z" then "9007199254740993,0,a" holds "data of 9007199254740993,0,a"
equal clocks hold "first"
{"[\"a\"]":{"c":"7,3,p","d":1},"[\"b\"]":{"c":"7,4,p","d":2}}
```

A second script checks that the written rules are sufficient
([E-CL16](#e-cl16)). It holds a validator and a comparator written from the
[clock string](data-model.md#the-clock-string) and
[ordering](data-model.md#ordering-two-clocks) rules alone, and compares them
with the package on generated inputs. Its generator starts from a fixed seed,
so every run draws the same inputs and prints the same two lines. It is
original to this study. Save it as `clock-crosscheck.cjs` beside
`node_modules` and run `node clock-crosscheck.cjs`.

Both scripts were also run through the bundler entry point, and each printed
the same output as it did through the Node.js entry point. For that run the
first statement of the script became an `import` of
`./node_modules/@loro-dev/flock-wasm/bundler/index.js`, the file was saved
with the extension `.mjs`, and Node.js was started with
`--experimental-wasm-modules`.

```js
// clock-crosscheck.cjs: compares rules written from the data model with the package.
const { Flock } = require("@loro-dev/flock-wasm");

const MAX = 9223372036854775807n;
const KEY = '["k"]';
const utf8 = new TextEncoder();
const bundle = (c, d) => ({ version: 0, entries: { [KEY]: { c, d } } });

// The validator: returns the parts of a clock string, or null to refuse it.
function parse(c) {
  const first = c.indexOf(",");
  const second = c.indexOf(",", first + 1);
  if (first < 0 || second < 0) return null;
  const number = (text) => {
    if (!/^(\+?[0-9]+|-0+)$/u.test(text)) return null;
    const value = text.startsWith("-") ? 0n : BigInt(text.replace(/^\+/u, ""));
    return value > MAX ? null : value;
  };
  const time = number(c.slice(0, first));
  const counter = number(c.slice(first + 1, second));
  const peer = c.slice(second + 1).toWellFormed();
  if (time === null || counter === null || utf8.encode(peer).length > 127) return null;
  return { time, counter, peer };
}

// The comparator: negative when a loses to b, positive when it wins, 0 when equal.
function compare(a, b) {
  if (a.time !== b.time) return a.time < b.time ? -1 : 1;
  if (a.counter !== b.counter) return a.counter < b.counter ? -1 : 1;
  const x = utf8.encode(a.peer);
  const y = utf8.encode(b.peer);
  for (let i = 0; i < Math.min(x.length, y.length); i++) {
    if (x[i] !== y[i]) return x[i] < y[i] ? -1 : 1;
  }
  return x.length - y.length;
}

// A fixed-seed generator (mulberry32), so every run draws the same inputs.
let seed = 12345;
const below = (n) => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), seed | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) % n;
};
const pick = (list) => list[below(list.length)];
const NUMBERS = [
  "0", "1", "2", "9", "10", "007", "+3", "-0", "-00", "-1", "1.5", "1e2", "", " 1",
  "9007199254740992", "9007199254740993", "9223372036854775806", "9223372036854775807",
  "9223372036854775808", "18446744073709551615", "+0009223372036854775807", "0x1", "\u{661}",
];
const PIECES = [
  "", "a", "b", "A", "z", ",", " ", "\u{0}", "\u{7f}", "\u{80}", "\u{e9}", "e\u{301}", "\u{7ff}",
  "\u{800}", "\u{d7ff}", "\u{e000}", "\u{ffff}", "\u{10000}", "\u{1f600}", "\u{10ffff}", "\u{d800}", "9", "10",
];
// Zero to three pieces; one peer in ten is padded with "a" to 125 to 130 bytes.
function peer() {
  let text = "";
  for (let count = below(4); count > 0; count--) text += pick(PIECES);
  if (below(10) !== 0) return text;
  return text + "a".repeat(125 + below(6) - utf8.encode(text.toWellFormed()).length);
}
function clock() {
  const parts = [pick(NUMBERS), pick(NUMBERS), peer()];
  return below(25) === 0 ? parts.slice(0, 2).join(",") : parts.join(",");
}

// Validation: the written rules and the package must give one verdict and one form.
const valid = [];
let mismatches = 0;
for (let i = 0; i < 4000; i++) {
  const c = clock();
  const mine = parse(c);
  const expected = mine && `${mine.time},${mine.counter},${mine.peer}`;
  let observed = null;
  try {
    const flock = new Flock("reader");
    flock.importJson(bundle(c, 1));
    observed = flock.exportJson().entries[KEY].c;
  } catch {
    observed = null;
  }
  if (expected !== observed) mismatches++;
  if (mine) valid.push(c);
}

// Ordering: a pair arrives at a new store in one order; the result is the data held.
const held = (first, second) => {
  const flock = new Flock("reader");
  flock.importJson(bundle(first, "first"));
  flock.importJson(bundle(second, "second"));
  return flock.exportJson().entries[KEY].d;
};
// Checks one pair, and returns how the written comparator orders it.
function check(a, b) {
  const order = compare(parse(a), parse(b));
  // The greater clock wins from either position; of two equal clocks the first stays.
  const afterAB = order >= 0 ? "first" : "second";
  const afterBA = order > 0 ? "second" : "first";
  if (held(a, b) !== afterAB || held(b, a) !== afterBA) mismatches++;
  return order;
}
let equal = 0;
for (let i = 0; i < 4000; i++) {
  if (check(pick(valid), pick(valid)) === 0) equal++;
}
console.log(`validated 4000 strings, ${valid.length} valid; ordered 4000 pairs, ${equal} equal; mismatches ${mismatches}`);

// Peer ordering: pairs that share both numbers, so the peer identifier decides.
const shortPeer = () => {
  for (;;) {
    const text = peer();
    if (utf8.encode(text).length <= 127) return text;
  }
};
let samePeer = 0;
let utf16Differs = 0;
for (let i = 0; i < 4000; i++) {
  const p = shortPeer();
  const q = shortPeer();
  if (check(`1,1,${p}`, `1,1,${q}`) === 0) samePeer++;
  const byUtf8 = Math.sign(compare({ time: 1n, counter: 1n, peer: p }, { time: 1n, counter: 1n, peer: q }));
  if (byUtf8 !== (p < q ? -1 : p > q ? 1 : 0)) utf16Differs++;
}
console.log(`ordered 4000 pairs by peer, ${samePeer} equal, ${utf16Differs} where UTF-16 order differs; mismatches ${mismatches}`);
```

For screen readers: the following block is the second script's output. A
mismatch count of zero in both lines means the written rules and the package
agreed on every input.

```plaintext
validated 4000 strings, 1390 valid; ordered 4000 pairs, 10 equal; mismatches 0
ordered 4000 pairs by peer, 266 equal, 56 where UTF-16 order differs; mismatches 0
```

The count of mismatches runs on from the first line to the second. To learn
whether the script would notice a wrong rule, twelve altered copies were run,
each with one rule changed; E-CL16 lists them. Each altered copy reported
mismatches, stopped with an error, or both.

### Clock evidence

The **Location** of an observed row is the calls and inputs that produced it,
because there is no source line to cite.

| Id | Location | Shows | Basis |
| -- | -------- | ----- | ----- |
| <a id="e-cl1"></a>E-CL1 | [`@loro-dev/flock-wasm@0.5.0` `nodejs/index.d.ts`](https://unpkg.com/@loro-dev/flock-wasm@0.5.0/nodejs/index.d.ts) lines 12–15, 33–37, 66–70, 153, 155–156, 163, 173, 181 | The decoded clock is declared as two `number` members, `physicalTime` and `logicalCounter`, and a `string` member, `peerId`; a version vector entry is declared as the two `number` members. An export record's `c` member is declared as a `string`. The peer identifier is an optional `string` argument of the constructor and of `Flock.fromFile`, and a required one of `Flock.fromJson` and `setPeerId`. `put` and `delete` take an optional `number` named `now`. The declarations state no range, format or ordering rule. | Declared |
| <a id="e-cl2"></a>E-CL2 | [`@loro-dev/flock-wasm@0.5.0` `README.md`](https://unpkg.com/@loro-dev/flock-wasm@0.5.0/README.md) lines 55–59, 200–202, 284, 292–293, 1095–1096, 1121–1123, 1137 | The documentation orders conflicting entries by physical time, then logical counter, then peer identifier, and calls the last comparison lexicographic without saying what is compared. It describes a peer identifier as a UTF-8 string of fewer than 128 bytes, says one is generated at random as 64 hexadecimal characters when the caller gives none, and says `setPeerId` applies to later local writes. It describes `physicalTime` as a wall-clock time in milliseconds, `logicalCounter` as a tie-breaking counter, and the `c` member as the three parts joined by commas. | Documented |
| <a id="e-cl3"></a>E-CL3 | `importJson({ version: 0, entries: { '["k"]': { c, d: "x" } } })` into a new store, then `scan()` and `getEntry(["k"])`, for the `c` values `"0,0,"`, `"0,0"`, `"0"`, `""`, `",,"`, `"1,2,a,b"`, `"1,2,,"`, `"1,2, a "`, `"1 ,2,a"`, `"1, 2,a"`, `0`, `null`, `undefined`, `true`, `["1", "2", "a"]` and `{ physicalTime: 1, logicalCounter: 2, peerId: "a" }`; also `put(["k"], "v", 1000)` on a store with peer `alice`, then `exportJson()` | A local write exported `c` as `1000,0,alice`. `"0,0,"` was accepted with an empty peer identifier. `"1,2,a,b"`, `"1,2,,"` and `"1,2, a "` were accepted with the peer identifiers `a,b`, `,` and space-`a`-space, and exported unchanged. `"0,0"`, `"0"`, `""`, `",,"`, `"1 ,2,a"` and `"1, 2,a"` were refused with the message `invalid clock string`. Every value that was not a string was refused with a message saying a string was expected. A record with a valid `c` and no `d` was accepted as a tombstone. | Observed |
| <a id="e-cl4"></a>E-CL4 | The same import with `c` set to `n,0,p` and then to `0,n,p`, for each `n` among `0`, `1`, `9007199254740991`, `9007199254740992`, `9007199254740993`, `9223372036854775807`, `9223372036854775808`, `18446744073709551615`, `18446744073709551616`, `99999999999999999999999999`, `-1`, `-0`, `-00`, `+0`, `+00`, `+5`, `007`, `00`, a `7` after 31 zeros, `+0009223372036854775807`, `9223372036854775808` after 21 zeros, a minus sign and 31 zeros, `1.0`, `1.5`, `1e3`, `1E3`, `1` with a leading space, a trailing space and a leading tab, the empty string, `0x10`, `1_000`, `NaN`, `Infinity`, U+0661, U+FF11, `--1`, `+-1`, `+` and `-`; and `c` set to `9223372036854775807,9223372036854775807,p` | Both positions gave the same verdict for every `n`. Accepted, and exported as the plain decimal value with no sign and no leading zeros: every whole number from `0` to `9223372036854775807` tried, with or without a plus sign or leading zeros, and every spelling of zero with a minus sign. Refused with `invalid clock string`: every value above `9223372036854775807`, `-1`, `--1`, `+-1`, a bare sign, and every other form listed. `9223372036854775807,9223372036854775807,p` was accepted and exported unchanged. | Observed |
| <a id="e-cl5"></a>E-CL5 | A new store for each of the clocks `9007199254740992,0,p`, `0,9007199254740992,p`, `9007199254740993,1,p`, `1,9007199254740993,p`, `9223372036854775807,0,p`, `0,9223372036854775807,p`, `9007199254740993,9007199254740993,p` and `9007199254740991,9007199254740991,p`, each holding `["k"]` at that clock, imported as in E-CL3; then `scan()`, `exportJson()`, `getEntry(["k"])`, `version()` and `inclusiveVersion()` | For each of the first seven stores, which have one or both numbers above `9007199254740991`, `scan()` and `exportJson()` returned the clock string with every digit intact, and `getEntry`, `version` and `inclusiveVersion` each threw an error saying the value cannot be represented as a JavaScript number. For the last store all five calls succeeded and returned `9007199254740991` for both numbers. | Observed |
| <a id="e-cl6"></a>E-CL6 | `new Flock(id)` followed by `put(["k"], 1, 5)`, `peerId()`, `scan()` and `getEntry`; `setPeerId(id)`; `Flock.fromJson({ version: 0, entries: {} }, id)`; and an import of `c` set to `1,2,` followed by `id`; for each `id` in [Table 16](data-model.md#peer-identifiers) and for `"a,b,,c"`, `" a b "`, `"ABC"`, `a` U+0000 `b` U+000A U+0009 U+007F, U+10000, `e` U+0301, and `a` U+D800 `b`. Also `new Flock(x)` for `x` among `123`, `null`, `{}` and `true` | Every identifier of at most 127 UTF-8 bytes was accepted by all four routes and came back unchanged from `peerId()`, from the clock string and from `getEntry`, except the one holding an unpaired surrogate, which came back from every route as `a` U+FFFD `b`. Every identifier of 128 bytes was refused: by the constructor, `setPeerId` and `fromJson` with a `TypeError`, and by the import with the message `invalid peer id in bundle`. Each `x` that was not a string was refused with a `TypeError`. | Observed |
| <a id="e-cl7"></a>E-CL7 | `new Flock().peerId()`, 40 times | Forty different strings, each matching `^[0-9a-f]{64}$`. | Observed |
| <a id="e-cl8"></a>E-CL8 | For each pair of clocks in [Table 18](data-model.md#examples-at-each-level) decided by a number, entry A (data `"A"`) and entry B (data `"B"`) for `["k"]` were applied to a new store in the order A, B and in the order B, A, three times over: by two `importJson` calls, by two `merge` calls from stores each holding one entry, and by two `importFile` calls on those stores' `exportFile()` bytes. Also a tombstone at `2,0,a` against a value at `1,0,a`, and a tombstone at `1,0,a` against a value at `2,0,a` | For every pair, all six runs ended with the same entry: the one Table 18 names as the winner. The store delivered one event when the second arrival won and none when it lost. The entry at `2,0,a` won both tombstone pairs. | Observed |
| <a id="e-cl9"></a>E-CL9 | The procedure of E-CL8 for each pair in Table 18 decided by the peer identifier, and for `1,1,` U+FF5E against `1,1,` U+1F600, `1,1,Z` against `1,1,a`, `a` repeated 127 times against `a` repeated 126 times then `b`, and a tombstone at `1,1,a` against a value at `1,1,b` | For every pair, all six runs ended with the same entry: the one whose peer identifier has the greater UTF-8 bytes, taking a longer identifier as greater than its own prefix. In particular U+10000 won against U+E000 and against U+FFFF, and U+1F600 won against U+FF5E; UTF-16 code unit order gives the opposite answer for all three. `a` won against `Z`, the identifier ending in `b` won, and the value at `1,1,b` won. | Observed |
| <a id="e-cl10"></a>E-CL10 | The procedure of E-CL8 with both entries at `7,3,p`, for data `"A"` and `"A"`, data `"A"` and `"B"`, and data `"A"` and a tombstone; with both at `0,0,` and data `"A"` and `"B"`; and with A at `7,3,p` and B sent as `+07,003,p`. Two `importJson` calls at `7,3,p` with data `"A"` and metadata `{ x: 1 }`, then `{ x: 2 }`. Stores X and Y holding `7,3,p` with data `"A"` and `"B"`, merged into each other three times, then `X.exportJson(Y.version())`, then `X.put(["k"], "C", 8)` and `Y.merge(X)`. Two stores both created as `new Flock("p")`, with `put(["k"], "A", 5)` on one and `put(["k"], "B", 5)` on the other, then merged into each other | In every run the store kept the entry that arrived first, the second arrival raised no error, and no event was delivered for it. For identical entries that left `"A"` in both orders. For differing entries the order A, B left A and the order B, A left B, through all three import paths, including the pair spelt `+07,003,p`. The first metadata stayed. X and Y still held `"A"` and `"B"` after three mutual merges, their version vectors were equal, and the export was empty; after the later write both held `"C"` at `8,0,X`. The two stores named `p` both exported `5,0,p`, and after merging each still held its own data. | Observed |
| <a id="e-cl11"></a>E-CL11 | With A as `["a"]` at `7,3,p` and B as `["b"]` at `7,3,p`: both in one `importJson` bundle, in each member order; A then B and B then A by `importJson`, by `merge` and by `importFile`; A, B, then A again; A, then `["c"]` at `7,4,p`, then B; A, then `["c"]` at `7,4,q`, then B; `["a"]` at `7,3,p` with `["b"]` at `7,3,q` in one bundle. With both keys at `7,9223372036854775807,p`: A then B, and one bundle of A, B and `["c"]` at `8,0,p`. Stores X (A then B) and Y (B then A), merged for four rounds as `X.merge(Y)` then `Y.merge(X)`; and new stores X and Y built the same way, merged for four rounds as `Y.merge(X)` then `X.merge(Y)`. `scan()`, `version()` and the event batches after each | No call raised an error below the greatest counter. One bundle left `a` at `7,3,p` and `b` at `7,4,p` in both member orders. A then B left the same; B then A left `b` at `7,3,p` and `a` at `7,4,p`; the three import paths agreed. A again changed nothing. With `c` at `7,4,p`, `b` went to `7,5,p`; with `c` at `7,4,q`, `b` went to `7,4,p`. `7,3,p` and `7,3,q` were both kept. The version vector reported the moved clock. At `7,9223372036854775807,p` the second key raised an error naming the lack of a free logical counter; the single bundle left only `a` stored and delivered no event. `X.merge(Y)` then `Y.merge(X)` left both stores with `a` at `7,5,p` and `b` at `7,4,p` after one round. `Y.merge(X)` then `X.merge(Y)` left X with `a` at `7,5,p` and `b` at `7,6,p` and Y with `a` at `7,4,p` and `b` at `7,5,p` after one round, and X with `7,11,p` and `7,12,p` and Y with `7,10,p` and `7,11,p` after four. | Observed |
| <a id="e-cl12"></a>E-CL12 | On a new store with peer `local`: `put(["k"], "x", now)`, and `delete(["k"], now)` after `put(["k"], "x", 10)`, for each `now` in [Table 19](data-model.md#local-clock-assignment) and for `0` and `2 ** 53 - 1`; seven `put` calls on seven keys at times `1000`, `1000`, `500`, `1000`, `1001`, `1001`, `0`; five `put` calls on five keys at time `1000`; three `put` calls on one key at time `1000`; an import of `["k"]` at `5000,7,zed` followed by `put` on that key and on another at time `1000`; and two `put` calls at time `0` | `put` gave the clocks in Table 19. Times `0`, `-1`, `-1000`, `0.5` and `-0.5` on the new store gave `0,1,local`, so the treatment of a negative or fractional time below `1` cannot be told from these clocks; `1` and `1.9` gave `1,0,local`; `9007199254740992` and `2 ** 53 - 1` gave themselves with counter `0`; an omitted, `undefined` or `null` time gave the wall-clock time with counter `0`; `2 ** 63`, `1e20` and `1e300` gave `9223372036854775807,0,local`. `delete` after the write at time `10` gave `10,1,local` for every `now` tried that was `1.9` or less. For `2 ** 53 - 1` and `9007199254740992` it gave that time with counter `0`; for `2 ** 63`, `1e20` and `1e300` it gave `9223372036854775807,0,local`; and for `null` it gave the wall-clock time with counter `0`. The seven writes took `1000,0`, `1000,1`, `1000,2`, `1000,3`, `1001,0`, `1001,1` and `1001,2`. The five keys took counters `0` to `4`. The key written three times ended at `1000,2`. After the import, the two writes took `5000,8,local` and `5000,9,local`. The two writes at time `0` took `0,1` and `0,2`. `NaN`, both infinities and the string `"5"` raised a `TypeError` from `put` and from `delete`, and a new store given one of them by `put` held no entry afterwards. | Observed |
| <a id="e-cl13"></a>E-CL13 | A store with peer `local` holding one imported entry `["k"]`, then `put` on that key, `put` on another key, and `delete` of that key, for each of: the entry at `1000,9223372036854775807,local` with `now` of `1000`, `1001` and `999`; at `1000,9223372036854775807,zed` with `now` of `1000`; at `9223372036854775807,9223372036854775807,local` and at `9223372036854775807,9223372036854775807,zed` with `now` of `1000`; and at `9223372036854775807,5,local` with `now` of `1000` | With the counter at its greatest value and `now` at or below the entry's time, all three calls raised an error naming a logical counter overflow, the store was unchanged and no event was delivered; this held for the entry from `zed` as for the entry from `local`. With `now` of `1001` all three succeeded at `1001,0,local`. With both numbers at their greatest value all three calls failed for both peers. With the entry at `9223372036854775807,5,local` all three succeeded at `9223372036854775807,6,local`. | Observed |
| <a id="e-cl14"></a>E-CL14 | A store holding `["a"]` at `9223372036854775807,9223372036854775807,p`, `["b"]` at `0,0,`, `["c"]` at `9007199254740993,1,` U+10000, `["d"]` at `1,1,` with `a` repeated 127 times, and `["e"]` at `1,2,` with U+1F600 repeated 31 times then `aaa`; then `Flock.fromFile(store.exportFile(), "d")` and `scan()` on both | The copy's five raw records equalled the original's, clock strings included. The peer identifiers in the copy were 1, 0, 4, 127 and 127 bytes long in UTF-8. | Observed |
| <a id="e-cl15"></a>E-CL15 | One `importJson` bundle of `["a"]` at `1,0,p` with `["z"]` at `1.5,0,p`; of `["a"]` at `1.5,0,p` with `["z"]` at `1,0,p`; and of `["a"]` at `1,0,p` with `["z"]` at `1,0,` and 128 bytes. Then `importJsonStr` and `Flock.fromJson` for the clock strings `+5,007,p`, `1.5,0,p`, `9223372036854775808,0,p`, `0,0` and `1,2,` with 128 bytes | Each of the three bundles raised an error, left the store empty and delivered no event. `importJsonStr` and `Flock.fromJson` accepted `+5,007,p` as `5,7,p` and refused the other four with the same messages as `importJson`. | Observed |
| <a id="e-cl16"></a>E-CL16 | The script `clock-crosscheck.cjs`, given in full [above](#how-the-clock-observations-were-made): a validator and a comparator written from the [clock string](data-model.md#the-clock-string) and [ordering](data-model.md#ordering-two-clocks) rules alone, run against the package with a generator of fixed seed `12345`. It draws 4,000 clock strings from 23 numeric spellings, valid and invalid, and from peer identifiers of zero to three pieces out of 23, which cover characters of one, two, three and four UTF-8 bytes, a comma and an unpaired surrogate; one identifier in ten is padded to between 125 and 130 bytes, and one string in 25 is cut to a single comma. It then imports 4,000 pairs of the accepted strings, and 4,000 pairs that share both numbers and differ at most in the peer identifier, each pair in both orders as in E-CL8. Twelve altered copies of the script were also run, each with one rule changed: peer identifiers compared as UTF-16 code units; a prefix ranked above the longer identifier; the counter comparison removed; the time comparison removed; any negative number accepted; a limit of 128 bytes; a limit of 126 bytes; 9223372036854775808 accepted; a plus sign refused; unpaired surrogates left unreplaced; the string split at its last comma; and the second arrival kept on equal clocks | The written rules and the package agreed on every string: 1,390 accepted with the same canonical form, and 2,610 refused. They agreed on the entry held after both arrival orders for every pair: 4,000 pairs of accepted strings, of which 10 were equal clocks, and 4,000 pairs decided by the peer identifier, of which 266 were equal and 56 had UTF-8 byte order and UTF-16 code unit order disagreeing. The script reported no mismatch. Every one of the twelve altered copies failed: each reported mismatches, stopped with an error, or both. | Observed |
| <a id="e-cl17"></a>E-CL17 | `importJsonStr` given JSON text whose `c` string spells a surrogate with a six-character escape, and `importJson` given the same string as a JavaScript value, for the peer identifiers `a` U+D800 `b`, `a` U+DC00 `b`, U+DC00 U+D800, U+D800 U+DC00, 124 `a` then U+D800, and 125 `a` then U+D800; the same for the clocks `1` U+D800 `,2,p`, `1,2` U+D800 `,p` and `1,` U+DC00 `2,p`; `new Flock(id)` for the two long identifiers; and the procedure of E-CL8 through `importJson` for the peer U+D800 against each of the peers U+FFFD, U+FFFC and U+FFFE at `1,1` | `importJsonStr` and `importJson` agreed in every case. Each unpaired surrogate came back as U+FFFD: `a` U+FFFD `b` for the first two identifiers and U+FFFD U+FFFD for the third. The pair in the right order came back as U+10000. The identifier of 124 `a` and one surrogate was accepted, by the constructor as well; the one of 125 was refused, with `invalid peer id in bundle` on import and a `TypeError` from the constructor. Each of the three clocks with a surrogate in one of its numbers was refused with `invalid clock string`. Against U+FFFD the entry that arrived first stayed in both orders, as for equal clocks; U+FFFE won in both orders; and the entry sent with U+D800 won against U+FFFC in both orders. | Observed |

_Table 11: Evidence for clock representation and ordering._

## Version summaries

These rows support [version summaries](data-model.md#version-summaries) in the
data model and
[version vectors in the cursor](replication.md#version-vectors-in-the-cursor)
in replication. Like the rows for [JSON update bundles](#json-update-bundles),
they were established without reading the implementation source of
`@loro-dev/flock-wasm`, which is published under `AGPL-3.0-only`, and their
**Basis** column uses the same three values: **Observed**, **Declared** and
**Documented**. An observed row gives the public calls and the synthetic
inputs, then the results, in enough detail to repeat the probe.

Unlike the rows of the tables that cite Lody, declared and documented rows
describe the cited lines in this document's own words and quote none of them,
so that nothing is copied from the upstream packages. Check a row by opening
the cited lines. The exact-text rule in the
[developer's guide](../developers-guide.md#6-the-evidence-indexes) covers the
architecture and Loro indexes; it does not cover this index, and it must not
be applied to these rows.

The probes ran on Node.js 22.23.4 on Linux, outside this repository, against
`@loro-dev/flock-wasm` 0.5.0, `@loro-dev/streams-crdt` 0.20.0 and `loro-repo`
0.25.0 as published on npm ([E-U0](#e-u0)), with `better-sqlite3` 12.11.1 and
`fake-indexeddb` 6.2.9 standing in for the storage engines. No gate in this
repository runs them. In the rows, `(t, c)` abbreviates
`{"physicalTime": t, "logicalCounter": c}`, `P:(t, c)` abbreviates a vector
property for peer `P`, and `(t, c, P)` is an entry clock. A trailing number in
a `put` or `delete` call is its explicit timestamp. `2^53` means two to the
power 53.

The probe behind rows [E-V4](#e-v4), [E-V5](#e-v5), [E-V6](#e-v6) and
[E-V12](#e-v12) is committed:
[`probes/version-summaries.mjs`](probes/version-summaries.mjs), with its
modules in [`probes/version-summaries/`](probes/version-summaries/) and its
[results](probes/results-version-summaries.json). It plays the worked examples
of the data model and runs the randomized comparison, and it exits with a
non-zero status if the package disagrees with a documented vector or with the
rules, which `rule.mjs` states without loading the package. The
[developer's guide](../developers-guide.md#the-flock-version-summaries-probe)
gives the command. `make test` checks the rule module, and the probe's own
code against a stand-in replica; it cannot run the package, which must not
become a dependency of this repository.

The scripts behind the other rows are not committed. To repeat one, install
the pinned packages in a scratch project outside this repository and make the
calls the row lists:

```sh
mkdir /tmp/flock-version-probe && cd /tmp/flock-version-probe && npm init -y
npm install --ignore-scripts --legacy-peer-deps --save-exact \
  @loro-dev/flock-wasm@0.5.0 @loro-dev/streams-crdt@0.20.0 loro-repo@0.25.0 \
  effect@4.0.2 loro-crdt@1.17.0 fake-indexeddb@6.2.9
npm install --save-exact better-sqlite3@12.11.1
```

A fresh project installed by these commands reproduced the rows.
`--legacy-peer-deps` is needed because the manifest of `loro-repo` 0.25.0
declares a peer range for `@loro-dev/flock-wasm` that does not include 0.5.0;
the two were nevertheless run together, as the
[pinned versions](README.md#scope) pair them. `effect` and `loro-crdt` are
packages that the Streams adapter and `loro-repo` import but do not install.
`better-sqlite3` is installed without `--ignore-scripts` because it builds or
fetches a native module on installation, and only rows [E-V15](#e-v15) and
[E-V16](#e-v16) need it.

| Id | Source, or public calls and input | Shows, or outcome | Basis |
| -- | --------------------------------- | ----------------- | ----- |
| <a id="e-v1"></a>E-V1 | [`@loro-dev/flock-wasm@0.5.0` `nodejs/index.d.ts`](https://unpkg.com/@loro-dev/flock-wasm@0.5.0/nodejs/index.d.ts) lines 12–20 | A version vector is an object indexed by peer string whose values hold two numbers, `physicalTime` and `logicalCounter`. A separate pair of functions converts a vector to and from bytes. | Declared |
| <a id="e-v2"></a>E-V2 | [`@loro-dev/flock-wasm@0.5.0` `nodejs/index.d.ts`](https://unpkg.com/@loro-dev/flock-wasm@0.5.0/nodejs/index.d.ts) lines 66–70, 192–217 | An entry clock has `physicalTime`, `logicalCounter` and `peerId`. `version()` and `inclusiveVersion()` return a vector; the attached comment scopes the inclusive summary to one process lifetime. `exportJson` accepts a vector as its baseline. | Declared |
| <a id="e-v3"></a>E-V3 | [`@loro-dev/flock-wasm@0.5.0` `README.md`](https://unpkg.com/@loro-dev/flock-wasm@0.5.0/README.md) lines 79–84, 174–190, 196–203, 614–647, 668–674; [`package.json`](https://unpkg.com/@loro-dev/flock-wasm@0.5.0/package.json) line 36 | The two summaries and their intended uses; the binary vector functions; the peer identifier limit and default; incremental export from a vector. The package licence is `AGPL-3.0-only`. | Documented |
| <a id="e-v4"></a>E-V4 | Example `EMPTY` in the [results](probes/results-version-summaries.json): `new Flock('A')`, then `version()`, `inclusiveVersion()`; then `put(['k1'], 'x', 100)` | Both summaries of the new Flock are objects with no properties, recorded as `{}`. After the write both are `{"A":{"physicalTime":100,"logicalCounter":0}}`; each value has exactly those two numeric members. | Observed |
| <a id="e-v5"></a>E-V5 | Example `OVERWRITE-THEN-DELETE` in the [results](probes/results-version-summaries.json): three Flocks with peers `A`, `B`, `C` and key `['k']`: A `put` `'a1'` then `'a2'`, both at 100; B `importJson(A.exportJson())`, `put` `'b1'` at 101; C imports A's then B's export, `delete` at 102; A imports C's export | Summaries after each step as in [Table 1 of the data model](data-model.md#worked-example). The results also record, after each step, the entry that `['k']` holds, which is the winner the table gives. After the delete, C has `version()` C:(102, 0) and `inclusiveVersion()` A:(100, 1), B:(101, 0), C:(102, 0); `get(['k'])` is undefined and `getEntry(['k'])` has the clock (102, 0, C) and no data; the results record the two reads separately, as `getReturnsUndefined` true and `entryHasData` false. A then has `inclusiveVersion()` A:(100, 1), C:(102, 0). | Observed |
| <a id="e-v6"></a>E-V6 | Example `FALLING-PAIR` in the [results](probes/results-version-summaries.json): one Flock: as peer `A`, `put(['k1'], 1, 100)` and `put(['k2'], 2, 200)`; `setPeerId('B')`; `put(['k2'], 3, 300)` | Before B's write both summaries are A:(200, 0). After it `version()` is A:(100, 0), B:(300, 0) and `inclusiveVersion()` is A:(200, 0), B:(300, 0). | Observed |
| <a id="e-v7"></a>E-V7 | A Flock `A` with `put(['k'], 'new', 500)`: `importJson` of a bundle from peer `Z` holding `['k']` at 10; `merge` of a Flock from peer `Y` holding `['k']` at 20; the first import repeated; `importJson` with a `preprocess` hook returning `{ accept: false }`; `put` of the stored value at a later time; `delete` of a missing key and of a deleted key; `setPeerId` alone | The losing import and the losing merge leave `version()` at A:(500, 0) and add Z:(10, 0) and Y:(20, 0) to `inclusiveVersion()`; repeating the import changes nothing. The record rejected by the hook, the unchanged `put`, both no-op deletes and `setPeerId` leave both summaries as they were. | Observed |
| <a id="e-v8"></a>E-V8 | From a Flock holding the final state of E-V5 with all three peers in `inclusiveVersion()`: `Flock.fromJson(exportJson())`, `Flock.fromJson(kvToJson())`, `Flock.fromFile(exportFile())`, the same through `exportFileV2`, `exportFileV2Incremental`, `strictExportFile`, `validatedExportFile` with `strictFromFile`, `exportFileDeprecatedV1` and `recoverExportFile` with `recoverFromFile`; and, into a new Flock, `merge`, `importJson` and `importFile` | Every receiving Flock reports `version()` and `inclusiveVersion()` both equal to the source's `version()`. No path carried the overwritten peers. | Observed |
| <a id="e-v9"></a>E-V9 | A Flock whose winners are `['a1']` (100, 0, A), `['a2']` (100, 1, A), `['a3']` (100, 2, A), a tombstone `['b1']` (300, 0, B) and `['b2']` (300, 1, B); `exportJson(from)` with B at (9999, 0) and A varied, then A at (9999, 0) and B varied | A missing or at (99, 5): all three A records. A at (100, 0): `a2`, `a3`. A at (100, 1): `a3`. A at (100, 2) or (101, 0): none. B at (299, 9): the tombstone and `b2`. B at (300, 0): `b2` only. A baseline naming only an unknown peer: everything. `from` equal to `version()` or `inclusiveVersion()`: nothing. | Observed |
| <a id="e-v10"></a>E-V10 | The Flock of E-V9; `exportJson(from)` with `from` passed through `JSON.parse(JSON.stringify(…))`, with its properties reversed, with an extra member in a value, with A set to `null`, to `{ physicalTime: 100 }`, to `{ logicalCounter: 1 }` or to string numbers, with A at (100.5, 0) and (100, 1.5), and with `from` set to `null`, an array or JSON text | The round trip, the reversed order and the extra member export what the plain vector exports. Each malformed value for A exports all of A's records. Fractions act as (100, 0) and (100, 1). A `from` that is not an object exports everything. | Observed |
| <a id="e-v11"></a>E-V11 | `put` with `now` of 100.5, −5, 0 twice, 2^53, `NaN`; `importJson` of clocks with counter 2^32 − 1 and 2^32, a fractional time and a negative time; peers `'10'`, `'2'`, `'a,b'`, `''`, one containing a quotation mark, and `'__proto__'`; `new Flock()` with no peer | 100.5 gives (100, 0); −5 gives (0, 1); 0 twice gives (0, 2). 2^53 is accepted by `put`, after which `version()` throws. `NaN` is rejected. Both large counters appear unchanged in `version()` and in the export; the fractional and negative imported times are rejected. Each peer except `'__proto__'` appears as a property name, and `'a,b'` survives an export and `fromJson`. Peer `'__proto__'` yields `{}` from `version()` and `inclusiveVersion()` although its exported record names it, and `exportJson` from either summary returns that record. The default peer identifier is 64 hexadecimal characters. | Observed |
| <a id="e-v12"></a>E-V12 | `comparison` in the [results](probes/results-version-summaries.json); [`probes/version-summaries/comparison.mjs`](probes/version-summaries/comparison.mjs). Randomized comparison: four Flocks with peers `p0` to `p3`, five one-part keys, 60 steps per run, 300 runs per seed, seeds 1 to 5 of a 32-bit seeded generator (mulberry32). Each step picks one Flock at random and then, with probability 4 in 10, makes a local write (a `delete` one time in four, otherwise a `put`) with a `now` drawn from 0 to 49; 3 in 10, `importJson` of the full export of a Flock chosen at random; 2 in 10, `importJson` of that Flock's `exportJson(from)`, with `from` the receiver's `version()` or `inclusiveVersion()` after a JSON text round trip; 1 in 10, `merge` with another Flock. An independent model, [`probes/version-summaries/rule.mjs`](probes/version-summaries/rule.mjs), keeps the winners by the conflict rule and one running maximum per peer, taking the clock of each local write from `getEntry` and of each imported record from the bundle | After each of 87,786 steps, between 17,519 and 17,583 per seed, the model's two vectors equal the package's, and the keys of every incremental export equal the model's under the export test. The summaries differ in 46,608 of the states reached, more than half. | Observed |
| <a id="e-v13"></a>E-V13 | [`@loro-dev/streams-crdt@0.20.0` `dist/ephemeral-effect-CG31W4Zr.d.ts`](https://unpkg.com/@loro-dev/streams-crdt@0.20.0/dist/ephemeral-effect-CG31W4Zr.d.ts) lines 811–814, 847–875; [`dist/flock.d.ts`](https://unpkg.com/@loro-dev/streams-crdt@0.20.0/dist/flock.d.ts) line 9 | The adapter contract: an empty version, a merge of two versions, export from a version, and an apply that takes the inferred remote version and returns the new one. An exported batch carries a version. `createFlockAdapter` binds the contract to Flock's vector type. | Declared |
| <a id="e-v14"></a>E-V14 | `createFlockAdapter(flock)` from `@loro-dev/streams-crdt/flock`: `emptyVersion()`, `mergeVersions`, `getCurrentVersion()`, `exportUpdates(from)`, `applySnapshot`, and `applyRemoteUpdates(updates, bound)` on a Flock `R` with an unsent `put(['mine'], 1, 500)`, fed in turn `['k']` (100, 3, P), `['j']` (100, 1, P), a tombstone `['k']` (200, 0, Q), `['k']` (150, 0, P), and R's own record | `emptyVersion()` is `{}`; `mergeVersions` takes the greater pair per peer; `getCurrentVersion()` equals `version()`. The bound goes P:(100, 3); unchanged; adds Q:(200, 0); P rises to (150, 0) although that record loses, while `version()` has P:(100, 1); R enters only when its own record arrives. Re-applying an update returns the same bound. `exportUpdates` returns nothing when no winner passes the export test, and otherwise one update, the JSON text of the bundle, with a batch version holding the greatest pair per peer among the exported records: with winners up to A:(100, 1), B:(200, 0), C:(300, 1) and a baseline of A:(9000000000, 0), C:(300, 0), the batch version is B:(200, 0), C:(300, 1). `applySnapshot` returns the snapshot state's `version()`, also when the receiving Flock already holds other records. | Observed |
| <a id="e-v15"></a>E-V15 | `loro-repo@0.25.0`: `LoroRepo.create` over `SqliteRepoStore` (an in-memory `better-sqlite3` database) and over `IndexedDBStorageAdaptor` (`fake-indexeddb`); `openFlockDoc`, writes by peers `'10'`, `'b'` and `'2'`, `persistFlockDocNow`, then `getReplicaCheckpointStore({ kind: 'flock', … })`, `save(cursor)` and `load(streamUrl)`; the stored rows read back directly | `load` returns the saved cursor with its nested vector in both stores. SQLite: table `replica_checkpoints`, row `flock:<document id>`, text column `cursors` holding a JSON array of cursor objects; an empty vector is stored as `{}`. IndexedDB: object store `replica-checkpoints`, a record with a `cursors` array of objects. | Observed |
| <a id="e-v16"></a>E-V16 | `loro-repo@0.25.0` with `SqliteRepoStore` on a file: the writes of E-V5 made on one named Flock through `setPeerId`, with `persistFlockDocNow` after every write in one run and only after the last in another; then `destroy`, a new store and repo on the same file, and `openFlockDoc` | Before closing, both runs report `inclusiveVersion()` with A, B and C. After reopening, the run persisted after every write reports A, B and C; the run persisted once reports C only. `version()` is C:(102, 0) throughout. | Observed |
| <a id="e-v17"></a>E-V17 | `StreamsCrdt` from `@loro-dev/streams-crdt/flock` with `createFlockAdapter`, an `InMemoryRemoteCursorStore`, a `beforeRemoteCursorSave` hook that records each cursor, and an injected `fetch` backed by an in-memory stand-in for the stream server, written from the protocol description shipped in `@loro-dev/streams-client@0.12.2` (`docs/ds-protocol.md`, `docs/ds-extensions.md`). Replica A: `createStream()`, `put(['k'], 'a1', 100)`, `put(['k'], 'a2', 100)`, `sync()`. Replica B: `sync()`, `put(['k'], 'b1', 101)`, `sync()`. Replica A: `put(['other'], 'x', 50)`, `sync()`, `sync()` | A's first `sync()` saves a cursor with bound `{}`, then, after its append, one with bound A:(100, 1) and a later offset. B's first `sync()` saves bound A:(100, 1). B's second saves A:(100, 1) unchanged, then A:(100, 1), B:(101, 0) after its append, while B's `version()` is B:(101, 0). A's write at 50 takes clock (100, 2, A); its `sync()` saves A:(100, 1), B:(101, 0) after reading, then A:(100, 2), B:(101, 0) after appending. A further `sync()` leaves the bound unchanged. Every saved cursor has the four members of [E-U16](#e-u16), with a string offset. | Observed |

_Table 12: Evidence for version summaries and the cursor's version vector._

## Stream records and history

These rows support [what is appended](replication.md#what-is-appended),
[history coverage](replication.md#history-coverage) and
[concurrent appends](replication.md#concurrent-appends). Like the rows above,
they were established without reading the implementation of any package. The
**Basis** values are those given at the head of this index, with one
widening: **Documented** here also covers the two protocol documents that
ship in `@loro-dev/streams-client`, `docs/ds-protocol.md` and
`docs/ds-extensions.md`.

### Packages

The packages were installed from the npm registry into a scratch directory
outside this repository, with npm 10.9.9, and run under Node.js 22.23.4.
Table 13 lists them with the integrity value npm recorded for each.

| Package | Version | Integrity |
| ------- | ------- | --------- |
| `@loro-dev/flock-wasm` | 0.5.0 | `sha512-gfjAXSd/OewCCH1wVnOhmFdXD40p0ZPGHfGW/tIxBvqO+qcvtdH37QTYWi4PQdKXMHHH7jfGXX4Oitguf+0pkg==` |
| `@loro-dev/streams-client` | 0.12.2 | `sha512-vAvcCqZcQviexSJljJ7MUT0TLFCAqGm0S73paFc1cS06QKjtNzBIUavWF8A5sI3bgyF1eEM2cU500636u8ktxg==` |
| `@loro-dev/streams-crdt` | 0.20.0 | `sha512-FZ7LbZwE/9BwWW94ADyKvc3SnBVFjroXsxOhfhiV8uU1RS9QISA589s591++ZaIGzCJoi8PTu3ZYGTSGL9JZNw==` |
| `effect` | 4.0.2 | `sha512-YeYnLqSFrL4+tCOXRrfNP03w8FILoF/wDl+ukraJAGzXrjcS383W7LAAvGBbLatEyktmLxRq+9xJinx7QzXW5A==` |
| `loro-repo` | 0.25.0 | `sha512-oVFBdLEbHTGG/Wa+iiFs9r+BbhqCH0PETPJOGEGjEEFsOI3uQFiJQYdOUUvzXPniUf7x+SQEW7KI/N3ZhyBYeQ==` |
| `loro-crdt` | 1.17.0 | `sha512-5YU7arT1jZv+mGowByjJuMT/5Viw4s/en/NLClPP9zUpyMhrUyVzOf8lbIg1bFEfb8ICMIB6Cz97/l+amk3XfA==` |

_Table 13: The packages the stream probes ran, with the integrity value npm
recorded._

Two directories were used, because `loro-repo` 0.25.0 declares peer ranges
that exclude the versions Lody pins and forces
([E-T17](#e-t17)):

```sh
# pkg: everything except P7
npm install --ignore-scripts --save-exact @loro-dev/flock-wasm@0.5.0 \
  @loro-dev/streams-crdt@0.20.0 @loro-dev/streams-client@0.12.2
# pkg2: P7 only
npm install --ignore-scripts --save-exact --legacy-peer-deps \
  @loro-dev/flock-wasm@0.5.0 @loro-dev/streams-crdt@0.20.0 \
  @loro-dev/streams-client@0.12.2 loro-repo@0.25.0 loro-crdt@1.17.0
```

`effect` came as a peer of the Streams packages. No package was added to
Murder or to this repository.

### The stand-in server

No request went to a real Streams server. Each probe gave the client a
`fetch` function that answers from memory, written for this study from the
two protocol documents. It stores each append as one record, numbers offsets
as 16-digit, zero-padded decimal counts of bytes, and implements stream
creation, append with the documented producer checks, `HEAD`, read by offset
with `410` below a floor, the server-sent event feed, long polling, bootstrap
and snapshot publication. A probe can script any one response, hold a
response back, and drop records before a position.

The stand-in decides nothing about Lody's gateway. An **Observed** row below
shows what the client sent to it and did with its answers. Where a row
depends on what the stand-in chose to answer, the row says so.

### Probe runs

Each probe was one script. These are the commands, run from the scratch
directory that holds `pkg`, `pkg2`, `scripts` and `out`. Each run exited with
status 0, and its standard output is the result. The comment on each line is
the first 16 hexadecimal digits of the SHA-256 digest of that result file.

```sh
node --no-warnings scripts/p1.mjs "$PWD/pkg" > out/p1.json    # e86f9df0fc6be451
node --no-warnings scripts/p2.mjs "$PWD/pkg" > out/p2.json    # 82f8d230274b7937
node --no-warnings scripts/p3.mjs "$PWD/pkg" > out/p3.json    # a26e0d957ac5c801
node --no-warnings scripts/p4.mjs "$PWD/pkg" > out/p4.json    # edac60be7eacc424
node --no-warnings scripts/p5.mjs "$PWD/pkg" > out/p5.json    # 460c220131dd8644
node --no-warnings scripts/p6.mjs "$PWD/pkg" > out/p6.json    # 9a8718c895b67e89
node --no-warnings scripts/p7.mjs "$PWD/pkg2" > out/p7.json   # afd77c2649d5f7a2
node --no-warnings scripts/p8.mjs "$PWD/pkg" > out/p8.json    # 25a0a807a1e72c1f
node --no-warnings scripts/p9.mjs "$PWD/pkg" "$PWD/out/p9" > out/p9.json
                                                              # 29057121b08013a7
node --no-warnings scripts/p10.mjs "$PWD/pkg" "$PWD/out/p10" > out/p10.json
                                                              # 04d6cd5f88a91837
python3 -I scripts/verify.py "$PWD/out/p9" "$PWD/out/p10" > out/verify.txt
                                                              # 5b8a895655cf5ea6
```

P9 and P10 take a second argument, the directory into which they save each
request and response body; V1, the last command, reads those two
directories. A result holds random producer identifiers and the times of its
run, so a repeat gives the same observations under a different digest.

The scripts, the stand-in and the result files were kept outside this
repository, as the study required, and are not published with it. The
digests above identify the results should the files be shared. What a reader
needs to repeat an observation without them is in the rows below: the calls
made, the bytes sent, and the outcome. Table 14 gives the configuration each
run exercised.

| Result | Configuration exercised | What it drove |
| ------ | ----------------------- | ------------- |
| P1 | `StreamsCrdt` with the package's defaults; no protection, no codec | One writer and one reader: first sync, join, live commits, a second replica |
| P2 | `StreamsCrdt` with no codec, with the package's Zstandard codec, and with a codec of Lody's policy ([E-T15](#e-t15)) | Snapshot upload and reading across each pair of settings |
| P3 | `StreamsCrdt` with a payload protection provider written for the probe, with and without a codec | Sealed appends and snapshots; readers under each read policy |
| P4 | `StreamsCrdt` defaults, snapshot upload with the size threshold set to 0 | History scenarios H1 to H8: intact, covered, uncovered, stale cursor, bad metadata, malformed parts, racing snapshot |
| P5 | `StreamsCrdt` defaults | Writers W1 to W6: two writers, lost acknowledgement, `503`, restart, batching, one key; and the adapter given several bundles |
| P6 | The Flock adapter alone, then `StreamsCrdt` defaults | Unsupported bundles and snapshots; variations of the live feed |
| P7 | `loro-repo`'s Streams transport configured as Lody's daemon configures it for plaintext content ([E-T1](#e-t1), [E-T13](#e-t13)), except a snapshot delay of 60 ms where Lody sets 5 s | Sync, join and snapshot upload of a Machine Flock room, through `globalThis.fetch` |
| P8 | `StreamsCrdt` defaults | Malformed bodies of a read by offset; a refused live feed |
| P9 | Three runs: no protection and no codec; Lody's codec policy; the probe provider with that codec | The worked example, with every request and response body saved |
| P10 | `StreamsCrdt` defaults for the writer; the reads were made directly | Five history scenarios: the bootstrap response and a read from the snapshot offset, saved |
| V1 | Python 3.12 and the `zstd` 1.5.5 command; no package | A decoder that implements only the written procedure, run over the saved bytes of P9 and P10 |

_Table 14: The probe runs and the configuration each exercised._

P3's provider does no cryptography. Its header is the eight bytes `TESTHDR1`,
and its sealed bytes are `a5` followed by each byte of the input with every
bit inverted.

### Rows

In these rows an offset is written without its padding, a **record** is the
body of one append, and "the reader" is a second replica with a different
peer identifier. `F(p)` and `W(f, v)` are the shorthand of
[JSON update bundles](#json-update-bundles).

| Id | Source, or probe and input | Shows, or outcome | Basis |
| -- | -------------------------- | ----------------- | ----- |
| <a id="e-f1"></a>E-F1 | [`@loro-dev/streams-client@0.12.2` `docs/ds-protocol.md`](https://unpkg.com/@loro-dev/streams-client@0.12.2/docs/ds-protocol.md) lines 96–106, 709–721, 757–761 | A stream is an append-only run of bytes ordered by offset. An offset is opaque to a client, unique, and strictly increasing; two offsets of one stream compare as text. `-1` means the beginning and is never issued as a real offset. A client continues from the `Stream-Next-Offset` it was given. | Documented |
| <a id="e-f2"></a>E-F2 | The same file, lines 161, 196–233, 765 | An append adds the request body to the end of the stream, and its content type must match the stream's. A stream created with no content type may default to `application/octet-stream`. For most content types the server works on bytes and leaves framing to clients. | Documented |
| <a id="e-f3"></a>E-F3 | The same file, lines 461–468, 489–524 | A read by offset returns the bytes from that offset, up to a size the server chooses, with `Stream-Next-Offset` and, at the tail, `Stream-Up-To-Date`. Nothing there says that a body ends where an appended record ends. A read is answered `410 Gone` when the offset is before the earliest retained position. The headers listed for a read and for `HEAD` include none that gives that position. | Documented |
| <a id="e-f4"></a>E-F4 | The same file, lines 626–646; [`docs/ds-extensions.md`](https://unpkg.com/@loro-dev/streams-client@0.12.2/docs/ds-extensions.md) lines 334–335 | On the server-sent event feed of a binary stream, a `data` event holds standard base64 text, which may span several `data:` lines, and the response carries `stream-sse-data-encoding: base64`. A `control` event follows each `data` event and carries `streamNextOffset`. | Documented |
| <a id="e-f5"></a>E-F5 | [`@loro-dev/streams-client@0.12.2` `docs/ds-extensions.md`](https://unpkg.com/@loro-dev/streams-client@0.12.2/docs/ds-extensions.md) lines 129, 141–177, 198–207 | A snapshot stands for the stream's content from `-1` up to, and not including, its offset. It is published by `PUT {stream}/snapshot/{offset}`, without blocking appends, and a record at or after the offset must not be folded in. The server may keep earlier records for a time; once it has moved its retained boundary, a read from before it is answered `410`. `HEAD` gives `Stream-Snapshot-Offset` when a snapshot exists. | Documented |
| <a id="e-f6"></a>E-F6 | The same file, lines 249–280, 312–326 | `GET {stream}/bootstrap` returns `multipart/mixed` with `Stream-Snapshot-Offset` (`-1` if none), `Stream-Next-Offset` and `Stream-Up-To-Date`. The first part is the snapshot, or empty; each later part is one retained update after the snapshot point. No part carries an offset. A read by offset never returns a snapshot. After `410` a client should bootstrap again, and a server that answers `410` must make bootstrap give a snapshot covering its earliest retained offset. Live reads prefer server-sent events and fall back to long polling. | Documented |
| <a id="e-f7"></a>E-F7 | The same file, lines 133–137 | One server implementation writes an offset, other than `-1`, as a zero-padded decimal count of payload bytes. | Documented |
| <a id="e-f8"></a>E-F8 | [`@loro-dev/streams-client@0.12.2` `docs/ds-protocol.md`](https://unpkg.com/@loro-dev/streams-client@0.12.2/docs/ds-protocol.md) lines 266–277, 334–388 | Producer headers let a server recognize a repeated append and answer `204` without storing it. A server must validate and append one producer's requests one at a time. A restarting producer raises its epoch. A server that does not commit the record and the producer state together can accept a retry twice after a crash, and may discard producer state after a time. | Documented |
| <a id="e-f9"></a>E-F9 | The same file, lines 1046–1086; [`@loro-dev/streams-client@0.12.2` `dist/error-context-7yCMLKlo.d.ts`](https://unpkg.com/@loro-dev/streams-client@0.12.2/dist/error-context-7yCMLKlo.d.ts) lines 469–516 | An experimental backward read returns a page of earlier messages with a header, declared as `atRetainedStart`, that is true when nothing older is retained. | Documented |
| <a id="e-f10"></a>E-F10 | [`@loro-dev/streams-crdt@0.20.0` `README.md`](https://unpkg.com/@loro-dev/streams-crdt@0.20.0/README.md) lines 1071, 1084–1097, 1112 | An append body is a sequence of items, each an unsigned 32-bit big-endian length and that many bytes. Appends are merged up to a 256 KiB budget. Bootstrap tails, reads by offset, long-poll responses and server-sent events are all read the same way. | Documented |
| <a id="e-f11"></a>E-F11 | The same file, lines 1076–1097, 1177–1194 | The protected envelope: magic `LSCE`, version 2, a kind byte, a two-byte header length of 1 to 512, two reserved zero bytes, the provider's header, and its sealed bytes. The provider seals the inner batch of length-prefixed updates, and the outer length is added afterwards. The authenticated data is a fixed label and the envelope up to the end of the header. | Documented |
| <a id="e-f12"></a>E-F12 | The same file, lines 1128–1129, 1388–1390, 1397–1398 | Under `allow-plaintext` an item that is not an envelope goes to the adapter as an update. Under `encrypted-only` it fails first, with the reason `plaintext_forbidden`. | Documented |
| <a id="e-f13"></a>E-F13 | The same file, lines 1630–1642 | Snapshot upload defaults: a delay of 10 s after the last local write, and at least 102,400 bytes between the last remote snapshot and the tail. | Documented |
| <a id="e-f14"></a>E-F14 | [`@loro-dev/streams-crdt@0.20.0` `dist/ephemeral-effect-CG31W4Zr.d.ts`](https://unpkg.com/@loro-dev/streams-crdt@0.20.0/dist/ephemeral-effect-CG31W4Zr.d.ts) lines 513–526, 580–583, 592–600; [`loro-repo@0.25.0` `dist/streams.d.ts`](https://unpkg.com/loro-repo@0.25.0/dist/streams.d.ts) lines 250–252 | A snapshot codec is a pair of functions, `compress` and `decompress`, supplied in the transport's options. Snapshot upload takes a permission callback, a delay and byte thresholds. A provider's context for a snapshot carries `continuationOffset`. | Declared |
| <a id="e-f15"></a>E-F15 | [`@loro-dev/streams-client@0.12.2` `dist/error-context-7yCMLKlo.d.ts`](https://unpkg.com/@loro-dev/streams-client@0.12.2/dist/error-context-7yCMLKlo.d.ts) lines 102–106, 269, 285–287, 360–368 | A producer session is an identifier, an epoch and a sequence. Stream metadata may carry `snapshotOffset`. An append conditional on `expectedOffset` exists. A bootstrap result has `snapshotOffset`, `nextOffset`, a snapshot part or `null`, and a list of update parts. | Declared |
| <a id="e-f16"></a>E-F16 | [`loro-repo@0.25.0` `dist/streams.d.ts`](https://unpkg.com/loro-repo@0.25.0/dist/streams.d.ts) lines 186–270, 427–431 | The Streams transport's options include no `fetch`; a Flock room is synced and joined by its document identifier. | Declared |
| <a id="e-f17"></a>E-F17 | P1. A new replica `F("peer-a")` holding two entries; `sync()`, then `join()`, then two commits, the second a transaction of three entries | First sync: `GET {stream}/bootstrap` answered `404`; `PUT {stream}` with no body and no header; `GET {stream}/bootstrap`; then one `POST {stream}` with `content-type: application/octet-stream`, `producer-id` (a random UUID), `producer-epoch: 0`, `producer-seq: 0`, and no other header. Its 162-byte body was `00 00 00 9e` and then the 158 bytes of `W(f, {})`. Each later commit was one `POST` of the same shape, with the sequence one higher: 87 bytes, and 187 bytes for the transaction, which made one item holding one bundle of three entries. After each append the writer read its own record back from its previous cursor. | Observed |
| <a id="e-f18"></a>E-F18 | P1. The requests of the writer's `join()`, and of a reader's `sync()` and `join()` against the same stream | No `GET` carried a header other than `accept: text/event-stream` on the live feed. `join()` made a read `?offset={cursor}` and then `?offset={cursor}&cursor={token}&live=sse`. The reader's bootstrap had `Stream-Snapshot-Offset: -1` and an empty first part; it gave the adapter three items of 158, 83 and 183 bytes in one call, each a stored record less its four-byte length. A later record reached it as a `data` event whose base64 text decoded to the bytes of the append, and went to the adapter as one item. The replicas ended with equal `exportJson()`. | Observed |
| <a id="e-f19"></a>E-F19 | P5, W5. The stand-in held back its answer to one `POST`; three more commits followed, the last a transaction of two entries; the answer was then released | One further `POST`, with the sequence one higher, whose body was three items of 73, 73 and 121 bytes. The reader applied the four bundles of the two records in one call. | Observed |
| <a id="e-f20"></a>E-F20 | P2. A writer with snapshot upload allowed, in turn with no codec, the package's Zstandard codec, and Lody's codec policy; two commits, then the delay | `HEAD {stream}`, then `PUT {stream}/snapshot/231` with `content-type: application/octet-stream`, where 231 was the writer's saved cursor. Both requests also carried an `x-request-id`. With no codec the 397-byte body equalled the adapter's `exportSnapshot()` and began `46 4c 4b 32`. With either codec the 295-byte body began `28 b5 2f fd` and decompressed to those 397 bytes. The bodies of the `POST` requests were byte-identical across the three settings. | Observed |
| <a id="e-f21"></a>E-F21 | P2. Readers with each codec setting against a stream whose snapshot was raw, and one whose snapshot was compressed | A reader with no codec failed on the compressed snapshot when the adapter refused the bytes. A reader with the package's codec failed on the raw snapshot, at decoding. A reader with Lody's policy read both. Neither failing reader saved a cursor. | Observed |
| <a id="e-f22"></a>E-F22 | P3. A writer with the probe provider; two commits | Each `POST` body was a four-byte length and one envelope: `4c 53 43 45`, `02`, `01`, `00 08`, `00 00`, the eight header bytes, then the sealed bytes. The provider was asked to seal `00 00 00 4e` followed by a 78-byte bundle, with the context `{protocol: "loro-streams-crdt-payload-protection", version: 2, kind: "update_batch"}`. The bytes it was given to authenticate were the text `loro-streams-crdt-payload-protection/v2`, a zero byte, and the envelope up to the end of the header. | Observed |
| <a id="e-f23"></a>E-F23 | P3. The same writer's snapshot upload, with no codec and with Lody's codec policy | The `PUT` body was an envelope of kind `02` with no length before it. The provider's context had `kind: "snapshot"` and `continuationOffset` equal to the offset in the path. With no codec it sealed the 376-byte Flock file; with the codec it sealed 288 bytes beginning `28 b5 2f fd`. A reader opened, decompressed, and gave the adapter the 376 bytes, then the tail. | Observed |
| <a id="e-f24"></a>E-F24 | P3. A reader with no provider against the protected stream; readers with the provider under `encrypted-only` and `allow-plaintext` against the protected stream and against an unprotected one | No provider: the adapter was given the envelope and refused it. `encrypted-only` on the unprotected stream: `payload_protection_error` with the reason `plaintext_forbidden`, and the adapter was not called. `allow-plaintext` read both streams. The failing readers saved no cursor. | Observed |
| <a id="e-f25"></a>E-F25 | P7. One Machine Flock room `ws_1:mf:m_1` in bucket `lody01`, with a bearer token; a small write; then writes totalling more than 102,400 bytes | Requests went to `/ds/lody01/ws_1%3Amf%3Am_1`, each with `authorization: Bearer …`. The request sequence and the framing matched [E-F17](#e-f17): the first body was `00 00 00 60` and a 96-byte bundle. After the small write the client sent `HEAD` and no snapshot. After the large writes it sent `PUT …/snapshot/122684` with a 473-byte body beginning `28 b5 2f fd` that decompressed to a 631-byte Flock file. A second transport's reader ended equal. | Observed |
| <a id="e-f26"></a>E-F26 | P9, without protection. `F("peer-a")`: `put(["k"], "v", 1000)`; after the snapshot, `put(["n"], "héllo", 2000)`; then, with the answer to the next `POST` held back, `put(["x"], 1, 3000)`, `put(["y"], 2, 4000)`, `delete(["k"], 5000)`; a reader joins; `put(["live"], true, 6000)` | Five records, at 0, 69, 143, 210 and 338, ending at 411, of 69, 74, 67, 128 and 73 bytes. Record 1 in hexadecimal: `00000041` then `7b2276657273696f6e223a302c22656e7472696573223a7b225b5c226b5c225d223a7b2263223a22313030302c302c706565722d61222c2264223a2276227d7d7d`. Record 4 held two items, of 63 and 57 bytes. The snapshot was published at 69. The stand-in's offsets are its own choice. | Observed |
| <a id="e-f27"></a>E-F27 | P9, in its three configurations; the reader's bootstrap, the live event, and a read from the snapshot offset | Snapshot object: 301 bytes raw, 228 with the codec, 247 sealed (10 fixed, 8 header, 229 sealed). Bootstrap: four parts, with bodies of 863, 790 and 878 bytes; snapshot offset 69 and next offset 338 without protection, 92 and 430 with it. The reader gave the adapter a 301-byte Flock file, then four items of 70, 63, 63 and 57 bytes in one call, then one of 69 bytes from the live feed, and ended equal to the writer in each configuration. Without protection, a read from 69 returned 342 bytes, the last four records joined. Protected records were 92, 97, 90, 151 and 96 bytes; record 4 began `00000093 4c534345 02 01 0008 0000` and opened to the 128 bytes of the unprotected record. | Observed |
| <a id="e-f28"></a>E-F28 | V1. The saved request and response bodies of P9 and P10, decoded by a program that follows only [extracting the payloads](replication.md#extracting-the-payloads) and [deciding coverage](replication.md#deciding-coverage) | 92 checks, none failing. This is a fixed set of cases, not a property test. From append bodies, bootstrap bodies, read bodies and live-feed text it recovered the six bundles and the Flock file byte for byte, in all three configurations. The joined sizes of the records equalled the differences of the stand-in's offsets. It refused a cut record, stray bytes, a zero-length item, a bundle with no length, a Flock file in place of a bundle, an unsupported bundle or envelope version, and an envelope of the wrong kind. It reached the decision of each row of the reference's coverage table, with five variations of the second state: with a middle tail part removed from the bootstrap it decided "not covered"; with the last tail part removed it decided "covered" and took both records from the read; with a read whose next offset fell short of the bootstrap's it decided "indeterminate"; with a read that passed the bootstrap's next offset and stopped half-way through a further record, and nothing after it, it decided "indeterminate"; and with a second read supplying the rest of that record it decided "covered" and took all three records. The variations were made by editing the saved bodies and headers, not by a server. | Observed |
| <a id="e-f29"></a>E-F29 | P4, H1 to H3. Four records `w1` to `w4` at 0, 77, 154 and 231, ending at 308; a snapshot at 154 holding `w1` and `w2`; a new reader's `sync()` | No snapshot, nothing dropped: `Stream-Snapshot-Offset: -1`, four parts applied in one call, cursor saved at 308. Snapshot, nothing dropped: the snapshot then `w3` and `w4`, cursor 308; and a reader seeded with the cursor `-1` read all four records in one body. Records before 154 dropped: the same requests and result as the second case. Each reader ended equal to the writer. | Observed |
| <a id="e-f30"></a>E-F30 | P4, H4. The same stream with the records before 231 dropped, so that `w3` is gone while the snapshot is still at 154 | The stand-in's bootstrap headers were those of H3. The reader applied the snapshot and `w4`, saved the cursor 308, and returned success. It did not hold `w3`. | Observed |
| <a id="e-f31"></a>E-F31 | P4, H5. A replica holding `w1`, a stored cursor of 77 and one unsent local write; records before 154 dropped; `sync()`, and separately `join()` | `GET ?offset=77` answered `410`; `GET /bootstrap`; `createIsolatedAdapter()` and the snapshot and tail applied to the isolated adapter; `POST` of the local write; a second `GET /bootstrap`; the snapshot and tail applied to the replica; one cursor save, at 396. The replica held `w1` to `w4` and its own key. `join()` did the same and then opened the live feed from 396. | Observed |
| <a id="e-f32"></a>E-F32 | P4, H6. The bootstrap response of H3 with one thing changed, scripted by the stand-in | Without `Stream-Next-Offset`, without `Stream-Snapshot-Offset`, with a `Content-Type` that is not multipart, or with no parts: a protocol error, nothing applied, no cursor saved. `Stream-Snapshot-Offset: -1` with the snapshot bytes present: the snapshot ignored, the tail applied, the cursor saved, success. The offset present with an empty first part: the tail applied, the cursor saved, success. A next offset of 1: accepted and stored. Without `Stream-Up-To-Date`: one more read from the next offset. | Observed |
| <a id="e-f33"></a>E-F33 | P4, H7, and P8. A tail part, and the body of a read by offset, altered in turn | In a bootstrap part: a record cut short in its bytes or its length, or with two stray bytes, went whole to the adapter and failed there; an item that is not JSON, a zero-length item, an empty part, and a framed Flock file all failed; none saved a cursor. A bundle with no length before it was applied. Two items in one part were both applied. `{"version":1,"entries":{}}` in a frame was applied without effect and the cursor saved. In a read body: a cut record, stray bytes, and a bundle with no length were refused by the transport before the adapter; a zero-length item failed in the adapter; an empty body was accepted. The cursor did not move in any failing case. | Observed |
| <a id="e-f34"></a>E-F34 | P6. The stand-in's live feed, varied | One record to an event, and base64 text split over two `data:` lines: applied. Two records in one event: two items applied. A cut record: passed whole to the adapter, which failed; the room's status became `error` and the cursor did not move. A bundle with no length: applied. A `data` event with no `control` event after it: nothing applied. Without the response header `stream-sse-data-encoding: base64`: the text was taken as the bytes, and failed. | Observed |
| <a id="e-f35"></a>E-F35 | P6 and P5, X. `createFlockAdapter(F("r")).applyRemoteUpdates(items, …)` with the items listed in the outcome; `applySnapshot` with altered bytes | A bundle of `version` 1 with an entry: refused. `{"version":1,"entries":{}}`: accepted. A bundle of `version` 0 then one of `version` 1 in one call: both applied. The reverse order: the whole call refused. One key twice in one call: the greater clock kept. One item that is not JSON among valid ones: the whole call refused. A snapshot cut short, with a wrong first four bytes, as JSON, or empty: refused. | Observed |
| <a id="e-f36"></a>E-F36 | P4, H8. The stand-in held back its answers to the snapshot workflow's `HEAD` and then to its `PUT`; a commit was made during each | Both commits were appended at once. The `PUT` went to `/snapshot/165`, and its Flock file held the first write and the one committed during the `HEAD`, whose records end at 165, and not the one committed during the `PUT`. A new reader applied the snapshot and that last record, and ended equal. | Observed |
| <a id="e-f37"></a>E-F37 | P5, W1 and W6. Two writers on one stream; the stand-in held back its answer to the first writer's `POST` while the second writer committed. Then both wrote one key, the first with the later clock | The writers used different `producer-id` values, each at epoch 0, sequence 0. No request carried a header naming an expected offset or sequence. The second writer's record was stored first. Both replicas held both keys. For the shared key, the record with the later clock was stored first, and both replicas kept its value. | Observed |
| <a id="e-f38"></a>E-F38 | P5, W2 and W3. The stand-in stored an append and then failed the response; and, separately, answered `503` once | The client sent the append again with a byte-identical body and the same `producer-id`, epoch and sequence. When the stand-in checked producers, it answered `204` and one record was stored. When it ignored them, two identical records were stored, and a reader that applied both ended equal to the writer. | Observed |
| <a id="e-f39"></a>E-F39 | P5, W4. Three instances of the client in turn over one replica and one cursor store; the third's append was stored and its response failed; a fourth instance then synced | Each instance sent a different `producer-id`, at epoch 0, sequence 0. The fourth read from the stored cursor, received the unacknowledged record, moved its cursor past it, and made no `POST`. | Observed |
| <a id="e-f40"></a>E-F40 | P8. The stand-in answered the live-feed request `400` | The room's status became `error`. The client made a plain read by offset and no request with `live=long-poll`. | Observed |
| <a id="e-f41"></a>E-F41 | P10. The stream of [E-F29](#e-f29) in five states: no snapshot and nothing dropped; the snapshot and nothing dropped; records before 154 dropped; records before 231 dropped; no snapshot and records before 77 dropped. For each, `GET /bootstrap` and then a read from the snapshot offset, or from `-1` | The read was answered `200` with 308, 154 and 154 bytes and a `Stream-Next-Offset` of 308 in the first three states, and `410` in the last two. The bootstrap bodies were 668, 706, 706, 562 and 524 bytes. In the first three states the joined tail parts equalled the beginning of the read body. These are the answers of the stand-in, which follows [E-F3](#e-f3). | Observed |

_Table 15: Evidence for stream records, history coverage and concurrent
appends._

## Snapshot format probes

These rows support the [snapshot format](snapshot-format.md). They were
established without reading the package's implementation. The **Basis** column
uses the same three values as the JSON update bundle rows:

- **Observed**: the package was run and its output, or its response to an
  input, was recorded.
- **Declared**: the cited lines of the package's public type declarations were
  read.
- **Documented**: the cited lines of the package's `README.md` were read.

Rows with the basis Declared or Documented cite the file and its line numbers
and restate the point in original words. They deliberately do not quote the
source: the package is published under `AGPL-3.0-only`, and this page keeps
its text out of the repository. The decisive wording is at the cited lines of
the versioned file. The rule that a row copies its decisive text exactly
belongs to the architecture and Loro indexes, which `make evidence-check`
reads; the
[developers' guide](../developers-guide.md#6-the-evidence-indexes) places
this index outside that checker, and no row here is marked for it.

Every probe ran against `@loro-dev/flock-wasm` 0.5.0 under Node.js 22.23.4 on
Linux x86-64, unless a row names another version. In the **Probe** column,
`put(k, v, t)` and `del(k, t)` stand for `flock.put(k, v, t)` and
`flock.delete(k, t)` with an explicit timestamp `t`; `peer(x)` stands for
`flock.setPeerId(x)`; a document starts as `new Flock("p")` unless stated; and
`c="t,n,x"` stands for an entry given to `importJson` with that clock text.
"Export" means `exportFile()`. A "hand-made file" was assembled from the
layouts in the snapshot format page, with both checksums recomputed except
where the file is meant to carry a wrong or stale checksum (L14 to L16). A
name such as S13 or V8 is a row of the
[hand-made snapshot files](#hand-made-snapshot-files) table, which gives that
file's bytes and the response of each loader. Bytes are hexadecimal. The
[snapshot format](snapshot-format.md#reproducing-the-probes) page gives a
runnable harness for the annotated example.

| Id | Probe or source | Shows | Basis |
| -- | --------------- | ----- | ----- |
| <a id="e-sf1"></a>E-SF1 | npm registry metadata for [`@loro-dev/flock-wasm@0.5.0`](https://www.npmjs.com/package/@loro-dev/flock-wasm/v/0.5.0) | Integrity `sha512-gfjAXSd/OewCCH1wVnOhmFdXD40p0ZPGHfGW/tIxBvqO+qcvtdH37QTYWi4PQdKXMHHH7jfGXX4Oitguf+0pkg==`; SHA-1 `c8957877512e3f6e4df09daa3e7e78c3186c03b1`; licence `AGPL-3.0-only`. The probes loaded the package through its published `require` entry point. | Observed |
| <a id="e-sf2"></a>E-SF2 | [`@loro-dev/flock-wasm@0.5.0` `nodejs/index.d.ts`](https://unpkg.com/@loro-dev/flock-wasm@0.5.0/nodejs/index.d.ts) lines 33–37, 66–70, 156–158, 191–212, 222–224, 232–237 | The export record carries its clock as text, with optional data and metadata; the entry clock is a physical time, a logical counter and a peer identifier; the loaders `fromFile`, `recoverFromFile`, `strictFromFile`, `importFile`, `recoverImportFile` and `strictImportFile` take bytes; `version()` covers visible entries and `inclusiveVersion()` also covers peers that no longer own one; `exportFile()` returns bytes; the version 1 exporter is deprecated and kept for migration. | Declared |
| <a id="e-sf3"></a>E-SF3 | [`@loro-dev/flock-wasm@0.5.0` `README.md`](https://unpkg.com/@loro-dev/flock-wasm@0.5.0/README.md) lines 200, 227, 235, 251, 553–554, 959, 975 | A peer identifier is under 128 bytes of UTF-8; `fromFile` accepts both formats; `fromFile` opens lazily and does not verify table checksums; `strictFromFile` decodes and validates the whole file; some columns are Zstandard frames; the current format's magic is `FLK2` and it is columnar; the legacy format's magic is `FLOK`. | Documented |
| <a id="e-sf4"></a>E-SF4 | (a) No calls. (b) `del(["a"], 2000)` on a new document | Both exports are the 13 bytes `46 4c 4b 32 01 00 00 00 51 53 7d 52 00`. | Observed |
| <a id="e-sf5"></a>E-SF5 | `put(["a"], 1, 1000)`, then the same with one change at a time: peer `q`; time 1001; value 2; key `["b"]` | The base export is 293 bytes: the header `46 4c 4b 32 0d 00 00 00 31 bf 6a d6`, the directory `01 19 00 00 00 0c 01 00 00 84 14 02 c7`, a table at offset 25 of length 268 that starts `c9 00 00 00` and a 201-byte JSON object, then sections of 30, 7, 18 and 8 bytes that end the file. Each change alters only the bytes of that datum (`70` to `71`; `e8 07` to `e9 07`; `31` to `32`; `61` to `62`) and the two checksums. A repeated run gives identical bytes. | Observed |
| <a id="e-sf6"></a>E-SF6 | CRC-32C computed independently over the directory bytes and over each whole table of every export in E-SF24, and of the files in E-SF4, E-SF5 and E-SF7 | The computed values equal the stored ones in every case; for example the directory `00` gives `0x527D5351`, stored as `51 53 7d 52`. | Observed |
| <a id="e-sf7"></a>E-SF7 | `put(["a"], 1, 1000)`, `put(["b"], null, 1000)`, `put(["c"], "x", 1000)`, `peer("q")`, `del(["c"], 1001)` | A 327-byte export with SHA-256 `bf27154547889c94b1ec5ac7696f4ceeb7bdcd48a242a606118848d791a47f82`, reproduced in full in the snapshot format page. `exportJson()` gives clocks `1000,0,p` for `["a"]`, `1000,1,p` for `["b"]` and `1001,0,q` for `["c"]`, the last with no data. | Observed |
| <a id="e-sf8"></a>E-SF8 | (a) `put(["a"], 1, 1000)`, `del(["a"], 2000)`. (b) `put(["a"], null, 1000)`. (c) `put(["a"], 1, 1000)`, `put(["b"], 2, 1001)`, `put(["c"], 3, 1002)`, `del(["b"], 1003)`. (d) `put(["a"], {b: 1, a: 2, "é": [1, 2]}, 1000)` | (a) A 291-byte export with one table; its value column is `01 00`. (b) The value column is `01 01 04 6e 75 6c 6c`. (c) The value column is `01 05 01 31 01 33`: bitmap `101`, and no bytes for the deleted row. (d) The stored text is `{"a":2,"b":1,"é":[1,2]}`, with `é` as the two bytes `c3 a9`. | Observed |
| <a id="e-sf9"></a>E-SF9 | (a) For `n` of 1, 2, 3, 9 and 17: `put(["k" + i], i, 1000 + i)` for `i` from 0 to `n - 1`, with `i` in the key padded to two digits. (b) `put(["a", "b"], 1, 1000)`. (c) `put(["a", "b", "c"], 1, 1000)`. (d) `put(["a", "b", "c", "d", "e"], 1, 1000)`, `put(["b"], 2, 1001)`. (e) `put(["a", "b", "c", "d", "e", "f", "g", "h", "i"], 1, 1000)`. (f) `put(["a"], 1, 1000)`, `put(["a", "y"], 2, 1001)`, `put(["b", "y", "z"], 3, 1002)`. (g) `put([], 1, 1000)` | (a) Value bitmaps `01`, `03`, `07`, `ff 01`, `ff ff 01`, and key length columns `01 01 01`, `01 01 03`, `01 01 07`, `01 01 ff 01`, `01 01 ff ff 01`: every length is 1, at width 1. (b) The key length column is `01 02 02`. (c) `01 02 03`. (d) `01 03 0d`: the lengths 5 and 1 at width 3. (e) `01 04 09`. (f) `01 02 39`: the lengths 1, 2 and 3 at width 2. (g) An empty codec list and the key length column `01 00`. | Observed |
| <a id="e-sf10"></a>E-SF10 | (a) `put(["a", "x"], 1, 1000)`, `put(["a", "y"], 2, 1001)`. (b) Those and `put(["b", "y"], 3, 1002)`. (c) `put(["group" + floor(i / 8), "item" + i], i, 1000 + i)` for `i` from 0 to 39. (d) `put(["k" + i], i, 1000 + i)` for `i` from 0 to 99, with `i` in the key padded to six digits. (e) The document of E-SF9(f). (f) `put(["x\u0000y"], 1, 1000)` | (a) Column 0 is `00 01 01 01 61 02`: one run of `a`, twice. (b) Column 0 is `00 00 03 01 61 01 61 01 62`. (c) Column 0 is five runs of eight. (d) The column is `00 02 64 a0 06 6a` then a 106-byte Zstandard frame that decompresses to 800 bytes, the 100 length-prefixed strings. (e) Column 1 holds two strings and column 2 holds one, with nothing for the shorter keys. (f) The part is stored unescaped in a string column, as `03 78 00 79`. | Observed |
| <a id="e-sf11"></a>E-SF11 | (a) `put([42], 1, 1000)`. (b) `put(["a"], 1, 1000)`, `put([7], 2, 1001)`. (c) `put([1], 1, 1000)`, `put([1, 2], 2, 1001)`, `put([3], 3, 1002)`. (d) `put(["a", 1], 1, 1000)`, `put(["b"], 2, 1001)`, `put(["c", "x"], 3, 1002)`. (e) `put(["u", 42, "n"], 1, 1000)` | (a) Codec `flock_key_part`; the column is `01 01 02 15 2a`. (b) One `flock_key_part` column `01 03 03 02 61 00 02 15 07`; the string key sorts first. (c) Column 1 is `01 02 02 15 02`: a bitmap over all three rows with only the middle bit set. (d) Codecs `string`, `flock_key_part`; column 1 is `01 05 02 15 01 03 02 78 00`. (e) Codecs `string`, `flock_key_part`, `string`. | Observed |
| <a id="e-sf12"></a>E-SF12 | `put([k], 1, 1000)` for single parts `k`, reading the group's first key | `"a"`: `02 61 00`. `""`: `02 00`. `"a\u0000b"`: `02 61 00 ff 62 00`. `"é"`: `02 c3 a9 00`. `0` and `-0`: `14`. `1`: `15 01`. `255`: `15 ff`. `256`: `16 01 00`. `65536`: `17 01 00 00`. `2^31`: `18 80 00 00 00`. `2^53 - 1`: `1b 1f ff ff ff ff ff ff`. `2^60`: `1c 10 00 00 00 00 00 00 00`. `-1`: `13 fe`. `-255`: `13 00`. `-256`: `12 fe ff`. `-2^63`: `0c 7f ff ff ff ff ff ff ff`. `3.0`: `15 03`. `1.5`: `21 bf f8 00 00 00 00 00 00`. `-1.5`: `21 40 07 ff ff ff ff ff ff`. `2^63`: `21 c3 e0 00 00 00 00 00 00`. `true`: `27`. `false`: `26`. `put` throws for the parts `null`, `[]`, `["a"]` and `{}`. | Observed |
| <a id="e-sf13"></a>E-SF13 | (a) `put(["a"], "x" repeated 40 times, 1000)`. (b) The same with 5,000 repetitions. (c) `putWithMeta(["a"], 1, {metadata: {sig: "zz"}, now: 1000})`. (d) `put(["a"], 1, 1000)`, `putWithMeta(["b"], 2, {metadata: {x: 1}, now: 1001})`, `put(["c"], 3, 1002)`. (e) `new Flock("z")` given `importJson` of one entry, `["a"]` with `c="1000,0,p"`, metadata `{x: 1}` and no data. (f) File [V8](#h-v8), whose only entry has metadata `{}` | (a) The value column is `03 01 2b` then a Zstandard frame; 43 is the length of the uncompressed payload. (b) `03 01 8c 27` then a frame; 5,004 is the 5,002-byte text and its 2-byte length. (c) The flags byte is `01` and a fourth column locator appears; the metadata column is `01 01 0c` then `{"sig":"zz"}`. (d) The metadata column is `01 02 07` then `{"x":1}`. (e) The value column is `01 00` and the metadata column is `01 01 07` then `{"x":1}`: the value bit is clear and the metadata bit set. The export reloads as a tombstone with metadata. (f) Loads with metadata `{}`. Frames from every probe decompressed with a stock Zstandard decoder. | Observed |
| <a id="e-sf14"></a>E-SF14 | (a) `put(["k" + i], i, 1000 + i)` for `i` from 0 to 4,999. (b) `put(["k" + i], i, 1000)` for `i` from 0 to 8,999 | (a) An export of 26,722 bytes, SHA-256 `d221c47ed1318238d049b138f7b9f1282e10eb0e060eac9380971a61c9756dee`. Its 5,000 rows give five record groups of 1,024, 1,024, 1,024, 1,024 and 904 rows; five reference groups starting at rows 0, 1024, 2048, 3072 and 4096; and two clock groups of 4,096 and 904. (b) An export of 55,904 bytes, SHA-256 `3138a2ef2343cba985e10427d76403f70b1eb0cced40fd6b20e4d3c52da3c191`. Its 9,000 rows give nine reference groups, the last starting at row 8192 written `80 40`, and three clock groups of 4,096, 4,096 and 808 for the one peer, the second running from counter 4096 to 8191. Column offsets in later record groups continue from the end of the earlier group's columns. | Observed |
| <a id="e-sf15"></a>E-SF15 | (a) `put(["a"], 1, t)` for `t` of 63, 64, 127, 128, 8191 and 8192. (b) `new Flock("z")` given `importJson` of `["a"]` with `c="1000,64,p"` and data 1. (c) The same with a second entry, `["b"]` with `c="1000,200,p"` and data 2. (d) `put(["a"], 1, 1000)`, `put(["b"], 2, 1064)`, `put(["c"], 3, 5000)`. (e) `put(["a"], 1, 1000)`, `put(["b"], 2, 1000)`, `put(["c"], 3, 1000)`; and the same three puts at 1000, 1001 and 1002. (f) `new Flock("z")` given `importJson` of 100 entries: for `i` from 0 to 99, the key `["k" + i]` with `i` padded to three digits, the clock text `2000 - i` then `,0,p`, and data `i`. (g) `put(["a"], 1, 2000)`, `put(["b"], 2, 1000)`, `put(["a"], 3, 500)` | (a) Physical time as `3f`, `c0 00`, `ff 00`, `80 01`, `ff 3f`, `80 c0 00`: signed. (b) Group bounds give the counter as `40`, unsigned; the counter column is `00 c0 00`, a signed first value. (c) The counter column is `01 08 40 c8`, bit-packed at width 8. (d) Physical times `e8 07 80 01 c0 3d`: differences of 64 and 3936 as `80 01` and `c0 3d`. (e) The counter column of the first document is `01 02 24`: 0, 1 and 2 at width 2. That of the second, whose counters are all 0, is `01 00`. (f) An export of 879 bytes, SHA-256 `4008698f837efb146be100be7626e12ff80966013e0ca222e05e5e7aa433311a`. Its reference list is `63`, an unsigned 99, then `01` 99 times: differences of -1. (g) Clocks `2000,2,p` for `["a"]` and `2000,1,p` for `["b"]`; the reference lists are `01 01`. | Observed |
| <a id="e-sf16"></a>E-SF16 | `put(["a"], 1, t)` for `t` of 1000.5, -5, 0, 2^53 and 1e300; `t` of `NaN`. `importJson` with `c="1000.5,0,p"`, `c="-1,0,p"` and `c="1e3,0,p"` | The stored physical times are 1000, 0, 0, 2^53 and 2^63 - 1. `NaN` throws. Each of the three `importJson` calls throws. | Observed |
| <a id="e-sf17"></a>E-SF17 | (a) `put(["a"], 1, 1000)`, `peer("q")`, `put(["a"], 2, 1001)`, `peer("r")`, `put(["b"], 2, 900)`, `del(["b"], 1500)`; then the export loaded by `fromFile`, `strictFromFile` and `recoverFromFile`, and by `importFile`, `strictImportFile` and `recoverImportFile` called on `new Flock("z")`. (b) `new Flock("z")`, `put(["k1"], 1, 1000)`, `peer("a")`, `put(["k2"], 2, 1001)`, `peer("m")`, `put(["k3"], 3, 1002)`. (c) The document of E-SF7 | (a) Before export, `version()` lists `q` and `r` and `inclusiveVersion()` also lists `p` at `1000,0`. The peers section is `02 00 00 02 01 71 01 72 e9 07 e6 07`: `q` at 1001 and `r` at 1500, with no `p`. After each of the six loads, `inclusiveVersion()` equals `version()` and lists only `q` at `1001,0` and `r` at `1500,0`. (b) The peers section lists `a`, `m`, `z`, and the clock groups follow that order. (c) `inclusiveVersion()` gives `p` at `1000,2` before export; the file's last clock for `p` is `1000,1`. | Observed |
| <a id="e-sf18"></a>E-SF18 | A document built by `put(["a"], 1, 1000)` and `put(["b"], 2, 1001)`, exported; reloaded with `fromFile` and exported; rebuilt in a new instance from `exportJson()` and exported; rebuilt with `importFile` and exported; exported with `exportFileV2`, `strictExportFile`, `validatedExportFile`, `recoverExportFile` and `exportFileV2Incremental` | All the exports are byte-identical. | Observed |
| <a id="e-sf19"></a>E-SF19 | (a) Four exports: 200,000 keys `"k000000"` to `"k199999"`, the `i`th put with value `i` at time `1000 + i`; 40 keys `"k0"` to `"k39"`, the `i`th put at time `1000 + i` with a value that is a string of 200,000 letters `v` followed by `i`; `put(["a"], 1, 1000)`, `put(["b", 2], 2, 1000)`, `put([3, "c", true], 3, 1000)`, `put(["users", 1, "name"], 4, 1000)`, then `put(["row", i], i, 1000)` for `i` from 0 to 2,999; and `putMvr(["m"], 1, 1000)`, `peer("q")`, `putMvr(["m"], 2, 1000)`, `put(["plain"], 1, 1000)`. (b) The document `put(["group" + floor(i / 8), "k" + i], "v" repeated 40 times then i, 1000 + i mod 7)` for `i` from 0 to 99, with `i` in the key padded to six digits, rewritten by hand with every column in its plain form: string columns in mode `00`, optional bytes columns with tag `01`, and counter columns in the differences form. The package's own export of that document has 1,115 bytes; the rewrite has 6,789 bytes and SHA-256 `e70e33429154192d1b2b1e26f7f6391cc4c258f6415006229b7ddf9110707d3e`. Also file [V1](#h-v1). (c) Hand-made files of several tables, in which table `i` is the table of the one-entry document whose bundle is `["k" + i]` with `c="1000,i,p"` and value `i`, the `i` in the key padded to four digits: that is, bytes 25 onwards of that document's export. Three tables (889 bytes, SHA-256 `7fa3dedd89ab4acfb2c6c2a1e64c8fae743950eb18def6e3cfd63acfd76cb9a8`); 130 tables counted as `82 01` (38,194 bytes, `14f94a103744b157a90a4299bb254c09e3a1fd1864fc278abe9519adfa31d37d`); the same with the count written as the single byte `82` (38,193 bytes, `41e6a13265e32bd6e5bd18f55ed00804822f06070cdf5af42a7449a55f409215`); and file [P1](#h-p1). (d) Files [P2](#h-p2) and [P3](#h-p3): two tables holding one key. (e) File [P4](#h-p4): two tables with the second's key sorting first. Every file was given to all six loaders | (a) One table each. The exports have 936,840 bytes (SHA-256 `715c8cbb766b2daef54b48db32d1db44f1e3a2994fa451c8f6709db2e0390c34`), 1,310 bytes (`891138ff5ee63b518fec059907d41e224d90b4c31beeee2ed9588ead1d6c21da`), 24,306 bytes (`9a5f28a6fd761b5a68cfcf2641f38cc2dfdb0f39f5746979cb091d39cc6a11b5`) and 346 bytes (`3729e2dff22b317d0a1c9d5fc617f1ade7044d9867aff91e2e8109bf990ec1c8`). (b) Every loader returns the document's 100 entries. (c) Each loads in every loader and yields the union of the entries, except the single-byte count: `fromFile` and the two strict loaders throw, and the other three return an empty document. (d) Rejected by `strictFromFile` and `strictImportFile`; the other four return the first table's entry, whichever clock is the greater. (e) Loads in every loader. | Observed |
| <a id="e-sf20"></a>E-SF20 | Files [L1](#h-l1) to L16, given to all six loaders: no bytes; `46 4c 4b`; an `FLK2` file with only its magic changed, to `FLK3`, `FLK1`, `flk2`, `XXXX` or `FLOK`; a valid file cut to 4, 8, 12, 20 or 25 bytes, or by one byte; a wrong directory checksum; a wrong table checksum; one value byte changed | L1 to L7 (no bytes, three bytes and every changed magic): all six loaders throw the same generic error, which does not mention the format. L7 is not a legacy file: it is an `FLK2` body under the legacy magic. [E-SF23](#e-sf23) covers a well-formed legacy file. L8 to L14 (the truncations and the wrong directory checksum): `fromFile` and the two strict loaders throw; `importFile` returns with an empty document and a console warning; the two recover loaders return an empty document and report one skipped item. L15 and L16 (the wrong table checksum and the changed byte): the two strict loaders throw; `fromFile` returns, and its JSON export is empty with a console warning; `importFile` and the recover loaders behave as before. | Observed |
| <a id="e-sf21"></a>E-SF21 | Files [S1](#h-s1) to S33, each with one fault and valid checksums, given to all six loaders: a `uvar` with a redundant byte; a set bitmap padding bit; optional bytes tags `00`, `02`, `04`; tag `03` over an uncompressed payload; a compressed column whose stated length is one too large or too small; string column first byte `01`; string mode `03`; integer column tag `02`; key length column in the differences form; flags `02` and `03`; a table with no rows; keys descending; a key repeated; a wrong first or last group key; a row count too large; a key length of 2 with one key column; clock references swapped, repeated, or out of range; peers out of order; a peer's stored time below its clock; two entries with one clock; key part tags `00` and `05`; a counter of 2^63; a value that is not JSON; metadata that is a JSON array. Also files [V1](#h-v1) to V7: a counter column in the differences form where the package bit-packs; a correctly compressed value column; a peer's stored time above its clocks; an extra peer with no clock; a string key in a `flock_key_part` column; a key length width larger than needed; counters bit-packed where the package wrote differences | `strictFromFile` throws for S1 to S31. S32 and S33, the non-JSON value and the array metadata, load in it, and their JSON export is then empty with a console warning. `strictImportFile` throws for all 33. The other four loaders throw only for S26, S27 and S31: peers out of order, a stored time below a clock, and the counter of 2^63. For S28, two entries with one clock, `fromFile` and `importFile` return both entries and the recover loaders return them with one counter moved on. For every other S file they return, and the JSON export is empty with a console warning. V1 to V7 load in every loader with the expected entries. | Observed |
| <a id="e-sf22"></a>E-SF22 | Files [T1](#h-t1) to T9, given to all six loaders: one byte appended; three unused bytes between the directory and the table; a pretty-printed descriptor of 271 bytes; descriptor members reversed; an added descriptor member; a missing `peers` member; a codec name `utf16`; a descriptor that is not valid JSON; sections in reverse order with unused bytes between them | T1 to T4 and T9 load with the expected entries in every loader. T5 to T8 are rejected by every loader. | Observed |
| <a id="e-sf23"></a>E-SF23 | `put(["a"], 1, 1000)`, `put(["b"], "two", 1001)`, `del(["a"], 1002)` exported by package versions 0.3.4, 0.4.4, 0.5.0 and 0.6.0; `exportFileDeprecatedV1()` in 0.5.0, and its output given to all six loaders of 0.5.0 | 0.3.4 writes 16,384 bytes starting `46 4c 4f 4b`. 0.4.4, 0.5.0 and 0.6.0 each write the same 302 bytes starting `46 4c 4b 32`. The deprecated exporter in 0.5.0 writes 16,384 bytes starting `46 4c 4f 4b`, with SHA-256 `15a0e9236f8227def6fd06c3ac4bb937f42fdf75a9701c31044beefdcd8f15b5`. Each of the six loaders of 0.5.0 loads that file without a warning and gives the document's two entries; `recoverImportFile` reports nothing skipped. 0.4.4 and 0.6.0 load the 0.5.0 file. | Observed |
| <a id="e-sf24"></a>E-SF24 | 1,500 documents: document `s` is `generate(Flock, s)` for `s` from 1 to 1500, with the generator of the [snapshot format](snapshot-format.md#reproducing-the-probes) page, each of 1 to 3,000 random puts, deletes and metadata writes over up to 64 peers, with keys of 0 to 4 parts of mixed type and timestamps from 0 to beyond 10^12. Each was exported, and the export decoded by a reader written only from these observations, which makes every check in the snapshot format page | The exports total 14,753,927 bytes, the longest 44,254; the SHA-256 of all 1,500 concatenated in seed order is `237f37f78d367d25a40f69e5283f9ed47c0ea6bf9c07074abf5c22b0ba08a0d4`. The reader accepted every file and agreed with `exportJson()` of the document that wrote it on all 803,315 entries, of which 3,979 are tombstones and 140,790 carry metadata: the same keys, and for each the same clock, data and metadata. For 778,345 entries the two JSON texts are identical. In the other 24,970 a number in the data differs from the package's in its last place ([E-SF25](#e-sf25)), by at most 2.3 parts in 10^16; two numbers were taken as equal when they differed by no more than 2^-51 of the larger. | Observed |
| <a id="e-sf25"></a>E-SF25 | `put(["a"], v, 1000)` for numeric `v`, reading the stored text and then `get(["a"])` | `0.1` is stored as `0.1`; `1e21` as `1e+21`; `2^53 + 2` as `9007199254740994.0`; `12345678901234567890` as `1.2345678901234567e+19`; `Infinity` as `null`, with a console warning. `996428847.7769257` is stored as that text, and `get` returns `996428847.7769256`. | Observed |
| <a id="e-sf26"></a>E-SF26 | Files [V10](#h-v10) to V18 and [S31](#h-s31), given to all six loaders: counters of 2^32, 2^53, 2^63 - 1 and 2^63; physical times of -5, -2^63 and 2^63 - 1; a 128-byte peer identifier; an empty peer identifier; the physical times 0 and 2^63 - 1 in one clock group. Also `new Flock(x)` with `x` the letter `a` repeated 0, 127 and 128 times | The counters of 2^32, 2^53 and 2^63 - 1, the time of 2^63 - 1, the empty peer identifier, and the pair of times 0 and 2^63 - 1 load in every loader with the clocks given. The two negative times and the 128-byte identifier (V13, V14, V16) load in `fromFile`, `strictFromFile`, `importFile` and `recoverImportFile`, and are rejected by `recoverFromFile` and `strictImportFile`. The counter of 2^63 is rejected by every loader. `new Flock` accepts 0 and 127 bytes and throws for 128. | Observed |
| <a id="e-sf27"></a>E-SF27 | Files [G1](#h-g1) to G24, each with one change and valid checksums, given to all six loaders: a peer time written `e8 87 00`; one byte appended to the peers section, to the clocks section, to the clock references section, and to the records section; a clock group whose stated first clock, or last clock, differs from its data; a reference group whose first row is 1 where 0 is due; a key length column `01 01 0f` for three rows; the integer key part 5 written `16 00 05`, and -5 written `12 ff fa`; counters bit-packed at width 65; a string run with a repeat count of zero; a byte `ff` in a string key column; a byte `ff` inside a value; a floating-point key part holding 3.0; one byte appended inside the stated length of a value column, of a string key column, of a clock group's physical times, and of a reference list; clock groups in descending peer order; the integer key parts 2^64 - 1 and 2^63 under the tag `1c`; the physical times -1 and 2^63 - 1 in one clock group, whose difference needs a `uvar` of 2^64 | G4 and G5, the byte appended after the clock references and after the records data, load in every loader. G16, the floating-point part, loads in every loader, as the key `[3.0]` or, from the recover loaders, `[3]`. G15, the file with `ff` inside a value, loads in `strictFromFile` and its JSON export is then empty; `strictImportFile` rejects it. G22 and G23, the out-of-range integer key parts, are thrown out by no loader: each returns, and the JSON export is empty with a console warning. Every other file, G24 with its 65-bit `uvar` among them, is rejected by both strict loaders, and G1 to G3 and G21 by all six. | Observed |
| <a id="e-sf28"></a>E-SF28 | A second reader, written from a draft of the snapshot format page alone, without access to the package, the probe scripts, the first reader, or any test file. It was then run over 71 exports of randomly generated documents of up to 6,000 operations, three hand-made files (plain forms only; two tables; a tombstone with metadata), and 26 malformed files covering the faults of E-SF20, E-SF21 and E-SF22. Those 100 files came from an unrecorded generator. It was run again, unchanged, over the 1,500 exports of [E-SF24](#e-sf24) and the files of the [hand-made files](#hand-made-snapshot-files) table | First run: it decoded all 74 well-formed files to the entries `exportJson()` or `strictFromFile` gave, with numbers compared to 14 significant digits, and rejected all 26 malformed files, classing each as the snapshot format page then recommended. No finding rests on that first run, whose inputs were not kept; the second run repeats it on recorded inputs. The gaps in wording that its author reported were then tested (E-SF27) and the page amended. Second run: it agreed with `exportJson()` on all 803,315 entries of the 1,500 exports, under the comparison of E-SF24. Of the hand-made files it gave the page's verdict for all but nine. It accepted G1, G9 and G13: a redundant `svar` byte, set padding bits in a bit-packed column, and a run of zero repeats, three checks the page gained after the draft it was written from. It classed L1 to L6 as corrupt, the verdict that the draft gave an unknown magic, where the page now says unrecognized. | Observed |
| <a id="e-sf29"></a>E-SF29 | `x = new Flock("x")`; `x.put(["k"], 1, 500)`; `x.setPeerId("y")`; `x.put(["k"], 2, 600)`; `x.put(["a"], 0, 950)`; `x.put(["b"], "old", 2000)`. Then the export of E-SF17(a) applied with `x.importFile`, and on fresh copies of `x` with `strictImportFile`, `recoverImportFile`, and `merge` of the exporting document itself. `getEntry`, `exportJson()`, `version()` and `inclusiveVersion()` before and after. Also `w = new Flock("p")`; `w.put(["a"], 1, 1000)`; `w.put(["z"], 9, 1000)`; `w.importFile` of the same export | Before, `x` has `version()` of `y` at `2000,0` and `inclusiveVersion()` of `x` at `500,0` and `y` at `2000,0`. After each of the three imports, and after the merge, it holds `["a"]` with value 2 at `1001,0,q`, `["b"]` with value `"old"` at `2000,0,y` and `["k"]` with value 2 at `600,0,y`, and `getEntry` agrees. `version()` lists `q` at `1001,0` and `y` at `2000,0`. `inclusiveVersion()` lists `q` at `1001,0`, `r` at `1500,0`, `x` at `500,0` and `y` at `2000,0`: the file's tombstone for `["b"]` at `1500,0,r` lost to the local entry and is counted there, and the peer `p`, overwritten before the export, appears in neither vector. After its import, `w` holds `["a"]` at `1001,0,q`, the tombstone `["b"]` at `1500,0,r` and `["z"]` at `1000,1,p`, and both vectors list `p` at `1000,1`, `q` at `1001,0` and `r` at `1500,0`. | Observed |
| <a id="e-sf30"></a>E-SF30 | A third reader, written from the snapshot format page alone as it stood before the clarifications that this row led to, by an author with no access to the package, the probe scripts, the other readers, this index, or any test file. It was run over the 1,500 exports of [E-SF24](#e-sf24), the plain-form file of [E-SF19](#e-sf19)(b), and files L1 to G16 of the [hand-made files](#hand-made-snapshot-files) table, each first rebuilt from its base and splices and checked against its SHA-256. Its author reported 24 points on which the page was unclear or silent; nine further files, G17 to G24 and V18, were made to settle those that a probe could settle, and it was run over them unchanged | It accepted all 1,500 exports and agreed with `exportJson()` on all 803,315 entries under the comparison of E-SF24, with identical JSON text for the same 778,345. It decoded the plain-form file to its 100 entries. For each of the 95 files L1 to G16 it returned the verdict that the page then recommended: 54 corrupt, 14 unsupported and 27 accepted, the three files on which the page leaves the choice among the accepted; and for each accepted file its entries are those that `strictFromFile` gave. Of the nine later files it rejected G17 to G21 and G24 as corrupt and accepted V18, as the page now recommends, and accepted G22 and G23, the out-of-range integer key parts, a case its author had reported as unspecified. The page has since given the unrecognized input of L1 to L6 a verdict of its own; this reader, written before that, classes those six as corrupt. The first reader of E-SF24 draws the distinction and returns the recommended verdict for all 104 files: 6 unrecognized, 14 unsupported, 56 corrupt and 28 accepted, the three files on which the page leaves the choice among the accepted. | Observed |

_Table 16: Evidence for the snapshot format._

## Hand-made snapshot files

Each row of Table 18 is one file that was assembled by hand and given to the
package. A file is stated as a base and a list of splices, so that it can be
rebuilt exactly. The files were built and probed in the environment that the
[snapshot format probes](#snapshot-format-probes) section names.

A base is the export of a new document that imported one JSON bundle:
`f = new Flock("z")`, then `f.importJson({version: 0, entries: E})`, then
`f.exportFile()`, where `E` is the entries object that Table 17 gives.

| Base | Entries object `E` | Bytes | SHA-256 |
| ---- | ------------------ | ----- | ------- |
| B1 | `{"[\"a\"]":{"c":"1000,0,p","d":1},"[\"b\"]":{"c":"1001,0,p","d":"two"},"[\"c\"]":{"c":"1002,0,q"}}` | 327 | `ace893c39a02efae6bc51c16c823d39b89f8b905e9d02f03efd2acd93cc54786` |
| B2 | `{"[true]":{"c":"1000,0,p","d":1}}` | 296 | `7d54855f43156a3fff48bde60a3301938cd5334373c8367a3b9b9a8d5988c09e` |
| B3 | `{"[\"a\"]":{"c":"1000,5,p","d":1},"[\"b\"]":{"c":"1000,6,p","d":2}}` | 301 | `82df475c3b009af04f7a05c65eba7538520bbf4f95fc7a667a031e8dd8c5f27d` |
| B4 | `{"[\"a\"]":{"c":"1000,0,p","d":1}}` | 293 | `f80ed3a45010debba225f7fd0371fc6886601be5e28193ca44477c141f65dead` |
| B5 | `{"[\"a\",\"x\"]":{"c":"1000,0,p","d":1}}` | 315 | `305cf5236b9d0e7955eec15ca3ed1712ec2717601c7abb38d05a9791d5acab52` |
| B6 | `{"[5]":{"c":"1000,0,p","d":1}}` | 299 | `a3fb9bb229c1d25fb497a983b8295007d3a9469c59d6c5165ffd2c42900a9e4d` |
| B7 | `{"[3.5]":{"c":"1000,0,p","d":1}}` | 320 | `93d18e8d03bff32e9b8a035678b7ba784c7fe2103b8e07ea3642393e3e0efc23` |

_Table 17: The package exports from which the hand-made files start._

A splice `@o -n +h` acts at byte offset `o` of the base, counted from zero
and written in decimal. It removes `n` bytes there and puts the bytes `h`,
written in hexadecimal, in their place. A splice without `-n` removes
nothing, and one without `+h` inserts nothing. Every offset refers to the
unaltered base, and all the splices of a row are applied together. The
splices include the changes to lengths, offsets and checksums that a fault
entails, so nothing has to be recomputed, except that a row testing a
checksum failure or a stale checksum (L14 to L16) leaves the checksum wrong
or stale as stated. **Bytes** and **SHA-256** are the length and the digest
of the resulting file.

The **Loaders** column gives the responses of `fromFile`, `strictFromFile`,
`recoverFromFile`, `importFile`, `strictImportFile` and `recoverImportFile`,
in that order. The first three were given the bytes and the peer identifier
`z`; the last three are methods and were called on `new Flock("z")`. The
codes are:

- `T`: the call threw.
- `B`: the call returned, and `exportJson()` then gave the base's entries.
- `O`: the call returned, and `exportJson()` gave the other entries that the
  last column states.
- `E`: the call returned, `exportJson()` gave no entries, and a console
  warning was printed. A recover loader also reported one skipped item.

The last column begins with the verdict that the snapshot format page
[recommends](snapshot-format.md#classifying-a-rejected-file) to a
reader for that file. The file names group the rows: L for the loader
reactions of [E-SF20](#e-sf20), T for the tolerance probes of
[E-SF22](#e-sf22), P for the several-table files of [E-SF19](#e-sf19), S for the
structural faults of [E-SF21](#e-sf21), V for the valid variations of
[E-SF21](#e-sf21) and [E-SF26](#e-sf26), and G for the gap probes of
[E-SF27](#e-sf27).

| File | Change | Base and splices | Bytes | SHA-256 | Loaders | Recommended verdict, and entries where they differ from the base |
| ---- | ------ | ---------------- | ----- | ------- | ------- | ---------------------------------------------------------------- |
| <a id="h-l1"></a>L1 | No bytes | None: an empty file | 0 | `e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855` | `T T T T T T` | Unrecognized |
| <a id="h-l2"></a>L2 | The three bytes `46 4c 4b` | B4: `@3 -290` | 3 | `6e1a65ae9f42d3249efebdfbb2fe3ca8c339a5286dfcf446c717005d9d5d5bfd` | `T T T T T T` | Unrecognized |
| <a id="h-l3"></a>L3 | Magic `FLK3` | B1: `@3 -1 +33` | 327 | `6575cae206113b70b1ec1beba881e6b1138f819ff1acdb8466344fedc70cdcce` | `T T T T T T` | Unrecognized |
| <a id="h-l4"></a>L4 | Magic `FLK1` | B1: `@3 -1 +31` | 327 | `0bfd74afe28f5ca9f9550b09778379892d861e752e5f913598328d7af994553e` | `T T T T T T` | Unrecognized |
| <a id="h-l5"></a>L5 | Magic `flk2` | B1: `@0 -3 +666c6b` | 327 | `5b1d7016d829294ac3bade44fb9dbb381e3e8ada381c20e3def01d1df176ba79` | `T T T T T T` | Unrecognized |
| <a id="h-l6"></a>L6 | Magic `XXXX` | B1: `@0 -4 +58585858` | 327 | `4988ba703e6d460fdc92fd41fccd7d8a3e109b8120e22a423cbef9c434d19010` | `T T T T T T` | Unrecognized |
| <a id="h-l7"></a>L7 | Magic `FLOK` | B1: `@2 -2 +4f4b` | 327 | `7fdc27deb6e7a41b7abf854d65aca37af46beab4cd4ff766bb20a3fc0a1f131d` | `T T T T T T` | Unsupported |
| <a id="h-l8"></a>L8 | Cut to 4 bytes | B4: `@4 -289` | 4 | `0639d3951ac92fd12942df27931a4588c939acb8ea4357b98d41d9c145a27943` | `T T E E T E` | Corrupt |
| <a id="h-l9"></a>L9 | Cut to 8 bytes | B4: `@8 -285` | 8 | `bb769160d6aa59f68e81ece56690cf4904e6b19aa1eef040307fef6deca16f26` | `T T E E T E` | Corrupt |
| <a id="h-l10"></a>L10 | Cut to 12 bytes | B4: `@8 -285 +cd05ae09` | 12 | `801cdeec3308647538e6a421404788a1995b58dc9e214db081d6c6d2686cc4e7` | `T T E E T E` | Corrupt |
| <a id="h-l11"></a>L11 | Cut to 20 bytes | B4: `@8 -4 +cd05ae09; @17 -276 +2e0100` | 20 | `f749e074deec8aca4663faa110dc65b5295bf76fac7ca792559ba539e15c6e3b` | `T T E E T E` | Corrupt |
| <a id="h-l12"></a>L12 | Cut to 25 bytes | B4: `@8 -4 +cd05ae09; @17 -1 +2e; @21 -272 +a7d387cd` | 25 | `fa36f0bd43788e3dff8ce4219cf15f3e66ab65dba4e0a916f49b8012181adfea` | `T T E E T E` | Corrupt |
| <a id="h-l13"></a>L13 | Last byte removed | B1: `@326 -1` | 326 | `409e14e924b2beacb14425a6b636f36bc2f934e67de755f3328bbe261c58f9c5` | `T T E E T E` | Corrupt |
| <a id="h-l14"></a>L14 | Directory checksum wrong | B1: `@8 -1 +cc` | 327 | `205fd444cf541f196466000e2f07dcc5dfeaec2da03cba9c9e3983fce386912a` | `T T E E T E` | Corrupt |
| <a id="h-l15"></a>L15 | Table checksum wrong, directory checksum valid | B1: `@8 -4 +75afebd4; @21 -1 +a6` | 327 | `b0d2c10b3b6eb21b7e90d46e932c8270fd710e539648799d8db7c11ae10da81e` | `E T E E T E` | Corrupt |
| <a id="h-l16"></a>L16 | One value byte changed, checksums left | B1: `@267 -1 +75` | 327 | `fb8be57c014135b4f02b1d5391f6cc7b168215bcc8735b6e3873bd32001ae875` | `E T E E T E` | Corrupt |
| <a id="h-t1"></a>T1 | One byte `00` appended to the file | B1: `@327 +00` | 328 | `b71fce63457f74926aeba0aa73b446482f8ec8007da4201134da61a98b1a7331` | `B B B B B B` | Accepts |
| <a id="h-t2"></a>T2 | Three unused bytes between directory and table | B1: `@8 -6 +3d8118fd011c; @25 +000000` | 330 | `76c98bdba0473dc025d74209796bc1607ed4d4c7dee8ac6764e868f431ca4cda` | `B B B B B B` | Accepts |
| <a id="h-t3"></a>T3 | Descriptor pretty-printed | B1: `@8 -4 +7008c189; @17 -1 +73; @21 -9 +a440c9300f0100007b0a20; @41 -1 +207b0a2020; @62 -1 +205b0a202020; @71 -3 +0a20205d0a207d2c0a20; @91 -1 +207b0a2020; @101 -4 +203237352c0a2020; @111 -4 +2034300a207d2c0a20; @135 -1 +207b0a2020; @145 -4 +203331352c0a2020; @155 -3 +20390a207d2c0a20; @175 -1 +207b0a2020; @185 -4 +203332342c0a2020; @195 -4 +2033360a207d2c0a20; @207 -1 +207b0a2020; @217 -4 +203336302c0a2020; @227 -3 +2031310a207d0a` | 396 | `7cefbc7192e0e96dd8ddf6cacde83cb4ee48fb79d1cb40b4116d0c653617181b` | `B B B B B B` | Accepts |
| <a id="h-t4"></a>T4 | Descriptor members in reverse order | B1: `@8 -4 +63562cc2; @21 -4 +75565189; @31 -8 +7065657273; @43 -29 +6f6666736574223a3239312c226c656e223a3131; @75 -6 +636c6f636b; @86 -3 +70656572; @102 -2 +3535; @111 -2 +3336; @159 -5 +7265636f7264; @169 -4 +6b6579; @186 -2 +3036; @195 -2 +3430; @200 -5 +6b65795f706c616e; @209 -20 +6b65795f636f6c756d6e5f636f64656373223a5b22737472696e67225d` | 327 | `ee4ffce0db8dd66b2e1dc31d2ab43eb83927d2df7b02463e7c946fc138284d0c` | `B B B B B B` | Accepts |
| <a id="h-t5"></a>T5 | Descriptor member `future_section` added | B1: `@8 -4 +10ad8c93; @17 -1 +54; @21 -5 +af5b7b56f0; @102 -2 +3434; @146 -2 +3834; @186 -2 +3933; @217 -3 +333239; @230 -1 +2c226675747572655f73656374696f6e223a7b226f6666736574223a302c226c656e223a307d7d` | 365 | `c1d67df9d2ad8c7d0a63397dcda3de09d9ef91a18cce870e7743558e6d5d4b3a` | `T T T T T T` | Unsupported |
| <a id="h-t6"></a>T6 | Descriptor member `peers` missing | B1: `@8 -4 +32fa1f22; @17 -1 +03; @21 -5 +83ac110aaa; @101 -3 +313734; @146 -2 +3134; @186 -2 +3233; @198 -33 +7d; @316 -11` | 284 | `4e39fcafb1b5d728f0b57533ecbd77cb64542257c30d7d3969e81745bf5d44f8` | `T T T T T T` | Corrupt |
| <a id="h-t7"></a>T7 | Codec name `utf16` | B1: `@8 -4 +ca6f1126; @17 -1 +2d; @21 -5 +b68e5fecc9; @64 -6 +7574663136; @103 -1 +35; @147 -1 +35; @187 -1 +34; @219 -1 +30` | 326 | `efefe3ed5a7746774435a5f2d790c3ff477d1210c98a1a9d27b66146cc10f548` | `T T T T T T` | Unsupported |
| <a id="h-t8"></a>T8 | Descriptor not JSON (`{` to `[`) | B1: `@8 -4 +33cf55bf; @21 -4 +9e0cde02; @29 -1 +5b` | 327 | `b82b40b39c4de082ece539b93374e9f18e448da22e1f2e3ed5643f1dfe03fe9d` | `T T T T T T` | Corrupt |
| <a id="h-t9"></a>T9 | Sections in reverse order, unused `ee` bytes between | B1: `@8 -4 +7893bead; @17 -1 +34; @21 -4 +cff95b09; @75 -14 +7065657273; @103 -1 +38; @111 -2 +3131; @116 -8 +63; @128 -5 +735f62795f70656572; @146 -2 +3230; @155 -1 +3336; @159 -1 +7265636f72645f63; @164 -9 +5f72656673; @187 -1 +37; @195 -2 +39; @200 -5 +7265636f7264735f62795f6b6579; @218 -2 +3637; @227 -53 +34307d7deeee0200000201700171e90702ee; @316 -11 +ee030100030003000202ee030100030302610003026300000303090c0a01010700000301610162016301030131052274776f22ee` | 333 | `baef589bbe06dba476ac7227e1452517352aeee566dbaa7bb85621a2017cb91d` | `B B B B B B` | Accepts |
| <a id="h-v1"></a>V1 | Counter column of peer `p` in the differences form `00 00 00` | B1: `@8 -4 +9b2a474e; @17 -1 +2f; @21 -4 +b9700bf1; @196 -1 +37; @219 -1 +32; @291 -2 +0302; @307 -1 +0000` | 328 | `87eb86c6ed26d5bb9f6a413333140a4ba58087d56f8cc6b17ed53054616f3fc5` | `B B B B B B` | Accepts |
| <a id="h-p1"></a>P1 | Two tables: `a`, `b` then `c` | B3: `@4 -1 +1900000057cff6310225; @8 -10 +1701000025d1a2aa3c0100000a; @21 -4 +e70001f5; @112 -1 +38; @146 -2 +3433; @186 -2 +3531; @196 -1 +30; @218 -2 +3731; @247 -1 +0a; @262 -2 +052274776f22; @278 -22 +00e90700030202e8070201000002010000010170e907c90000007b226b65795f706c616e223a7b226b65795f636f6c756d6e5f636f64656373223a5b22737472696e67225d7d2c227265636f7264735f62795f6b6579223a7b226f6666736574223a3230352c226c656e223a32387d2c227265636f72645f636c6f636b5f72656673223a7b226f6666736574223a3233332c226c656e223a377d2c22636c6f636b735f62795f70656572223a7b226f6666736574223a3234302c226c656e223a31387d2c227065657273223a7b226f6666736574223a3235382c226c656e223a387d7d010100010302630003026300000303050802010101000001016301000101000100010001010001ea0700ea0700020201ea07000000010000010171ea` | 582 | `af4fe737010de6177de9c7403653d7a66e79b32373bcb5f2cfe45e13d4ecceb9` | `O O O O O O` | Accepts. Every loader returns the three entries of B1. |
| <a id="h-p2"></a>P2 | Two tables, both holding `a`; newer second | B4: `@4 -1 +19; @8 -6 +1d299b240225; @25 +310100000c01000025cebc45; @293 +c90000007b226b65795f706c616e223a7b226b65795f636f6c756d6e5f636f64656373223a5b22737472696e67225d7d2c227265636f7264735f62795f6b6579223a7b226f6666736574223a3230352c226c656e223a33307d2c227265636f72645f636c6f636b5f72656673223a7b226f6666736574223a3233352c226c656e223a377d2c22636c6f636b735f62795f70656572223a7b226f6666736574223a3234322c226c656e223a31387d2c227065657273223a7b226f6666736574223a3236302c226c656e223a387d7d0101000103026100030261000003030508040101010000010161010101390101000100010001010001d00f00d00f00020201d00f000000010000010171d00f` | 573 | `6e997bf6dbc60f19035dd26e544c18710f47d847b8d18679f14c6b0f54bff4f1` | `B T B B T B` | Corrupt. Loaders that return give `["a"]` at `1000,0,p` with value 1: the first table's entry. |
| <a id="h-p3"></a>P3 | Two tables, both holding `a`; newer first | B4: `@4 -13 +19000000bbc3a41302250000000c01000025cebc4531010000; @259 -1 +390101000100010001010001d00f00d00f00020201d00f000000010000010171d00fc90000007b226b65795f706c616e223a7b226b65795f636f6c756d6e5f636f64656373223a5b22737472696e67225d7d2c227265636f7264735f62795f6b6579223a7b226f6666736574223a3230352c226c656e223a33307d2c227265636f72645f636c6f636b5f72656673223a7b226f6666736574223a3233352c226c656e223a377d2c22636c6f636b735f62795f70656572223a7b226f6666736574223a3234322c226c656e223a31387d2c227065657273223a7b226f6666736574223a3236302c226c656e223a387d7d; @264 -7 +03026100030261000003030508040101010000010161010101310101000100010001010001` | 573 | `47954dc9c61f0aedb130d28789c9f56d29768da21133226d3dc006752fe733c3` | `O T O O T O` | Corrupt. Loaders that return give `["a"]` at `2000,0,q` with value 9: the first table's entry. |
| <a id="h-p4"></a>P4 | Two tables: `b` then `a` | B4: `@4 -1 +1900000059be40f802250000000c010000f0f61d93310100000c0100003de8eee0c9; @8 -17 +7b226b65795f706c616e223a7b226b65795f636f6c756d6e5f636f64656373223a5b22737472696e67225d7d2c227265636f7264735f62795f6b6579223a7b226f6666736574223a3230352c226c656e223a33307d2c227265636f72645f636c6f636b5f72656673223a7b226f6666736574223a3233352c226c656e223a377d2c22636c6f636b735f62795f70656572223a7b226f6666736574223a3234322c226c656e223a31387d2c227065657273223a7b226f6666736574223a3236302c226c656e223a387d7d0101000103026200030262000003030508040101010000010162010101320101000100010001010001e80706e80706020201e807000600010000010170e807; @273 -4 +05e80705; @283 -2 +0500` | 573 | `ddba9311ed0a0557bea66307d2bf51cbd9a779ec57952393be3fe74a83dc9a1a` | `O O O O O O` | Accepts. Every loader returns `["a"]` at `1000,5,p` and `["b"]` at `1000,6,p`. |
| <a id="h-s1"></a>S1 | `uvar` with a redundant byte: reference row count `82 00` | B3: `@8 -4 +1d0585f0; @17 -1 +15; @21 -4 +871e8449; @155 -1 +39; @187 -1 +38; @219 -1 +39; @264 -1 +8200` | 302 | `8657256e6b6ed19c0e457aaf26cc4d18ce9dcfbb960af39c9bc78ed995c3c479` | `E T E E T E` | Corrupt |
| <a id="h-s2"></a>S2 | Value bitmap `0b`: padding bit set | B1: `@8 -4 +88754450; @21 -4 +b06379de; @262 -1 +0b` | 327 | `72841e641158cc168732245b3392d2f591686de447db21ef0cea6dd88b2ac9d4` | `E T E E T E` | Corrupt |
| <a id="h-s3"></a>S3 | Value column tag `00` | B1: `@8 -4 +b7793407; @21 -4 +7903e157; @261 -1 +00` | 327 | `c65ddf64887d9aa6e656aeeb4af8c9d2313e05fc03aef5eb864b522ffa576de0` | `E T E E T E` | Unsupported |
| <a id="h-s4"></a>S4 | Value column tag `02` | B1: `@8 -4 +4381001a; @21 -4 +34d4c066; @261 -1 +02` | 327 | `b6f4da4e53ac146965d37ba1dc882bc6d1b9e22d2422c968c1898d263b4f24ba` | `E T E E T E` | Unsupported |
| <a id="h-s5"></a>S5 | Value column tag `04` | B1: `@8 -4 +5f885d3d; @21 -4 +e3ada235; @261 -1 +04` | 327 | `a1eec8750b787156ae3aa25a79e70418c1bf7da60a1ff58d5211297efcb7c211` | `E T E E T E` | Unsupported |
| <a id="h-s6"></a>S6 | Key part column tag `03` over an uncompressed payload | B2: `@8 -4 +23778c70; @21 -4 +5fb51886; @255 -3 +030101` | 296 | `48293e71be441d4d511857c72f12b64fb32dd3a3a7e1b70f252f95ed7f676251` | `E T E E T E` | Corrupt |
| <a id="h-s7"></a>S7 | Key part column tag `00` | B2: `@8 -4 +f01a3cc3; @21 -4 +beedce49; @255 -3 +000101` | 296 | `fd6a1afb0a506fbd5df202661872c93bc83d174bcd2f2f6727dfd6ff5c3555ea` | `E T E E T E` | Unsupported |
| <a id="h-v2"></a>V2 | Value column compressed, stated length 2 (correct) | B4: `@8 -4 +e8b33c56; @17 -1 +16; @21 -4 +04ba41ba; @111 -1 +34; @146 -1 +34; @186 -1 +35; @218 -1 +37; @247 -1 +0e; @256 -3 +03010228b52ffd200211000001` | 303 | `d081012fdde1b7817ed88cd91767e634d1fc783da31a98e97e8546157459f159` | `B B B B B B` | Accepts |
| <a id="h-s8"></a>S8 | Value column compressed, stated length 3 | B4: `@8 -4 +ea0dba91; @17 -1 +16; @21 -4 +b59ed1d4; @111 -1 +34; @146 -1 +34; @186 -1 +35; @218 -1 +37; @247 -1 +0e; @256 -3 +03010328b52ffd200211000001` | 303 | `889b1be70a0895db030e4d743f9ded8ba91162fe49952a891474cf3b89400639` | `E T E E T E` | Corrupt |
| <a id="h-s9"></a>S9 | Value column compressed, stated length 1 | B4: `@8 -4 +1f075b1b; @17 -1 +16; @21 -4 +d7d7f109; @111 -1 +34; @146 -1 +34; @186 -1 +35; @218 -1 +37; @247 -1 +0e; @256 -2 +03010128b52ffd2002110000` | 303 | `7db95c05566902ccd9f207acf2e20ef99090d581cdbbfb9d155050ae55d07199` | `E T E E T E` | Corrupt |
| <a id="h-s10"></a>S10 | String column first byte `01` | B3: `@8 -4 +7dfcf2da; @21 -4 +18a35f57; @251 -2 +0100` | 301 | `228d53bec1232be1a3b869639d959a24507796832c9a4fbf09de8948cf4dc73b` | `E T E E T E` | Unsupported |
| <a id="h-s11"></a>S11 | String column mode `03` | B3: `@8 -4 +9b29e58e; @21 -4 +a6e1c4fb; @252 -1 +03` | 301 | `5c88b8e85a17064d5879cbbd4b9a97ecb68e73dea2dbe78b25f62013007d0c12` | `E T E E T E` | Unsupported |
| <a id="h-s12"></a>S12 | Counter column tag `02` | B3: `@8 -4 +6af2d66f; @21 -4 +9b2507d7; @288 -1 +02` | 301 | `1dd9c0d4e6956d060f774194ace3289d5ec81a08af433960189fe5a471912e16` | `E T E E T E` | Unsupported |
| <a id="h-s13"></a>S13 | Key length column in differences form `00 01 00 00` | B1: `@8 -4 +faadf8bd; @17 -1 +2f; @21 -4 +c49e90be; @112 -1 +31; @147 -1 +37; @187 -1 +36; @219 -1 +32; @244 -8 +0404090d0a00010000` | 328 | `d20b575c82a7de3cda76732272800befd1ea1c08c8d7d3c4cb3f1923dae8b8d9` | `E T E E T E` | Corrupt |
| <a id="h-s14"></a>S14 | Flags `02` | B3: `@8 -4 +bfac92bd; @21 -4 +fcd4a2e1; @232 -1 +02` | 301 | `7741c9001399d0a35c634ccebda2ef3331f2a480afe7d36a3ee457a65ac1c8f8` | `E T E E T E` | Unsupported |
| <a id="h-s15"></a>S15 | Flags `03`, no metadata column | B3: `@8 -4 +f264a209; @21 -4 +522fd448; @232 -1 +03` | 301 | `9f3ee62f093db03fedc28b0f8688728790964891511e583c988c9b927bfa6286` | `E T E E T E` | Unsupported |
| <a id="h-s16"></a>S16 | Table with no rows | B4: `@8 -4 +d9159edb; @17 -9 +dd00000004d423e0c0; @63 -8; @101 -3 +313936; @111 -2 +3133; @146 -2 +3039; @155 -1 +36; @186 -2 +3135; @195 -2 +32; @218 -2 +3137; @227 -35 +347d7d00010000000000020201010001; @265 -17 +00000000; @285 -8 +0000` | 246 | `6143cad943882eae1e9ed620e7cb1f060ab5965a0c65476f9508fa1e1cc9945a` | `E T E E T E` | Corrupt |
| <a id="h-s17"></a>S17 | Keys descending: `b` then `a` | B3: `@8 -4 +91090a1d; @21 -4 +283a749f; @236 -1 +62; @240 -1 +61; @255 -9 +620161010301320131; @270 -3 +010102; @291 -2 +0101` | 301 | `a28dd2fde3991dd5d9f8ae218c631b241ff0de95a957b0a8f69d6867ef0b3853` | `E T E E T E` | Corrupt |
| <a id="h-s18"></a>S18 | Key `a` twice | B3: `@8 -4 +c26cdbdf; @17 -1 +13; @21 -4 +88aff1c7; @196 -1 +30; @219 -1 +37; @240 -1 +61; @257 -1 +61; @263 -1 +31; @278 -6 +00ed07000302; @287 -6 +0a01000002; @299 -1 +ed` | 300 | `d3fe5e1924f9de10c07f502e70e510633f3fb5702a39a45f0bc732e3c9fd992e` | `E T E E T E` | Corrupt |
| <a id="h-s19"></a>S19 | Group first key `0` | B1: `@8 -4 +4927f8a7; @21 -4 +129f2f91; @237 -1 +30` | 327 | `cf92b90eebc161b7e629eb679ad5129e40e7f6a1d17de5f332c4160cd072059e` | `E T E E T E` | Corrupt |
| <a id="h-s20"></a>S20 | Group last key `zz` | B1: `@8 -4 +2271e85f; @17 -1 +2f; @21 -4 +0b996e8e; @112 -1 +31; @147 -1 +37; @187 -1 +36; @219 -1 +32; @239 -3 +04027a7a` | 328 | `7eba3d38ed5195f891dfb620ad746e539a7f15b88c6d56d80712b766da26b885` | `E T E E T E` | Corrupt |
| <a id="h-s21"></a>S21 | Row count 4 for three rows | B1: `@8 -4 +8c24b87d; @21 -4 +70d28399; @231 -1 +04` | 327 | `ba1a544c1181a5a832aeb7f0fd57ca384dd61a2a01d46c4bfdd5b5e97c5d9c02` | `E T E E T E` | Corrupt |
| <a id="h-s22"></a>S22 | Key length 2 with one key column | B4: `@8 -4 +d9910923; @21 -4 +8772f0d4; @249 -2 +0202` | 293 | `07594afa11e63a612904c5396be12e9ec4f2155f423b1b63feda9324cba79543` | `E T E E T E` | Corrupt |
| <a id="h-s23"></a>S23 | Clock references `1 0 2` | B1: `@8 -4 +c470eb8a; @21 -4 +01dfea29; @277 -3 +010104` | 327 | `7925d432e11a516a58fd060914d00ceba0de04734242f5c0ad009158d2e3c59b` | `E T E E T E` | Corrupt |
| <a id="h-s24"></a>S24 | Clock references `0 0 2` | B1: `@8 -4 +07350b49; @21 -4 +4a97900f; @278 -2 +0004` | 327 | `4c6179e5edcde99b3977dd7c0d3c85467e71d866e2eaa78d0cc9597a2585dc83` | `E T E E T E` | Corrupt |
| <a id="h-s25"></a>S25 | Clock references `0 1 7` | B1: `@8 -4 +47add6ef; @21 -4 +9f753964; @279 -1 +0c` | 327 | `553088953dc5a9b2c039905bae57d1205a8518b7d37c8c2f953cb2617f7741d2` | `E T E E T E` | Corrupt |
| <a id="h-s26"></a>S26 | Peers `q` then `p` | B1: `@8 -4 +38cf118a; @21 -4 +1d18a98c; @277 -3 +010203; @283 -1 +01ea0700ea07000202010102; @293 -2; @298 -6 +0002; @311 -6 +02; @321 -6 +710170ea0701` | 327 | `90d507b412e879ee1614ea814fc92352a4c313b6360703aea4ac9f60d69aae8f` | `T T T T T T` | Corrupt |
| <a id="h-s27"></a>S27 | Peer `p` stored time 1000, below its clock 1001 | B1: `@8 -4 +ed48caf1; @21 -4 +31a6674e; @324 -3 +e80704` | 327 | `8a30b8127c482b8ca24b6a3443808c7181d3826720b26209e30810dd63ab04d4` | `T T T T T T` | Corrupt |
| <a id="h-s28"></a>S28 | Two entries with the clock `1000,0,p` | B3: `@8 -4 +e20213dd; @17 -1 +13; @21 -4 +d11bad68; @196 -1 +30; @219 -1 +37; @278 -6 +00e807000302; @288 -3 +0100` | 300 | `2043c42f1279ea804ba5048ede6f28dd01fe4d982654b78b9ec764c1cd2135eb` | `O T O O T O` | Corrupt. `fromFile` and `importFile` return both entries at `1000,0,p`. The recover loaders return `["b"]` at `1000,1,p`. |
| <a id="h-s29"></a>S29 | Key part tag `00` | B2: `@8 -4 +6b7f763d; @21 -4 +8feea7d3; @243 -3 +000100; @258 -1 +00` | 296 | `fc406b0c9718a1bacde1bb91a0d52e72bd67435318f253ca0efbbab0b022806c` | `E T E E T E` | Unsupported |
| <a id="h-s30"></a>S30 | Key part tag `05` | B2: `@8 -4 +1d91a228; @21 -4 +91cd7ca5; @243 -3 +050105; @258 -1 +05` | 296 | `da22c685891b04ced4e27d4fee1871f56ea0eec1be02c3d49505795cc69ffb80` | `E T E E T E` | Unsupported |
| <a id="h-s31"></a>S31 | Counter 2^63 | B4: `@8 -4 +8519226f; @17 -1 +27; @21 -4 +c84cfbd8; @195 -2 +3435; @218 -2 +3837; @273 -6 +80808080808080808001e80780808080808080808001020b; @283 -2 +8080808080808080800100` | 320 | `0078ae6fc1c5386713d84b3ea0b8697c80f38439a3a93bd7a0858e33ce5ebb01` | `T T T T T T` | Corrupt |
| <a id="h-s32"></a>S32 | Value `{oops`, not JSON | B4: `@8 -4 +bb685f0a; @17 -1 +10; @21 -4 +327a9af2; @112 -1 +34; @147 -1 +39; @187 -1 +36; @219 -1 +34; @247 -1 +08; @258 -4 +057b6f6f70730101` | 297 | `4a97ff8cb3cabcb513645f1d6184bfe311b37adf356da6300c79f39190cde810` | `E E E E T E` | Corrupt |
| <a id="h-s33"></a>S33 | Metadata `[1]`, a JSON array | B4: `@8 -4 +e1891eea; @17 -1 +14; @21 -4 +b4bf2023; @112 -1 +38; @146 -2 +3433; @186 -2 +3530; @219 -1 +38; @232 -1 +01; @248 +0c06; @262 +035b315d0101` | 301 | `346b5814a3f4380d6fc5ac3ad2c0153c0c3fc13cb8b4aab2ae2db312c05e8db7` | `E E E E T E` | Corrupt |
| <a id="h-v3"></a>V3 | Peer `p` stored time 5000, above its clocks | B1: `@8 -4 +6f6f83d2; @17 -1 +2f; @21 -4 +4a868f93; @228 -1 +32; @324 -3 +8827bb3e` | 328 | `7978127dfc03d7a64a1bad0b9077ef1afdaf679999bf2cdc6f231d0c3e099a16` | `B B B B B B` | Accepts |
| <a id="h-v4"></a>V4 | Extra peer `r` with no clock | B1: `@8 -4 +69748937; @17 -1 +32; @21 -4 +aad8cd73; @228 -1 +35; @316 -4 +03000003; @324 +0172; @327 +d30f` | 331 | `d7d913f930f544034411b2c220ebb4f321e7d136093b4ebf3ee2c22c0324f920` | `B B B B B B` | Accepts |
| <a id="h-v5"></a>V5 | String keys in a `flock_key_part` column | B1: `@8 -4 +e9a63d67; @17 -1 +3b; @21 -5 +864afb4dd2; @64 -6 +666c6f636b5f6b65795f70617274; @102 -2 +3134; @112 -1 +35; @146 -2 +3539; @186 -2 +3638; @217 -3 +333034; @246 -2 +0e11; @252 -9 +0107030261000302620003026300` | 340 | `fff004a9eb49991c8ab7f38a4de3e23582612afe3b92ce8c9a1e03ac278dd39b` | `B B B B B B` | Accepts |
| <a id="h-v6"></a>V6 | Key length column at width 2 | B1: `@8 -4 +c8a61d6d; @21 -4 +40a76919; @250 -2 +0215` | 327 | `656ae4fc7a174ef1d97aa5a341170e8687ca2e19d985fba18bce2ff7fcbbe284` | `B B B B B B` | Accepts |
| <a id="h-v7"></a>V7 | Counters bit-packed at width 3 | B3: `@8 -4 +c1f8c436; @21 -4 +7b0e852d; @288 -5 +0103350002` | 301 | `ae6ae4812279d7090ba9e1a2375d467172aac4e04694f1cb8386f1f6adc74b97` | `B B B B B B` | Accepts |
| <a id="h-v8"></a>V8 | Metadata `{}` | B4: `@8 -4 +ab8223ec; @17 -1 +13; @21 -4 +5a6f82fd; @112 -1 +37; @146 -2 +3432; @187 -1 +39; @219 -1 +37; @232 -1 +01; @248 +0c05; @262 +027b7d0101` | 300 | `93866a7f08e81bf4a310f3894eeb22ec13cee86a695c9ae687cf45e0372350e1` | `O O O O O O` | Accepts. `["a"]` with value 1 and metadata `{}`. |
| <a id="h-v9"></a>V9 | Tombstone with metadata `{"x":1}` | B4: `@8 -4 +a41e01b2; @17 -1 +16; @21 -4 +ae8e960d; @111 -1 +34; @146 -1 +34; @186 -1 +35; @218 -1 +37; @232 -1 +01; @247 -1 +020a0a; @257 -3 +000101077b2278223a317d` | 303 | `7cec158ea994ef7734603d898728160aeb7e55efddd87ba01c036ac49935f979` | `O O O O O O` | Accepts. `["a"]` with no value and metadata `{"x":1}`. |
| <a id="h-v10"></a>V10 | Counter 2^32 | B4: `@8 -4 +684bb94a; @17 -1 +18; @21 -4 +d8c6cf87; @195 -2 +3330; @218 -2 +3732; @273 -6 +8080808010e80780808080100206; @283 -2 +808080801000` | 305 | `4b22e01adf69db7968cfd3bcdda3835f6de0e670c7eac34846ce29ef18cf5fd5` | `O O O O O O` | Accepts. Clock `1000,4294967296,p`. |
| <a id="h-v11"></a>V11 | Counter 2^53 | B4: `@8 -4 +82231a9c; @17 -1 +21; @21 -4 +ad324f1b; @195 -2 +3339; @218 -2 +3831; @273 -6 +8080808080808010e80780808080808080100209; @283 -2 +808080808080801000` | 314 | `5ce525febe69b2d5ee8f77e194b975cda22c91e88e4dbf35af1bddfdbd4461ed` | `O O O O O O` | Accepts. Clock `1000,9007199254740992,p`. |
| <a id="h-v12"></a>V12 | Counter 2^63 - 1 | B4: `@8 -4 +62543867; @17 -1 +25; @21 -4 +544fd5b6; @195 -2 +3433; @218 -2 +3835; @273 -6 +ffffffffffffffff7fe807ffffffffffffffff7f020b; @283 +ffffffffffffffffff` | 318 | `6be5a2364f83f90e8ee42f5c0035641ea9f2c96d766f3d994349a82adb859bc9` | `O O O O O O` | Accepts. Clock `1000,9223372036854775807,p`. |
| <a id="h-v13"></a>V13 | Physical time -5 | B4: `@8 -4 +43d24c53; @17 -1 +08; @21 -4 +485bde86; @196 -1 +35; @218 -2 +3537; @227 -1 +37; @271 -11 +7b007b000102017b; @291 -2 +00` | 289 | `4386acca6b13ad1c10a4235295a9383b3186c5a15d8cdf9adea3f6530d2cc089` | `O O T O T O` | Accepts or corrupt: the page leaves the choice. Clock `-5,0,p` where loaded. |
| <a id="h-v14"></a>V14 | Physical time -2^63 | B4: `@8 -4 +149cade2; @17 -1 +23; @21 -4 +4d88ebbf; @195 -2 +3432; @218 -2 +3834; @227 -1 +37; @271 -11 +8080808080808080807f008080808080808080807f000a02018080808080808080807f; @291 -2 +00` | 316 | `5e77cff6671337a985edb87e46045f561e98817c0bcabbcd80acdf8d14adbb38` | `O O T O T O` | Accepts or corrupt: the page leaves the choice. Clock `-9223372036854775808,0,p` where loaded. |
| <a id="h-v15"></a>V15 | Physical time 2^63 - 1 | B4: `@8 -4 +482e6b49; @17 -1 +2d; @21 -5 +42e76e47ca; @103 -1 +36; @147 -1 +36; @187 -1 +33; @195 -2 +3432; @218 -2 +3835; @227 -1 +3136; @271 -11 +ffffffffffffffffff0000ffffffffffffffffff00000a0201ffffffffffffffffff00; @291 -2 +ffffffffffffffffff00` | 326 | `c13450e0a7b5e2379cda7227d388bdf0cfbb1f686040e7b8de459ad425978243` | `O O O O O O` | Accepts. Clock `9223372036854775807,0,p`. |
| <a id="h-v16"></a>V16 | Peer identifier of 128 letters `x` | B4: `@8 -4 +eeb23cf8; @17 -1 +8e; @21 -5 +322b8115cb; @103 -1 +37; @147 -1 +37; @187 -1 +34; @219 -1 +32; @227 -1 +313336; @289 -2 +80017878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878787878` | 423 | `e8d6829b10f9a7d148fab117a9726a0f3510f5c4449db4d57b353f79b74ed6f6` | `O O T O T O` | Accepts or corrupt: the page leaves the choice. The 128-letter peer where loaded. |
| <a id="h-v17"></a>V17 | Empty peer identifier | B4: `@8 -4 +b83f949d; @17 -1 +0b; @21 -4 +7d6b8431; @227 -1 +37; @289 -2 +00` | 292 | `6529203df3dcbc6a4891077ce95cb1aa6cd9045f76287e50d81f43c84234b4e7` | `O O O O O O` | Accepts. Clock `1000,0,` with an empty peer. |
| <a id="h-g1"></a>G1 | Peer time written `e8 87 00` | B4: `@8 -4 +71b1b44e; @17 -1 +0d; @21 -4 +873f2493; @227 -1 +39; @292 -1 +8700` | 294 | `309e7af75e6d6e9caee9b72ada8200fe5a16c69250146ca86a34363303b6af85` | `T T T T T T` | Corrupt |
| <a id="h-g2"></a>G2 | Byte `00` appended to the peers section | B4: `@8 -4 +a706bc52; @17 -1 +0d; @21 -4 +7ec5e768; @227 -1 +39; @293 +00` | 294 | `fd06f8e952c3c2e7f0b16d91d5f970a84cf87a488d5b5754c446acb9b19dad6d` | `T T T T T T` | Corrupt |
| <a id="h-g3"></a>G3 | Byte `00` appended to the clocks section | B4: `@8 -4 +f7c14662; @17 -1 +0d; @21 -4 +30d79815; @196 -1 +39; @219 -1 +31; @285 +00` | 294 | `55b1beec1102581cd2e143a837874dacdd8f9b85007286eaae2889a39bb6767b` | `T T T T T T` | Corrupt |
| <a id="h-g4"></a>G4 | Byte `00` appended to the clock references section | B4: `@8 -4 +a284de20; @17 -1 +0d; @21 -4 +256ae6eb; @155 -1 +38; @187 -1 +33; @219 -1 +31; @267 +00` | 294 | `74a25318f76b6a526d0b47be865d3947cc05197ff47e2666994b1ef45c50adb3` | `B B B B B B` | Accepts |
| <a id="h-g5"></a>G5 | Byte `00` appended to the records section | B4: `@8 -4 +ccff6ffd; @17 -1 +0d; @21 -4 +b51ac319; @112 -1 +31; @147 -1 +36; @187 -1 +33; @219 -1 +31; @260 +00` | 294 | `e62e1a3b7d0575a9fa44fcce66c3e824dd7b9f37223945609ab66977b712b2c0` | `B B B B B B` | Accepts |
| <a id="h-g6"></a>G6 | Clock group first clock stated as `999,0` | B3: `@8 -4 +e361b798; @21 -4 +b24b17af; @276 -3 +e70700` | 301 | `76d74747e4863ae162255d678b54c4b1c3554705d6d364d6dbdf8bf2171e6a97` | `E T E E T E` | Corrupt |
| <a id="h-g7"></a>G7 | Clock group last clock stated as `1000,9` | B3: `@8 -4 +2825e739; @21 -4 +7b589b8d; @281 -1 +09` | 301 | `f2f23856cf8e775203b46334913e67037f8a3dca2d79220376c6e0640db3283d` | `E T E E T E` | Corrupt |
| <a id="h-g8"></a>G8 | Reference group first row 1 | B3: `@8 -4 +aa4be1f0; @21 -4 +72c36597; @266 -1 +01` | 301 | `7f2f8cba5d330026a724b6fd56284665e4747b872421df27a6f020f72682a82a` | `E T E E T E` | Corrupt |
| <a id="h-g9"></a>G9 | Key length column `01 01 0f` for three rows | B1: `@8 -4 +ad727d48; @21 -4 +74b9f2af; @251 -1 +0f` | 327 | `b440ac7139885c0f0a36ca1943813d2453386ca0e5ea5dc9639fd7a84014f094` | `E T E E T E` | Corrupt |
| <a id="h-g10"></a>G10 | Integer key part 5 written `16 00 05` | B6: `@8 -4 +810e1a8e; @17 -1 +15; @21 -4 +717d9fbe; @119 -2 +3331; @155 -1 +34; @194 -2 +3531; @227 -1 +39; @242 -5 +03160005031600; @251 -2 +0609; @259 -2 +031600` | 302 | `f6671375f925e2d3fdbaef6aef48ca0a44ab867f595a04789d582619b4167d86` | `E T E E T E` | Corrupt |
| <a id="h-g11"></a>G11 | Integer key part -5 written `12 ff fa` | B6: `@8 -4 +7549ef17; @17 -1 +15; @21 -4 +632deeb9; @119 -2 +3331; @155 -1 +34; @194 -2 +3531; @227 -1 +39; @242 -6 +0312fffa0312fffa; @251 -2 +0609; @259 -3 +0312fffa` | 302 | `24ca59eb63d1dae570efa091af53feb34ae29a817a0d51a7dd9cdfd3a9f81858` | `E T E E T E` | Corrupt |
| <a id="h-g12"></a>G12 | Counters bit-packed at width 65 | B4: `@8 -4 +edf10e54; @17 -1 +15; @21 -4 +3d811448; @195 -2 +3237; @219 -1 +39; @278 -1 +0b; @282 +0141; @285 +00000000000000` | 302 | `605a978d66f29aedfd74f561da5e62f4af74b70c1ba1f78537f5c7d3cb478b24` | `E T E E T E` | Corrupt |
| <a id="h-g13"></a>G13 | String run with a repeat count of zero | B5: `@8 -4 +e8b35584; @17 -1 +26; @21 -4 +2c3a3d75; @121 -1 +37; @155 -2 +3631; @196 -1 +38; @228 -1 +36; @262 -2 +0911; @274 -2 +0102; @280 -1 +7900010101` | 319 | `0233bdaf86345d990e52395c0536efea6e81b4a5a08ce06d2e2f437c5981db0c` | `E T E E T E` | Corrupt |
| <a id="h-g14"></a>G14 | Byte `ff` in a string key column | B4: `@8 -4 +c1a02454; @21 -4 +392b2473; @235 -1 +ff; @239 -1 +ff; @255 -1 +ff` | 293 | `0987f6e6a0aff9faab2dc5b5c23450a90e65dd2760179697087acfc9e2c8a824` | `E T E E T E` | Corrupt |
| <a id="h-g15"></a>G15 | Byte `ff` inside the value `"x"` | B4: `@8 -4 +b1a09696; @17 -1 +0e; @21 -4 +05af3d15; @112 -1 +32; @147 -1 +37; @187 -1 +34; @219 -1 +32; @247 -1 +06; @258 -4 +0322ff220101` | 295 | `b566df9185461f296f6fab3d79d2a2f667c672e48e0d591ad4b7a785d2a5f19c` | `E E E E T E` | Corrupt |
| <a id="h-g16"></a>G16 | Floating-point key part holding 3.0 | B7: `@8 -4 +9ed7c7b9; @21 -4 +0b374d53; @245 -1 +08; @255 -1 +08; @276 -1 +08` | 320 | `aa2767dbdc2864f126bf833cea5cbe0e43e7ca88933fb7cd6881f52a1583cc7c` | `O O O O O O` | Accepts. Key text `[3.0]`; the recover loaders give `[3]`. |
| <a id="h-g17"></a>G17 | Byte `00` appended to the value column, inside its stated length | B4: `@8 -4 +4ac547c4; @17 -1 +0d; @21 -4 +e91dcb56; @112 -1 +31; @147 -1 +36; @187 -1 +33; @219 -1 +31; @247 -1 +05; @260 +00` | 294 | `9002625bc5e75ef46bc5bec3fe7675a2340ef66d987464096d3111ca139fb7e9` | `E T E E T E` | Corrupt |
| <a id="h-g18"></a>G18 | Byte `00` appended to the string key column, inside its stated length | B4: `@8 -4 +d32a36ca; @17 -1 +0d; @21 -4 +79789e53; @112 -1 +31; @147 -1 +36; @187 -1 +33; @219 -1 +31; @245 -2 +0609; @256 +00` | 294 | `8d5ff88343114c37b3385a5d6544ebe34d155e36f020421f1a40e32da2bde82b` | `E T E E T E` | Corrupt |
| <a id="h-g19"></a>G19 | Byte `00` appended to the physical times of the clock group, inside their stated length | B4: `@8 -4 +1abc4c6f; @17 -1 +0d; @21 -4 +6f0b7c4a; @196 -1 +39; @219 -1 +31; @277 -2 +0302; @285 +00` | 294 | `2a5af0c2bfb044856bdf565e8e03ffef9cd76eaeb279c2b00dfe069c663490c2` | `E T E E T E` | Corrupt |
| <a id="h-g20"></a>G20 | Byte `00` appended to the reference list, inside its stated length | B4: `@8 -4 +d3f995ce; @17 -1 +0d; @21 -4 +bb4166f6; @155 -1 +38; @187 -1 +33; @219 -1 +31; @265 -1 +0200` | 294 | `8155785b638233f5ce5f2ca57fc1d525d189230bc7ae6f20dca6033f204f946e` | `E T E E T E` | Corrupt |
| <a id="h-g21"></a>G21 | Clock groups in descending peer order: `q` then `p` | B1: `@8 -4 +3412447c; @21 -4 +5b45c657; @277 -5 +01020303020101ea0700ea0700020201; @293 -2; @298 -6 +0002; @311 -6 +02` | 327 | `f8d6312e8572a457068896e35b8c989bfb42a8c769d740bfddbbce899afec457` | `T T T T T T` | Corrupt |
| <a id="h-g22"></a>G22 | Integer key part 2^64 - 1 written `1c ff ff ff ff ff ff ff ff` | B7: `@8 -4 +4ee2b41c; @21 -4 +5de39f9c; @243 -20 +1cffffffffffffffff091cffffffffffffffff00; @274 -9 +1cffffffffffffffff` | 320 | `1d90556a5e57b265a032260ccf9a8069a73a05bc028d8930c0902f53e1740abd` | `E E E E E E` | Corrupt |
| <a id="h-g23"></a>G23 | Integer key part 2^63 written `1c 80 00 00 00 00 00 00 00` | B7: `@8 -4 +1313c677; @21 -4 +3651f420; @243 -3 +1c8000; @253 -3 +1c8000; @274 -3 +1c8000` | 320 | `db0767162ea1bc0851f29f5e6d422bf03d5cbd67c0a96791191f3fd8d364db58` | `E E E E E E` | Corrupt |
| <a id="h-v18"></a>V18 | Physical times 0 and 2^63 - 1 in one clock group: a difference written as the `uvar` of 2^64 - 2 | B3: `@8 -4 +ed5ccac6; @17 -1 +2b; @21 -5 +72cc4794ca; @103 -1 +36; @146 -2 +3430; @187 -1 +38; @195 -2 +3335; @218 -2 +3833; @227 -1 +3136; @276 -15 +0000ffffffffffffffffff00000b020200feffffffffffffffff010100; @299 -2 +ffffffffffffffffff00` | 324 | `4e4d04c4030756f4ada549913f7e2d9362e4b37018f03c080321a4ac68fbe59a` | `O O O O O O` | Accepts. `["a"]` at `0,0,p` and `["b"]` at `9223372036854775807,0,p`. |
| <a id="h-g24"></a>G24 | Physical times -1 and 2^63 - 1 in one clock group: a difference that needs a `uvar` of 2^64 | B3: `@8 -4 +a1a2784b; @17 -1 +2b; @21 -5 +6f17265cca; @103 -1 +36; @146 -2 +3430; @187 -1 +38; @195 -2 +3335; @218 -2 +3833; @227 -1 +3136; @276 -16 +7f00ffffffffffffffffff00000b02027f80808080808080808002010000; @299 -2 +ffffffffffffffffff00` | 324 | `b8dbf2ca9b43b6fec1994f79daf35ae853bef383d1235cbbc398eb5587d2fdd3` | `E T E E T E` | Corrupt |

_Table 18: The hand-made snapshot files, their bytes, and the package's
response to each._

## Workspace metadata probes

These cases used synthetic data and public package calls. No application
source, hosted workspace or production token was needed. The scratch project
used Node.js 22.23.4 and npm 10.9.9. All six lockfile integrity strings matched
[Table 13](#packages). Install in an empty directory with its own manifest.

```sh
printf '{}\n' > package.json
npm install --ignore-scripts --save-exact --legacy-peer-deps \
  @loro-dev/flock-wasm@0.5.0 @loro-dev/streams-crdt@0.20.0 \
  @loro-dev/streams-client@0.12.2 loro-repo@0.25.0 loro-crdt@1.17.0 \
  effect@4.0.2
```

The following commands name scratch scripts. To repeat the experiment,
recreate them from the calls and checks below. Each capture ran three times.
Clocks, encoded sizes and file checksums can vary.

```sh
node --no-warnings probe.mjs meta
node --no-warnings probe.mjs named
node --no-warnings cases.mjs
node verify.cjs
```

### Transport and fixtures

Use `LoroRepo.create({transportAdapter})` with a `StreamsTransportAdapter`
from `loro-repo/transport/streams`. Set `baseUrl` to `https://test.invalid`,
`bucketId` to `lody01`, `auth` to `dummy`, `createStreamIfMissing` to true,
`metaStreamId` to `w:meta` and `flockDocStreamId` to a function returning
`w:mf:b`. Both snapshot codec functions return their input. Enable snapshot
upload, allow every attempt with `canUpload`, set `debounceMs` to 60 and set
the minimum and maximum bytes since the remote snapshot to 0 and 1.

Replace `globalThis.fetch` before creating the repository. Save request bodies
before responding. As in [P7](#the-stand-in-server), count bytes from zero,
pad offsets to 16 digits and return the next offset and up-to-date flag.
Keep each POST as one record and retain the first snapshot PUT for bootstrap.
Return 204 on writes and HEAD with the current offsets. Use the delivery
formats in [E-F18](#e-f18) with multipart boundary `xyz`, an empty first
part and snapshot offset `-1` until publication. Serve concatenated records
from the requested offset. On live connections send a control event with
cursor `c` followed by the byte count. Send record two to the waiting
reader as a base64 data event followed by control, with the
`stream-sse-data-encoding: base64` response header.

For metadata, set peer `a` with `getMeta().setPeerId("a")`, then call
`joinMetaRoom()`. After 100 ms call `upsertDocMeta` with these arguments in
order, awaiting each call. Finish the batch with `deleteDoc("session-d")`.

```js
["session-a", {title: "A", "x:y": null, t: 1}]
["machine-b", {name: "B"}]
["session-comment-c", {title: "C"}]
["session-d", {title: "D"}]
["session-a", {t: undefined}]
```

For the control, use `openFlockDoc("b")`, set peer `a` on its `flock`, call
`joinFlockDocRoom("b")` and put `1` at `["k"]`. In each run wait 600 ms for
publication. Join a fresh reader, wait 100 ms, then change the original
writer with `upsertDocMeta("session-a", {title: "Z"})` or `put(["k"], 2)`.
After 600 ms compare that reader's `exportJson()` with a third replica
joining from snapshot plus tail.

| Case | Basis | Result |
| ---- | ----- | ------ |
| <a id="e-mr1"></a>E-MR1 | Declared, `loro-repo` 0.25.0, `dist/index.d.ts` line 188 and `dist/streams.d.ts` line 209 | The metadata handle is a Flock. The transport accepts a metadata stream ID. |
| <a id="e-mr2"></a>E-MR2 | Documented, same package, README introduction | A client can fetch metadata before opening bodies. |
| <a id="e-mr3"></a>E-MR3 | Observed, first PUT under `/ds/lody01/` | `w%3Ameta/snapshot/0000000000000676` held 533 bytes and `w%3Amf%3Ab/snapshot/0000000000000071` held 310. Both began `46 4c 4b 32 0d 00 00 00`. |
| <a id="e-mr4"></a>E-MR4 | Observed, successive POST bodies | Metadata had prefixes `00 00 02 a0` and `00 00 00 5d`. The named control had `00 00 00 43` twice. Each length covered exactly one UTF-8 version 0 bundle. |
| <a id="e-mr5"></a>E-MR5 | Observed, GET requests and replica exports | Both requested bootstrap, reads by offset and live SSE. The second reader moved from A to Z or 1 to 2. The late reader reached Z or 2. The stand-in supplied boundaries, history and offsets. |

_Table 19: Metadata transport and named control under the identity codec._

One captured second POST after its four length bytes was as follows.

```json
{"version":0,"entries":{"[\"m\",\"session-a\",\"title\"]":{"c":"1797861072246,0,a","d":"Z"}}}
```

### Metadata winners

For `cases.mjs`, take the first metadata snapshot and the first POST body
without its four-byte prefix. Use a fresh `LoroRepo.create({})` per trial.
Compare `getMeta().exportJson()` before transmission and after `importFile`
or `importJson` of the parsed bundle. Query `getDocMeta` for `session-d` and
the never written `session-z`. In a separate snapshot copy inject a
tombstone with `getMeta().delete(["e", "session-a"])`.

Import the first snapshot into two independent repositories. Set peer IDs
to `b` and `c` respectively. On each call `upsertDocMeta("session-a", patch)`
using `{b: "b", title: "b"}` and `{c: "c", title: "c"}` respectively.
From each export keep only entries clocked by that peer. Import both
bundles into a fresh snapshot copy, then repeat in reverse order.

| Case | Basis | Result |
| ---- | ----- | ------ |
| <a id="e-mr6"></a>E-MR6 | Observed, first metadata export and POST | Four `["e", id]` keys, true for `machine-b`, `session-a` and `session-comment-c`, false for `session-d`. Six `["m", id, field]` keys. Machine `name` held B. Session a had `title` A, `t` cleared and `x:y` null. Comment c and deleted session d retained titles C and D. No other shapes appeared. |
| <a id="e-mr7"></a>E-MR7 | Observed, value bytes and replay | Snapshot value column began `01 df 03`. Bit 5 was clear for `t`, bit 7 set for `x:y` with `04 6e 75 6c 6c`. Both exports after import retained false for d and the clock alone for t. Only file import kept null. The POST contained `"d":null` for `x:y`, but JSON import left just its clock. |
| <a id="e-mr8"></a>E-MR8 | Observed, repository queries and injected control | Session d returned `deleted: true` with title D. Session z had no key and returned `undefined`. After injection the existence entry for a had a clock alone and the query returned `undefined` despite surviving fields. |
| <a id="e-mr9"></a>E-MR9 | Observed, both orders | Both returned b and c fields and title c with `deleted: false`. In the retained run the title clocks were `1797861075076,0,b` and `1797861075078,1,c`. |
| <a id="e-mr10"></a>E-MR10 | Observed, separate fresh repository, `upsertDocMeta("session-f", {deleted:true, exists:false, e:false})` | `getMeta().exportJson()` showed true at `["e","session-f"]` and three separate field keys. `getDocMeta("session-f")` returned the patch under `meta` and top-level `deleted:false`. |

_Table 20: Public metadata calls, replay and the injected reader control._

### Independent reader checks

The retained inputs below are base64. In an empty scratch directory run
the block to recover both first snapshot objects (`metas`, `nameds`), both
pairs of POST bodies (suffixes `1` and `2`) and the two unframed peer bundles
(`b`, `c`). This bypasses clock variation on a fresh capture. Another
metadata capture had a 532-byte snapshot with the same projected rows.

```sh
base64 --decode > metas <<'END'
RkxLMg0AAAAeVLhwARkAAAD8AQAA+W0VHN4AAAB7ImtleV9wbGFuIjp7ImtleV9jb2x1bW5fY29k
ZWNzIjpbInN0cmluZyIsInN0cmluZyIsInN0cmluZyJdfSwicmVjb3Jkc19ieV9rZXkiOnsib2Zm
c2V0IjoyMjYsImxlbiI6MjAyfSwicmVjb3JkX2Nsb2NrX3JlZnMiOnsib2Zmc2V0Ijo0MjgsImxl
biI6MTZ9LCJjbG9ja3NfYnlfcGVlciI6eyJvZmZzZXQiOjQ0NCwibGVuIjo1Mn0sInBlZXJzIjp7
Im9mZnNldCI6NDk2LCJsZW4iOjEyfX0KAQAKDgJlAAJtYWNoaW5lLWIAFQJtAAJzZXNzaW9uLWQA
AnRpdGxlAAAFBQkOPUsfai0BAqr/DwABAgFlBAFtBgACCnQ4KLUv/SB0fQEA+AltYWNoaW5lLWIJ
c2Vzc2lvbi1hEWNvbW1lbnQtY2QFAEdgoIWGqej9qc8ShQkAAQUEbmFtZQEBdAEFdGl0bGUBA3g6
eQEFdGl0bGUCAd8DBHRydWUEdHJ1ZQR0cnVlBWZhbHNlAyJCIgMiQSIEbnVsbAMiQyIDIkQiCgEA
CgAKAwUKCAkIDQIIAgoBAAqutfvGqTQAs7X7xqk0AA8GCq61+8apNAYAAAIAAAAAAgEDQIaIBQEK
Ag0IAwwCBwMBAAABAWGztfvGqTQ=
END
base64 --decode > meta1 <<'END'
AAACoHsidmVyc2lvbiI6MCwiZW50cmllcyI6eyJbXCJlXCIsXCJtYWNoaW5lLWJcIl0iOnsiYyI6
IjE3OTc4NjEwNzE1MzcsMyxhIiwiZCI6dHJ1ZX0sIltcImVcIixcInNlc3Npb24tYVwiXSI6eyJj
IjoiMTc5Nzg2MTA3MTUzNCwwLGEiLCJkIjp0cnVlfSwiW1wiZVwiLFwic2Vzc2lvbi1jb21tZW50
LWNcIl0iOnsiYyI6IjE3OTc4NjEwNzE1MzgsMSxhIiwiZCI6dHJ1ZX0sIltcImVcIixcInNlc3Np
b24tZFwiXSI6eyJjIjoiMTc5Nzg2MTA3MTUzOSwwLGEiLCJkIjpmYWxzZX0sIltcIm1cIixcIm1h
Y2hpbmUtYlwiLFwibmFtZVwiXSI6eyJjIjoiMTc5Nzg2MTA3MTUzOCwwLGEiLCJkIjoiQiJ9LCJb
XCJtXCIsXCJzZXNzaW9uLWFcIixcInRcIl0iOnsiYyI6IjE3OTc4NjEwNzE1MzgsNSxhIn0sIltc
Im1cIixcInNlc3Npb24tYVwiLFwidGl0bGVcIl0iOnsiYyI6IjE3OTc4NjEwNzE1MzcsMCxhIiwi
ZCI6IkEifSwiW1wibVwiLFwic2Vzc2lvbi1hXCIsXCJ4OnlcIl0iOnsiYyI6IjE3OTc4NjEwNzE1
MzcsMSxhIiwiZCI6bnVsbH0sIltcIm1cIixcInNlc3Npb24tY29tbWVudC1jXCIsXCJ0aXRsZVwi
XSI6eyJjIjoiMTc5Nzg2MTA3MTUzOCwyLGEiLCJkIjoiQyJ9LCJbXCJtXCIsXCJzZXNzaW9uLWRc
IixcInRpdGxlXCJdIjp7ImMiOiIxNzk3ODYxMDcxNTM4LDQsYSIsImQiOiJEIn19fQ==
END
base64 --decode > meta2 <<'END'
AAAAXXsidmVyc2lvbiI6MCwiZW50cmllcyI6eyJbXCJtXCIsXCJzZXNzaW9uLWFcIixcInRpdGxl
XCJdIjp7ImMiOiIxNzk3ODYxMDcyMjQ2LDAsYSIsImQiOiJaIn19fQ==
END
base64 --decode > nameds <<'END'
RkxLMg0AAAB88dYuARkAAAAdAQAAa82wbcoAAAB7ImtleV9wbGFuIjp7ImtleV9jb2x1bW5fY29k
ZWNzIjpbInN0cmluZyJdfSwicmVjb3Jkc19ieV9rZXkiOnsib2Zmc2V0IjoyMDYsImxlbiI6MzB9
LCJyZWNvcmRfY2xvY2tfcmVmcyI6eyJvZmZzZXQiOjIzNiwibGVuIjo3fSwiY2xvY2tzX2J5X3Bl
ZXIiOnsib2Zmc2V0IjoyNDMsImxlbiI6MzB9LCJwZWVycyI6eyJvZmZzZXQiOjI3MywibGVuIjox
Mn19AQEAAQMCawADAmsAAAMDBQgEAQEBAAABAWsBAQExAQEAAQABAAEBAAHOxPvGqTQAzsT7xqk0
AAYCAc7E+8apNAAAAAEAAAEBYc7E+8apNA==
END
base64 --decode > named1 <<'END'
AAAAQ3sidmVyc2lvbiI6MCwiZW50cmllcyI6eyJbXCJrXCJdIjp7ImMiOiIxNzk3ODYxMDczNDg2
LDAsYSIsImQiOjF9fX0=
END
base64 --decode > named2 <<'END'
AAAAQ3sidmVyc2lvbiI6MCwiZW50cmllcyI6eyJbXCJrXCJdIjp7ImMiOiIxNzk3ODYxMDc0MTk0
LDAsYSIsImQiOjJ9fX0=
END
base64 --decode > b <<'END'
eyJ2ZXJzaW9uIjowLCJlbnRyaWVzIjp7IltcIm1cIixcInNlc3Npb24tYVwiLFwiYlwiXSI6eyJj
IjoiMTc5Nzg2MTA3NTA3NSwwLGIiLCJkIjoiYiJ9LCJbXCJtXCIsXCJzZXNzaW9uLWFcIixcInRp
dGxlXCJdIjp7ImMiOiIxNzk3ODYxMDc1MDc2LDAsYiIsImQiOiJiIn19fQ==
END
base64 --decode > c <<'END'
eyJ2ZXJzaW9uIjowLCJlbnRyaWVzIjp7IltcIm1cIixcInNlc3Npb24tYVwiLFwiY1wiXSI6eyJj
IjoiMTc5Nzg2MTA3NTA3OCwwLGMiLCJkIjoiYyJ9LCJbXCJtXCIsXCJzZXNzaW9uLWFcIixcInRp
dGxlXCJdIjp7ImMiOiIxNzk3ODYxMDc1MDc4LDEsYyIsImQiOiJjIn19fQ==
END
```

Recreate the scratch `verify.cjs` with Node's file, strict assertion and
Zstandard facilities alone. Run `node verify.cjs` in the input directory.
Use the following checks, restricted to these single-table, single-peer
snapshots with one record group and string keys.

1. Read the [snapshot](snapshot-format.md#reading-procedure) descriptor,
   unpack key lengths, expand string runs and decompress compressed strings.
   Join values by bitmap and clocks by ordinal. Check inverse row references.
   Compare all keys, clocks, and value presence and contents with POST 1.
2. Concatenate the POST bodies after splitting the first after two bytes
   and the second after nine. Consume complete length-prefixed items, parse
   each bundle and merge by full tuple and clock. Compare the result with
   snapshot plus POST 2. Project by the
   [catalogue rules](../loro-documents/catalogue.md#reading-meta).
3. Separately replace the snapshot existence winner for `session-a` with
   `{"c":"1,0,a"}` before projection. For the merge check use the original
   snapshot and fold bundles b and c in both orders.
4. Starting at the stated covered position, require each record to begin
   there and advance by its byte count. Exercise the failures in Table 21.
   These are local verifier inputs. No request tested hosted retention.

| Case | Input | Observed verifier result |
| ---- | ----- | ------------------------ |
| <a id="e-mr11"></a>E-MR11 | Both replay paths, including split items | All snapshot entries matched the first bundles. Both paths agreed at 773 and 142 respectively. Machine b was present with name B, session a present with title Z and null `x:y`, no `t`. Session d was deleted with retained title D. No comment or z row appeared. Named k was 2. |
| <a id="e-mr12"></a>E-MR12 | Replacement control, then independent merge orders | Unknown with fields after replacement. Both orders agreed on all winners, including b, c and title c. |
| <a id="e-mr13"></a>E-MR13 | Start at zero with only record two at 676, or start at 676 with a 410 or the 97-byte record shortened to 96 | Each was partial. Neither a gap nor a short item established a new cutoff. |
| <a id="e-mr14"></a>E-MR14 | Record one from zero with known tip 773 | Complete through 676 and stale. |

_Table 21: Observed outcomes of the independent fixture checks._

These checks compare decoded entries. They do not qualify a general file
validator, guarantee server history or cover other codec configurations.

### Metadata with Zstandard snapshots

A second black-box comparison exercised Zstandard on both repository paths.
It used the [same scratch packages](#workspace-metadata-probes), synthetic
inputs and an in-memory server. The room IDs and offsets below are local
to this experiment. Nothing was sent to a gateway.

Reconstruct the following three local ES modules before running these
commands. Run twice in separate directories. Peer IDs, clocks and compressed
sizes vary.

```sh
node probe.mjs meta
node probe.mjs named
node delivery.mjs meta
node delivery.mjs named
node verify.mjs
```

For `probe.mjs`, take the room argument as `R`. Use the
[transport setup](#transport-and-fixtures) with these changes. Supply
`zstdCompressSync` and `zstdDecompressSync` from `node:zlib` as the codec's
compress and decompress functions via one-argument wrappers. Use auth
`fake`, an identity named stream mapping, a 100 ms debounce and
`minBytesSinceRemoteSnapshot: 1`. Omit the maximum, stream creation option
and peer override. Start with an empty bootstrap. Use boundary `abc`, 200
for HEAD and GET, 204 for writes, producer epoch zero and the request
sequence or zero. Keep the event connection open without sending data.

Save each POST before acknowledging it. Concatenate the unmodified bodies
in order as `R.all`. Save the first snapshot PUT separately as `R.zst`.
Use these public calls, awaiting each repository operation.

1. For metadata, call `upsertDocMeta` with these pairs in order.

   ```json
   [
     ["session-a", {"title":"A","x:y":2,"clear":1,"n":null}],
     ["machine-b", {"name":"B"}],
     ["session-comment-c", {"title":"C"}],
     ["session-d", {"title":"D"}]
   ]
   ```

2. Call `deleteDoc("session-d")` and patch `session-a` with
   `{clear: undefined}`. Inject a control on `getMeta()` by setting
   `["m","session-z","hint"]` to 1 and `["e","session-z"]` to true,
   committing, deleting the existence key and committing again.
   Call `sync({scope:"meta"})` then `joinMetaRoom()`.
3. For the named control use `openFlockDoc("w:mf:b")`. Set `["k"]` on
   the handle's Flock to 1 and commit. Call the handle's `syncOnce()`
   and the repository's `joinFlockDocRoom("w:mf:b")`.
4. After 100 ms patch the session title to M or set and commit 3 on the
   named key. After another 600 ms repeat with Z or 2. Capture for 60 ms
   more. Check that the first snapshot boundary falls between the second
   and third POSTs before using the run.

For `delivery.mjs`, sync and join a fresh reader without local writes.
Serve `R.zst` and the last item of `R.all` as separate bootstrap parts,
and empty reads at the end. Inspect the export after sync. For live
delivery copy the final item, increment the physical clock by 10, replace
Z with Y or 2 with 4 and send the reframed item as in the
[worked example](replication.md#worked-example). Use cursor `c` and advance
the next offset by the item length. Inspect `exportJson()` after 200 ms.

For `verify.mjs`, read both pairs of files without any Loro packages.
Decompress each object with Node's Zstandard decoder. Follow the
[records layout](snapshot-format.md#records-section) in the single table
and group. Expand the string columns, unpack key lengths and read value
bytes only for set bitmap bits. Compare this map with the first two
length-prefixed JSON items folded by tuple. Overlay the final item and
compare with all three folded from origin. The only overwrites here have
increasing physical times. This checks keys and typed values on these
fixtures, leaving general clock and file validation to the format studies.

| Case | Input | Observed result |
| --- | --- | --- |
| <a id="e-mr15"></a>E-MR15 | First snapshot PUTs at 1,836 for metadata and 268 for the named room | Both began `28 b5 2f fd` without an item length. Decompression gave `46 4c 4b 32`. The two runs yielded 510 and 491 compressed bytes for metadata, 299 and 276 for the named control. |
| <a id="e-mr16"></a>E-MR16 | Three successive POSTs per room | Metadata prefixes were `00 00 06 88` then `00 00 00 9c` twice. Named prefixes were `00 00 00 82` throughout. Each framed one uncompressed version 0 JSON bundle. The first metadata item had `"d":null` for n. |
| <a id="e-mr17"></a>E-MR17 | Independent replay through 1,996 and 402 | Both paths agreed. Metadata bitmap `af 1f` cleared bits 4 and 6 for the injected existence tombstone and clear field. The n value was `04 6e 75 6c 6c`. Session a and machine b were present, d deleted, z unknown. Title M became Z and named value 3 became 2. |
| <a id="e-mr18"></a>E-MR18 | Stand-in bootstrap then live delivery | Both readers requested offset reads and live events. Bootstrap gave Z and 2. The synthetic events gave Y and 4. The stand-in supplied response framing and offsets. |

_Table 22: Observations with Zstandard on the plaintext metadata and named
streams._

## Metadata store captures

[Reproduction](../developers-guide.md#metadata-store-and-transport) uses
the [six packages in Table 13](#packages). Their npm integrity values also
match the [pinned Lody lockfile][meta-lock]. The
[repository resolution][meta-repo] selects the [Streams dependencies][meta-streams]
despite the narrower Flock peer range in `loro-repo` 0.25.0. The probes
use published exports and declarations. The distributed JavaScript and
WebAssembly internals were outside this black-box investigation. No private
server implementation, deployed retention policy or production trace was
available as evidence.

[meta-lock]: https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/pnpm-lock.yaml
[meta-repo]: https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/pnpm-lock.yaml#L23439-L23456
[meta-streams]: https://github.com/LodyAI/Lody/blob/61bd9701a5ed6899a9f42787df682acfc3fd7d4b/pnpm-lock.yaml#L16179-L16185

- [Store](probes/results-metadata-store.json) records public repository
  operations, synthetic direct puts and imports. Each step forces pending
  notifications with `commit()` and samples the query immediately and
  after `setImmediate`. The filesystem adapter runs in a fresh directory.
- [Transport](probes/results-metadata-transport.json) records the first
  snapshot and subsequent traffic for both mappings. Request bodies,
  scripted bootstrap parts and read bodies are base64. Headers and status
  are scripted replies. The in-memory server keeps the first snapshot,
  acknowledges writes, uses byte offsets and sends the third POST as a
  live event. The ahead control starts from an empty remote.
- The simulation reimports the captured metadata POSTs. Interruptions,
  cursor loss, reconnect and expiry are modelled decisions. Repository
  reads, watches and exports are observations. No real process crash or
  gateway failure was induced.

| Case | Basis | Result |
| --- | --- | --- |
| <a id="e-mr19"></a>E-MR19 | Observed, [transport capture](probes/results-metadata-transport.json), `ahead` | After local import and an empty scripted bootstrap, the ordinary join sent a POST. The queried machine remained deleted and the missing machine lookup returned undefined. |
| <a id="e-mr20"></a>E-MR20 | Observed, same capture, `simulation` | The transport-free readers recorded no guarded call or local watch event. The separate positive control detected `restoreDoc`. |
| <a id="e-mr21"></a>E-MR21 | Declared, `loro-repo` 0.25.0, `dist/streams.d.ts` lines 74–76, 99–102, 145–150 and 166 | “Durably persist the metadata Flock.” The replica-bound interface selects `cursorStoreFor` by target. The repository exposes `persistMetaNow(): Promise<void>`. |
| <a id="e-mr22"></a>E-MR22 | Declared, `loro-repo` 0.25.0, `dist/index.d.ts` lines 190–206 | `observeDocs` “Subscribes and snapshots at the same boundary.” The result includes a watermark. The declaration describes a synchronous handoff. |
| <a id="e-mr23"></a>E-MR23 | Observed, same capture, `nullable` | Snapshot field `kept` retained null. The second POST contained `explicit` with null data and `clear` without data. After bootstrap both had clocks alone. |
| <a id="e-mr24"></a>E-MR24 | Scripted, same capture, `simulation.restarts` and reconnect steps | Thirteen fresh readers replayed their available prefixes then resumed at the saved cursor. All recovered the live title. An unconfirmed cutoff stayed stale and a discontinuity blocked resume. |
| <a id="e-mr25"></a>E-MR25 | Observed against scripted fetch, same capture, `observer` | Two GETs returned the captured writer export. The ahead cache retained a deleted machine and a missing lookup. Separate controls intercepted restore and refused four outbound requests with 403. The initial export was empty. A separate local upsert delivered existence and metadata events. |
| <a id="e-mr26"></a>E-MR26 | Observed, [store capture](probes/results-metadata-store.json), `synthetic` | With a query between puts, both mixed-key orders retained the first projection while both keys remained in the export. |
| <a id="e-mr27"></a>E-MR27 | Observed, store capture, `concurrency.orders` | Both replay orders retained the distinct fields and deletion. One entire nested value won. The immediate second query retained earlier fields, while the next turn reflected the winners. |
| <a id="e-mr28"></a>E-MR28 | Observed, [transport capture](probes/results-metadata-transport.json), `meta` and `named` traffic | Both rooms used identity-coded FLK2 snapshots and length-prefixed version-zero JSON POSTs. Scripted bootstrap served the snapshot plus the second update and the live event carried the third in base64. |
| <a id="e-mr29"></a>E-MR29 | Observed, [store capture](probes/results-metadata-store.json), `lifecycle[2..5]` | Deletion wrote false. Clearing `x` left only its clock and emitted a null patch. The record stayed deleted with `extra` and `n` intact. Restoration wrote true. The raw `n` entry retained `"d":null` through restoration. After persistence, destruction and filesystem reopen it had the same clock without `d`. |
| <a id="e-mr30"></a>E-MR30 | Observed, [store capture](probes/results-metadata-store.json), `lifecycle[1]` | Creation wrote true and separate entries for `x`, `n` and `extra`. The creation watch reported `doc-existence-changed` from missing to active, then `doc-metadata`. One local subscription batch covered existence and three fields. Their four entries in the raw export had four distinct clocks. |
| <a id="e-mr31"></a>E-MR31 | Observed, [store capture](probes/results-metadata-store.json), `identifiers` | Upserts accepted the empty string, `session-`, `session-comment-z`, `machine-z` and `session-a:b`. Package acceptance alone does not classify the room. |
| <a id="e-mr32"></a>E-MR32 | Observed, [transport capture](probes/results-metadata-transport.json), `simulation.handoff` and `steps` | The earlier scan and snapshot lacked `interleaved`. The subscription delivered a patch setting it to true and the later query included it. Separately, importing the last item alone reached the writer’s vector without the existence entry. |

_Table 23: Observer controls, repository interfaces and replay observations._

See the [metadata contract](../loro-documents/metadata-store.md) for the
limits of these observations.
