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

标准库手册默认显示英文。用 `-l zh-Hans` 可以查阅简体中文。如果你有 `spore-spec` 仓库的本地副本，在根目录运行 `mise install` 和 `mise run setup` 后即可试用下面的命令。

```bash
uv run --frozen spore-spec docs builtin.symm
uv run --frozen spore-spec docs builtin.symm -l zh-Hans
uv run --frozen spore-spec docs -f html -o stdlib.html
```

打开 `stdlib.html` 即可离线搜索。切换语言时，手册会保留当前声明，搜索也会改用所选语言的文字。

## 指定找不到译文时的备选语言

手册按顺序处理每个 `-l` 选项，先尝试精确匹配，再查找文字系统相容的父标签。遇到缺失、过期或无效的译文就继续查找，最后按条目回退到英文。正文和 `@deprecated` 弃用说明一起选择，分组标题单独选择。

- `-l zh-CN` 可以匹配简体中文 `zh-Hans`。
- `-l zh-TW` 查找繁体中文。如果只有简体译文，就显示英文。
- `-l zh-TW -l zh-Hans` 明确允许把简体中文作为次选语言。

用 `--ui en` 可以让界面标签保持英文。想知道某条声明为什么显示当前译文，可以查看 JSON 里的 `resolved_language`、`selection` 和 `skipped`。

```bash
uv run --frozen spore-spec docs builtin.symm -l zh-TW -l zh-Hans -f json
```

以上面的译本为例，`selection` 是 `next_preference`，`resolved_language` 是 `zh-Hans`。`skipped` 列出了工具先尝试过的三个标签（`zh-TW`、`zh-Hant-TW` 和 `zh-Hant`）。

## 把英文原文写在声明旁边

标准库的每个模块和公开声明都在 `.sp` 文件里提供英文文档注释（docstring）。下面简化了模块内容，只保留 `symm` 的签名。

```text
@doc.module("Operations on identity proofs.")

## Reverses an identity proof, deriving `b ~= a` from `a ~= b`.
pub fn@<u> symm[A: Type@<u>, a: A, b: A](p: a ~= b) -> (b ~= a);
```

`@doc.module` 说明整个文件模块。`##` 文档块紧贴下方的声明，中间插入空行或普通的 `#` 注释就会断开关联。也可以用 `@doc("…")` 写正文。同一条声明只能选一种写法。

要写多段 Markdown，可以给 `@doc` 传入块字符串。文档属性放在 `pub` 之前，各接收一个字符串字面量，不改变程序的运行行为。

```text
@doc("""
    Constructs an identity proof using the module shorthand.

    Use `refl(a)` to refer to `Id.refl(a)`.
    """)
@doc.example("builtin-preloaded-names")
pub import builtin.Id.refl;
```

闭合引号前的空白决定缩进基线。每个非空白行都必须带有相同的前缀，空格和制表符要逐字符匹配。上例中解析器会去掉四个空格，保留额外的缩进。首尾的双引号数量必须相同，至少三个。如果正文里有一行以 `"""` 开头，外层可以用四个双引号。

`@doc.example` 引用符合性案例，手册从案例中取出程序和预期结果。像 `builtin-mltt-computation#from_id` 这样的引用可以选中一个绑定。手册要标明某个实现已通过检查，还需要相应的实现验证记录。

## 从声明定位译文

工具用包名、声明种类和完整公开名组成 `(stdlib, fn, builtin.symm)`。即使 `builtin.symm` 和 `cubical.symm` 的短名都是 `symm`，也能准确区分。再导出的 `builtin.refl` 有自己的入口，可以单独解释这种简写，签名则取自 `builtin.Id.refl`。

`spec/stdlib/docs.toml` 登记原文语言、译本和分组。简体中文记录放在 `spec/stdlib/locales/zh-Hans/builtin.toml`。下面省略了摘要的具体内容。

```toml
format = 1
language = "zh-Hans"
module = "builtin"

[[entry]]
kind = "fn"
name = "builtin.symm"
based_on = "v1:sha256:…"
text = "反转同一证明的方向，从 `a ~= b` 得到 `b ~= a`。"
```

英文先说结论，中文先说前提。语序变了，两段行内代码都还在。翻译时要保留行内代码和链接目标。遇到围栏代码块时，把 `{{code.1}}` 这样的占位符按原顺序各写一行，手册会从原文填回代码。

## 原文变更后如何复核

`based_on` 记录译者上次核对的内容摘要。英文正文、公开接口、外层声明、再导出目标和引用的示例都参与计算。生成手册时，工具会逐条重新计算摘要。

| 源码改动 | 中文译文会怎样 |
| --- | --- |
| 移动 `symm` 或调整签名排版 | 译文仍然有效（`current`）。 |
| 改写说明或修改参数类型 | 原记录变为 `outdated`，查阅时跳过该译文。 |
| 给 `symm` 改名 | 旧记录变为 `orphaned`，新名字需要对应的译文。 |

修改源码前，先保存一份复核材料。

```bash
uv run --frozen spore-spec docs -f review -o before.json
```

修改后，对照两次提取的内容。

```bash
uv run --frozen spore-spec docs -f review --baseline before.json -o changes.json
```

在 `changes.json` 中找到 `items["fn:builtin.symm"]`。先读 `changes`，再对照 `template` 复核译文。确认文字准确后，从同一条记录复制完整的 `based_on`，与译文一起更新。摘要无法判断翻译是否准确。如果实现改动影响了行为，也要同步更新英文说明和示例。

```bash
uv run --frozen spore-spec check
uv run --frozen spore-spec docs -f report -l zh-Hans --strict
```

第一条命令检查原文和译文结构。第二条要求简体中文译本完整覆盖模块、声明和分组标题。译文等待复核时，英文改动仍可通过第一项检查。等译者更新正文和摘要后，再用 `-l zh-Hans` 查阅就能看到新的中文说明了。
