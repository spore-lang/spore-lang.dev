---
title: Spore 文档
description: 用 Spore 编写程序、规格和证明，了解程序中的证明与语言模型的区别。
template: splash
hero:
  tagline: 用同一门语言编写程序、规格和证明。
  actions:
    - text: 开始使用
      link: /zh/getting-started/
      icon: right-arrow
      attrs:
        data-astro-prefetch: 'false'
    - text: 访问 spore-lang.dev
      link: https://spore-lang.dev/zh/
      icon: external
      variant: minimal
sidebar:
  order: 1
---

Spore 是一门依赖类型编程语言。在 [`grow.sp`](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.2/examples/grow.sp) 里，函数 `grow` 给整数加一。另一个函数 `grows_by_one` 的返回类型写出这个性质，函数体给出证明。两者都由 Spore 编译器检查，无需安装 Agda。

按照「开始使用」里的步骤安装 Spore，下载示例并检查证明。再把 `grow` 函数体里的 `n + 1` 改成 `n + 2`，看看编译器为什么拒绝原来的证明。

如果你关心语言规则本身，可以阅读 [Spore 规范](https://github.com/spore-lang/spore-spec)和[语义模型](https://github.com/spore-lang/spore-spec/tree/main/proofs)。语言设计者用 Agda 证明这些模型的性质。
