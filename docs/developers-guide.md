# Developer's guide

This guide is for anyone maintaining this repository: running its gates,
checking the formal models with TLC, the model checker for the TLA+
specification language, regenerating the cloud API reference, and adding or
revising documents. It does not describe Lody itself; the
[documentation contents](contents.md) lead to that material.

The [repository layout](repository-layout.md) explains where each file lives
and which files are generated. Every document follows the
[documentation style guide](documentation-style-guide.md).

Continuous integration runs `make test` on every pull request and push to
`main` (`.github/workflows/test.yml`), with Lody checked out at the revision in
`docs/cloud-api/sources.json`. Pytest runs under xdist;
`PYTEST_XDIST_WORKERS` sets the number of workers and defaults to `auto`.

## 1. Prerequisites

| Tool                                 | Needed for                                                     | Notes                                                                                                                                                                                                |
| ------------------------------------ | -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GNU Make, `curl`, `sha256sum`        | Every target                                                   | `make tools` downloads a pinned, checksum-verified `tla2tools.jar`                                                                                                                                   |
| Java 11 or later                     | `tlc`, `tlc-liveness`                                          | Any headless runtime will do                                                                                                                                                                         |
| Python 3.9 or later                  | `tlc`, `tlc-liveness`, `openapi`, `test-python`, `interrogate` | The model runner uses only the standard library; the vendored `scripts/uv_gate.py` helper needs 3.9                                                                                                  |
| Node.js and npm                      | Markdown lint, Biome, type-checking, the generator             | `make deps` installs the pinned packages; validation used Node.js 26.13.0                                                                                                                            |
| `ruff`                               | `check-fmt`, `ruff`, `fmt`                                     |                                                                                                                                                                                                      |
| `nixie`                              | `nixie`                                                        | Validates Mermaid diagrams                                                                                                                                                                           |
| `uv` and `uvx`                       | `openapi`, `test-python`                                       | Run a pinned `openapi-spec-validator`, and pytest without installing it, through the helper, which finds `uv` on `PATH` (there is no `UV` override), runs offline first and goes online at most once |
| A Lody checkout at the pinned commit | `cloud-api-check`, `evidence-check`, `test-node`               | See [section 4](#4-the-cloud-api-reference)                                                                                                                                                          |

_Table 1: Tools the gates depend on._

## 2. Gates

Every gate is a `Makefile` target. `make help` lists them.

| Target            | What it proves                                                                                                                                        |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `check-fmt`       | Python, JavaScript (the generator, its tests, and the Flock probes), and authored JSON are formatted                                                  |
| `ruff`            | The Python sources pass lint                                                                                                                          |
| `biome`           | The generator, the Flock probes, and authored JSON pass lint                                                                                          |
| `typecheck`       | The generator type-checks                                                                                                                             |
| `markdownlint`    | Every Markdown file passes the style guide's formatting rules, including the 80-column wrap                                                           |
| `nixie`           | Every Mermaid diagram renders                                                                                                                         |
| `cloud-api-check` | The generated cloud API files match what the generator produces from the pinned Lody source                                                           |
| `evidence-check`  | Every checked row of the architecture and Loro evidence indexes still matches the pinned Lody source                                                  |
| `openapi`         | `openapi.yaml` is a valid OpenAPI document                                                                                                            |
| `test`            | The checkers and the cloud API generator reject what they should, and the Flock probe rules hold (pytest through `uv`, and `node --test`)             |
| `lint`            | All of the above, in that order                                                                                                                       |
| `tlc`             | Each safety model holds, and each ablation and observation still produces its counterexample (about two minutes)                                      |
| `tlc-liveness`    | Each liveness property holds (about ten minutes on 32 cores)                                                                                          |
| `all`             | `lint`, `test`, and `tlc`                                                                                                                             |
| `check`           | `lint`, `test`, `tlc`, and `tlc-liveness`                                                                                                             |

_Table 2: The gates and what each one establishes._

Run `make all` before every commit. Run `make check` after changing anything in
`tla/`. Run the gates one after another, not in parallel.

`make fmt` rewrites Python, JavaScript, and JSON formatting. Nothing reformats
Markdown; wrap prose at 80 columns by hand.

## 3. The formal models

The model runner, `scripts/check_models.py`, reads `tla/models.json`. Each
entry names a module, a configuration, a group (`safety`, `ablation`, or
`liveness`), and the verdict TLC must reach. A run fails when a shipped
configuration finds an error, and equally when an ablation stops finding one.
Logs, with full counterexample traces, go to `.tools/tlc-logs/`.

To add a configuration, create the `.cfg` file in `tla/` and add its entry to
`tla/models.json`. To explore a model, change the constants in a `.cfg` file
one at a time: the state space grows quickly with the number of keys and the
clock bound.

The manifest uses the `ablation` group for every configuration that must fail.
That covers true ablations, where a mechanism is removed, and observations,
where a property the shipped protocol lacks is checked against the shipped
behaviour.

A change to a model's properties or results must also be reflected in the
document that reports its state counts and verdicts: the
[Flock formal model](flock-protocol/formal-model.md) or the
[RPC formal models](lody-streams-rpc/formal-model.md).

## 4. The cloud API reference

`scripts/generate-cloud-api.mjs` reads the public Lody source, together with
`http.json` and `supplemental.json`, and writes `openapi.yaml`, `routes.md`,
`operations.md`, and `sources.json`. It does not execute Lody or contact any
service.

`scripts/generate-cloud-api.mjs` is a thin command-line entry point: it reads
`LODY_SOURCE` and `--check`, supplies real file-system and Git access, and
either writes the outputs or, with `--check`, only reads and compares them. The
work is done by the modules in `scripts/cloud-api/`: `source-index.mjs` reads
and parses the checkout, `schema.mjs` converts types to JSON Schema,
`operations.mjs` builds the operations, OpenAPI document and manifest,
`provenance.mjs` verifies the checkout against the pinned commit through an
injected Git runner, `render.mjs` renders the documents, `outputs.mjs` compares
or writes them, and `pipeline.mjs` connects these without performing any I/O.
`schema.mjs` is a facade over `schema-context.mjs` (shared state),
`schema-scope.mjs` (resolution of every name where it is used, over the
syntax-level bindings of `schema-bindings.mjs`), `schema-types.mjs` (TypeScript
types and named DTOs), `schema-utilities.mjs` (utility types),
`schema-keys.mjs` (key sets), `schema-zod.mjs` and `schema-effect.mjs`. The
`tests/cloud-api-*.test.mjs` files test each module in memory, with shared
setup in `tests/cloud-api-helpers.mjs`;
`tests/generate-cloud-api-sources.test.mjs` and
`tests/generate-cloud-api-schemas.test.mjs` test the whole command against a
temporary Git repository built by `tests/cloud-api-fixture.mjs`; and
`tests/generate-cloud-api.test.mjs` checks the committed documents against the
real Lody checkout. That last check fails when `LODY_SOURCE` names no checkout,
as it always does under `make`.

The generator needs a Lody checkout. The `Makefile` looks for one at `../Lody`
and then `../../Lody`; set `LODY_SOURCE` to use another path. The manifest
records one digest over every indexed source file and a hash of each file that
shapes the output or is cited. Generation compares the exact bytes it reads
with the pinned commit's blobs, with no Git filters or line-ending conversion
applied, refuses symbolic links, and refuses a checkout with modified, staged,
deleted, renamed, untracked, or ignored source files, files flagged
`assume-unchanged` or `skip-worktree`, or a checkout at another commit, so
`make cloud-api-check` passes only against the pinned commit,
`61bd9701a5ed6899a9f42787df682acfc3fd7d4b`.

```sh
make deps
LODY_SOURCE=/path/to/Lody npm run generate
LODY_SOURCE=/path/to/Lody make cloud-api-check openapi
```

When moving the pin to a newer Lody commit, follow the maintenance notes in the
[cloud API guide](cloud-api/README.md#maintenance-and-validation):
the generator detects changed content, but it does not discover new HTTP
callers.

## 5. The probes

By default the gates use recorded evidence. Regenerate result files only
by running their probes. The metadata integration test can also run the
public commands from a supplied scratch installation.
See the [metadata probe module map](#metadata-probe-modules) for the entry
points, helpers and test coverage.

### The RPC probes

The files in `docs/lody-streams-rpc/probes/` record what was executed for the
[conformance](lody-streams-rpc/conformance.md#executed-probes) document. They
ran inside a scratch export of Lody with its dependencies installed, so they
cannot run from this repository. Only the Python probe builder is linted.

### Metadata store and transport

Follow the
[scratch installation](flock-protocol/evidence.md#workspace-metadata-probes)
in an empty directory outside this checkout. Use the six exact versions
and Node.js 22.23.4. Keep the investigation black-box. Run from that
directory with `P` pointing to the checkout's probe directory.

```sh
P=/path/to/lody-docs/docs/flock-protocol/probes
node "$P/metadata-store.mjs" > results-metadata-store.json
node "$P/metadata-transport.mjs" > results-metadata-transport.json
node --test "$P/metadata-store/packages.test.mjs"
```

The separate package test exercises live public calls against the scripted
server and checks all six orders of three concurrent branches, repeating
each branch in turn. It runs outside the repository dependency graph.

Exit 2 indicates execution failure and 1 a failed comparison. Inspect
both reports against the
[capture notes](flock-protocol/evidence.md#metadata-store-captures).
Compare decoded results, allowing clocks, offsets and bytes to vary.
After successful reproduction copy the unedited outputs beside the probes.
From the checkout run `node --test tests/metadata-store*.test.mjs` and
the usual gates. The offline unit tests read fixtures without installing
Loro. To include the public command and filesystem reopen tests in the
Node gate, run this from the checkout with the absolute scratch path.

```sh
make test-node METADATA_PROBE_DIR=/path/to/scratch
```

Without that variable the integration tests report a skip. A supplied
directory with missing or mismatched packages fails the tests. Use only a
trusted installation. The tests execute its package code in child processes
and leave the recorded results untouched.

The package-enabled gate is required before merge. Run
`tests/metadata-store-integration.test.mjs` through the Node gate with
`METADATA_PROBE_DIR` set to the absolute scratch directory.

### Metadata probe modules

Both entry points export `run(options)` and call `report`. Importing them
does not run a probe. `metadata-store.mjs` captures the repository lifecycle,
alternate keys and concurrency. `metadata-transport.mjs` captures stream
and observer behaviour. It exports `withServer(scenario, ...args)` to scope
the scripted fetch handler to one scenario.

Modules under `probes/metadata-store/` have the following responsibilities.

| Module | Responsibility and exported functions |
| --- | --- |
| `capture.mjs` | `capture` samples immediate and deferred metadata. |
| `check.mjs` | `consistent` checks the metadata-store report. |
| `common.mjs` | Re-exports all functions from capture, loader, pins and report. |
| `coverage.mjs` | `statusOf` classifies contiguous log coverage. |
| `decode.mjs` | `decode` checks frames. `decodeLog` assigns offsets. |
| `fixture.mjs` | `distinctionPatch` builds the null and clear test patch. |
| `guard.mjs` | `guard` blocks `forbidden` calls. `controlWrite` tests detection. |
| `initial.mjs` | `initial` records interrupted imports and reconnects. |
| `loader.mjs` | `load` resolves exports. `packageLoader` binds a root. |
| `observer.mjs` | `observe` checks read-only setup and received data. |
| `packages.test.mjs` | Tests package reads, transport and merge orders. |
| `pins.mjs` | `verify` checks versions. `dependencies` reads them. |
| `recovery.mjs` | `revalidate`, `restart` and `distinctions` check recovery. |
| `replace.mjs` | `replace` tests replacement readers and scan handoff. |
| `replay.mjs` | `replay` drives updates. `completeViews` checks projections. |
| `report.mjs` | `encode` preserves undefined. `report` emits results. |
| `rescan.mjs` | `rescan` tests recovery from durable history. |
| `server.mjs` | `server` creates the in-memory Streams endpoint. |
| `views.mjs` | `matchesWriter` and `recoveredAll` check query and scan views. |
| `wire.mjs` | Re-exports `server`. `until`, `room` and `ahead` drive tests. |

_Table 3: Metadata probe modules and their public functions._

In `tests/`, the files below share the prefix `metadata-store`.

- `.test.mjs` checks store projections, pin verification and reporting.
- `-properties.test.mjs` checks coverage, encoding and clock order. It and
  `packages.test.mjs` use `tests/metadata-store-merge.mjs` for independent
  winners and generated orders via `compare`, `winners`, `permutations` and
  `generator`.
- `-recovery.test.mjs` checks restart, guards, observers, server and view
  comparisons. `-transport.test.mjs` checks frames, coverage and complete
  views through `replay.mjs`, which also re-exports `decode` and `statusOf`.
- `-driver.test.mjs` exercises both entry points, the scripted server, the
  shared guard and the deadline in `until`. A fake repository drives the
  initial, replace and rescan scenarios through `replay`.
- `-integration.test.mjs` alone requires `METADATA_PROBE_DIR`. It runs both
  commands and `packages.test.mjs` in child processes. These exercise the
  loader, pins, capture, wire drivers and fixture patches against real
  packages, alongside the replay, recovery and observer checks.

### The Flock write clock probe

`docs/flock-protocol/probes/local-write-clock.mjs` records which clock
`@loro-dev/flock-wasm` 0.5.0 gives a local write, for the
[local write clock](flock-protocol/data-model.md#local-write-clock) section.
Its output is `results-local-write-clock.json`, beside it. The entry point
runs the cases and prints the results; its modules are in
`local-write-clock/`: `rule.mjs` states the allocation rule without loading
the package, `harness.mjs` controls the wall clock and records each write,
the `cases-*.mjs` files define the cases, `replay.mjs` runs a seeded
history, and `report.mjs` counts the summary, sets the exit status and lays
out the results file. Biome formats and lints them all.

The probe is black-box by design. The package is published under
`AGPL-3.0-only`, and the documents describe its behaviour for an independent
implementation, so the probe calls only the published entry point, passes only
public arguments and reads only public outputs. Keep it that way: do not read,
copy or translate the package's implementation when changing the probe or the
documents that cite it, and do not add the package to this repository's
dependencies.

Run it from a scratch project outside this repository. npm checks the tarball
against the registry's integrity value, and `--ignore-scripts` stops the
package running anything on installation:

```sh
mkdir /tmp/flock-probe && cd /tmp/flock-probe && npm init -y
npm install --ignore-scripts --save-exact @loro-dev/flock-wasm@0.5.0
node /path/to/lody-docs/docs/flock-protocol/probes/local-write-clock.mjs \
  > results-local-write-clock.json
```

The probe resolves the package from the working directory and refuses any
other version. It replaces `Date.now()` before loading the package, runs each
case on fresh replicas, and reopens saved replicas in a child process. It also
states the allocation rule independently, in `predictWrite`, and compares every
recorded clock with it. The exit status is 1 if any write or any step of the
replay disagrees, or if another recorded expectation does not hold (a step
with `holds`, such as the refusal of a timestamp that is not finite), and 2 if
the run itself fails, for example because the
package is missing or is another version. A write that stores an entry and
then throws counts as a disagreement. Two runs produce identical files, apart
from the Node.js version when that differs.

When a case is added or changed, run the probe, replace the result file with
the new output, and update the rows of the
[Flock evidence index](flock-protocol/evidence.md#local-write-clock) that cite
the affected cases.

`make test` covers the parts of the probe that need no package. The rule
module never loads `@loro-dev/flock-wasm`, so
`tests/flock-local-write-clock-rule.test.mjs` tests it on the worked cases of
the data model, and `tests/flock-local-write-clock-properties.test.mjs` checks
its properties over seeded random replicas and writes, drawn by
`tests/flock-local-write-clock-helpers.mjs`. The properties use a seeded
generator, not a property-testing library, because the repository's package
manifest is kept to its documentation tooling.
`tests/flock-local-write-clock-results.test.mjs` checks that the summary in
the committed results follows from the recorded cases, and that each recorded
write is consistent with the rule.

`tests/flock-local-write-clock-probe.test.mjs` runs the probe's own code
against a stand-in replica from `tests/flock-local-write-clock-fake.mjs`, which
allocates clocks by the rule module and can be given a fault. It checks that
the harness records agreement for a stand-in that follows the rule and
disagreement for one that stores a wrong counter or throws after storing; that
the replay repeats exactly for one seed and reports a faulty stand-in; that
the summary and exit status follow from the recorded steps; and that the entry
point exits with status 2 when it finds the wrong package version. These tests
cannot show what the package does; only a probe run can.

### The Flock version summaries probe

`docs/flock-protocol/probes/version-summaries.mjs` records what `version()`
and `inclusiveVersion()` of `@loro-dev/flock-wasm` 0.5.0 report, and what
`exportJson(from)` selects, for the
[version summaries](flock-protocol/data-model.md#version-summaries) section.
Its output is `results-version-summaries.json`, beside it. Its modules are in
`version-summaries/`: `rule.mjs` states both summaries and the export
selection without loading the package, `examples.mjs` holds the worked
examples of the data model and plays them, `comparison.mjs` runs a seeded
randomized comparison of an implementation with the rule module, and
`report.mjs` counts the summary and sets the exit status.

It is black-box in the same way as the write clock probe, and the same rules
apply to changing it. Run it from the same kind of scratch project:

```sh
node /path/to/lody-docs/docs/flock-protocol/probes/version-summaries.mjs \
  > results-version-summaries.json
```

The exit status is 1 if any step of an example differs from the vectors or
the winner of the key that the data model documents, or any state or export
of the comparison differs from the rule module, and 2 if the run itself
fails. Two runs produce identical
files, apart from the Node.js version when that differs. When an example in
the data model changes, change `examples.mjs` to match, run the probe, and
replace the result file.

The probe covers the worked examples and the randomized comparison only. The
other rows of the
[version summaries evidence](flock-protocol/evidence.md#version-summaries)
give the public calls and inputs of probes that are not committed.

`make test` covers the parts that need no package.
`tests/flock-version-summaries-rule.test.mjs` tests the rule module on the
worked examples and checks its properties over seeded random histories.
`tests/flock-version-summaries-probe.test.mjs` plays the examples and the
comparison against a stand-in replica from
`tests/flock-version-summaries-fake.mjs`, which can be given a fault: it
checks that a stand-in that follows the rules agrees, that each fault is
reported, that the summary of the committed results follows from the steps
they record, and that the entry point exits with status 2 when the package is
missing. These tests cannot show what the package does; only a probe run can.

## 6. The evidence indexes

The architecture and Loro sets each have an evidence index whose rows give a
file, a line range, and the _decisive text_ that the cited lines contain.
`scripts/check_evidence.py` reads those tables and confirms that every row
marked "Checked" still holds against the Lody checkout. It uses the same
checkout as the generator; see [section 4](#4-the-cloud-api-reference).

When adding a citation to either set, add its row to the index with the
decisive text copied exactly from one line of the source, and run
`make evidence-check`. When moving the pin to a newer Lody commit, expect this
gate to fail wherever the cited code has moved: each failure names the row to
revisit.

The Flock and RPC evidence indexes predate this checker and are not covered by
it. Rows of the Flock index marked Observed cite cases in a probe result file,
or give the public calls and inputs of a probe that is not committed, instead
of Lody source lines.

## 7. Document conventions

These rules are normative for every document.

- Follow the documentation style guide: British English with Oxford spelling,
  sentence-case headings, prose wrapped at 80 columns, a caption under every
  table and diagram, and a description before every Mermaid diagram.
- State the Lody commit that a claim was read from. Every set currently
  describes the same commit; do not mix commits within a set.
- Cite the source for each claim, using the mechanism the set already uses:
  an evidence index row in the architecture, Loro, Flock, and RPC sets, and
  `x-source` provenance in the cloud set.
- Separate what the source does from inference, intent, and recommendation,
  and label each.
- Keep each set within its boundary and link to the neighbouring set instead
  of restating it.

The style guide is a copy of the
[upstream guide](https://github.com/leynos/agent-helper-scripts/blob/991af8457b0d7ccda90ad3da11f93f5f155da822/documentation-library/documentation-style-guide.md)
at the linked commit. Refresh it from upstream instead of editing it here.

Two conventions of the sets that cite evidence sit alongside the style guide
and are deliberate:

- Evidence and literature citations are inline links to stable anchors, such
  as `E-S5` and `[1]`, because many documents cite the same row. Numeric
  footnotes are used only for incidental notes.
- Quoted material keeps its original spelling. This covers identifiers, test
  titles, and text quoted from the Lody source or from upstream packages.

The generated cloud API references follow the same rules. The generator wraps
their prose and captions their tables, so a style change to those files belongs
in `scripts/generate-cloud-api.mjs`. Type listings and descriptions copied from
the Lody source keep their original wording.

Spelling is not gated in this repository. Check a change against the Oxford
spelling policy with `typos` and the configuration published beside the
upstream style guide.

## 8. Adding or changing a document

1. Put the document in the right place; see
   [where new material belongs](repository-layout.md#where-new-material-belongs).
2. Add it to the set's `README.md` and to [the contents](contents.md), each
   with a line on why a reader would open it.
3. If the change alters the tree, update the
   [repository layout](repository-layout.md).
4. Run `make all`.
