---
title: Early exit with guard and return
description: Flatten precondition checks with guard, return early from control positions, and preserve proofs without adding kernel rules.
sidebar:
  order: 7
---

`guard` checks a condition or pattern up front and exits in its `else` branch, keeping the main path unindented. Early `return` leaves the innermost enclosing `fn`, `method`, lambda, or `task` block immediately. Both forms desugar purely before typechecking, so pure functions (`->`) retain termination and unfolding guarantees.

## Check preconditions with `guard`

End every `guard` with a semicolon and exit on every path inside `else`. A boolean condition refines subsequent code, and a pattern guard binds new variables directly into the enclosing block.

```spore
fn divide_or(x: Int, y: Int, fallback: Int) -> Int {
    guard Int.is_nonzero(y) else {
        return fallback;
    };
    x / y
}

fn parse_positive(item: Option[Int]) -> Int {
    guard Option[Int].Some { value: let n } = item else {
        return 0;
    };
    guard n > 0 else {
        return 0;
    };
    n
}

fn divide_unfolds(x: Int) -> (divide_or(x, 0, 9) ~= 9) {
    refl(9)
}

fn main() -> Int {
    divide_or(42, 2, 0) + parse_positive(Option[Int].Some { value: 21 })
}
```

`main()` returns `42`. Because `guard` lowers directly to nested `if` and `match` continuations, `divide_or(x, 0, 9)` still reduces definitionally to `9` for any `x`, so `refl(9)` checks without an explicit proof step.

Pattern bindings in `guard let Pattern = expr else { ... };` or `guard Pattern = expr else { ... };` enter scope only after the semicolon. They are not in scope inside `else`.

## Name evidence and return from branches

Give a `guard` condition a prefix name `h:` to bind positive evidence in the following statements and negated evidence (`-> Empty`) inside `else`. Early `return` also works inside `if` branches, `match` arms, `let` initializers that branch into an exit, lambdas, and `task` blocks. Use `return;` without a value when returning `Unit`.

```spore
fn halve_if_valid(x: Int, y: Int) -> Int {
    guard h: Int.is_nonzero(y) else {
        let refuted: when (Int.is_nonzero(y)) -> Empty = h;
        let _ = refuted;
        return 0;
    };
    let ok: when (Int.is_nonzero(y)) = h;
    let _ = ok;
    x / y
}

fn next_step(item: Option[Int]) -> Int {
    let n = match item {
        Option.None {} => return 0,
        Option.Some { value: let v } => v,
    };
    n + 1
}

fn maybe_set(cell: Ref[Int], flag: Bool, v: Int) ~> Unit {
    guard flag else {
        return;
    };
    Ref.set(cell, v)
}

fn apply_positive(x: Int) -> Int {
    let f = (n: Int) => {
        if n < 0 {
            return 0;
        } else {
            ()
        };
        n + 10
    };
    f(x)
}

fn main() ~> Int {
    let cell = Ref.new(1);
    maybe_set(cell, false, 99);
    maybe_set(cell, true, 5);
    halve_if_valid(8, 2) + Ref.get(cell) + next_step(Option[Int].Some { value: 6 }) + apply_positive(16)
}
```

Here `main()` returns `42`. Each `return` targets only the innermost enclosing callable or `task` block: returning inside `let f = (n: Int) => { ... };` exits `f`, not `apply_positive`. Outside value `->` or `~>` bodies—such as inside `task { ... }`—`return e;` supplies the task’s result directly.

## Allowed positions and keyword rules

| Construct | Scope or position rule |
| --- | --- |
| `return` target | Innermost enclosing `fn`, `method`, lambda body, or `task { ... }` block. |
| Control positions | Statement position or tail expression of `if` / `match` branches (including a `let` initializer whose branch exits). |
| Value positions | Subexpressions such as call arguments `f(return 0)`, operators `1 + { return 0; }`, conditions, types, and `when` refinements reject `return`. |
| Keywords | `return` is a hard keyword; `guard` is a contextual keyword, so existing names such as `fn guard() -> Int` stay valid. |
| Exit in `else` | Every execution path inside a `guard` `else` block must end with `return` or an empty `match ... {}` on `Empty`. |

Because `guard` and `return` duplicate continuations syntactically before elaboration, non-exit branches inherit the exact lexical scope, purity tracking, and `when` evidence of equivalent nested conditionals. Unconditional exits (`return`, or an empty `match` on `Empty`) also make following statements in the same block unreachable.

## Diagnostics for invalid exits

| Code | Meaning |
| --- | --- |
| `guard_falls_through` | A path inside the `else` block of `guard` can finish without `return` or an empty `match`. |
| `return_outside_function` | `return` appears inside a declaration or context without a callable or `task` scope (`static`, type, `when`, or `@i => ...`). |
| `return_position` | `return` appears inside an ordinary expression position rather than a statement or branch tail. |
| `unreachable_after_exit` | Statements or a tail expression follow an unconditional exit in the same block. |

See the specification for `G-control-exit` in [syntax](https://github.com/spore-lang/spore-spec/blob/main/spec/syntax.md) and `S-control-exit` in [semantics](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md).
