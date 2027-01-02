---
title: Architecture comparisons with Roc and other languages
description: Compare Spore's ~> runtime boundary, stackless pure-data Task async, deterministic RC memory, Platform architecture, and C ABI SDK direction against Roc, Rust, Go, algebraic-effect languages, and dependent proof assistants.
sidebar:
  label: Comparisons & Roc
  order: 6
---

Spore combines four architectural choices that rarely appear together:

- A two-point static `Purity` boundary (`->` vs. `~>`) with embedded dependent types and cubical proofs.
- Stackless pure inductive `Task` and `Machine` descriptions executed by a shared scheduler.
- Deterministic reference-counted memory without a tracing garbage collector.
- Capability-audited Platforms built around a closed host boundary.

For side-by-side source code examples comparing Spore against Rust, Roc, Koka, Rattle, Bend, F*, MoonBit, Agda, and Lean 4, visit the [language comparisons index](https://spore-lang.dev/compare/). For the difference between overlapping I/O and splitting a pure computation across CPU cores or a GPU, see [parallel computing in Bend and Spore](https://spore-lang.dev/compare/bend/).

This page compares the underlying runtime, concurrency, Platform, and host ABI architecture—with special focus on [Roc](https://github.com/roc-lang/roc), whose Platform model directly influenced Spore.

## Overview across language families

The table below contrasts how six language designs handle purity, async suspension, memory management, and host boundaries:

| Language / family | Effect & purity boundary | Coroutine / async model | Memory management | Host & FFI boundary |
| --- | --- | --- | --- | --- |
| **Spore** | Two-point `Purity` lattice (`->`, `~>`, `-[p]->`) with total `->` (`S-termination`) | Stackless pure inductive `Task` tree (`task { ... }` / `await`) + `Machine` + shared runtime scheduler | Deterministic RC + `RC == 1` COW + acyclic `Ref[A]` + SCC blocks for `cyclic type` / `rec` | Closed host data channel (`pub extern fn`), generation-checked `HostHandle`, `spore audit` |
| **Roc** | Platform-defined effects (`!`), total/pure functions without explicit proof terms | Scheduled by each Platform host rather than one language-wide `Task` tree | Reference counting + `RC == 1` opportunistic COW; host supplies `roc_alloc` / `roc_dealloc` | C ABI `RocOps` context, shared `RocStr`/`RocList` layouts, `roc glue`, surgical linker |
| **Rust** | Ownership, lifetimes, and unsafe boundaries rather than pure-vs-effect function arrows | Compiler-generated flat `Future` state machines (`async fn`, stackless, multi-executor) | Compile-time ownership and affine borrowing (deterministic drops, zero GC) | Direct C ABI (`extern "C"`), arbitrary pointers inside `unsafe`, no capability audit graph |
| **Go (and stackful runtimes)** | Side effects allowed everywhere; no type-level pure subset | Stackful green threads (`go` / goroutines) with growable stacks and preemption | Concurrent tracing garbage collector | Runtime-managed C FFI bridge with stack/scheduler coordination overhead and GC pinning rules |
| **Algebraic effects (Blood / Koka / OCaml 5)** | Extensible effect rows and polymorphic handler signatures | Delimited continuations (one-shot or multi-shot handlers) | GC (OCaml 5), Perceus RC (Koka), or generational references (Blood) | Effects handled by libraries or runtime primitives; multi-shot handlers complicate cleanup proofs |
| **Dependent proof assistants (Lean 4 / Idris 2 / F*)** | `IO` / `Eff` monads or verified pure extracts (`F*` Steel/Low*) | Effect monads, callbacks, or extracted imperative C (`KaRaMeL` in `F*`) | Reference counting (Lean 4), QTT / runtime-specific (Idris 2), or extraction-defined | Direct foreign functions marked opaque/trusted at FFI declarations |

Each peer family optimizes for a different priority:

- **Versus Rust**: Rust compiles `async fn` into zero-allocation inline state machines and allows unrestricted C struct FFI inside `unsafe`, giving maximum low-level control. Spore gives up arbitrary pointers and inline `async` state-machine ergonomics so pure code remains total, equational (`refl` / `~~`), and verifiable without `unsafe` memory hazards.
- **Versus Go and stackful runtimes**: Stackful goroutines let any deeply nested helper suspend without syntax changes and avoid function coloring completely. Spore stays stackless so every suspension point is visible in `Task` data, cancellation and `Bracket` release never hold an opaque stack hostage, and no tracing GC is needed.
- **Versus algebraic-effect languages (Blood, Koka, OCaml 5)**: Extensible effect handlers let callers intercept and mock fine-grained operations mid-stack. Spore intentionally rejects built-in algebraic effect handlers and general continuations (`S-purity`) because keeping only `Pure` vs. `Runtime` prevents arbitrary handler interception from invalidating `Task` cancellation/cleanup guarantees (`Cleanup`) and keeps the runtime executor minimal.
- **Versus Lean 4, Idris 2, and F***: Lean 4 and Idris 2 prioritize theorem proving and tactic ecosystems, while `F*` pairs SMT-backed verification with C/Rust extraction. Spore brings dependent types and cubical paths into a standalone Platform-hosted systems language with a built-in native backend (`Cranelift`), structured concurrency scheduler, and launcher capability auditing.

## Spore vs. Roc at the language and runtime level

Spore and [Roc](https://www.roc-lang.org/docs/stable/langref/platforms/) share core convictions: applications should be separated from OS I/O by a Platform, memory should reclaim deterministically via reference counting and in-place copy-on-write without a tracing GC, and developers should get fast native executables without manually driving a system linker. Beyond those shared goals, the two languages diverge in four areas:

1. **Type system and embedded proofs**: Roc uses Hindley-Milner inference with structural records, tag unions, and abilities designed for ergonomic application code. Spore includes universe-polymorphic dependent types (`Type@<u>`), `when` refinements, propositional `Id` (`~=`), cubical `Path` (`~~`), and four hard isolation rules in [`S-purity`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-purity) that exclude `~>`, `Ref[A]`, and `HostHandle` from Kan transport and function extensionality.
2. **Purity and termination contract**: Roc marks effectful functions with `!` and leaves termination unchecked at the type level. Spore's `Purity` lattice orders `Pure <= Runtime` with `[p: Purity]` polymorphism, enforces termination on every `->` function ([`S-termination`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-termination)), and keeps `~>` bodies out of compile-time reduction.
3. **Mutable state and cyclic data**: Both languages optimize pure immutable values with `RC == 1` in-place updates. Rather than routing all mutable state through Platform host effects, Spore splits mutability and graphs explicitly: bulk byte buffers stay pure via copy-on-write `ByteArray` (`->`), shared in-process mutation lives inside statically acyclic `Ref[A]` (`~>`), and immutable cyclic graphs use `cyclic type` + `rec { ... }` reclaimed as strongly connected component (SCC) blocks.
4. **Async scheduling and resource cleanup**: In Roc, each Platform decides whether I/O is blocking, callback-driven, or concurrent, and defines its own cancellation behavior. Spore builds one standard inductive vocabulary (`Task[Req, Reply, A]`, `Cleanup[Req, Reply]`, and `Machine[S, Event, Cmd]`) executed by one shared stackless scheduler (`task.run`, `Driver`, and `Ticket`) so [`S-task`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-task) and [`D-task`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#d-task) guarantee atomic `Bracket` cleanup (`CancelOutcome.AlreadyCompleted`) and scoped `Race`/`All` cancellation uniformly across hosts.

## Spore Platform vs. Roc Platform and host C ABI

The deepest architectural contrast sits right on the Platform boundary:

| Dimension | Roc Platform & Host | Spore Platform & Host |
| --- | --- | --- |
| **Platform contract** | Header declares `provides { main_for_host! }` and platform effect modules exposed to apps | `spore.toml` declares `contract-module`, `adapter-function` (`connect`), `host-module`, `exposes`, and `target` |
| **Host callback mechanism** | Evolved from global linker symbols (`roc_fx_*`) to a host-supplied `RocOps` context struct (`env` + `hosted_fns` table) | Private host module declares monomorphic `pub extern fn ... ~>` signatures linked and validated against `CheckedImage` (`Operations` + `Exports`) |
| **Allocator ownership** | **Host-owned**: host implements `roc_alloc`, `roc_realloc`, and `roc_dealloc` inside `RocOps` (enabling custom arenas or request pools) | **Runtime-owned**: Spore's compiler/runtime owns RC/COW memory allocation; host keeps its own native memory cleanly outside `Value` |
| **Data crossing the boundary** | **Transparent C ABI layouts**: `RocStr`, `RocList`, records, and tag unions share exact memory layouts across FFI via `roc_std` and `roc glue` | **Closed data channel**: internal `Value` and RC headers remain private; only `Abi` / `DataValue` types cross (`Unit`, `Bool`, `Int`, `Str`, `List[Str]`, `List[Byte]`, `HostHandle`, `HandleResult[A]`) |
| **Resource lifetime safety** | Enforced by host implementation discipline (opaque pointers or IDs designed by each platform author) | Protocol-enforced: `HostHandle` cannot be constructed in Spore, and host calls accepting handles must return `HandleResult[A]` (`Ok` or `StaleHandle`) backed by generation/lease checks |
| **Fast native linking** | Surgical Linker patches compiled Roc machine code directly into precompiled platform host binaries | Prelinked managed runtime `TEMPLATES` install compiled code/data into reserved slots, removing system linker requirements for normal builds |
| **Capability audit & Spore hosts** | No built-in launcher audit graph separating logical proofs from runtime I/O permissions | `spore audit` traces `logical` vs. `runtime` external reachability; launchers enforce per-instance grants (`--allow-argv-read`, `--allow-output-file`), and `provider.sp` allows pure Spore host adapters |

### Why Spore does not copy Roc's raw C RC layout

Exposing `RocStr`, `RocList`, and user ADT memory layouts over the C ABI gives Roc remarkable zero-copy speed across C, Zig, and Rust hosts. At the same time, sharing compiler-managed reference-counted allocations directly with foreign host code carries structural hazards:

- **Cross-FFI reference-count ownership errors**: Passing nested lists or strings between Roc and a foreign host requires the host side (`roc glue` / `roc_std`) to match every reference-count increment, decrement, and uniqueness check (`RC == 1` COW); mismatches trigger double-frees or silent leaks.
- **Compiler representation coupling**: Changing an internal reference-count header, small-string flag, or tag discriminant breaks every precompiled platform binary and requires regenerating glue headers across all host languages.
- **Loss of verification boundaries**: Exposing arbitrary aggregate heap pointers across FFI weakens static guarantees around acyclic `Ref`, `HostHandle` leases, and `spore audit` reachability.

### Spore's current ABI status and C ABI SDK direction

Today, Spore intentionally narrows its external binary interfaces rather than exposing a general aggregate C ABI SDK:

1. **Scalar C objects (`sporec build --object`)**: Exports a single checked first-order symbol `int32_t spore_main(int64_t *out, int64_t ...)` supporting pure `Int`, `Bool`, and `Unit` with overflow status codes (`0` success, `1` domain overflow), without arbitrary structs, strings, closures, or `~>`.
2. **WebAssembly targets (`--wasm`, `--wasm-batch`, and `web`)**: Exports either scalar `spore_main`, column-major SIMD batch memory + `spore_batch(n)`, or minimal byte-packet linear memory entry points (`init`, `input`, `run`, `stdout_ptr/len`, `stderr_ptr/len`).
3. **Typed Rust embedding API (`sporec-driver::platform`)**: Loads a `Checked` project, verifies `Origin`, links `Bindings<S>` (`Abi` / `DataValue`), tracks leases with `Resources<T>`, and supports `Poll::Pending` suspension with `Wake` resumption—currently bound to the in-process interpreter (`Instance`).
4. **Native managed runtime (`spore build`)**: Uses a private, same-build calling convention between Cranelift-emitted code and prelinked runtime templates.

When Spore introduces a general cross-language **C ABI SDK** (for C, C++, Swift, Python, or Go hosts), the cleanest synthesis combines Roc's explicit context passing with Spore's closed boundary:

- **Adopt a `RocOps`-style context handle (`SporeOps`)**: Pass an explicit instance context containing host `env`, bound operation callbacks, and `Wake` resumption entry points rather than global linker symbols, allowing multiple isolated instances in one process.
- **Keep internal `Value` and RC layouts opaque**: Exchange explicit length-delimited byte slices (`Abi::Bytes`), scalar primitives, and opaque `HostHandle` / value handles across `spore.h` instead of raw C structs containing RC headers, with optional generated C header stubs strictly for monomorphic `pub extern fn` signatures.
- **Preserve capability isolation**: `spore.toml` stays incapable of loading untrusted native plugins or granting OS permissions; the embedding host always supplies capabilities explicitly at link/launch time.

## Candid trade-offs of Spore's choices

Spore's design achieves clean static reasoning, verified cancellation, and small trusted boundaries, while accepting real costs compared with mainstream toolchains:

- **Higher ergonomics overhead in async business logic**: Because every continuation inside `task { ... }` must be `->`, programs cannot trigger ad hoc `Ref` mutations or debug I/O mid-block without declaring protocol requests, and unbounded service loops must be written explicitly as `task.Machine` state machines.
- **Per-step allocations in `task.run`**: Unlike Rust's inline `Future` state machines, `Task` trees and `next` closures allocate nodes on the heap per suspension point and use a shared runtime dispatcher, favoring coarse I/O orchestration over microsecond in-memory coroutines.
- **Explicit data crossing instead of zero-copy C structs**: Keeping `Abi` / `DataValue` closed avoids cross-language RC corruption, at the cost of explicit encoding or byte-channel copying when integrating existing C/C++ libraries—a cost that pure COW `ByteArray` and length-delimited byte views help keep bounded.
