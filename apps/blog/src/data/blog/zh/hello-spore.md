---
title: "你好，Spore：用同一种语言写程序、规格与证明"
author: "Spore Team"
pubDatetime: 2027-01-02T12:00:00+08:00
featured: true
draft: false
tags: ["Spore", "依值类型", "形式化验证", "预览版"]
description: "介绍 Spore 编程语言：接近 Rust 的工程语法、编译器直接检查的依值证明、立方路径、显式纯度边界与一等类型洞。"
---

如果你喜欢 Rust 的语法可读性、Lean 的机器检查证明，以及 Agda 的依值类型表达力，那么你可能会对 Spore 感兴趣。

**在 Spore 中，程序、规格与证明都用同一种依值类型语言编写。** 当你或 AI 编程助手修改函数实现时，编译器会直接对照原有契约检查证明，无需调用外部证明助手。

## 同一个文件，同一种语言

下面是完整的 [`grow.sp`](https://github.com/spore-lang/spore/blob/main/examples/grow.sp)：

```spore
fn grow(n: Int) -> Int { n + 1 }

fn grows_by_one(n: Int) -> (grow(n) ~= n + 1) { refl(n + 1) }

fn main() -> Int { grow(41) }
```

`grow` 的签名只说明它接收整数并返回整数；第二个函数 `grows_by_one` 则在返回类型中写出对**任意整数** `n` 都必须成立的性质：`grow(n) ~= n + 1`。检查时，编译器展开左边的 `grow(n)`，得到 `n + 1 ~= n + 1`，因此自反性 `refl(n + 1)` 即可完成证明。

试试只改动 `grow` 的函数体：

- 把 `n + 1` 改成 `n + 2` 后运行 `spore check grow.sp`：`grow` 仍然返回整数，但编译器会在 `grows_by_one` 处报 `type_mismatch`。
- 把函数体换成 `@{}`（显式类型洞）：检查器会停止并报告 `unsolved_hole`，可通过 `spore check --json grow.sp` 输出结构化的 [`HoleReport`](https://github.com/spore-lang/spore/blob/main/docs/hole-report.md)，并在不写文件的情况下离线验证候选填法（`spore check-fill grow.sp --hole ID --expr 'n + 1'`）。

这里也有一条必须说清的边界：编译器只能检查你写出的命题，不能判断有人是否把 `grows_by_one` 悄悄改弱成了 `grow(n) ~= grow(n)`。固定签名与规格、只填 `@{}`，是 Spore 工作流的核心约束。

## 超越算术小例：流式 UTF-8 分块不变性

证明最有价值的地方，在于排除点测试容易漏掉的边界条件。[流式 UTF-8 解码器](https://github.com/spore-lang/spore/blob/main/examples/formats/text/src/utf8.sp)中的 `chunks` 定理证明：对任意起始状态与任意两段字节 `a`、`b`，分两次喂入解码器的结果状态，与一次性喂入 `List.append(a, b)` 完全相同：

```spore
pub fn chunks(state: Decoder, a: List[os.Byte], b: List[os.Byte]) -> (
    feed(state, List.append[os.Byte](a, b)) ~= feed(feed(state, a), b)
) { List.fold_left_append[os.Byte, Decoder](step, state, a, b) }
```

`chunks` 是一个普通的 Spore 函数，体内的证明直接复用标准库关于列表折叠的引理。它证明了什么、又没有证明什么？

- 它**排除了**多字节字符恰好跨两次读取边界导致状态错乱的缺陷，对一切输入状态和任意分段都成立。
- 它**没有**单独证明 `step` 恰好接受 RFC 3629 的合法字节范围；这部分由跨越真实 4 KiB 缓冲边界的[差分测试](https://github.com/spore-lang/spore/blob/main/examples/applications.md#utf-8-check)补全。

## 相互配合的五项设计选择

1. **显式纯度与能力隔离的 Platform（`->` 与 `~>`）。** 纯且保证终止的计算用 `->`，可以安全地出现在类型和证明里；带可变引用 `Ref`、一般递归或宿主 I/O 的计算用 `~>`，高阶函数可通过 `-[p]->` 继承回调纯度。应用在 `spore.toml` 中绑定 `Platform`，通过 `spore audit` 在不运行程序的情况下审计所需权限——因此在语言核心层不需要引入 Rust 式借用检查器（见 [与 Rust 的对比](https://spore-lang.dev/zh/compare/rust/)）。
2. **精化约束（`when`）与可擦除证明。** 诸如 `Int when (self >= 0)` 的精化在编译期要求证据，运行时擦除证明字段，不增加运行时内存开销。
3. **相等证明（`~=`）与立方路径（`~~`）并存。** Spore 同时提供恒等类型 `~=` 与区间维度绑定的立方路径 `~~`（`Path`）及函数外延性，同时清楚区分编译器已支持的部分与 [Agda 元理论模型](https://github.com/spore-lang/spore-spec/tree/main/proofs)中正在推进的 Cartesian 填充与 `Glue`（见 [与 Agda 的对比](https://spore-lang.dev/zh/compare/agda/)）。
4. **面向人与 Agent 的一等类型洞（`@{}`）。** 未完成实现会通过 CLI JSON 与 `spore-lsp` 暴露目标类型、局部绑定和快照 ID（`HoleReport`），方便人和 AI 助手在同一份契约下协作。
5. **原生机器码与独立 WebAssembly 编译。** `spore build` 在擦除证明后通过 Cranelift 生成独立原生可执行文件；`sporec build --wasm` 与 `--wasm-batch` 可导出零导入、支持标量与 SIMD 批处理的 WebAssembly 模块。

## 目前已经验证了什么（以及尚未验证什么）

Spore 目前仍是实验性的**研究预览版**（`0.0.1-alpha.6`），我们明确标注当前的验证边界：

- **程序级证明：** `spore check` 直接在编译器内检查 `.sp` 源码中的类型与证明。
- **语言元理论：** [spore-spec](https://github.com/spore-lang/spore-spec) 在 `--safe` Agda 中形式化了纯核心一致性（`Consistency.agda`）、`Ref` 运输、结构化任务取消与零泄漏模型（`zero-leaks`）以及 Cartesian / 立方模型。
- **实现符合性：** [符合性套件](https://github.com/spore-lang/spore/blob/main/tools/conformance/README.md)对照编译器观察输出与规范案例。
- **当前边界：** 目前**没有覆盖 Rust 编译器或运行时的端到端形式化证明**；详细前提与开放问题见[验证边界说明](https://github.com/spore-lang/spore/blob/main/docs/verification.md)。

原生预编译包目前支持 Apple Silicon macOS 与 Linux（`x86_64` / `aarch64`）。Windows 和 Intel Mac 用户无需安装，可以直接在浏览器 Playground 里运行与验证 Spore。

## 动手试试并参与讨论

- **浏览器在线试写：** [Spore Playground](https://spore-lang.dev/zh/playground/)
- **本机安装：** `curl -fsSL https://spore-lang.dev/install.sh | sh`（[入门指南](https://docs.spore-lang.dev/zh/getting-started/)）
- **与 8 门语言对比：** [Rust、Lean 4、Agda、F*、Rattle、Roc、Koka、MoonBit](https://spore-lang.dev/zh/compare/)
- **提问与设计讨论：** [GitHub Discussions](https://github.com/spore-lang/spore/discussions) · [源码仓库](https://github.com/spore-lang/spore)
