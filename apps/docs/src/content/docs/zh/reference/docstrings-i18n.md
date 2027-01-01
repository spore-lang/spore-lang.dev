---
title: Docstring 与国际化（i18n）
description: 从 builtin.symm 的英文文档注释出发，了解 Spore 如何查找中文译文、判断译文是否过期，以及何时回退到英文。
sidebar:
  order: 6
---

把 `builtin.symm` 往下挪十行，读者仍然能看到中文译文。改动它的英文说明，读者就会先看到英文，直到译者复核完毕。

Spore 用**包内的完整公开名和声明种类**找到译文，再用**原文摘要**判断译者上次核对的版本是否仍然有效。

## 用两种语言查同一个函数

`builtin.symm` 接收一个证明 `p: a ~= b`，返回一个 `b ~= a` 的证明。两种语言展示的函数签名相同，说明文字里输入和输出的顺序却不同。

| 语言 | 说明 |
| --- | --- |
| 英文原文 | Reverses an identity proof, deriving `b ~= a` from `a ~= b`. |
| 简体中文 | 反转同一证明的方向，从 `a ~= b` 得到 `b ~= a`。 |

[语言规范](https://github.com/spore-lang/spore-spec/blob/main/spec/syntax.md#文档注释)规定文档注释的写法。[Spore 仓库](https://github.com/spore-lang/spore)提供标准库和 `spore doc` 命令。请在该仓库根目录使用 Rust 1.95 或更高版本构建 CLI。下面直接运行刚构建的程序，避免误用旧版 CLI。

手册默认显示英文。`-l zh-Hans` 选择简体中文，`-f html` 生成一份包含各语种的离线手册。

```bash
cargo build --locked -p spore
./target/debug/spore doc builtin.symm
./target/debug/spore doc builtin.symm -l zh-Hans
./target/debug/spore doc -f html -o stdlib.html
```

打开 `stdlib.html` 即可离线搜索。切换语言时，手册会保留当前声明，搜索也会改用所选语言的文字。

## 指定找不到译文时的备选语言

手册按顺序处理每个 `-l` 选项，先尝试精确匹配，再查找文字系统相容的父标签。遇到缺失、过期或无效的译文就继续查找，最后按条目回退到英文。正文和 `@deprecated` 弃用说明一起选择，分组标题单独选择。

- `-l zh-CN` 可以匹配简体中文 `zh-Hans`。
- `-l zh-TW` 查找繁体中文。如果只有简体译文，就显示英文。
- `-l zh-TW -l zh-Hans` 明确允许把简体中文作为次选语言。

用 `--ui en` 可以让界面标签保持英文。想知道某条声明为什么显示当前译文，可以查看 JSON 里的 `resolved_language`、`selection` 和 `skipped`。

```bash
./target/debug/spore doc builtin.symm -l zh-TW -l zh-Hans -f json
```

在 `entries["builtin.symm"]` 中，`selection` 是 `next_preference`，`resolved_language` 是 `zh-Hans`。`skipped` 列出了工具先尝试过的三个标签（`zh-TW`、`zh-Hant-TW` 和 `zh-Hant`）。

## 把英文原文写在声明旁边

标准库把英文文档注释（docstring）写在 `.sp` 文件里。下面简化了模块说明，保留了 [`builtin.sp`](https://github.com/spore-lang/spore/blob/main/stdlib/builtin.sp) 中 `symm` 的完整定义。

```spore
@doc.module("Operations on identity proofs.")

## Reverses an identity proof, deriving `b ~= a` from `a ~= b`.
pub fn@<u> symm[A: Type@<u>, a: A, b: A](p: a ~= b) -> (b ~= a) {
    transport[A, a, b](x => x ~= a, p, Id.refl(a))
}
```

`@doc.module` 说明整个文件模块。`##` 文档块紧贴下方的声明，中间插入空行或普通的 `#` 注释就会断开关联。也可以用 `@doc("…")` 写正文。同一条声明只能选一种写法。

要写多段 Markdown，可以给 `@doc` 传入块字符串。把文档属性放在 `pub` 之前，每个属性接收一个字符串字面量。下面的 `refl` 是指向 `Id.refl` 的透明别名，文档写在它自己的 `static` 声明上。

```spore
@doc("""
    Constructs an identity proof using the module shorthand.
    This transparent alias unfolds to `Id.refl` at the selected universe level.
    """)
@doc.example("builtin-preloaded-names")
pub static@<u> refl = Id.refl@<u>;
```

闭合引号前的空白决定缩进基线。每个非空白行都必须带有相同的前缀，空格和制表符要逐字符匹配。上例中解析器会去掉四个空格，保留额外的缩进。首尾的双引号数量必须相同，至少三个。如果正文里有一行以 `"""` 开头，外层可以用四个双引号。

`@doc.example` 引用符合性案例。手册默认从随标准库提供的 `examples.json` 中读取程序及预期结果。像 `builtin-mltt-computation#from_id` 这样的引用可以选中一个绑定。手册要标明某个实现已通过检查，还需要相应的实现验证记录。

## 从声明定位译文

手册用包名、声明种类和完整公开名定位条目。例如，`(stdlib, fn, builtin.symm)` 标识上面的函数。完整名称还能区分短名相同的 `builtin.Path` 和 `os.Path`。

[`stdlib/docs.toml`](https://github.com/spore-lang/spore/blob/main/stdlib/docs.toml) 登记原文语言、译本和分组。下面的记录来自 [`stdlib/locales/zh-Hans/builtin.toml`](https://github.com/spore-lang/spore/blob/main/stdlib/locales/zh-Hans/builtin.toml)。复核时请从自己生成的报告中取摘要。

```toml
format = 1
language = "zh-Hans"
module = "builtin"

[[entry]]
kind = "fn"
name = "builtin.symm"
based_on = "v1:sha256:dfd805c5522fe3f98696535a32f2782c764007d810c809a98d64a4cbae4620a4"
text = "反转同一证明的方向，从 `a ~= b` 得到 `b ~= a`。"
```

英文先说结论，中文先说前提。语序变了，两段行内代码都还在。翻译时要保留行内代码和链接目标。遇到围栏代码块时，把 `{{code.1}}` 这样的占位符按原顺序各写一行，手册会从原文填回代码。

## 原文变更后如何复核

`based_on` 记录译者上次核对的内容摘要。英文正文、公开接口、外层声明的接口和引用的示例都参与计算。生成手册时，工具会逐条重新计算摘要。

| 源码改动 | 中文译文会怎样 |
| --- | --- |
| 移动 `symm` 或调整签名排版 | 译文仍然有效（`current`）。 |
| 改写说明或修改参数类型 | 原记录变为 `outdated`，查阅时跳过该译文。 |
| 给 `symm` 改名并同步分组引用 | 旧记录变为 `orphaned`，新名字需要对应的译文。 |

默认情况下，`spore doc` 读取编译进 CLI 的标准库。修改文档时，给每条命令加上 `--stdlib stdlib`，让它读取工作目录中的源码和译文。先保存修改前的快照。

```bash
./target/debug/spore doc --stdlib stdlib -f review -o before.json
```

试着改写 `stdlib/builtin.sp` 中 `symm` 上方的英文说明，再与快照比较。

```bash
./target/debug/spore doc --stdlib stdlib -f review --baseline before.json -o changes.json
```

在 `changes.json` 中找到 `items["fn:builtin.symm"]`。先读 `changes`，再对照 `template` 复核译文。确认文字准确后，从同一条记录复制完整的 `based_on`，与译文一起更新。摘要无法判断翻译是否准确。如果实现改动影响了行为，也要同步更新英文说明和示例。

```bash
./target/debug/spore doc --stdlib stdlib --check
./target/debug/spore doc --stdlib stdlib -f report -l zh-Hans --strict
```

`--check` 检查文档与翻译资源的结构。仅有译文过期时，这项检查仍会通过。`--strict` 还要求指定语言的模块、声明和分组标题都有有效的最新译文。只改英文说明时，报告会把 `fn:builtin.symm` 标为 `outdated`，命令以非零状态退出。复核并更新译文和摘要后，重新运行这两条命令，再查看本地译文。

```bash
./target/debug/spore doc --stdlib stdlib builtin.symm -l zh-Hans
```
