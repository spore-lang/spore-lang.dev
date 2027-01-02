---
title: Runtime primitives (~>)
description: Understand how Spore confines runtime mutation, host calls, unbounded recursion, and task execution to a small set of orthogonal primitives behind the ~> arrow.
sidebar:
  label: Overview
  order: 1
---

Spore separates pure compile-time reasoning from observable runtime execution using a single static arrow distinction: pure total functions use `->`, while effectful or potentially non-terminating computations use `~>`. Rather than introducing algebraic effect handlers, general continuations, or a tracing garbage collector, Spore narrows every runtime primitive in the kernel to four orthogonal mechanisms behind `~>`.

```spore
fn increment(n: Int) -> Int { n + 1 }

fn record_step(counter: Ref[Int]) ~> Int {
    let next = increment(Ref.get(counter));
    Ref.set(counter, next);
    next
}
```

Here `increment` is pure (`->`), deterministic, and eligible for compile-time reduction (`refl`) and cubical `Path` reasoning (`~~`). Calling `Ref.get` or `Ref.set` requires `~>`, keeping observable state updates explicit in every caller's type.

## The four `~>` kernel mechanisms

Every runtime-only construct in the Spore kernel belongs to one of four orthogonal layers:

| Mechanism | Role | Core specification | Reference page |
| --- | --- | --- | --- |
| `~>` / `-[p]->` and unbounded recursion | Static purity lattice, proof and Kan isolation, and unproven recursion | [`S-purity`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-purity) · [`S-termination`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-termination) | [The ~> purity boundary](/runtime-primitives/purity-boundary/) |
| `Ref[A]` (`new`, `get`, `set`) | Shared in-process mutable cell reclaimed deterministically by reference counting | [`S-purity`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-purity) · [`D-ref`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#d-ref) | [Ref acyclic mutable cells](/runtime-primitives/ref/) |
| `HostHandle` and `pub extern fn` | Opaque platform resource tokens and monomorphic host operations | [`S-platform`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-platform) · [`G-extern`](https://github.com/spore-lang/spore-spec/blob/main/spec/syntax.md#g-extern) | [HostHandle and extern fn](/runtime-primitives/host-handle-and-extern/) |
| `task.run`, `Driver`, and `Ticket` | Executing pure inductive `Task` trees and `Machine` loops with scoped cleanup | [`S-task`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-task) · [`D-task`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#d-task) | [Task execution and Driver](/runtime-primitives/task-runtime/) |

Each layer handles one concern without overlapping the others:

- **Computation boundary (`~>` / `-[p]->`)** marks functions that perform side effects or cannot be proved to terminate, while allowing pure functions (`->`) to pass wherever a `~>` callback is expected (`A -> B <: A ~> B`).
- **In-language shared state (`Ref[A]`)** handles explicit mutable aliasing inside the process, separate from host resources.
- **External platform FFI (`pub extern fn` + `HostHandle`)** isolates host I/O, generation-checked resource leases (`HandleResult[A]`), and byte-channel transfers (`List[Byte]`).
- **Structured execution (`task.run`)** bridges pure task descriptions (`Task[Req, Reply, A]` and `task { ... }`) to an asynchronous or event-driven `Driver`.

## What stays outside `~>`

Spore deliberately keeps bulk data, concurrency descriptions, and graph structures under the pure arrow `->` whenever observable shared mutation is unnecessary:

- **Scalar and structural values**: `Int`, `Rat`, `Scalar`, `Str`, `numeric` fixed-width types, `List[A]`, and `Array[A]` operate with pure arrows (`->`) under value semantics.
- **Binary byte sequences**: while `v0.0.1-alpha.6` still exposes the legacy mutable `ByteBuffer` (`~>`) in its generated [standard library docs](/reference/stdlib/builtin/), the current language direction narrows binary buffers to pure value-semantic `ByteArray` (`->`) paired with pure `bytes` codecs that mutate uniquely owned allocations (`RC == 1`) in place.
- **Immutable cyclic graphs**: building and inspecting immutable node graphs via `cyclic type` and `rec { ... }` stays independent of `Ref[A]`, isolating cycles into strongly connected component (SCC) reference-counted blocks rather than leaking cyclic references through mutable cells.
- **Concurrency syntax and combinators**: `task { ... }`, `await`, `Task.bind`, `Task.race`, `Task.all`, `Task.with_resource`, and `task.Machine` construct pure inductive data (`->`). Only executing them through `Driver` crosses into `~>`.

To check how your installed compiler aligns with the current specification and development branches, see [Implementation and verification](/reference/implementation-status/).

## Where to go next

1. Start with [The ~> purity boundary](/runtime-primitives/purity-boundary/) to understand the `Purity` lattice, Kan exclusion, left-to-right evaluation, and termination rules.
2. Read [Ref acyclic mutable cells](/runtime-primitives/ref/) when you need shared mutable state inside a computation.
3. Read [HostHandle and extern fn](/runtime-primitives/host-handle-and-extern/) when integrating a platform module or an embedding host.
4. Read [Task execution and Driver](/runtime-primitives/task-runtime/) to connect pure `Task` trees to runtime cancellation and cleanup guarantees.
5. Read [Architecture comparisons with Roc and other languages](/runtime-primitives/design-comparisons/) to compare Spore's effect boundary, stackless tasks, Platforms, and host ABI direction against peer languages.
