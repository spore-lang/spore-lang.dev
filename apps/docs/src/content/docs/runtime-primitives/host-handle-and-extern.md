---
title: HostHandle and extern fn
description: Inspect how pub extern fn declarations, byte channels, opaque HostHandle tokens, and HandleResult[A] generation checks isolate host I/O behind ~>.
sidebar:
  order: 4
---

Everything that crosses outside Spore's runtime memory—standard output, files, clocks, sockets, or child processes—enters through one boundary: private `pub extern fn` operations in a platform's host module, paired with opaque `HostHandle` resource tokens. For hands-on project setup and permission flags, read [Build a platform](/platforms/). This page covers the formal rules enforced by [`S-platform`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-platform) and [`G-extern`](https://github.com/spore-lang/spore-spec/blob/main/spec/syntax.md#g-extern).

## `pub extern fn` declarations

In a platform package's private host module, external operations are declared as signatures without bodies:

```spore
pub extern fn write(text: Str) ~> Bool;
```

The keyword `extern` is contextual and remains usable as an ordinary identifier elsewhere. Outside that specific position, external declarations are strictly constrained:

- **Top level of the selected host module only**: `pub extern fn` is valid only at the top level of the module named in `[platform].host-module` for the active platform. Copying the same module name into an unselected package is statically rejected.
- **Implicit external compatibility**: bodyless `pub fn ... ~>` declarations in the same host module position are accepted as implicit external operations and share the exact same binding identity during linking and auditing.
- **Monomorphic `~>` signature**: an external function must take typed parameters, return through `~>` (never `->`), and end with `;`. It cannot have a body, `open`, `decreases`, `static`, type-member scope, or local scope.
- **No logic injection**: host operations cannot introduce pure functions, kernel primitives, compile-time reduction rules, axioms, or proofs.

## What can cross the host boundary

When the compiler links host operations—whether implemented in Rust or supplied as a Spore provider module—it checks source, target, module, operation name, visibility, calling convention, and complete signature parity.

Data crossing the boundary uses plain supported types and `List[Byte]` (`Byte` is `numeric.U8`) for explicit byte-buffer transfers:

- `List[Int]` or user-defined lookalike types are rejected at byte-channel signatures.
- Out-of-range byte literals are rejected statically.
- `Ref[A]`, closures, `Task` tickets, and internal host environments cannot cross the external operation channel.

## `HostHandle` and generation checks

When a host manages long-lived OS or runtime resources (such as open directories, timers, or buffer slots), it issues a `builtin.HostHandle` ([standard library reference](/reference/stdlib/builtin/)):

```spore
pub primitive type HostHandle {}

pub type HandleResult[A: Type] {
    cases {
        Ok { pub field value: A; }
        StaleHandle;
    }
}
```

`HostHandle` obeys three invariants:

1. **Issued only by the host**: user code cannot construct one directly (`HostHandle {}` is rejected by type checking).
2. **Every operation can go stale**: every private host operation accepting a `HostHandle` must return `HandleResult[A]`, where `A` is supported cross-boundary data. Even if the host reuses an internal slot index, checking the handle's owner, generation, and liveness ensures old copies return `HandleResult.StaleHandle` rather than reading the new resource.
3. **Excluded from `Path`, allowed in `Ref`**: `HostHandle` is excluded from Kan carriers (`non_kan_carrier`), so it cannot be transported along `Path` dimensions. However, unlike closures or nested `Ref`, `HostHandle` is acyclic and permitted inside `Ref[HostHandle]` when an application needs mutable state holding a current lease.

Holding or duplicating a `HostHandle` never grants a guarantee that future calls will succeed; the host decides liveness on each operation.

## Static audits and runtime capabilities

Running `spore check` verifies types and signatures even before binding a host provider, while `spore audit` inspects declared and reachable dependencies without running application code:

- **`logical` paths** trace all typed dependencies reachable from checks, including erased proofs.
- **`runtime` paths** trace `pub extern fn` and implicit external operations reachable from entry points (`~>`).

Passing static checks or linking a provider does not prove that a host device faithfully implements its behavioral contract, nor does it grant I/O rights on its own—runtime capability flags (such as `--allow-argv-read` or `--allow-output-file`) are enforced by the launcher per instance. See [Build a platform](/platforms/) to test this workflow locally on the `write-cli` example.
