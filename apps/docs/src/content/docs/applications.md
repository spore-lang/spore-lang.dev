---
title: Build an application
description: Create a Unix project, run scripts, manage dependencies and tools, and reuse native builds across checkouts.
sidebar:
  order: 2
---

## Create a Unix project

[Install Spore](/getting-started/) and run `spore --version`. This guide pairs `0.0.1-alpha.6` with `basic-cli` `0.0.1-alpha.4`. If your compiler is newer, use its template and matching examples rather than copying older platform pins. You’ll need Git and network access for the first fetch.

```bash
spore new hello-app
spore fetch hello-app
spore check hello-app
spore test hello-app
spore run hello-app
```

The last command prints `Hello, Spore!`. In `hello-app/src/main.sp`, replace `"Hello, Spore!\n"` with `""` and run `spore test hello-app` again. `test_greeting` fails even though the program still type-checks.

`check`, `test` and `run` default to the current project. Neither checking nor testing needs a host. `test` runs pure `fn test_*() -> Bool` functions in the application or selected file, not `main`. No tests, an invalid signature or a `false` result all fail the command.

Restore the greeting and compare the execution modes:

```bash
spore test --native hello-app
spore run --interpret hello-app
spore build hello-app
./target/hello-app
```

- `test` interprets by default. `--native` compiles the suite into one executable. Each test gets a fresh runtime without platform bindings. Compilation counts toward total time.
- `run` defaults to native code. If caching is off or unavailable, it uses a temporary executable. A failed build never switches to the interpreter.
- `build` checks the entry, proofs and host interface without running the app. It writes `target/<name>` in the working directory unless you specify `-o`. It can replace a recognized Spore executable, not an unrelated file.

