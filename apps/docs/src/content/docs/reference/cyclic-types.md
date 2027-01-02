---
title: Proposal for cyclic types and recursive graphs
description: Explore the proposed construction and reclamation rules for cyclic types and recursive graphs.
sidebar:
  order: 8
---

> This page describes the design in [compiler #374](https://github.com/spore-lang/spore/pull/374) and [specification #123](https://github.com/spore-lang/spore-spec/pull/123). Its examples and reclamation rules apply to that proposal. Spore `v0.0.1-alpha.6` does not support `cyclic type` or `rec { ... }`.

Spore keeps ordinary `type` declarations strictly acyclic and inductive so values are reclaimed deterministically as soon as their reference count reaches zero. When a domain genuinely needs finite self-referential structures — such as circular buffers, state graphs, or closures tied to the nodes they inspect — Spore makes cyclicity explicit at both the type level (`cyclic type`) and construction site (`rec { ... }`).

## Why `cyclic type` and `rec` are explicit

Without a stop-the-world tracing garbage collector, unrestricted mutable or self-referential cycles would either leak memory or force every ordinary value to pay cycle-collection overhead. Spore splits the two worlds cleanly:

| Construct | Arrow | Structural decrease (`->`) | Kan carrier (`~~`) | `Ref[A]` eligible | Reclamation model |
| --- | --- | --- | --- | --- | --- |
| Ordinary `type` | `->` / `~>` | Yes | Yes (if fields are Kan) | Yes | Immediate reference counting |
| `cyclic type` | `->` / `~>` | No (explicit fuel / `decreases` or `~>`) | No (`Id`/`~=` only) | No (`non_acyclic_ref`) | Per-SCC `external_rc` whole-block drop |

- Ordinary `type` definitions remain free of runtime cycle-detection overhead and are reclaimed one allocation at a time as their reference count drops to zero.
- `cyclic type` marks nominal types that may contain finite object cycles created inside a `rec { ... }` block.
- Every cyclic connected component constructed inside `rec { ... }` is sealed into a single immutable strongly connected component (SCC) block managed by one external reference count.

## Declaring a `cyclic type`

Place the contextual keyword `cyclic` before `type`. Any branches declared inside `cases { ... }` inherit cyclicity from the root type automatically:

```spore
cyclic type Node {
    pub field value: Int;
    pub field next: Node;
}

cyclic type Graph {
    cases {
        Tip;
        Link { pub field weight: Int; pub field next: Graph; }
    }
}
```

A `cyclic type` observes four static boundaries:

1. **Strict positivity still applies.** Fields may refer to the cyclic type directly or through covariant containers, but negative occurrences such as `(Bad -> Int) -> Int` are rejected (`negative_recursion`).
2. **Subtyping isolation (`<:`).** A `cyclic type` and its branches cannot inherit from a non-`cyclic` parent via `<:` (`cyclic_subtype`), preventing cyclic instances from flowing into types verified under acyclic assumptions.
3. **No structural decrease.** Destructuring or reading fields of a `cyclic type` does not produce a strict subterm decrease in termination checking, because edges can form a ring or self-loop. Pure `->` traversals over cyclic structures require an explicit well-founded measure such as `Nat` steps or `decreases`; unbounded traversal uses `~>`.
4. **Excluded from `Path` (`~~`) and `Ref[A]`.** Neither a `cyclic type` nor any compound type containing one (non-erased) qualifies as a Kan carrier (`non_kan_carrier`) or an acyclic `Ref[A]` carrier (`non_acyclic_ref`). Propositional identity (`~=` / `refl`) remains available.

## Constructing graphs with `rec { ... }`

`rec { ... }` introduces a lexical block whose `let` bindings are mutually visible across all initializers in the block and in its trailing result expression:

```spore
cyclic type Node {
    pub field value: Int;
    pub field next: Node;
}

fn link(v: Int, next: Node) -> Node {
    Node { value: v, next: next }
}

fn sum_steps(n: Node, steps: Nat) -> Int {
    match steps {
        Nat.Zero {} => 0,
        Nat.Succ { previous: let k } => n.value + sum_steps(n.next, k),
    }
}

fn main() -> (: Node, : Int) {
    let ring = rec {
        let a = link(1, b);
        let b = Node { value: 2, next: a };
        a
    };
    let steps = Nat.Succ { previous: Nat.Succ { previous: Nat.Zero {} } };
    (ring, sum_steps(ring, steps))
}
```

- **Allowed statements:** A `rec` block accepts single-name `let x [: T] = expr;` bindings (no pattern destructuring, no local level binders `@<...>`, no omitted initializers, and no duplicate names in the same `rec`) followed by a mandatory result expression. Outer `await` cannot cross into `rec`.
- **Finite type hints:** When `: T` is omitted, Spore infers finite type hints from constructors, known call return types, tuples, and lists. Purely equirecursive definitions without a finite type (such as `let x = x;`) are rejected (`rec_annotation`).
- **Purity and conversion:** The purity of `rec { ... }` is the join (`\/`) of its initializers and result expression. Inside type-level computation and definitional equality (`~=` / `refl`), `rec` remains neutral (unexpanded) so type checking always terminates.

### Closures capturing cyclic nodes

Closures created inside `rec { ... }` may capture recursive node bindings as long as they do not invoke or read unsealed bindings before `rec` finishes. Any cyclic dependency SCC must include at least one `cyclic type` node — pure closure-only cycles without a `cyclic type` are rejected:

```spore
cyclic type CallbackNode {
    pub field value: Int;
    pub field get: () -> Int;
    pub field next: CallbackNode;
}

fn main() -> Int {
    let root = rec {
        let read: () -> Int = () => cell.value;
        let cell = CallbackNode { value: 21, get: read, next: cell };
        cell
    };
    root.get() + root.next.get()
}
```

### Compile-time safety checks

Spore checks initialization safety **before** checking cyclic type membership:

- **Delayed storage is allowed:** Storing an unsealed `rec` binding into a record/branch field, tuple, list, helper constructor wrapper, or closure capture environment is valid.
- **Early observation is rejected (`rec_early_read`):** Reading a field, matching a constructor, or calling a closure/helper that reads an unsealed binding before `rec` completes is rejected at compile time (including unguarded scalar self-reads like `let x: Int = x + 1;`).
- **Pure alias cycles are rejected (`rec_alias_cycle`):** Mutual aliases with no constructed value (`let a: Node = b; let b: Node = a;`) fail static checking.
- **Nested publishing is isolated (`rec_escape`):** An inner `rec` block cannot publish a value still holding an unsealed binding from an enclosing `rec` block.
- **Opaque calls on unsealed values are rejected (`rec_unknown_call` / `rec_recursive_call`):** Passing unsealed `rec` bindings to abstract parameters or recursive helpers whose initialization behavior cannot be verified statically is rejected.
- **Non-cyclic targets are rejected (`non_cyclic_rec`):** Once initialization safety passes, every cyclic dependency SCC in `rec` must contain at least one `cyclic type` and no non-function binding of an ordinary non-`cyclic` `type`.

The following examples are rejected at compile time:

```spore
# Rejected: ordinary `type` cannot form a cycle in `rec` (`non_cyclic_rec`)
type Plain { pub field value: Int; pub field next: Plain; }
fn bad_plain() -> Plain {
    rec {
        let a = Plain { value: 1, next: b };
        let b = Plain { value: 2, next: a };
        a
    }
}
```

```spore
# Rejected: reading `b.value` before `rec` seals (`rec_early_read`)
cyclic type Node { pub field value: Int; pub field next: Node; }
fn bad_early() -> Node {
    rec {
        let a = Node { value: b.value + 1, next: b };
        let b = Node { value: 2, next: a };
        a
    }
}
```

## Runtime SCC condensation and deterministic display

At runtime, evaluating a `rec { ... }` block follows four deterministic steps:

1. **Allocate private binding slots** for each `rec` variable.
2. **Evaluate initializers strictly left to right** without dereferencing unsealed slots.
3. **Condense strongly connected components (SCCs) atomically:** Nodes that do not participate in any cycle become ordinary reference-counted allocations; nodes (and captured closures) in the same cycle collapse into one immutable SCC group whose internal back-edges do not increment the group's external reference count.
4. **Reclaim deterministically on drop:** When the last external reference to an SCC group is dropped (`external_rc == 0`), the entire group is freed immediately and releases references to downstream objects iteratively without stack recursion.

When rendering values containing cycles in the interpreter or compiled native binaries, Spore tracks the active traversal stack and already-visited shared nodes within that output:

- A back-edge to an ancestor currently being formatted renders as `<cycle>`.
- A cross-edge to a cyclic node already expanded earlier in the same output renders as `<shared>`.

For example, `ring` from `rec { let a = Node { value: 1, next: b }; let b = Node { value: 2, next: a }; a }` prints identically in `spore run` and `spore run --interpret`:

```text
Node { value: 1, next: Node { value: 2, next: <cycle> } }
```
