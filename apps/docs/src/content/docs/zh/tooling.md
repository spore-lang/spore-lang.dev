---
title: 开发工具与排错
description: 格式化和检查 Spore 代码，接入编辑器，保留原有证明并验证候选修复。
---

准备一份[入门教程](/zh/getting-started/)里的原版 [grow.sp](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/grow.sp)。使用 Spore `0.0.1-alpha.6`，在文件所在目录运行以下命令。整个练习都不要改动 `grows_by_one` 和 `main`。

## 格式化代码，保存时自动检查

删掉 `grow` 中 `+` 两边的空格并保存。先预览格式差异，再写回文件：

```bash
spore format --diff grow.sp
spore format grow.sp
spore check grow.sp
spore watch grow.sp
```

`--diff` 和 `--check` 都不改文件，需要格式化时都返回非零退出码。在 CI 里只需判断格式是否合规，可以用 `spore format --check grow.sp`。如果格式化工具报语法错误，先修正语法。

`check` 检查类型、纯度和证明，不运行 `main`。让 `watch` 在终端里持续运行。它启动时先检查一次，之后每当所监听目录中的 `.sp` 文件有变化，就重新检查。只改 `spore.toml` 或 `spore.lock` 不会触发检查，改完要在项目根目录手动运行 `spore check`。

## 接入编辑器

1. [官方预编译包](/zh/getting-started/)带有 `spore-lsp`，uv 工具包不包含它。对比 `spore --version` 和 `spore-lsp --version` 的输出，确保两者来自同一发行版。
2. 在编辑器的语言服务器协议（LSP）客户端中，将 `*.sp` 关联到 Spore。服务器命令填 `spore-lsp`，参数填 `--stdio`，通信方式选标准输入输出。如果编辑器找不到命令，改用 `command -v spore-lsp` 输出的完整路径。
3. 重新打开 `grow.sp`，在 `main` 里的 `grow` 上选择「转到定义」，应能跳到第一个函数。也可以悬停查看名称信息，或格式化整个文档。

[语言服务器](https://github.com/spore-lang/spore/tree/v0.0.1-alpha.6/crates/spore-lsp)能看到当前文档和已打开的同目录导入模块里尚未保存的改动。如果编辑器和终端的诊断不同，先保存所有文件。开发[应用](/zh/applications/)时，还要用命令行检查项目目录或 `spore.toml`，才能一并检查项目依赖和平台契约。

## 从证明失败的位置追查原因

只把 `grow` 的函数体改成 `n + 2`，保存后会在 `refl(n + 1)` 处看到 `type_mismatch`。报错位置指出了**证明在哪里失败**，不一定是要改的地方。把等式里的 `grow(n)` 展开，得到 `n + 2 ~= n + 1`，等式已经不成立。把实现改回 `n + 1` 并保存，错误就会消失。

遇到其他诊断，可以对照[语言规则](/zh/language/)和所调用函数的[标准库签名](/zh/reference/stdlib/)来排查：

- `purity_mismatch`：如果纯函数读取了 `Ref`，把读取操作移到运行时调用方，再把读到的值传给纯函数。
- `missing_evidence`：如果参数要求非负，先判断数值是否非负，再在满足条件的分支中传入。检查和使用的必须是同一个值，不要分两次读取。

现在给未写完的表达式留一个洞，保存文件：

```spore
fn grow(n: Int) -> Int { @{} }
```

将光标悬停在 `@{}` 上。这里需要 `Int`，作用域内有 `n: Int`。看不到快速修复建议是正常的：直接返回 `n` 会违反 `grows_by_one` 的要求。服务器会先验证建议，不会自动应用。回到终端按 Ctrl+C 停止 `watch`。

## 先验证修复，不写入源码

将诊断保存到一个新文件。`@{}` 本身就是错误，所以这条命令会返回非零退出码。

```bash
spore check --json grow.sp > report.json
```

打开 `report.json`，在 `diagnostics` 里找到 `unsolved_hole`，确认 `primary_span` 指向 `grow` 里的 `@{}`。检查遇到第一个错误就会停止。如果先报了别的错误，修复后重新生成报告。请求推断的 `_` 不会获得洞的 ID。

用 `jq` 从报告中提取 ID，也可以手动把 `hole.id` 的值赋给终端变量 `id`。再逐条尝试两个候选表达式：

```bash
id=$(jq -er '.diagnostics[] | select(.hole.schema_version == 1 and .hole.definition == "grow") | .hole.id' report.json)
spore check-fill grow.sp --hole "$id" --expr 'n + 2'
spore check-fill grow.sp --hole "$id" --expr 'n + 1'
```

第一个候选无法通过原有证明。第二个返回一条 JSON 编辑建议。确认它只把 `grow.sp` 里的洞替换为 `(n + 1)`。这两条命令都不写入源码、不跑测试，也不下载依赖。

`check` 和 `check-fill` 要用同一编译器、同一目标，前者带了 `--script`，后者也要带。处理项目时，两条命令都传项目目录，不要单独传源文件。可以在 `grow` 这样的顶层函数体中填洞，但不能改签名或 `test_*` 定义。整个目标都要通过检查，有其他洞没填也会导致编辑失败。具体限制见 [HoleReport 与编辑规则](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/docs/hole-report.md)。

## 审核 AI 助手的建议

可以把 [Spore 技能](https://github.com/spore-lang/spore/tree/v0.0.1-alpha.6/skills/spore)、目标类型、局部变量和要满足的等式交给助手，例如：

> 只为 `grow` 里的 `@{}` 提议一个表达式。保留签名、纯度、等式、证明和测试。不要改文件，也不要加公设。如果目标不可能满足，请说明冲突。

自己保留原始源码和 ID，按上面的步骤预览候选表达式。ID 只用来检测输入是否已变更，**不能代替写入授权**。如果 ID 已过期，先查看改动再从头审核，不要接受助手提供的新 ID。

确认无误后，暂停编辑器自动保存等其他写入操作，只授权这一次修改：

```bash
spore check-fill grow.sp --hole "$id" --expr 'n + 1' --apply
spore check grow.sp
spore run grow.sp
```

重新加载文件，检查改动。程序应输出 `42`。如果改的是项目，还要重新检查整个项目并运行测试。检查通过只说明代码满足了已经写出的要求。
