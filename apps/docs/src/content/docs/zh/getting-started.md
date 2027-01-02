---
title: 开始使用
description: 安装 Spore，下载并运行完整示例，再改动函数体，看看证明为什么失败。
sidebar:
  order: 1
---

## 安装 Spore

[预览版 0.0.1-alpha.6](https://github.com/spore-lang/spore/releases/tag/v0.0.1-alpha.6) 提供 Apple Silicon Mac 和 Linux（x86_64、ARM64）的预编译包。下面的安装方式任选一种即可。

### 使用官方安装脚本

官方入口会自动解析最新版本（正式版发布前自动回退到最新预览版），再运行对应发行版的安装脚本。脚本先校验压缩包的 SHA-256，再把命令行工具和语言服务器安装到 `~/.local/bin`。如果终端找不到 `spore`，请将该目录加入 `PATH`。

```bash
curl -fsSL https://spore-lang.dev/install.sh | sh
```

如果要固定安装当前预览版，可以通过 `?v=` 或环境变量 `SPORE_VERSION=0.0.1-alpha.6` 指定版本：

```bash
curl -fsSL 'https://spore-lang.dev/install.sh?v=0.0.1-alpha.6' | sh
```

也可以[下载对应平台的压缩包](https://github.com/spore-lang/spore/releases/tag/v0.0.1-alpha.6)，对照 `SHA256SUMS` 校验后解压，把包内的 `bin` 目录加入 `PATH`。

### 使用 uv

如果习惯用 [uv](https://docs.astral.sh/uv/getting-started/installation/)，也可以让它在独立环境中管理 Spore 命令行工具。这个版本在 Python 包里写作 `0.0.1a6`。

```bash
uv tool install --python 3.13 spore-lang==0.0.1a6
```

如果 uv 提示工具目录不在 `PATH` 中，运行 `uv tool update-shell`，再打开一个新终端。

运行 `spore --version` 查看安装的版本。不指定版本时，脚本可能安装更新的发行版。想让编程 Agent 代办，可以在[首页](https://spore-lang.dev/zh/)选择「复制 Agent 提示词」，交给它安装工具、配置项目级 [Spore 技能](https://github.com/spore-lang/spore/tree/v0.0.1-alpha.6/skills/spore)并运行下面的示例。

## 下载并运行示例

在空目录里打开终端。第一条命令会将[完整示例](https://raw.githubusercontent.com/spore-lang/spore/v0.0.1-alpha.6/examples/grow.sp)保存为 `grow.sp`。如果已从首页下载，进入文件所在目录，跳过第一条命令。

```bash
curl -fsSLO https://raw.githubusercontent.com/spore-lang/spore/v0.0.1-alpha.6/examples/grow.sp
spore check grow.sp
spore run grow.sp
```

运行结果是 `42`。这说明 `grow(41)` 算对了。换成别的整数，也一定只加一吗？

## 读懂加一证明

打开 `grow.sp`：

```spore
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
spore check grow.sp
```

`grow` 仍然返回整数，但编译器会在 `refl(n + 1)` 处报告 `type_mismatch`：现在要证明的是 `n + 2 ~= n + 1`。

再把第一行的 `n + 2` 换成 `@{}`。这是给未写完的表达式留的空位。编译器知道这里需要一个整数，但会报告 `unsolved_hole`，程序还不能运行。填回 `n + 1`，检查就能通过。

## 再试两处改动

假设 `n` 是种子的数量。袋子可以是空的，里面的种子也可能被人取走。把下面几行加到 `grow.sp` 末尾，再运行一次 `check`：

```spore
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

## 下一步

- [学习语言](/zh/language/)：动手改写完整程序，再用编译器检查。
- [整数与有理数](/zh/integers-and-rationals/)：从自然数 `Nat` 形式化构造整数 `Z` 与有理数 `Rat`，证明等价关系与运算律。
- [配置编辑器并修复证明错误](/zh/tooling/)，或[查阅标准库](/zh/reference/stdlib/)。
- [开发应用](/zh/applications/)：从单个文件走到带测试、锁文件和原生构建的项目。
- [开发平台](/zh/platforms/)：给应用提供输入输出，检查它依赖哪些宿主操作。
- [实现与验证](/zh/reference/implementation-status/)：了解编译器检查的范围以及 Agda 的用途。
