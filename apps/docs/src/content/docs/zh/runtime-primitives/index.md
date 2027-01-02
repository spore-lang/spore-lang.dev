---
title: ~> 内核原语
description: 了解运行时箭头如何约束共享状态、字节缓冲区、主机调用和任务执行。
sidebar:
  label: 概览
  order: 1
---

在 Spore `v0.0.1-alpha.6` 中，纯函数使用 `->`。需要读写可变状态、调用宿主或执行未证明终止的计算时，使用 `~>`。

```spore
fn increment(n: Int) -> Int { n + 1 }

fn record_step(counter: Ref[Int]) ~> Int {
    let next = increment(Ref.get(counter));
    Ref.set(counter, next);
    next
}
```

这里 `increment` 是纯函数（`->`），支持编译期归约（`refl`）与立方路径运算（`~~`）；而读取或更新 `Ref[Int]` 必须标记 `~>`，让共享状态变更在每层调用签名上保持显式。

## 哪些操作需要 `~>`

根据操作的效果选择接口。

| 机制 | 核心职责 | 规范依据 | 专栏文档 |
| --- | --- | --- | --- |
| `~>` / `-[p]->` 与无界递归 | 二值纯度格、纯逻辑与 Kan 载体隔离、未证终止递归 | [`S-purity`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-purity) · [`S-termination`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-termination) | [~> 纯度边界与终止规则](/zh/runtime-primitives/purity-boundary/) |
| `Ref[A]`（`new`、`get`、`set`） | 进程内共享可变状态 | [`S-purity`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-purity) · [`D-ref`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#d-ref) | [Ref 共享可变单元](/zh/runtime-primitives/ref/) |
| `ByteBuffer` | 在固定长度的缓冲区内读写字节和定宽值 | [alpha.6 标准库](/zh/reference/stdlib/builtin/#builtinbytebuffer) | [快照与二进制输出](/zh/reference/memory-and-bytes/) |
| `HostHandle` 与 `pub extern fn` | 宿主不透明资源令牌与单态跨边界 FFI 声明 | [`S-platform`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-platform) · [`G-extern`](https://github.com/spore-lang/spore-spec/blob/main/spec/syntax.md#g-extern) | [HostHandle 与 extern fn](/zh/runtime-primitives/host-handle-and-extern/) |
| `task.run`、`Driver` 与 `Ticket` | 在 `~>` 边界驱动纯 `Task` 树与 `Machine` 状态机并保证清理 | [`S-task`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-task) · [`D-task`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#d-task) | [Task 执行器与 Driver 边界](/zh/runtime-primitives/task-runtime/) |

## 哪些操作可以保持纯粹

- `Int`、`Scalar`、`Str` 等值可以交给纯函数处理。
- `ByteBuffer.snapshot` 本身需要 `~>`。取到 `List[Byte]` 后，可以用纯函数解析它。
- `task { ... }` 构造任务描述，`task.run` 通过驱动器执行任务时需要 `~>`。

若想对照已安装发行版、当前主干与开发分支在实现上的差异，可查阅 [实现与验证](/zh/reference/implementation-status/)。

## 阅读导航

1. 先阅读 [~> 纯度边界与终止规则](/zh/runtime-primitives/purity-boundary/)，掌握 `Purity` 格、Kan 隔离、求值顺序与擦除不变量。
2. 要共享可变状态，查阅 [Ref 共享可变单元](/zh/runtime-primitives/ref/)。
3. 编写平台适配或嵌入宿主时，查阅 [HostHandle 与 extern fn](/zh/runtime-primitives/host-handle-and-extern/)。
4. 对接事件驱动执行器或实现自定义 `Driver` 时，查阅 [Task 执行器与 Driver 边界](/zh/runtime-primitives/task-runtime/)。
5. 需要从整体架构对照 Roc（包括 Platform 与宿主 ABI）、Rust、Go 及代数作用语言时，查阅 [架构对比：Spore、Roc 与其他语言](/zh/runtime-primitives/design-comparisons/)。
