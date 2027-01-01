---
title: The ~> purity boundary
description: Learn how Spore's two-point Purity lattice, purity polymorphism, Kan exclusion, erasure preservation, and termination rules separate -> from ~>.
sidebar:
  order: 2
---

Spore does not include algebraic effect declarations, effect handlers, or general delimited continuations. Instead, [`S-purity`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-purity) separates pure total computation from runtime effects using a static two-point category called `Purity`.

## The `Purity` lattice

`Purity` has only two constant atoms: `Pure` and `Runtime`, ordered by `Pure <= Runtime`. Their join `p \/ q` forms a commutative, associative, and idempotent semilattice:

- `Pure \/ p = p`
- `Runtime \/ p = Runtime`
- `A -> B` is defined as `A -[Pure]-> B`
- `A ~> B` is defined as `A -[Runtime]-> B`

Like universe levels (`Level`), `Purity` is a static sort rather than a value type in `Type@<u>`. You can abstract over a purity variable `[p: Purity]` in an implicit parameter group and supply `Pure`, `Runtime`, or another purity expression in explicit generic arguments. You cannot bind `Purity`, `Pure`, or `Runtime` as an ordinary value, store one in a `field`, match on it, return it, or mark `[p: Purity]` as `erased`.

## Arrow subtyping and purity polymorphism

Function types are contravariant in parameter types, covariant in result types, and covariant in purity (`p1 <= p2`):

```text
A -> B <: A ~> B
```

Because `Pure <= Runtime`, any pure function value can be passed directly where a runtime callback `A ~> B` is expected. Taking a closure or binding a method does not run its body; the purity of a call combines the purity of evaluating the callee, evaluating each argument left to right, and running the body (`\/`).

Higher-order helpers can stay generic over purity using `[p: Purity]`:

```spore
fn inc(x: Int) -> Int { x + 1 }

fn bump(counter: Ref[Int]) ~> Int {
    let next = Ref.get(counter) + 1;
    Ref.set(counter, next);
    next
}

fn apply[p: Purity](f: () -[p]-> Int) -[p]-> Int {
    f()
}

fn run() ~> Int {
    let counter = Ref.new(41);
    let a = apply(() => inc(0));
    let b = apply(() => bump(counter));
    a + b
}
```

At each call site, Spore infers the least `p: Purity` satisfying all constraints: the first call resolves `p` to `Pure` (when `inc` runs alone), and the second resolves `p` to `Runtime` because `bump` touches `Ref[Int]`. If no constraint determines `p`, the caller must supply `Pure` or `Runtime` explicitly rather than assuming `Pure`.

## Four hard isolation rules

Although `A ~> B` and `A -[p]-> B` inhabit `Type@<u \/ v>` and can be stored in `List`, `Option`, `Either`, or capability records, four invariants prevent runtime effects from corrupting pure logic:

1. **Distinct constructors**: `A ~> B` and `A -> B` are distinct type constructors and are never unified or erased to one another inside the kernel.
2. **No extensionality or eta for `~>`**: `Id.funext`, `Path.funext`, `Id.pointwise`, `Path.pointwise`, and function eta-reduction (`x => f(x) ~= f`) apply only to pure `->` arrows, never to `~>` or unresolved `-[p]->`.
3. **Pure contexts forbid `~>` calls**: type expressions, definitional equality (`refl`), static proofs, `when` refinement predicates, `static` initializers, `property`, `as type` / `as fn` bodies, and `->` function bodies cannot call non-`Pure` arrows. Definitions marked `~>` never unfold during compile-time normalization.
4. **Excluded from cubical Kan carriers**: per [`S-path`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-path), any type containing `A ~> B`, an unresolved `A -[p]-> B`, `Ref[A]`, or `HostHandle` is not a Kan type (`non_kan_carrier`). It cannot serve as the carrier of `Path[A, a, b]`, a dimension type, `coe`, or `hcom`. Propositional identity `Id` (`~=`) and `Id.induct` continue to work on those types.

## Strict left-to-right evaluation and erasure

In both `->` and `~>` bodies, Spore evaluates call targets and arguments strictly from left to right. Inside a `~>` block, an effectful argument or call result must evaluate once into a stable local variable before entering dependent types or refinement evidence, preventing duplicate evaluation or escaping local indices.

Erasing proof terms or `erased` parameters never deletes runtime side effects that occur while evaluating arguments. In the expression below, `ignore_proof` erases its `erased` parameter after its argument is evaluated, so all side effects inside arguments remain observable in left-to-right order.

## Unbounded recursion and `S-termination`

[`S-termination`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-termination) requires every `->` function to terminate, verified either by structural descent on well-founded inductive data or by an explicit `decreases m` measure.

The runtime arrow `~>` lifts that proof obligation when recursion cannot be statically bounded:

- **Unproven recursion enters `Runtime`**: any mutually recursive group without valid structural descent or `decreases` evidence requires `~>`, such as event loops driving a pure `task.Machine`.
- **No silent escalation bypass**: writing `~>` does not silence an explicit `decreases` clause; if you attach `decreases`, the compiler checks it under both `->` and `~>`.
- **Safety still holds**: `~>` permits divergence and host effects, not trapping, undefined memory access, or forged results (`S-safety`).
