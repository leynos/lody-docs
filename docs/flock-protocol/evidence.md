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
[tuple keys](#tuple-keys) and [local write clock](#local-write-clock), and row
[E-U3](#e-u3), were established without reading any upstream implementation,
and use three further labels:

- **Observed**: behaviour seen by calling the public interface of the
  published package and comparing inputs with outputs.
- **Declared**: read from a type declaration file in the published package.
- **Documented**: read from the README in the published package.

Rows with these labels summarize the upstream material in this study's own
words and quote none of it.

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
| <a id="e-tk3"></a>E-TK3 | `put(key, "v", 1000)`, then `get`, `delete`, `scanValues({ prefix: key })` and `scanValues({ start: { kind: "inclusive", key } })` on new stores, for 47 keys covering every row of [Table 3](data-model.md#accepted-parts) | The empty tuple, strings, finite numbers and booleans were accepted by every call. `[null]`, `[["a"]]`, `[[]]`, `[{"a":1}]` and `[{}]` failed `put` and `delete` with `invalid key`, and failed as a prefix or bound with a message naming number, string and boolean as the only supported types. `NaN`, both infinities, `undefined`, a sparse array, `1n`, a function and a symbol failed with a `TypeError` saying the value is not JSON-serializable. A string, a number, `null`, `undefined` and an array-like object given as the key failed with a `TypeError` saying the key must be an array. `get` returned `undefined` for every rejected key. | Observed |
| <a id="e-tk4"></a>E-TK4 | Member name and sort key for 44 numbers written with `put`, among them `0`, `-0`, `2**53 - 1`, `2**53`, `2**53 + 2`, `2**62`, `2**63 - 1024`, `2**63`, `2**63 + 2048`, `2**64`, `-(2**63)`, `-(2**63) - 2048`, `1e15` to `1e19`, `5e-324` and `Number.MAX_VALUE` | Every whole number from −2⁶³ up to but not including 2⁶³ had a decimal member name with every digit exact (`2**62` gave `4611686018427387904`) and a sort key with a tag from `0c` to `1c`. Every other number had a tag of `21`. `-0` gave the member name `[0]` and the sort key `14`, and a later write to `[0]` replaced it. | Observed |
| <a id="e-tk5"></a>E-TK5 | Sort key, by the method above, of each key in [Table 5](data-model.md#the-sort-key) and of `[-257]`, `[65535]`, `[0.1]`, `[1e21]`, `["a", "b"]`, `["a", ""]` and `["a\u0000"]` | The bytes in Table 5. `[-257]` gave `12 fe fe`, `[65535]` gave `16 ff ff`, `[0.1]` gave `21 bf b9 99 99 99 99 99 9a`, `[1e21]` gave `21 c4 4b 1a e4 d6 e2 ef 50`, `["a", "b"]` gave `02 61 00 02 62 00`, `["a", ""]` gave `02 61 00 02 00` and `["a\u0000"]` gave `02 61 00 ff 00`. For these part types the bytes equal those of the FoundationDB tuple layer type codes `02`, `0c` to `1c`, `21`, `26` and `27`. | Observed |
| <a id="e-tk6"></a>E-TK6 | The 47 keys of [Table 6](data-model.md#total-order) written to three stores in three different shuffled orders, then `scanValues()`; the same store exported with `exportFile` and reopened with `strictFromFile`, and exported with `exportJson` and imported into a new store; and the lesser of eight pairs involving integers beyond 2⁵³, such as `[2**62]` against `[0.5]`, `["a"]` and `[false]`, and `[-(2**63)]` against `[-(2**64)]` | All three stores, the reopened snapshot and the imported bundle returned the order of Table 6. In each pair the lesser key was the one with the lesser sort key: `[2**62]` before `[0.5]` and `[false]` and after `["a"]`, and the integer `[-(2**63)]` before the float `[-(2**64)]`. A store given `[1]`, `["1"]`, `["\u00E9"]`, `["e\u0301"]` and `[true]` held five rows. | Observed |
| <a id="e-tk7"></a>E-TK7 | Member name of a one-part key for each UTF-16 code unit from U+0000 to U+024F and for U+2028, U+2029, U+D7FF, U+E000, U+FEFF, U+FFFD and U+FFFF; of 28 floats from `5e-324` to `1e300`; of `["a", 1, true, "b c", -2.5, false]`; and the order of member names in the bundle of the Table 6 store | Only `"`, `\` and the characters below U+0020 were escaped, in the forms the [member name rules](data-model.md#keys-in-a-json-update) give; every other character was written as itself. `0.00001` and `0.000012345678901234568` were positional; `0.0000099`, `9.999e-6`, `0.000001` and `1.5e-10` gave `9.9e-6`, `9.999e-6`, `1e-6` and `1.5e-10`; `1e19`, `1e20`, `2**63` and `1.25e25` gave `1e+19`, `1e+20`, `9.223372036854776e+18` and `1.25e+25`. The six-part key gave `["a",1,true,"b c",-2.5,false]`. The bundle's members began `["",""]`, `[""]`, `["10"]`, `["9"]`, `["A"]`, `["\u0000"]`, `["a!"]`, `["a",""]`, `["a","b"]`, `["a",0]`, `["a",false]`, `["a"]`, which is the order of the member-name text and not the key order. | Observed |
| <a id="e-tk8"></a>E-TK8 | `importJson({ version: 0, entries: { [name]: { c: "1000,0,peer-a", d: 1 } } })` into a new store for 70 hand-written member names, among them every name in [Table 7](data-model.md#keys-in-a-json-update); then the store's member name and sort key. Also one bundle holding `[1]` and `[1.0]` with equal clocks and different values | The results in Table 7. Rejected names failed the import with an error saying the key is not array JSON. `[9007199254740993]` gave the sort key `1b 20 00 00 00 00 00 01`; `[-9223372036854775809]` gave `0c 7f ff ff ff ff ff ff ff`; `[-9223372036854777856]` gave the float `21 3c 1f ff ff ff ff ff fe`. The two-member bundle imported without error, left one row named `[1]`, and `get([1])` returned the value of the `[1.0]` member. | Observed |
| <a id="e-tk9"></a>E-TK9 | `exportFile()` of stores holding one key, for 26 keys, and of 23 stores holding two to seventeen keys with shared prefixes, mixed types, repeated parts, differing lengths and strings of 130 to 200 bytes; compared with `exportFileV2()`; the `records_by_key` table located from the file's JSON description | Every file began `FLK2` and equalled the `exportFileV2()` output. `key_column_codecs` was `[]` for the empty tuple alone, `"string"` for a position holding only strings and `"flock_key_part"` for a position holding any number or boolean. Values were as [Table 8](data-model.md#keys-in-a-binary-snapshot) describes, each after a variable-length length (`ca 01` for 202). The four-key store of [Table 9](data-model.md#keys-in-a-binary-snapshot) gave the table bytes `04 01 00 04 03 02 61 00 03 02 62 00 00 03 03 09 0c 09 15 0a 01 02 69 00 01 02 01 61 03 01 62 01 01 06 03 02 62 00 02 15 07`, followed by the values. Stores written as `["b"]` then `["a"]` and as `["a"]` then `["b"]` gave the same key bytes. A column of equal strings was stored once with a count; columns of long strings began with `28 b5 2f fd`. | Observed |
| <a id="e-tk10"></a>E-TK10 | `scanValues` over the 22-key store of [Table 10](data-model.md#prefix-scans-and-bounds) with 14 prefixes and 25 combinations of prefix, `start` and `end`; each prefix result compared with a filter that keeps the keys whose leading parts equal the prefix. A further store with `["a"]` written and `["a", "x"]` written then deleted | Every prefix result equalled the filter's, including the empty prefix (all 22 keys) and `["a"]` (which excluded `["a\u0000"]`, `["a\u0000", "x"]` and `["ab"]`). An omitted prefix, `{}` and no argument each returned all 22. The bounded results are those of Table 10. A bound with no `kind`, with an unknown `kind`, or given as a bare array failed with a `TypeError`. The deleted key was returned as a row with a key and no value. | Observed |
| <a id="e-tk11"></a>E-TK11 | In a separate process for each size: `put`, `get`, `scanValues`, a prefix scan, `exportJson`, `importJson`, `exportFile` and `strictFromFile` for keys of 1 to 4,096 parts, one string of 1,024 to 1,048,576 bytes, and 16 to 64 strings of 65,536 bytes. Then a bisection of `exportFile` followed by `strictFromFile` over _n_ from 1 to 4,096 for nine shapes: one string of _n_ one-byte characters, of _n_ U+0000, of _n_ U+00E9; _n_ parts each `"p"`, `""`, `true`, `0`, `0.5` or `2**40`. Then `exportFileV2` and `strictFromFile` for sort keys of 513 and 2,002 bytes, 4,096 parts, 1 MiB and 4 MiB | Every call but `exportFile` succeeded at every size. `exportFile` failed with `key too large`; the last accepted and first rejected sort key sizes in bytes were 512 and 513 (one-byte characters, `true`, `0`), 512 and 514 (U+0000, U+00E9, `""`), 510 and 513 (`"p"`), 504 and 513 (`0.5`), and 511 and 518 (`2**40`). With one 2,000-byte key beside a small one, `exportFile`, `strictExportFile`, `validatedExportFile`, `recoverExportFile` and `exportFileDeprecatedV1` all failed, while `exportFileV2` and `exportJson` succeeded; a store filled by `importJson` failed in the same way. `exportFileV2` output was read back by `strictFromFile` and `fromFile` at every size, and at each of those five sizes a store opened from the file with `fromFile` exported through `exportFile` without error, unchanged and after one more `put`, as did a new store that had read the file with `importFile`. | Observed |
| <a id="e-tk12"></a>E-TK12 | `put` with the keys `[new Date(0)]`, `[new String("a")]`, `[new Number(1)]`, `["\uD800"]`, `["\uDFFF"]` and `["a\uD800b"]`; `scanValues`, `get` and `exportJson` on a store holding `["a", 2**53]` | The date was stored as the string `1970-01-01T00:00:00.000Z` and the boxed values as `"a"` and `1`. `["\uD800"]` and `["\uDFFF"]` became one row, `["\uFFFD"]`, with the sort key `02 ef bf bd 00`. `scanValues` threw an error saying 9007199254740992 cannot be represented as a JavaScript number, while `get` returned the value and `exportJson` gave the member name `["a",9007199254740992]`. | Observed |
| <a id="e-tk13"></a>E-TK13 | An independent check. A second encoder, decoder, member-name writer and reader, comparator and prefix range were written from the text of the tuple key section alone, without sight of the probes above, and compared with the package: every vector of Tables 3, 5, 6, 7, 9 and 10 and the 512-byte limit in six shapes; 4,000 random keys of mixed types and zero to six parts; 24 shuffled stores of 200 keys, with 400 pairs of keys in which at least one held an integer beyond 2⁵³; 1,020 scans over 12 stores, each predicted both from the prefix rule and from the byte range; 4,199 member names given to `importJson`; and 260 keys and 6 stores through the package's `base64` entry point. Node.js 22.23.4. Samples were drawn with the same 32-bit generator as the script above (`mulberry32`), seeded with `0x5EED0B01` for the keys, `0x5EED0C02` for the stores, `0x5EED0D03` for the scans, `0x5EED0E04` and `0x5EED0E05` for the member names and `0x5EED0F06` for `base64`. After the draft was corrected, the check was repeated with the seeds `0x2B5EED02`, `0x2C5EED03`, `0x2D5EED04`, `0x2E5EED05`, `0x2F5EED06` and `0x265EED07` in the same order, the last for float text, and with the table vectors parsed from the document: 934 table and limit checks in the nine shapes of [E-TK11](#e-tk11), 5,000 keys, 24 stores with 500 pairs, 1,190 scans over 14 stores, 5,232 member names, 300 keys and 6 stores through `base64`, and the member-name text of 6,714 floats | Sort keys, decoding, member-name text, the total order by both statements of it, prefix and bounded scans, the rejections and the limit agreed with the package in every case: 19,999 of 19,999 checks on the random keys and 2,040 of 2,040 on the scans. The `base64` entry point agreed with the Node.js entry point throughout. The check found four faults in the draft, all since corrected: the conversion of number tokens ([E-TK14](#e-tk14)), which accounted for every other disagreement (24 of the 24 stores after an export and import, and 359 of 4,199 member names); the rejection of `[1.7976931348623158e308]`; a miscounted length; and an ambiguous row of Table 7. It also confirmed points the draft had left open: all 2,083 whole-number tokens tried from 2⁶³ to 2⁶⁴ − 1 were rejected; `[-1e400]` was rejected; white space other than the four JSON characters, including U+000B, U+000C, U+00A0, U+2028 and U+FEFF, was rejected; each of the 32 characters below U+0020, unescaped in a string, was rejected; upper-case hexadecimal escapes and well-ordered surrogate pairs were accepted. The second pass agreed with the package on every sort key, decoding, member name, order, scan and float text (24,999 of 24,999 checks on the keys, 2,380 of 2,380 on the scans, 33,546 of 33,546 on float text) and found two further faults, also corrected: tokens at or just below the greatest finite value are rejected in some spellings (`[1.797693134862315700e308]` and `[1.7976931348623156241e308]` rejected; `[1.79769313486231570e308]`, `[17976931348623157e292]` and `[0.17976931348623157e309]` accepted), and of two member names for one key with equal clocks the one kept was the lesser text in each of ten pairs, whatever their order, including through `importJsonStr`. It also found that members of a bundle are ordered by the UTF-8 bytes of their names, that `[1e-06]` and `[1e00]` are accepted, and that a lone surrogate passed unescaped in a member name becomes U+FFFD. In a fresh sample of 14,500 tokens shaped like those of [E-TK14](#e-tk14), 2,975 differed from correct rounding. The first pass also measured how often a float key survives the journey between stores: of 19,879 random float keys, each written by the package as a member name and that name given to `importJson`, 3,925 came back as a different key, 7 of them as an integer. A fresh sample in the second pass gave 3,807 of 19,875, with 9 integers. | Observed |
| <a id="e-tk14"></a>E-TK14 | The 14,500 number tokens that `tokens.cjs` above prints, each imported alone as `[token]` with `importJson`, and the sort key of the resulting key read back: 8,998 member names the package itself wrote for random floats, 3,979 random decimal tokens of up to 20 digits before and after the point with exponents from −350 to 349, 1,500 whole numbers of 15 to 22 digits spelt plainly or with `.0`, `e0` or `.5`, and 23 chosen cases. Each result compared with correct rounding, and with the reading of the same text by `serde_json` 1.0.157 with default features, where a value it reports as a signed 64-bit integer is that integer, a value it reports only as unsigned is a rejection, and a float is classed by the [number class](data-model.md#number-classes) rule | 11,174 tokens agreed with correct rounding and 3,326 did not: 1,688 one unit in the last place above, 1,619 one below, 11 two above, 6 two below, and 2 rejected (`1.7976931348623158e308` and `17976931348623158e292`). 47 of 175 plain whole-number tokens outside the range −2⁶³ to 2⁶⁴ − 1 were among those misread. `1e-23` gave `21 bb 28 2d b3 40 12 b2 52`, one above the correct `…51`; `4503599627370495.5` gave the integer `1b 0f ff ff ff ff ff ff`; `9007199254740991.0` gave `1b 1f ff ff ff ff ff fe`; `2.4703282292062328e-324` gave `14`. All 14,500 agreed with the `serde_json` reading, rejections included. | Observed |
| <a id="e-tk15"></a>E-TK15 | For each of 53,794 floats, `put([x], 1)` on a new store, then the member name from `exportJson()`, reduced to its significant digits and decimal exponent and compared with the same reduction of JavaScript's `String(x)`. The floats were 40,000 random bit patterns and 10,000 random subnormal patterns from a 32-bit xorshift generator (shifts 13, 17 and 5, seed `0x9e3779b9`, two draws for each float, high word first, the high word masked with `0x800fffff` for the subnormals), then _k_ × 2⁻¹⁰⁷⁴ for _k_ from 1 to 2,000 and every power of two from 2⁻¹⁰⁷⁴ to 2¹⁰²³; values that were not finite, or that fell in the integer class, were left out. A float was counted as having a choice when the digit string one above or one below in the last place, of the same length, also read back as the same value under `Number()`. Node.js 22.23.4 | The digits and exponent were the same for all 53,794. Of these, 16,495 had a choice, and in each the package wrote the decimal that JavaScript writes, which is the one nearest the exact value. | Observed |
| <a id="e-tk16"></a>E-TK16 | `node numbers.cjs 0x51ed2701` and `node numbers.cjs 0x0badc0de`, with the script above: every token imported alone as `[token]` through `importJsonStr`, the resulting key read from the member name of `exportJson()`, and compared with what the [procedure](data-model.md#reading-a-number-token) gives for the same token. Ten groups of generated tokens and 42 chosen ones, among them whole parts of up to 319 digits, fractions led by up to 329 zeros, exponents around ±308 and ±616, exponents of up to 14 digits, tokens with no digit but zero, tokens near 2⁶⁴, and malformed tokens. Separately, the same `procedure` function over the 14,500 tokens of [E-TK14](#e-tk14), compared with the sort keys recorded there. Node.js 22.23.4 | First seed: 44,329 tokens, all agreeing, of which the package rejected 3,160; by group, 11,907 general, 5,916 short, 4,204 near 2⁶⁴, 4,000 plain whole numbers, 1,381 with an exponent near 308, 2,016 with only zero digits, 1,366 with a huge exponent, 3,000 with leading fraction zeros, 2,500 with a long whole part, 7,997 written by the package, and the 42 chosen. The SHA-256 digest of the output, ending in a line feed, is `e3612ba77767969e69824a20c232bb143fc1e0879e96868ae5394e214b555ab8`. Second seed: 44,305 tokens, all agreeing, of which the package rejected 3,132; digest `92a0cbab2e1f379776fb3574d79c924fde41f1c21c2fd86d060d25550e6355f4`. Over the tokens of E-TK14: 14,500 of 14,500 agreed. No token was found on which the procedure and the package differ. Three plain whole numbers were also imported apart from the script: a 1 followed by 309 zeros was rejected, with and without a leading `-`, and a 1 followed by 308 zeros gave the float written `1e+308`; the procedure gives the same three outcomes. So were nine spellings near the greatest float, again with the procedure agreeing on each: `1.7976931348623157e308`, `17976931348623157e292`, `0.17976931348623157e309`, `1.79769313486231571e308` and `1.79769313486231580e308` gave the greatest float, and `1.7976931348623158e308`, `1.797693134862315700e308`, `1.797693134862315708e308` and `1.7976931348623156241e308` were rejected. `18446744073709551619` gave the float written `1.8446744073709552e+19`. The plain whole number `17976931348623157` followed by 292 zeros, and `1797693134862315700` followed by 290, were both rejected, as the procedure gives. | Observed |
| <a id="e-tk17"></a>E-TK17 | A third independent check, made after the last corrections to the text and after the [number-token procedure](data-model.md#reading-a-number-token) was added. A reader given the tuple key section alone, with no sight of the script above, of the earlier probes or of the earlier checks, wrote an encoder, decoder, member-name writer and reader, comparator and prefix range from it, and compared each with the package. Node.js 22.23.4, entry point `nodejs/index.js`. Each of `node abc.cjs`, `node d.cjs` and `node e.cjs` was run with two seeds for the `mulberry32` generator: `0xa11ce001` and `0x5eed0002` for keys, order and scans; `0xd161700d` and `0x0dd5eed2` for number tokens; `0xe5ca9e01` and `0x00e5eed2` for whole member names. `node f.cjs` checked the vectors of Tables 3 and 5 to 11 and the examples in the prose, and `node x.cjs 0x10e6` tried long tokens. The checker's scripts are not kept in this repository | No disagreement with the package in any comparison. For the two seeds in turn: 6,000 and 6,000 keys, agreeing on sort key, decoding and member name; 24 and 24 stores of 200 writes in scan order, and 3,000 and 3,000 pairs holding an integer beyond 2⁵³ − 1, ordered by the lower index bound of a two-key snapshot; 1,200 and 1,200 prefix scans, each predicted by the prefix rule and by the byte range, and 480 and 480 bounded scans; 56,697 and 56,658 number tokens, of which the package rejected 9,995 and 10,054, and of which 7,509 and 7,367 accepted tokens were read differently from correct rounding, each as the procedure predicted; 5,823 and 5,805 whole member names, of which 3,112 and 3,146 were rejected. All 359 table and prose vectors agreed. All 4,000 long tokens agreed, the longest of 38,452 characters, with exponents of up to 60 digits and fractions led by up to 500 zeros; the package rejected 1,744 of them. Of 9,000 floats the package wrote under each seed, 2,113 and 2,171 changed on being imported again, all as predicted. The reader reported four wordings of the procedure that needed interpretation, each of which it had read as intended; they have since been made explicit. Not checked: sort keys the package never writes, the snapshot container beyond Table 9, and the 4 MiB row of Table 11. | Observed |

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
