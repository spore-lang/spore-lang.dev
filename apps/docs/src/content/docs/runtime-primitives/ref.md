---
title: Shared mutable cells with Ref
description: Try aliases, evaluation order and nested references in Spore alpha.6, and choose between a cell, a buffer and a host handle.
sidebar:
  order: 3
---

`builtin.Ref[A]` stores one value that several callers can read and update. Creating, reading and updating a cell all require the runtime arrow `~>`. See the [builtin reference](/reference/stdlib/builtin/).

## Primitive interface

`builtin.sp` declares `Ref` as a universe-polymorphic primitive type with three operations:

```spore
pub primitive type@<u> Ref[A: Type@<u>] {
    pub primitive fn@<v> new[T: Type@<v>](initial: T) ~> Ref[T];
    pub primitive fn@<v> get[T: Type@<v>](cell: Ref[T]) ~> T;
    pub primitive fn@<v> set[T: Type@<v>](cell: Ref[T], value: T) ~> Unit;
}
```

Create a cell with `Ref.new`. The compiler rejects a record literal such as `Ref {}`.

## Dynamic semantics

All three operations evaluate their arguments from left to right.

1. **`Ref.new(initial)`** evaluates `initial` once, allocates a fresh cell initialized with that value, and returns a handle to the cell. Two allocations are always isolated: writing to one never affects another.
2. **`Ref.get(cell)`** evaluates `cell` once and returns the value currently stored in that cell.
3. **`Ref.set(cell, value)`** evaluates `cell` first, evaluates `value` second, replaces the cell's contents with `value`, and returns `()`.

Functions and closures that share a cell see the value of its most recent write.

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

## Nested references

In `v0.0.1-alpha.6` a cell can hold another reference. Save this as `cell.sp`.

```spore
fn main() ~> Int {
    let a = Ref.new(1);
    let b = Ref.new(a);
    Ref.set(Ref.get(b), 7);
    Ref.get(a)
}
```

Run `spore run --script cell.sp` to get `7`. The reference returned by `Ref.get(b)` points to the same cell as `a`, so the write is visible through `a`.

[Compiler #368](https://github.com/spore-lang/spore/pull/368) and [specification #119](https://github.com/spore-lang/spore-spec/pull/119) propose restricting cell contents to rule out reference cycles. Alpha.6 accepts nested references and function values. Avoid relying on a particular reclamation time.

## Choosing a representation

- Use `Ref[A]` when several callers need to observe changes to the same counter or other shared state.
- Use [`ByteBuffer`](/reference/memory-and-bytes/) for updates at offsets in a fixed-size region. Take a snapshot to pass the result to a pure function.
- Return a new value when state flows from input to output. Use [`HostHandle`](/runtime-primitives/host-handle-and-extern/) for a resource owned by the host.
