# Spore Playground

Visitors can edit and run the example at `/playground/` or `/zh/playground/` without installing a toolchain. Only these pages load the editor and WebAssembly module.

## Build and verify

Contributors building the main site need Rust 1.95 or later with the `wasm32-unknown-unknown` standard library. From the workspace root, run

```sh
rustup target add wasm32-unknown-unknown
pnpm install --frozen-lockfile
pnpm build:www
pnpm dev:www
```

The build compiles the parser, type checker and interpreter from the Spore release pinned in `Cargo.toml` and `Cargo.lock`. GitHub Actions and Workers Builds use Rust 1.95.0. On Linux Workers Builds images without rustup, the build script verifies the archived installer against the pinned digest and uses a temporary toolchain. Local builds never install Rust.

When updating the compiler, update all three crate revisions together and regenerate the lockfile. Keep the release in `src/data/release.mjs` in sync. `pnpm build:www` checks the exact asset that Astro emits, including the failure of the original policy, the fixed proof, independent programs and both localized routes. `pnpm check:www` also checks channel normalization and the collector without sending any events.

## Execution model

The checkout takes integer fen. The first run interprets the example and the two tests. A second pass checks the two narrower proofs. If those pass, the last check adds the independent rule for the whole bill. This order keeps the actual bill visible if a proof fails. A failed `refl` can mean that a different proof is needed. Passing covers the encoded rule for integer inputs, with no claims about other checkout policies.

Only the `free` function is editable during the challenge. The download contains the entire exercise including the policy. Before a repair, checking that file will fail by design. The sandbox accepts a complete file and runs `main` and nullary Boolean `test_` functions. Use **Check only** on files without a runnable entry.

The compiler runs inside a dedicated browser worker with no host imports. Each file evaluation gets new linear memory capped at 128 MiB. Editor input is capped at 32 KiB per run. The UI terminates jobs after five seconds of computation or thirty seconds loading the module. Switching documents or editing cancels an unfinished job.

## Promotion links

Use `pnpm playground:report --links organic` to print the Chinese links for all supported channels. Substitute `paid` for paid placements or `partner` for collaborations. The standard campaign is `shipping_v1`. The collector also accepts `intro` for introduction pieces. Keep the same parameters for an English link at `/playground/`.

The browser normalizes tagged links and known referrers to a closed vocabulary. A tagged or referred landing can carry across the main site for 30 minutes in the same tab. A newer campaign takes precedence. Missing sources are grouped under `direct` and unrecognized sources under `other`.

## Reading the report

The production Worker sends aggregate event dimensions to the `spore_playground` Analytics Engine dataset on the first accepted event. Preview hosts, local builds, Do Not Track and Global Privacy Control skip tracking. No source code, output, diagnostic, raw URL or user ID is part of the event. The visitor's browser keeps the event flags locally. Clearing storage, changing tabs, blocking requests and sampled data all affect counts.

With `CLOUDFLARE_ACCOUNT_ID` and an account analytics read token in `CLOUDFLARE_API_TOKEN` set only in your local shell, run `pnpm playground:report`. To inspect the query without credentials run `pnpm playground:report --sql`. To format an exported Analytics Engine JSON response use `pnpm playground:report --stdin < results.json`. Credentials are never needed by the site build or the visitor.

The report groups the last 30 calendar days in UTC+8 by channel, medium and campaign. It sums `_sample_interval` to estimate event counts. Each step is counted at most once per tab, campaign and day when session storage is available. There is no cross-device identity or attribution of individual customers.

| Step | Interpretation |
| --- | --- |
| `open`, `ready`, `engine_error` | Entered the playground, got a compiler result, or could not load the compiler |
| `edit`, `run` | Changed the challenge beyond comments or spacing, then explicitly ran edited code and got a bill |
| `verified`, `guided` | First complete proof for the edited challenge, split by whether the reference solution was inserted |
| `custom` | Explicitly ran a modified sandbox program with no failed tests |
| `follow`, `return_7d` | Opted in after an independent solution, then successfully ran edited sandbox code on a later day within seven days |
| `download`, `install` | Requested the file or clicked through to installation instructions |

The second table only includes opt-in cohorts with seven complete following days. The original source, medium, campaign and completion day are stored locally for this purpose. The reader can revoke consent. A counted return clears the record and stale records are discarded on the next visit. Report conversion as an estimate of browser activity. A click alone cannot establish an installation, a unique new user, or an incremental effect of paid promotion.
