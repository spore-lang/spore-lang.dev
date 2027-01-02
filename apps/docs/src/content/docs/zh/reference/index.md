---
title: 参考
description: 查询已安装版本的标准库 API，查找语言规则和验证边界。
sidebar:
  label: 概览
  order: 3
---

## 查询标准库函数

可以[按模块浏览标准库](/zh/reference/stdlib/)，也可以用下面的命令读取编译器自带的文档，不需要联网。加上 `-l zh-Hans` 可优先查看简体中文译文。

```sh
spore doc List.fold_left_append
spore doc -f html -o stdlib.html
```

[UTF-8 流式解码器](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/formats/text/src/utf8.sp)用这条列表定理证明：把字节流分成两次读取，解码器的最终状态与一次读完相同。

## 按问题查找

- [~> 内核原语](/zh/runtime-primitives/)：理解 `~>` 边界、`Ref`、`HostHandle`、`extern fn` 与 `task.run` 的正交划分。
- [架构对比：Spore、Roc 与其他语言](/zh/runtime-primitives/design-comparisons/)：对比 Spore 与 Roc（及 Rust、Go 等语言）在运行时、协程、Platform 与宿主 ABI 上的差异。
- [实现与验证](/zh/reference/implementation-status/)：如何区分发行版、编译器实现和形式化模型？
- [子类型关系](/zh/reference/subtype-relations/)：如何阅读继承声明，理解特化后的方法？
- [可循环类型与递归图构造](/zh/reference/cyclic-types/)：如何声明 `cyclic type`、使用 `rec { ... }` 构建带环图并用 SCC 引用计数确定性回收？
- [文档注释与翻译](/zh/reference/docstrings-i18n/)：如何为公开定义编写文档并同步译文？
- [使用 guard 与 return 提前返回](/zh/reference/control-exit/)：如何用守卫语句展平前置检查、从控制位置提前返回并保留证明性质？
- [内存模型与字节数组](/zh/reference/memory-and-bytes/)：为什么 `~>` 原语收敛为 `Ref` 与 `HostHandle`，以及纯函数 `ByteArray` 与 `bytes` 如何就地写时复制？
- [语言规范](https://github.com/spore-lang/spore-spec)：哪条规则或符合性案例规定了预期行为？
- [语言对比](https://github.com/spore-lang/spore/blob/main/README.zh-CN.md#与其他语言对比)：其他七门语言怎样表达同一类要求？
- [设计演进](https://github.com/spore-lang/spore/blob/main/EVOLUTION.md)：语言为什么改变设计方向？
