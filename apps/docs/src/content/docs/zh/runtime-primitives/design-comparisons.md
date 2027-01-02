---
title: 架构对比：Spore、Roc 与其他语言
description: 深入对比 Spore 的 ~> 纯度边界、无栈纯数据 Task 异步、确定性引用计数、Platform 与宿主 C ABI 方案，重点剖析与 Roc 及其 Platform/Host 设计的异同。
sidebar:
  label: 对比与 Roc
  order: 6
---

Spore 把四项很少同时出现的设计拼在了一起：

- 用二值静态类别 `Purity`（`->` 与 `~>`）隔离纯计算与运行时效应，同时内建依值类型与立方路径证明；
- 用无栈纯归纳数据 `Task` / `Machine` 描述异步与状态机，并交由统一调度器执行；
- 无追踪式 GC，采用确定性引用计数（纯值 + `RC == 1` 原地 COW `ByteArray` + 静态无环 `Ref[A]` + SCC 整块回收 `cyclic type` / `rec`）；
- 采用可做静态能力审计的 Platform，并在宿主边界使用封闭数据类型通道。

如果想看具体源码级并排对比（Rust、Roc、Koka、Rattle、Bend、F*、MoonBit、Agda、Lean 4），可访问主站的 [语言对比索引](https://spore-lang.dev/zh/compare/)。想分清并发等待 I/O 和在多个 CPU 核心或 GPU 上拆分纯计算的区别，可以看 [Bend 与 Spore 的并行计算对比](https://spore-lang.dev/zh/compare/bend/)。

本页专门聚焦**运行时原语、协程/异步模型、Platform 架构与宿主 C ABI 设计**，重点对照直接启发过 Spore 的 [Roc](https://github.com/roc-lang/roc)。

## 一、与其他主流语言路线的横向总览

下表从纯度边界、异步/协程模型、内存管理与宿主 FFI 边界四个维度对照六类设计：

| 语言 / 流派 | 纯度与效应边界 | 协程 / 异步模型 | 内存管理模型 | 宿主与 FFI 边界 |
| --- | --- | --- | --- | --- |
| **Spore** | 二值 `Purity` 格（`->` / `~>` / `-[p]->`），纯函数强制可证终止（`S-termination`） | 无栈纯归纳 `Task` 树（`task { ... }` / `await`）+ `Machine` + 共享无栈调度器 | 确定性 RC + `RC == 1` COW + 无环 `Ref[A]` + SCC 整块回收 | 封闭跨界数据通道（`pub extern fn`）、`HostHandle` 代次租约、`spore audit` 审计 |
| **Roc** | 平台定义效应（`!` 标记），无内嵌证明项与 `Path` 立方约束 | 由各个 Platform 宿主自行实现调度与事件循环，无统一 `Task` 树 | 引用计数 + `RC == 1` 原地 COW；分配器由宿主通过 `RocOps` 供给 | C ABI `RocOps` 上下文表、暴露 `RocStr`/`RocList` 内存布局、`roc glue`、外科手术式链接 |
| **Rust** | 所有权、借用检查与 `unsafe` 边界，不区分编译期可证终止纯箭头 | 编译器生成扁平内联 `Future` 状态机（无栈协程，多执行器生态） | 编译期仿射所有权与借用检查（确定性析构，零 GC） | 直接裸指针 C ABI（`extern "C"`），`unsafe` 边界内无静态能力追踪图 |
| **Go 等有栈运行时** | 所有函数皆可带副作用，无语言级纯核心子集 | 有栈绿色线程（goroutine），支持动态扩容栈与抢占调度 | 并发追踪式垃圾收集器 | 由运行时桥接 C FFI（如 cgo），跨边界有切栈与 GC pin 开销 |
| **代数作用语言（Blood / Koka / OCaml 5）** | 可扩展 Effect Rows 与多态处理器签名 | 分界续延（单次或多次恢复的 handler） | GC（OCaml 5）、Perceus RC（Koka）或代际引用（Blood） | 效应由库级 handler 拦截处理；多次恢复续延会破坏静态资源清理顺序 |
| **依值证明语言（Lean 4 / Idris 2 / F*）** | `IO` / `Eff` 单子或经抽取的底层语言（`F*` Steel / Low*） | 单子回调，或抽取为 C/Rust 命令式代码 | 引用计数（Lean 4）、QTT / 目标运行时决定 | 外部函数直接标为不透明信任原语，缺乏统一 Platform 宿主模型 |

各类路线的核心取舍在于各自保护的重点不同：

- **对比 Rust**：Rust 把 `async fn` 编译成零额外堆分配的内联状态机，并在 `unsafe` 里放开完整的 C 结构体指针互操作，系统性能上限极高；Spore 放弃了任意裸指针与内联状态机的隐式糖衣，换取纯函数一侧默认可证终止、可做等式归约（`refl` / `~~`），以及无须 `unsafe` 的并发资源保证。
- **对比 Go 等有栈协程**：有栈协程允许在任意嵌套 helper 深处直接挂起，几乎没有“函数染色”；Spore 选择彻底无栈的显式 `Task` 数据树，使得每个挂起点在纯值层面清晰可见，消除栈帧泄漏或截留资源清理的可能，同时彻底避免追踪式 GC。
- **对比代数作用语言（Blood / Koka / OCaml 5）**：代数作用允许中途拦截并重放续延，表达能力极强；Spore 在 `S-purity` 中明确舍弃内置代数作用处理器，就是为了确保 `Cleanup` 清理步绝不会被上层 handler 截断、跳过或重放多次，同时保持调度器极简。
- **对比 Lean 4 / Idris 2 / F***：证明辅助器侧重数学库与交互式策略证明，而 Spore 把依值类型、立方相等直接融进原生编译器（Cranelift）、结构化任务调度器与独立 Platform 宿主生态中，无需依赖外部 C/Lean 工具链就能交付原生程序。

## 二、Spore 与 Roc 的语言及运行时对比

Spore 在立项架构上明确吸收过 [Roc Platform](https://www.roc-lang.org/docs/stable/langref/platforms/) 的核心直觉：**用 Platform 把纯粹的应用逻辑和 OS 副作用完全隔开、不引入追踪式 GC（靠 RC + COW 回收）、用预链接模板消除普通开发者装系统链接器的门槛**。在此基础上，两者在语言语义和运行时模型上走出了四条关键分岔：

1. **类型系统与语言内证明**：Roc 采用面向日常应用开发的 Hindley-Milner 推导、结构化记录/标签联合与 Abilities；Spore 则把宇宙多态依值类型（`Type@<u>`）、精化类型（`when`）、同一类型 `Id`（`~=`）和立方路径 `Path`（`~~`）直接内置到编译器核心，并用 [`S-purity`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-purity) 四条隔离规则把 `~>`、`Ref[A]`、`HostHandle` 严格挡在 Kan 载体与函数外延性之外。
2. **纯度格与终止性边界**：Roc 用 `!` 标记副作用函数，但不要求纯函数在类型层可证终止。Spore 用静态 `Purity` 半格（`Pure <= Runtime` 与 `[p: Purity]` 多态）配合 [`S-termination`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-termination)，要求所有 `->` 函数必须可证终止（结构递减或显式 `decreases`），而将未证终止递归和 I/O 一并收口到 `~>`。
3. **可变状态与循环数据拆分**：两者都用 `RC == 1` 就地写时复制优化纯容器。Roc 倾向让可变性停留在宿主效应里；Spore 则显式划出三层分工：二进制字节序列收敛为纯值语义 `ByteArray`（`->` + COW）、进程内显式可变共享收敛为静态无环 `Ref[A]`（`~>`）、不可变图与闭环使用 `cyclic type` + `rec { ... }`（由 SCC 引用计数整块回收）。
4. **异步调度与清理契约**：Roc 将并发调度、阻塞或异步回调模型完全交由各个 Platform 自主实现；Spore 则在标准库与运行时内置一套统一的结构化归纳任务协议（`Task` / `Cleanup` / `Machine` + 共享执行器 `task.run` / `Driver` / `Ticket`），确保 [`S-task`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-task) 与 [`D-task`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#d-task) 规定的 `Bracket` 原子清理（含 `CancelOutcome.AlreadyCompleted` 竞争窗口）和 `Race` / `All` 作用域取消在所有宿主上完全一致。

## 三、Spore Platform 与 Roc Platform 及宿主 C ABI 的区别

双方在 Platform 边界上的工程取舍差异最为明显：

| 对比维度 | Roc Platform & Host | Spore Platform & Host |
| --- | --- | --- |
| **平台契约声明** | 平台文件声明 `provides { main_for_host! }` 与暴露给应用的效应模块 | `spore.toml` 声明 `contract-module`、`adapter-function`（`connect`）、`host-module`、`exposes` 与 `target` |
| **宿主上下文与调用入口** | 从早期全局 C 符号（`roc_fx_*`）演进为由宿主构造传入的 `RocOps` 上下文结构体（含 `env` 与 `hosted_fns` 函数表） | 仅在选定平台私有宿主模块顶层允许声明单态 `pub extern fn ... ~>`，按来源、目标协议和完整签名校验并装配 |
| **内存分配器归属** | **宿主主导分配**：宿主必须在 `RocOps` 中提供 `roc_alloc`、`roc_realloc`、`roc_dealloc`（适合按请求配 Arena） | **运行时主导分配**：Spore 编译器/运行时自己管理内部 RC/COW 分配，宿主自身原生内存留在边界外 |
| **跨边界数据表示** | **直接暴露 C ABI 布局**：`RocStr`、`RocList`、自定义记录与标签联合通过 `roc_std` 和 `roc glue` 直接按 C 内存布局零拷贝共享 | **封闭跨界通道**：内部 `Value` 与 RC 头完全私有，仅允许封闭集合 `Abi` / `DataValue` 过界（`Unit`、`Bool`、`Int`、`Str`、`List[Str]`、`List[Byte]`、`HostHandle`、`HandleResult[A]`） |
| **资源句柄安全** | 由各平台宿主自己靠约定保证句柄或指针不悬垂 | 协议层强制约束：`HostHandle` 禁止用户源码构造，所有接收它的宿主操作必须返回 `HandleResult[A]`（`Ok` / `StaleHandle`），配合槽位代次与租约检查 |
| **快速免系统链接器构建** | Surgical Linker（外科手术式链接器）把编译产物直接修补进预编译平台宿主二进制 | 预链接托管运行时 `TEMPLATES` 保留至多 32 MiB 代码槽位，将编译后的代码与数据装入模板 |
| **静态审计与纯 Spore 适配** | 缺少把逻辑证明依赖与运行时外部操作分离审计的工具链模型 | `spore audit` 区分 `logical` 与 `runtime` 可达外部调用；启动器按实例授权（如 `--allow-argv-read`）；支持用纯 Spore 编写 `provider.sp` 适配器 |

### 为什么 Spore 不照搬 Roc 暴露裸 C RC 布局的做法

Roc 通过 `roc_std` 和 `roc glue` 把 `RocStr`、`RocList` 以及自定义 ADT 的精确 C ABI 布局暴露给宿主，带来了极高的零拷贝吞吐量；但它也直接暴露出三个工程痛点，正是 Spore 刻意规避的地方：

- **跨语言 RC 所有权极易出错**：只要列表里嵌套字符串或记录，宿主侧手写或胶水生成的 C/Zig/Rust 代码就必须严丝合缝地配合每一次引用计数增减与 `RC == 1` 写时复制分离；一旦一端多减或漏加，立刻变成 double-free 或内存泄漏。
- **编译器内部表示强耦合**：只要编译器调整小字符串标志位、RC 计数头结构或标签判别位布局，所有预编译平台二进制与各语言的 `glue` 模板就必须全部同步重建。
- **破坏安全与审计边界**：把任意聚合堆指针直接交给外部 C 代码后，语言很难继续守住无环 `Ref`、`HostHandle` 租约安全以及 `spore audit` 的边界不变量。

### Spore 当前 ABI 现状与未来通用 C ABI SDK 演进方向

截至目前，Spore 的外部二进制边界依然保持高度收敛，**尚未推出通用的聚合类型 C ABI SDK**，现有能力分成四条窄口：

1. **纯标量 C 目标文件（`sporec build --object`）**：导出单个符号 `int32_t spore_main(int64_t *out, int64_t ...)`，仅支持一阶纯 `Int`、`Bool`、`Unit` 与受检有符号 64 位运算（返回 `0` 成功、`1` 溢出），不支持结构体、字符串、闭包或 `~>` 宿主调用。
2. **WebAssembly 导出（`--wasm` / `--wasm-batch` / `web` 示例）**：分别提供标量 `spore_main`、按列排布内存的 `spore_batch(n)`，以及极简字节包线存入口（`init`、`input`、`run`、`stdout_ptr/len`、`stderr_ptr/len`）。
3. **类型安全的 Rust 嵌入接口（`sporec-driver::platform`）**：已经提供了完整的多实例嵌入协议——`Checked::load` 校验快照、`link(origin, Bindings<S>)` 校验与绑定、`Abi` / `DataValue` 封闭跨界值、`Resources<T>` 代次租约管理，以及 `Poll::Pending` 挂起配合 `Wake` 单次恢复（当前绑定在解释器实例 `Instance` 上）。
4. **原生托管可执行文件（`spore build`）**：使用同构建版本私有的调用约定，运行在预链接模板之内。

未来如果要落地面向 C / C++ / Swift / Python / Go 的**通用 C ABI SDK**，最合理的路线是**取 Roc 与 Spore 各自所长**：

- **借鉴 Roc 新版的 `RocOps` 上下文设计**：定义一个显式的实例上下文结构体 `SporeOps`（承载宿主 `env` 指针、外部操作表、事件循环 `Wake` 恢复入口与可选宿主内存钩子），替代全局符号链接，天生支持同进程多实例隔离运行。
- **守住 Spore 现有的封闭不透明边界**：不向 C 暴露内部 `Value` 与 RC 头，而在 `spore.h` 中传递**不透明值句柄、显式长度切片视图（`Abi::Bytes`）与 `HostHandle` / `HandleResult` 包装**，仅按需为单态 `pub extern fn` 声明生成轻量的 C 函数签名桩。
- **保持静态审计与授权隔离不变**：项目清单 `spore.toml` 依然无权加载任意原生动态库或自行授予 I/O 权限，所有能力始终由嵌入宿主或启动器在链接/启动时显式提供。

## 四、Spore 方案客观存在的代价

这套“纯内核 + 无栈 `Task` + 封闭宿主边界”的组合换来了可证明性、可审计性与无泄漏清理，但也带有不可忽视的现实代价：

- **`task { ... }` 内的写法更约束**：由于续接回调强制要求 `->`，不能像在 Rust / Go 里那样在两个 `await` 中间顺手写 `Ref.set` 或打印调试日志；所有外部交互都必须显式写进 `(Req, Reply)` 协议，且跨模块组合不同协议需要写协议提升胶水，无限循环必须手动拆成 `task.Machine`。
- **任务调度存在堆分配与调度常数成本**：与 Rust 编译期压扁成单个内联状态机的零分配 `async fn` 不同，Spore 的 `Task` 节点和续接闭包分配在堆上并由统一调度器驱动，更适合文件/网络/子进程等粗粒度 I/O 边界，而非微秒级高频内存内轻量协程。
- **跨 FFI 边界无法直接零拷贝强转复杂结构体**：因为刻意拒绝把内部布局裸露给 C，与现有大型 C/C++ 库深度高频交互时，必须付出显式字节通道序列化或句柄转换的成本，需要靠纯 COW `ByteArray` 与批量字节接口把边界次数做粗。