The installed CLI includes the runtime. You don’t need Rust or a separate linker. The [native size limit](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/applications.md#build-machine-code) is 32 MiB for the header, code and constants combined, including for native tests. On macOS, `/usr/bin/codesign` provides ad hoc signing, not distribution signing or notarization.

## Manage dependencies and the lockfile

The template selects [basic-cli](https://github.com/spore-lang/basic-cli) as a direct dependency and includes `spore.lock`. `fetch` restores the pinned sources without consulting the registry index. After that, `check`, `test`, `run` and `build` verify local sources offline.

```bash
spore search cli --json
spore why basic-cli hello-app
spore sync --dry-run --json hello-app
spore sync --locked hello-app
```

`search` shows versions and source pins without downloading packages. `why` explains the locked selection offline. Run the following commands inside the project or append its path:

| Goal | Command |
| --- | --- |
| Add or remove a direct dependency | `spore add NAME[@REQUIREMENT]` or `spore remove NAME`. Transitive dependencies stay locked if still needed. |
| Reconcile hand edits to `spore.toml` | `spore sync` restores sources and prefers compatible pins. Commit the manifest and lock together. |
| Restore a reviewed graph in CI | `spore sync --locked` or `spore fetch --locked` can download missing sources but won’t change the lock or read the index. |
| Upgrade compatible versions | Preview with `spore update --dry-run`, then apply with `spore update`. To move an exact pin like the template’s platform, change the requirement first and keep the old lock. |

Both `sync` and `update` accept `--dry-run --json`. Previews can read the index but don’t edit the project or download sources. A requirement change alone can yield `lock_changed: true` with no version changes.

For unpublished code, use [local paths or pinned Git sources](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/platform/README.md#package-sources).

[Trusted publication](https://github.com/spore-lang/spore/blob/main/examples/platform/README.md#trusted-publication) requires a registry that supports GitHub Actions OIDC. The alpha.6 CLI predates this workflow. For this step, build Spore from `main`.

Commit your changes and run `spore publish --dry-run` to preview the release. Push the matching tag to trigger the registered GitHub Actions workflow. It uses OIDC to submit the release. Check `spore publish --status` to confirm that the registry has indexed the version.

## Run a script

In the directory containing `grow.sp` from the first tutorial, use `spore run --script grow.sp`. A plain file needs no manifest and the standalone binary has no host capabilities. If you left a hole in `grow`, get its ID with `spore check --json grow.sp`. Substitute it for `ID` in `spore check-fill grow.sp --hole ID --expr 'n + 1'` to check a candidate without editing the file.

For arguments and I/O, see [argc.sp](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/scripts/argc.sp). Run the remaining examples from the root of the matching release:

```bash
git clone --depth 1 --branch v0.0.1-alpha.6 https://github.com/spore-lang/spore.git spore-examples
cd spore-examples
spore fetch --locked --script examples/scripts/argc.sp
spore check examples/scripts/argc.sp
spore test examples/scripts/argc.sp
spore run --script examples/scripts/argc.sp status --json  # 2
spx examples/scripts/argc.sp --help                       # 1
spore build examples/scripts/argc.sp -o target/argc
```

The script starts with commented TOML before any import or declaration:

```spore
#!/usr/bin/env -S spore run --script
# /// script
# requires-spore = ">=0.0.1-alpha.1"
# platform = "basic-cli"
#
# [dependencies]
# basic-cli = "=0.0.1-alpha.4"
# ///
```

The CLI recognizes the [script header](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/schemas/spore-script.schema.json) automatically. It also accepts `entry` (default `main`) and `platform-packages`. As in `[package]`, `requires-spore` checks the installed version without installing a compiler. Paths and sibling imports resolve beside the script, independently of any surrounding project. After editing registry dependencies, run `spore sync --script FILE.sp` and commit `FILE.sp.lock` with the script.

Use `--script` to isolate a plain file or pass **everything** after the path to the program, even `--` and `--allow-*`. Put [host grants](/platforms/) before the path. Metadata can’t grant permissions. Only run `./examples/scripts/argc.sp --help` directly if you trust the command and options in its first line.

## Install a tool without adding a dependency

Check the dependencies first. The indexed `semver@0.0.1-alpha.2` uses an older platform and needs Spore alpha.5. On alpha.6, run the [updated tool](https://github.com/spore-lang/spore/tree/v0.0.1-alpha.6/examples/semver) from the release checkout above:

```bash
spore search semver --json
spore fetch --locked examples/semver
spx ./examples/semver compare 1.0.0 2.0.0  # less
spx ./examples/semver validate 1.0.0       # valid
```

For a compatible registry tool, run `spore install NAME`, then `spx NAME`.

- `install` fetches, verifies and builds without running or editing your project or `PATH`. Repeat to update the offline default. It prefers the newest active stable release, then prereleases. `spore install NAME@VERSION` prepares an exact version without changing the default.
- `spx NAME` runs offline. It never searches for a local program. `spx --fetch NAME` downloads **and runs** the tool. Put grants before the target. `spx --help` describes the runner, while `spx NAME --help` forwards the flag. The version and commit go to stderr. The tool owns stdout and the exit status.
- `spore uninstall NAME` removes all prepared versions offline, leaving shared caches intact. Append `@VERSION` to remove one. Removing the default clears it until you select another with `install`.

Try [four applications together](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/applications.md) to check versions, validate UTF-8 and run parallel jobs.

## Configure local caches

On Unix, Spore caches warning-free checks and native builds under `~/.cache/spore` by default. To keep only checks, put this in `~/.config/spore/config.toml`:

```toml
[cache]
enabled = ["check"]
```

Use `["native"]` for builds only, `["check", "native"]` for both or `[]` for neither. Omit `enabled` for all available caches. `spore` and `sporec` read the user file once per process. Neither the project nor `SPORE_HOME` (package storage) supplies cache settings.

In `[cache]`, `report = true` traces hits and misses to stderr, `read-only = true` prevents writes and age updates, and `salt = "ci"` isolates keys. Set `dir` to a trusted absolute path outside the checkout. Keep both subdirectories private to your account. Spore checks ownership and permissions, but checksums can’t protect you from an untrusted writer.

`SPORE_CACHE` replaces the list for one command. Use comma-separated names, `all` or `off`. `SPORE_CACHE_DIR` overrides only the directory.

```bash
SPORE_CACHE=check,native spore cache stats
SPORE_CACHE=off spore check examples/exprc.sp
SPORE_CACHE=check SPORE_CACHE_DIR="$HOME/.cache/spore-ci" spore check examples/exprc.sp
spore cache gc --dry-run
```

### Share builds across checkouts

Spore resolves inputs on each invocation. Reuse requires the same toolchain, ordered module names, exact sources, entry, manifests and locked dependencies. Even an edit to an erased proof invalidates a hit.

- Native `run`, `build` and `x` also check the provider interface and grant rules. `run` launches the verified file. `build` writes an independent copy. Runtime permissions and results are never cached. `test` and `run --interpret` always check sources.
- `spore check`, `spore watch` and `sporec check` can reuse successful checks in the current output format. Errors and warnings are regenerated. Use `spore check --verbose` for a full check.

`spore cache stats` reports JSON. Top-level usage covers native builds (512 MiB by default, adjustable with `native-bytes`). Writes and `spore cache gc` remove older entries first and skip running executables, so usage can temporarily exceed the budget. The separate `check` store holds up to 128 fingerprints per first byte, with a 1 MiB total payload limit.

## Explore the CLI offline

`sp` is short for `spore`. Use `sp c`, `sp t`, `sp r` and `sp b` to check, test, run and build. `spx` and `sporex` mean `spore x`. `spc` starts `sporec`. Keep the shortcuts with their companion binaries.

`spore doc -f json` lists the [bundled API](/reference/) and deprecations. Add `-l zh-Hans` for Simplified Chinese. `builtin` loads automatically. Import `numeric` for fixed-width integers and floating-point numbers. Import `os` for byte paths and directories or `task` for tasks and cleanup. Keep the experimental library with its compiler release.

## Call a scalar function from another program

Build native applications with `spore build` and use a [platform](/platforms/) for I/O. To call a single pure function from another program, try the experimental `sporec` commands below. They support first-order computations over `Int`, `Bool` and `Unit` with checked signed 64-bit arithmetic.

- [`sporec build --object`](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/applications.md#export-a-scalar-function-to-c) writes machine code directly to a native object file. A C program can link to it and call `spore_main` using the C ABI.
- [`sporec build --wasm`](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/applications.md#export-a-scalar-function-to-webassembly) exports the function as a WebAssembly module. Use [`--wasm-batch`](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/applications.md#process-columns-of-inputs-in-webassembly) to pass columns of inputs.

These scalar exports have no access to platform I/O.
