---
title: Ref acyclic mutable cells
description: Understand Ref[A] signatures, left-to-right evaluation, why element types must be statically acyclic for deterministic reference counting, and when to prefer pure alternatives.
sidebar:
  order: 3
---

`builtin.Ref[A]` is Spore's in-process mutable storage cell. Every operation on `Ref` uses the runtime arrow `~>` so shared state changes stay ordered and excluded from pure compile-time reasoning. See the [standard library entry](/reference/stdlib/builtin/) and [`D-ref`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#d-ref) for the full definitions.

## Primitive interface

`builtin.sp` declares `Ref` as a universe-polymorphic primitive type with three operations:

```spore
pub primitive type@<u> Ref[A: Type@<u>] {
    pub primitive fn@<v> new[T: Type@<v>](initial: T) ~> Ref[T];
    pub primitive fn@<v> get[T: Type@<v>](cell: Ref[T]) ~> T;
    pub primitive fn@<v> set[T: Type@<v>](cell: Ref[T], value: T) ~> Unit;
}
```

You cannot construct a `Ref` using record syntax (`Ref {}`) or declare your own `primitive` copy of it; all allocation, reads, and writes go through these three entry points.

## Dynamic semantics

Each operation follows strict left-to-right call-by-value order:

1. **`Ref.new(initial)`** evaluates `initial` once, allocates a fresh cell initialized with that value, and returns a handle to the cell. Two allocations are always isolated: writing to one never affects another.
2. **`Ref.get(cell)`** evaluates `cell` once and returns the value currently stored in that cell.
3. **`Ref.set(cell, value)`** evaluates `cell` first, evaluates `value` second, replaces the cell's contents with `value`, and returns `()`.

When aliases to the same cell are passed across functions or captured in closures, every read and write observes mutations in actual execution order:

```spore
fn bump(cell: Ref[Int], delta: Int) ~> Int {
    let next = Ref.get(cell) + delta;
    Ref.set(cell, next);
    next
}

fn isolated() ~> Int {
    let first = Ref.new(10);
    let second = Ref.new(20);
    Ref.set(first, 15);
    Ref.get(first) * 100 + Ref.get(second)
}

fn alias() ~> Int {
    let cell = Ref.new(1);
    let same = cell;
    let step = () => bump(same, 4);
    let a = step();
    let b = bump(cell, 2);
    10 * a + b
}
```

Calling `isolated()` evaluates to `1520`, while `alias()` evaluates to `57` (`a` is `5` and `b` is `7`). Notice that creating the closure `step` captures `same` without running `bump` until `step()` is called.

## Acyclic elements and deterministic reclamation

Spore manages memory deterministically by reference counting without a tracing garbage collector. If a mutable `Ref[A]` could store closures, another `Ref`, or cyclic data, writing a handle back into its own reachable heap could create an uncollectable cycle.

To prevent mutable reference cycles and allow unreachable cells and overwritten values to drop as soon as their last reference disappears, [`S-purity`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-purity) constrains `Ref[A]` elements to statically **acyclic data** (checked structurally through generic arguments and fields):

| Status in `Ref[A]` | Types covered |
| --- | --- |
| **Allowed** (acyclic data) | Pure scalar and text primitives (`Int`, `Rat`, `Scalar`, `Str`, `numeric.*`), `ByteArray`, `HostHandle`, `Id`, `Type@<u>`, refinement types (`when (C)`), tuples and dependent pairs, and records or inductives whose reachable non-erased fields are acyclic (`erased field` values do not enter runtime storage) |
| **Rejected** (can form cycles or non-Kan closures) | `Ref` itself (`Ref[Ref[Int]]`), any function arrow (`->`, `~>`, `-[p]->`), `Array[A]` (which carries a lookup function field), `Path` and dimension types, and `cyclic type` declarations or records reaching them |

Because `Ref[A]` is excluded from Kan carriers (`non_kan_carrier`), you can prove propositional equality (`~=`) about equal cell references via `Id`, yet you cannot form a cubical `Path[Ref[Int], a, b]` or transport across mutable references.

## Choosing between `Ref[A]` and alternatives

Reach for `Ref[A]` only when multiple control paths or closures in a `~>` computation must share and observe updates to the same identity:

- **Use pure state passing (`->`)** when state flows linearly from input to output, such as folds, parsers, and `task.Machine` transitions. Pure values work inside proofs and require no `~>` viral signatures.
- **Use value-semantic `ByteArray` (`->`)** for binary protocols, serialization, and byte buffers; unique ownership (`RC == 1`) avoids copying without exposing mutable aliases.
- **Use `HostHandle` (`~>`)** when the underlying state lives inside the embedding host (files, timers, sockets) rather than Spore memory.
- **Use `Ref[A]` (`~>`)** for genuine shared in-process state such as counters, caches of acyclic data, or coordinator state shared across closures inside an imperative `~>` workflow.
