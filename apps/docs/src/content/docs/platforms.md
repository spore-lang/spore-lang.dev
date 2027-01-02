---
title: Build a platform
description: Run a console platform, audit an external function and bind a Spore provider to standard output.
sidebar:
  order: 3
---

The application chooses a platform in `spore.toml`. The platform defines what the app can call and how the host starts it. The launcher chooses a provider to implement the operations and decides which permissions to grant.

## Run the console example

[Install Spore](/getting-started/) and open the matching examples. If you already have the checkout from [Build an application](/applications/), start at its root and skip the first two commands. The console and write-cli examples use local paths, so neither needs a registry fetch.

```bash
git clone --depth 1 --branch v0.0.1-alpha.6 https://github.com/spore-lang/spore.git spore-examples
cd spore-examples
spore check examples/platform
spore audit examples/platform
spore run examples/platform/spore.toml -- hello
```

The program prints `hello` without a newline. Replace `hello` with `--help`: it prints the literal argument. With no user argument or more than one, it exits with status 2.

Follow the call through three parts of the [console project](https://github.com/spore-lang/spore/tree/v0.0.1-alpha.6/examples/platform):

1. The **application** selects one direct platform dependency and an entry in `spore.toml`. The [entry module](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/platform/src/main.sp) imports `cli`. Its `main` function receives the package name followed by user arguments and returns `cli.Exit`.
2. The **platform** exposes `cli` but keeps the host module `native` private. The pure [connect adapter](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/platform/console/src/bridge.sp) takes `main` and returns a record with `run: () ~> Int`. Only calling `run` reads arguments, invokes the app and translates its exit value.
3. The **host** supplies the operations and calls `run`. Here the launcher binds `argv` and `stdout_write` to its built-in `spore-console-v1` provider. The audit lists `stdout.write` for the reachable write operation and marks both functions as implicit externals because the private signatures omit `extern`.

An application can’t import `native` through `cli` or gain access by copying the module. A platform-specific library needs the same direct platform dependency and selection, and the app must list the library in `[project].platform-packages`. If a callback suffices, pass just that function instead.

## Bind a provider written in Spore

In [write-cli](https://github.com/spore-lang/spore/tree/v0.0.1-alpha.6/examples/write-cli), the application calls `cli.write`. The platform’s private `native.sp` declares the operation without an implementation:

```spore
pub extern fn write(text: Str) ~> Bool;
```

Compare the audits before and after selecting the provider. From the checkout root:

```bash
cd examples/write-cli
spore check app
spore audit app
spore check app --host host.toml
spore audit app --host host.toml --json
```

The first audit reports one unresolved binding. The app type-checks, but it can’t run. In the JSON report, `unresolved` is now `0`. Follow `write-cli::native.write` to `provider.provide.write`, then to `stdout.write_some`. The required capability is `stdout.write`.

`spore audit PATH` inspects a file, script or project without executing the app or provider. Declared counts include unused axioms and externals. `logical` follows typed dependencies, including erased proofs. `runtime` tracks operations the entry might need. These paths don’t predict which calls will happen or prove that the host behaves correctly.

### Match the platform and provider

The [platform manifest](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/write-cli/platform/spore.toml) names the contract, adapter, host module and target:

```toml
[platform]
contract-module = "bridge"
adapter-function = "connect"
host-module = "native"
exposes = ["cli"]
target = "write-cli-v1"
```

The launcher, not the app, selects [host.toml](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/write-cli/host.toml). Paths resolve relative to this file. Review it and [provider.sp](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/write-cli/provider.sp) before running:

```toml
[provider]
platform = { path = "platform" }
target = "write-cli-v1"
source = "provider.sp"
factory = "provide"

[provider.inputs.out]
write_some = "stdout.write_some"
```

The platform source and target must match. Spore derives `ports.Provider` from the checked host signatures. The pure `provide` factory returns this record. Every field must match, even if the app never calls it. The provider can import `ports` and the standard library, not the application, platform or private host module.

The profile supports one provider file, a `run: () ~> Int` export and a stdout callback. It can’t request files, processes or terminal input. The provider encodes UTF-8 and retries partial writes. If a later write fails, some bytes may already be visible.

```bash
spore run app --host host.toml --interpret
spore run app --host host.toml
spore build app --host host.toml --output hello
./hello
cd ../..
```

All three launches print `Hi, 孢子!` followed by a newline. The executable embeds the provider and doesn’t read `host.toml` at launch.

Try changing only the return type of `write` in `examples/write-cli/platform/src/native.sp` from `Bool` to `Int`. Run `spore check examples/write-cli/app` again. The public `cli.write` still promises `Bool`, so you can catch the mismatch without binding a host. Restore `Bool` afterward.

## Grant only the I/O an application needs

The Unix `basic-cli` platform used by `spore new` has a different interface. It provides arguments, console output and cancellable delays by default. To let the [UTF-8 checker](https://github.com/spore-lang/spore/tree/v0.0.1-alpha.6/examples/utf8check) read one file, run from the checkout root:

```bash
spore fetch --locked examples/utf8check
spore run --allow-argv-read examples/utf8check -- README.md
```

- `--allow-argv-read` permits literal path arguments and `-` for stdin. Normal symlink resolution applies. This isn’t a directory sandbox.
- `--allow-output-file` lets the caller supply `--output-file PATH --` before the app arguments to [save stdout on success](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/platform/README.md#save-stdout-on-success) to a new file.
- `--allow-terminal` permits reading a submitted line from `/dev/tty`, not redirected stdin.
- With `--allow-argv-exec '1,:::'`, the launcher skips [Sprout’s](https://github.com/spore-lang/spore/tree/v0.0.1-alpha.6/examples/sprout) timeout argument and splits the rest at `:::`. Each command must use an absolute path and can run once with the specified arguments. Only grant this for trusted arguments. Child processes aren’t sandboxed.

Grants apply to the whole instance. A built executable applies the selected rules to each launch’s arguments. A manifest can’t grant access or load a native plugin. The separate `--allow-file-read` flag is for a [standalone directory example](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/README.md#read-directory-metadata), not platform projects.

## Implement a different host protocol

For other targets, use the [Rust embedding API](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/platform/README.md#supply-an-event-driven-host). Load the checked project, verify the platform origin and link typed callbacks and exports. Each instance owns its state and accepts one active export call at a time.

- The [event loop](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/crates/sporec-driver/examples/platform_events.rs) resumes a suspended call with its wake token and a typed reply. The host must eventually answer, including confirming cancellation.
- The [buffer and clock](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/platform/README.md#combine-a-buffer-service-and-a-clock) reuse a slot. The host checks each handle’s generation so the old handle still returns `StaleHandle`.
- The [Unix batch host](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/batch/README.md) combines child processes with CPU work and waits for cancelled workers before reporting completion.

For the kernel rules behind `extern fn`, `HostHandle`, and the `~>` boundary, see [HostHandle and extern fn](/runtime-primitives/host-handle-and-extern/) and [Runtime primitives (~>)](/runtime-primitives/). For how Spore's Platform and host ABI model compares with Roc, see [Architecture comparisons with Roc and other languages](/runtime-primitives/design-comparisons/).
