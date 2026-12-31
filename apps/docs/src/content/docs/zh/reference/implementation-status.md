---
title: 实现与验证
description: 为已安装的编译器选择匹配的示例，区分用户程序中的证明与语言模型的证明。
sidebar:
  order: 4
---

## 我用的是哪个版本？

运行 `spore --version`，在[发行记录](https://github.com/spore-lang/spore/releases)中找到对应标签。示例和平台依赖都应取自同一标签。[开发分支](https://github.com/spore-lang/spore)可能已经包含未发布的改动。

## 检查通过意味着什么？

在[入门示例](/zh/getting-started/)里，运行程序得到一个结果：`grow(41)` 等于 `42`。编译器检查 `grows_by_one`，则确认等式对每个整数都成立。如果有人改实现时连等式也改了，编译器检查的就是新要求。审查时两处都要看。

编写和检查 Spore 程序无需安装 Agda。语言设计者用 [Agda](https://github.com/spore-lang/spore-spec/tree/main/proofs) 证明核心语言和运行时模型的性质。[符合性套件](https://github.com/spore-lang/spore/tree/main/tools/conformance)则核对编译器在选定案例中的行为是否符合规范。两者都没有端到端证明 Rust 编译器或运行时的正确性。

详见[验证结果与前提](https://github.com/spore-lang/spore/blob/main/docs/verification.md)。如果结果与预期不符，请在[编译器仓库](https://github.com/spore-lang/spore/issues)提供版本、命令、最小复现和预期结果。
