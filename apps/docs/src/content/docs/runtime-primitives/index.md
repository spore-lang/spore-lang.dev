---
title: Runtime primitives (~>)
description: See how the runtime arrow governs mutable cells, byte buffers, host calls and task execution.
sidebar:
  label: Overview
  order: 1
---

In Spore `v0.0.1-alpha.6`, pure functions use `->`. Use `~>` to read or write mutable state, call a host operation or run a computation without a termination proof.

```spore
fn increment(n: Int) -> Int { n + 1 }

fn record_step(counter: Ref[Int]) ~> Int {
    let next = increment(Ref.get(counter));
    Ref.set(counter, next);
    next
}
```

Here `increment` is pure (`->`), deterministic, and eligible for compile-time reduction (`refl`) and cubical `Path` reasoning (`~~`). Calling `Ref.get` or `Ref.set` requires `~>`, keeping observable state updates explicit in every caller's type.

## When to use `~>`

Choose an interface based on what the operation does.

| Mechanism | Role | Core specification | Reference page |
| --- | --- | --- | --- |
| `~>` / `-[p]->` and unbounded recursion | Static purity lattice, proof and Kan isolation, and unproven recursion | [`S-purity`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-purity) · [`S-termination`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-termination) | [The ~> purity boundary](/runtime-primitives/purity-boundary/) |
| `Ref[A]` (`new`, `get`, `set`) | A shared mutable cell inside the process | [`S-purity`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-purity) · [`D-ref`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#d-ref) | [Shared mutable cells with Ref](/runtime-primitives/ref/) |
| `ByteBuffer` | Read and write bytes and fixed-width values in a fixed-size buffer | [alpha.6 standard library](/reference/stdlib/builtin/#builtinbytebuffer) | [Snapshots and binary output](/reference/memory-and-bytes/) |
| `HostHandle` and `pub extern fn` | Opaque platform resource tokens and monomorphic host operations | [`S-platform`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-platform) · [`G-extern`](https://github.com/spore-lang/spore-spec/blob/main/spec/syntax.md#g-extern) | [HostHandle and extern fn](/runtime-primitives/host-handle-and-extern/) |
| `task.run`, `Driver`, and `Ticket` | Executing pure inductive `Task` trees and `Machine` loops with scoped cleanup | [`S-task`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-task) · [`D-task`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#d-task) | [Task execution and Driver](/runtime-primitives/task-runtime/) |

## What can stay pure

- Pure functions can compute with values such as `Int`, `Scalar` and `Str`.
- Taking a `ByteBuffer.snapshot` requires `~>`. A pure function can parse the resulting `List[Byte]`.
- A `task { ... }` expression describes work. Running it with `task.run` and a driver requires `~>`.

To check how your installed compiler aligns with the current specification and development branches, see [Implementation and verification](/reference/implementation-status/).

## Where to go next

1. Start with [The ~> purity boundary](/runtime-primitives/purity-boundary/) to understand the `Purity` lattice, Kan exclusion, left-to-right evaluation, and termination rules.
2. For shared state, see [Shared mutable cells with Ref](/runtime-primitives/ref/).
3. Read [HostHandle and extern fn](/runtime-primitives/host-handle-and-extern/) when integrating a platform module or an embedding host.
4. Read [Task execution and Driver](/runtime-primitives/task-runtime/) to connect pure `Task` trees to runtime cancellation and cleanup guarantees.
5. Read [Architecture comparisons with Roc and other languages](/runtime-primitives/design-comparisons/) to compare Spore's effect boundary, stackless tasks, Platforms, and host ABI direction against peer languages.
