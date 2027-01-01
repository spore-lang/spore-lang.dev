---
title: ~> 纯度边界与终止规则
description: 理解 Spore 如何用二值 Purity 格、纯度多态、Kan 载体隔离、求值顺序与 S-termination 规则划分 -> 与 ~>。
sidebar:
  order: 2
---

Spore 不内建代数作用（algebraic effects）、处理器或通用续延，而是用 [`S-purity`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-purity) 规定的二值静态类别 `Purity`，在类型层面把纯全计算和运行时效应严格隔离开来。

## `Purity` 静态格结构

`Purity` 只包含两个常量原子 `Pure` 与 `Runtime`，满足 `Pure <= Runtime`。并运算 `p \/ q` 构成交换、结合、幂等的二元并半格：

- `Pure \/ p = p`
- `Runtime \/ p = Runtime`
- `A -> B` 定义等价于 `A -[Pure]-> B`
- `A ~> B` 定义等价于 `A -[Runtime]-> B`

与宇宙层级 `Level` 类似，`Purity` 是独立的静态判断类别，不属于任何类型宇宙 `Type@<u>`。你可以在隐式参数组引入纯度变量 `[p: Purity]`，在泛型实参处传入 `Pure`、`Runtime` 或纯度并表达式，但不能把 `Purity`、`Pure` 或 `Runtime` 当作普通值传递、放进 `field`、进行模式匹配、从函数返回，也不能将 `[p: Purity]` 标为 `erased`。

## 箭头子类型与纯度多态

函数类型对参数类型逆变、对结果类型协变、对调用纯度按 `p1 <= p2` 协变：

```text
A -> B <: A ~> B
```

由于 `Pure <= Runtime`，纯函数可以直接传入期望 `~>` 回调的位置。构造闭包或获取绑定方法不触发函数体求值；调用函数时，整体纯度取“求值被调用者、从左到右依次求值实参、执行函数体”三者纯度的并（`\/`）。

高阶辅助函数可以通过 `[p: Purity]` 复用同一套定义，同时服务纯代码与运行时代码：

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

在每个调用点上，编译器会求解满足约束的最小纯度：第一处 `apply` 只涉及 `inc`，`p` 自动求为 `Pure`；第二处捕获并调用 `bump`，`p` 自动升为 `Runtime`。如果调用上下文没有任何约束决定 `p`，调用方必须显式给出 `Pure` 或 `Runtime`，编译器不会静默假设为 `Pure`。

## 四条硬性隔离规则

虽然 `A ~> B` 与 `A -[p]-> B` 都位于 `Type@<u \/ v>` 中，可以装进 `List`、`Option`、`Either` 和能力记录等容器，但有四条硬性边界保证纯核心逻辑不失真：

1. **互异类型构造子**：`A ~> B` 与 `A -> B` 在核心类型系统中是不同构造子，不得彼此擦除或直接等同。
2. **禁止 `~>` 上的函数外延性与 η 归约**：`Id.funext`、`Path.funext`、`Id.pointwise`、`Path.pointwise` 以及函数 η 归约（`x => f(x) ~= f`）只适用于纯箭头 `->`，明确拒绝 `~>` 与未确定纯度的 `-[p]->`。
3. **纯上下文一律拒绝 `~>` 调用**：类型计算、定义相等（`refl`）、静态证明、`when` 精化条件、`static` 初值、`property`、`as type` / `as fn` 以及纯函数 `->` 正文内，禁止调用非 `Pure` 箭头；`~>` 函数体永不参与编译期纯归约。
4. **排除于立方 Kan 载体之外**：按 [`S-path`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-path)，包含 `A ~> B`、未确定为 `Pure` 的 `A -[p]-> B`、`Ref[A]` 或 `HostHandle` 的类型均不是 Kan 类型（`non_kan_carrier`），不能作 `Path[A, a, b]` 或维度类型的载体，也不能参与 `coe` 和 `hcom`。普通同一类型 `Id`（`~=`）与 `Id.induct` 仍对其成立。

## 从左到右求值与擦除保持

无论在 `->` 还是 `~>` 正文中，Spore 都严格按从左到右按值求值。在 `~>` 正文中，带运行时效应的实参或调用结果必须先求值一次并落到稳定的局部变量中，再供后续依赖类型或精化证据引用，防止重复执行副作用或局部变量索引逃逸作用域。

擦除静态证明与 `erased` 形参时，实参在求值阶段已经发生的副作用不会被一并删掉：只要外部实参处于可求值位置，其读写与日志顺序在解释器和原生后端都会按源码从左到右保留。

## 无界递归与 `S-termination`

[`S-termination`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-termination) 要求所有 `->` 纯函数都必须可证终止——要么通过良基归纳数据的严格结构递减验证，要么提供显式 `decreases m` 度量。

当递归无法在静态上建立良基递减证据时，程序进入 `~>` 边界：

- **未证终止的递归引入 `Runtime`**：例如事件循环长期拉取事件驱动纯 `task.Machine`，其互递归组必须使用 `~>`。
- **不会绕过显式度量检查**：即使函数标注为 `~>`，只要写出了 `decreases m`，编译器仍会按纯全度量规则严格校验，不能用 `~>` 屏蔽写错的 `decreases`。
- **发散仍受安全约束**：`~>` 允许不返回或外部效应，但仍须遵守 `S-safety`，不得用未定义行为、内存越界或任意伪造值替代发散。
