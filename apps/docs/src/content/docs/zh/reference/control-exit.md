---
title: 使用 guard 与 return 提前返回
description: 用 guard 展平前置条件检查，在控制流位置提前 return，并在不扩展核心规则的前提下保留纯度与证明。
sidebar:
  order: 7
---

`guard` 先检查条件或模式是否成立，不满足时在 `else` 分支立即退出，从而保持主逻辑扁平。提前 `return` 会直接返回到最内层的 `fn`、`method`、lambda 或 `task` 块。两者都在类型检查前按纯语法延续展开，因此纯函数（`->`）依然保持终止性与定义展开能力。

## 用 `guard` 展平前置条件检查

每条 `guard` 语句以分号结尾，且 `else` 块的每条路径都必须退出。布尔条件会向后续语句传递肯定证据，模式守卫则会把绑定的变量直接引入外层代码块作用域。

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

`main()` 返回 `42`。由于 `guard` 在检查前直接展开为普通 `if` 与 `match` 延续，`divide_or(x, 0, 9)` 即使面对自由变量 `x` 也能在定义上规约为 `9`，用 `refl(9)` 即可通过证明。

`guard let Pattern = expr else { ... };`（或省略外层 `let` 的模式写法 `guard Pattern = expr else { ... };`）引入的模式绑定只在分号之后可见，在 `else` 分支中并无作用域。

## 命名证据与分支提前返回

给 `guard` 的条件加上前缀名 `h:` 后，后续代码会获得该条件的肯定证据，而 `else` 分支中则会获得否定证据（`-> Empty`）。此外，`return` 也可以写在 `if` 分支、`match` 分支、包含退出的 `let` 初始化分支、lambda 函数以及 `task` 块中；返回类型为 `Unit` 时可简写为 `return;`。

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

这里 `main()` 返回 `42`。每次 `return` 只返回最内层包围它的可调用体或 `task` 块：`let f = (n: Int) => { ... };` 中的 `return 0;` 只退出匿名函数 `f`，不会直接退出 `apply_positive`。在 `task { ... }` 中，`return e;` 会直接结束该任务并返回任务结果。

## 作用域、控制位置与关键字规则

| 规则项 | 约束说明 |
| --- | --- |
| `return` 归属 | 绑定到最内层的 `fn`、`method`、lambda 函数体或 `task { ... }` 块。 |
| 控制流位置 | 仅限语句位置，或 `if` / `match` 分支尾部表达式（含分支会退出的 `let` 初始化表达式）。 |
| 普通求值位置 | 禁止出现在参数列表 `f(return 0)`、运算符 `1 + { return 0; }`、条件判断、类型表达式及 `when` 精化中。 |
| 关键字属性 | `return` 为硬关键字；`guard` 为上下文关键字，现有的 `fn guard() -> Int` 等命名继续保持有效。 |
| `else` 强制退出 | `guard` 的 `else` 块每条执行路径都必须以 `return` 或对 `Empty` 的空 `match ... {}` 结束。 |

因为 `guard` 与 `return` 在前端精化与类型检查前就完成了词法延续展开，未提前退出的分支天然继承等价嵌套条件的词法作用域、纯度合并与 `when` 证据；同一代码块内无条件退出（`return` 或空 `match`）之后的语句会被判定为不可达。

## 常见错误码

| 错误码 | 触发原因 |
| --- | --- |
| `guard_falls_through` | `guard` 的 `else` 分支存在未通过 `return` 或空 `match` 退出的路径。 |
| `return_outside_function` | `return` 出现在 `static`、类型注解、`when` 精化或维度抽象 `@i => ...` 等无函数/`task` 作用域的位置。 |
| `return_position` | `return` 出现在非控制流子表达式位置（如函数参数或算术操作数）。 |
| `unreachable_after_exit` | 同一块中无条件退出之后还存在后续语句或尾表达式。 |

详细文法与展开规则参见规范中的 [语法规则 `G-control-exit`](https://github.com/spore-lang/spore-spec/blob/main/spec/syntax.md) 与 [静态语义 `S-control-exit`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md)。
