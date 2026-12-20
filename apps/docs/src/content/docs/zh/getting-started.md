---
title: 开始使用
description: 从源码检查 Spore 的加一证明，再改动函数体，看看证明为什么失败。
sidebar:
  order: 2
---

## 从源码构建

要检查[首页](https://spore-lang.dev/zh/)的加一证明，请使用主分支的编译器。准备好 Git 和 Rust 1.95 或更新版本即可，无需安装 Agda。

```bash
git clone https://github.com/spore-lang/spore.git
cd spore
cargo run --locked -p spore -- check examples/grow.sp
cargo run --locked -p spore -- run examples/grow.sp
```

运行结果是 `42`。这说明 `grow(41)` 算对了。换成别的整数，也一定只加一吗？

## 读懂加一证明

打开 `examples/grow.sp`：

```text
fn grow(n: Int) -> Int { n + 1 }

fn grows_by_one(n: Int)
    -> (grow(n) ~= n + 1) {
    refl(n + 1)
}

fn main() -> Int { grow(41) }
```

`grow` 的签名只说它接收一个整数，返回一个整数。`grows_by_one` 才写出了对每个输入的要求：`grow(n) ~= n + 1`，其中 `~=` 表示相等。

编译器展开 `grow(n)` 后，等式两边都是 `n + 1`。这时就可以用 `refl(n + 1)` 证明一个值等于自身。

## 换掉实现，保留证明

只把第一行的 `n + 1` 改成 `n + 2`，再检查一次：

```bash
cargo run --locked -p spore -- check examples/grow.sp
```

`grow` 仍然返回整数，但编译器会在 `refl(n + 1)` 处报告 `type_mismatch`：现在要证明的是 `n + 2 ~= n + 1`。

再把第一行的 `n + 2` 换成 `@{}`。这是给未写完的表达式留的空位。编译器知道这里需要一个整数，但会报告 `unsolved_hole`，程序还不能运行。填回 `n + 1`，检查就能通过。

## 再试两处改动

假设 `n` 是种子的数量。袋子可以是空的，里面的种子也可能被人取走。把下面几行加到 `examples/grow.sp` 末尾，再运行一次 `check`：

```text
static Count = Int when (self >= 0);
static received: Count = 0;

fn count(box: Ref[Int]) ~> Int {
    Ref.get(box)
}
```

每次只改一处，先猜结果，再展开答案。

<details>
<summary>把 <code>received</code> 的值从 <code>0</code> 改成 <code>-1</code>，能通过吗？</summary>

不能。`when (self >= 0)` 把 `Count` 限定为非负整数。零满足这个条件，负一不满足，编译器会报告 `missing_evidence`。

</details>

<details>
<summary>把 <code>count</code> 的箭头换成和 <code>grow</code> 一样的 <code>-></code>，能通过吗？</summary>

不能。`grow` 的 `->` 表示纯计算。两次读取之间，`box` 里的数量可能已经变了，所以调用 `Ref.get` 的函数要用运行时箭头 `~>`。改成 `->` 后，编译器会报告 `purity_mismatch`。

</details>

## 安装 CLI

在仓库根目录运行以下命令，安装刚才检查证明的编译器：

```bash
cargo install --path crates/spore --locked
```

[PyPI 上的 0.0.3 版](https://pypi.org/project/spore-lang/0.0.3/)早于这套证明语法，不能用于上面的示例。若要体验旧版 CLI，可以运行：

```bash
uv tool install spore-lang
spore --version
```

如果你更习惯 `pipx`，也可以这样安装：

```bash
pipx install spore-lang
```

## 当前入口

- 公开主页位于 [spore-lang.dev](https://spore-lang.dev)。
- 语言实现位于 [spore-lang/spore](https://github.com/spore-lang/spore)。
- 提案、路线图与流程文档位于 [spore-lang/spore-evolution](https://github.com/spore-lang/spore-evolution)。
- 语言规范、符合性案例和语义模型见 [spore-lang/spore-spec](https://github.com/spore-lang/spore-spec)。
