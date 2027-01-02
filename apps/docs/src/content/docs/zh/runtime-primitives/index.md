---
title: ~> 内核原语
description: 了解 Spore 如何把运行时可变状态、宿主外部调用、无界递归与任务执行收束到 ~> 箭头后的少数正交内核原语中。
sidebar:
  label: 概览
  order: 1
---

Spore 用静态箭头把程序拆成两条清晰的边界：纯全计算使用 `->`，带副作用或未证终止的计算使用 `~>`。语言不内置代数作用处理器、通用续延或追踪式垃圾收集器，而是将所有涉及运行时效应的内核原语收束为 `~>` 后面的四块正交机制。

```spore
fn increment(n: Int) -> Int { n + 1 }

fn record_step(counter: Ref[Int]) ~> Int {
    let next = increment(Ref.get(counter));
    Ref.set(counter, next);
    next
}
```

这里 `increment` 是纯函数（`->`），支持编译期归约（`refl`）与立方路径运算（`~~`）；而读取或更新 `Ref[Int]` 必须标记 `~>`，让共享状态变更在每层调用签名上保持显式。

## `~>` 边界内的四类核心机制

Spore 内核中所有依赖 `~>` 的原语和规则分别承担单一职责：

| 机制 | 核心职责 | 规范依据 | 专栏文档 |
| --- | --- | --- | --- |
| `~>` / `-[p]->` 与无界递归 | 二值纯度格、纯逻辑与 Kan 载体隔离、未证终止递归 | [`S-purity`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-purity) · [`S-termination`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-termination) | [~> 纯度边界与终止规则](/zh/runtime-primitives/purity-boundary/) |
| `Ref[A]`（`new`、`get`、`set`） | 进程内显式共享可变单元，基于无环元素约束即时 RC 回收 | [`S-purity`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-purity) · [`D-ref`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#d-ref) | [Ref[A]：无环共享可变单元](/zh/runtime-primitives/ref/) |
| `HostHandle` 与 `pub extern fn` | 宿主不透明资源令牌与单态跨边界 FFI 声明 | [`S-platform`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-platform) · [`G-extern`](https://github.com/spore-lang/spore-spec/blob/main/spec/syntax.md#g-extern) | [HostHandle 与 extern fn](/zh/runtime-primitives/host-handle-and-extern/) |
| `task.run`、`Driver` 与 `Ticket` | 在 `~>` 边界驱动纯 `Task` 树与 `Machine` 状态机并保证清理 | [`S-task`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-task) · [`D-task`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#d-task) | [Task 执行器与 Driver 边界](/zh/runtime-primitives/task-runtime/) |

四者互相正交，不重叠职责：

- **计算边界（`~>` / `-[p]->`）** 负责把宿主效应和未证终止递归挡在证明与纯求值之外，同时通过子类型 `A -> B <: A ~> B` 允许纯函数直接传入运行时回调位。
- **语言内共享状态（`Ref[A]`）** 负责同一运行实例内部的显式可变别名状态，不跨越宿主边界。
- **外部平台接口（`pub extern fn` + `HostHandle`）** 负责外部 I/O、代次校验的资源租约（`HandleResult[A]`）与 `List[Byte]` 字节通道。
- **结构化执行（`task.run`）** 负责把纯归纳任务树（`Task[Req, Reply, A]`）接到事件驱动的 `Driver` 上执行，管理取消与不可中断清理。

## 哪些机制刻意留在 `->` 纯侧

只要场景不需要多方共享可变别名或宿主资源，Spore 就把构造留在纯箭头 `->` 一侧：

- **标量与基础数据**：`Int`、`Rat`、`Scalar`、`Str`、`numeric` 定宽数值、`List[A]` 与 `Array[A]` 全部使用纯箭头 `->` 与值语义。
- **二进制字节序列**：`v0.0.1-alpha.6` 发行版文档中的 [标准库参考](/zh/reference/stdlib/builtin/) 仍包含旧版可变 `ByteBuffer`（`~>`）；当前规范演进方向已将其收敛为纯值语义 `ByteArray`（`->`）配合纯编解码模块 `bytes`，仅在底层唯一持有（`RC == 1`）时原地写时复制。
- **不可变循环对象图**：通过 `cyclic type` 与 `rec { ... }` 构造不可变图与闭环时，不经由 `Ref[A]`，而是由强连通分量（SCC）引用计数块独立追踪并整块回收。
- **并发与状态机描述**：`task { ... }`、`await`、`Task.bind`、`Task.race`、`Task.all`、`Task.with_resource` 与 `task.Machine` 构造的都是纯归纳数据（`->`），只有调用 `task.run` 或 `task.run_machine` 时才进入 `~>`。

若想对照已安装发行版、当前主干与开发分支在实现上的差异，可查阅 [实现与验证](/zh/reference/implementation-status/)。

## 阅读导航

1. 先阅读 [~> 纯度边界与终止规则](/zh/runtime-primitives/purity-boundary/)，掌握 `Purity` 格、Kan 隔离、求值顺序与擦除不变量。
2. 需要进程内显式共享可变状态时，查阅 [Ref[A]：无环共享可变单元](/zh/runtime-primitives/ref/)。
3. 编写平台适配或嵌入宿主时，查阅 [HostHandle 与 extern fn](/zh/runtime-primitives/host-handle-and-extern/)。
4. 对接事件驱动执行器或实现自定义 `Driver` 时，查阅 [Task 执行器与 Driver 边界](/zh/runtime-primitives/task-runtime/)。
5. 需要从整体架构对照 Roc（包括 Platform 与宿主 ABI）、Rust、Go 及代数作用语言时，查阅 [架构对比：Spore、Roc 与其他语言](/zh/runtime-primitives/design-comparisons/)。
