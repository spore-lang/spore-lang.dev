# Spore 证明目标

[Lab 的设计决定](open-questions.md#d1-填洞与写入权限)说明希望语言怎样工作。下面区分模型已经证明的性质和实现仍需满足的条件。

## G1 可信边界

### 用户证明、语言模型和编译器各自保证什么？

**程序**：用户把命题和证明写在 `.sp` 文件里，Spore 编译器直接检查。证明只约束写下的命题，不判断命题是否完整表达需求。

**模型**：[Agda 证明](https://github.com/spore-lang/spore-spec/blob/2c1450b/proofs/README.md)研究核心演算和运行时语义。[观察回放](https://github.com/spore-lang/spore-spec/blob/2c1450b/proofs/Replay.agda)只复核选定的实现结果。

**待证**：在明确的语言子集和宿主假设下，实际执行的可观察行为都应由核心语义允许。安全性与最终返回分开论证，后者还需要调度和资源前提。

## G2 纯核心与终止

### 哪些计算能进入类型和证明？

**已证片段**：[`Consistency.agda`](https://github.com/spore-lang/spore-spec/blob/2c1450b/proofs/Consistency.agda) 给出纯核心模型的 `consistency : Tm ε Empty → ⊥`，即空上下文中不能构造空类型的项。

**待证**：在同一演算中证明代入、归约保型、纯闭项进展与正规化，覆盖归纳类型的严格正性、依赖消去、递归下降和纯度代入。

**反例**：运行时读取不能通过捕获闭包进入类型计算；无递减依据的纯递归和未填洞不能充当证明。

## G3 相等与立方计算

### 何时可以归约，何时必须提供路径？

**已有模型**：[Identity](https://github.com/spore-lang/spore-spec/blob/2c1450b/proofs/Cubical/Identity.agda) 与 [Kan](https://github.com/spore-lang/spore-spec/blob/2c1450b/proofs/Cubical/Kan.agda) 覆盖同一类型消去、路径、运输与部分填充。`Id` 本身不要求 Kan 载体，路径和双向转换有这一要求。

**待证**：按类型构造逐一证明维度代入、相交面、运输与填充保型。保留 `Id.inductor` 的反身计算，不把往返路径当作定义相等。

**反例**：相交面冲突时必须拒绝。即使能构造反身运输回到原值的路径，也不能据此让检查器直接归约到原值。[相等证据复用](open-questions.md#d4-相等证据复用)

## G4 从源码到核心

### 展开之后检查的还是原命题吗？

**已有模型**：[Inference](https://github.com/spore-lang/spore-spec/tree/2c1450b/proofs/Inference) 研究推断与声明解释。[模块归约草稿](https://github.com/spore-lang/spore-spec/pull/69)只在固定引用和模块归属等前提下研究实现替换。

**待证**：固定原稿、名称绑定、性质及允许的公设。证明隐式实参、重载、转换和模式展开保留类型、纯度、求值顺序与原命题。

**反例**：把 `grow(n) ~= n + 1` 换成 `grow(n) ~= grow(n)`，新等式可证，却不能作为[原任务](open-questions.md#d1-填洞与写入权限)的证书。

## G5 擦除与执行

### 删除证明，会不会删掉本来要执行的操作？

**已有模型**：[Erasure](https://github.com/spore-lang/spore-spec/tree/2c1450b/proofs/Erasure) 覆盖需求分析、闭包和调用等片段。运行时不读取某个参数，不等于可以跳过实参求值。

**待证**：建立已检查核心项与实际擦除结果之间的对应关系。覆盖闭包捕获、部分应用、记录重建和路径运输，保持返回值、状态、宿主事件和发散行为。

**反例**：[守卫](open-questions.md#d7-匹配与条件)失败后，要保留已发生的操作，不能重新读取主语或提前提交下一项请求。即使某个结果被擦除，也不能删去产生它的副作用。

## G6 任务与宿主

### 取消与获取同时发生，何时可以向父任务交付结果？

**已证片段**：[Cancellation](https://github.com/spore-lang/spore-spec/blob/2c1450b/proofs/Task/Cancellation.agda) 在宿主履约、从空作用域开始并结束的执行中配对获取与清理。[Pending](https://github.com/spore-lang/spore-spec/blob/2c1450b/proofs/Task/Pending.agda) 在队列有效且应答通过凭证核验等前提下，证明取出一项不会打乱剩余应答的顺序。

**待证**：把 [Rust 执行器](https://github.com/spore-lang/spore/blob/37ab101/crates/sporec-driver/tests/platform/executor.rs) 的每个可见步骤对应到模型。对任意嵌套的 `Race`、`All` 和 `Bracket`，同一应答序列插入有限次暂停与恢复后，结果和外部顺序应保持一致。

**反例**：若取消时 `AlreadyCompleted` 带回句柄，父任务必须等清理完成。漏释放、重复释放和提前返回都违反要求。宿主隐瞒获取、永不应答或系统强制终止不在保证内。

## G7 从核心到机器码

### 如何证明交付的字节保留程序语义？

**已有证据**：[Exprc](https://github.com/spore-lang/spore/blob/37ab101/examples/exprc.sp) 证明表达式到抽象栈机的语义保持，不是对 Spore 原生后端的证明。不同后端在样例上结果相同也只是有限观察。

**待证**：先限定纯整数表达式和目标平台，把擦除、指令选择、优化、链接、装载与输出协议连接到实际交付字节。明确整数范围、运行库和机器模型假设。

**反例**：颠倒减法操作数、静默截断大整数或错接入口，验证都应发现相应的语义变化。

## G8 复核与交付

### 什么时候可以把一项结果标为已证明？

**复核**：在 [spore-spec](https://github.com/spore-lang/spore-spec/blob/2c1450b/proofs/README.md) 中用 Agda 2.9.0 运行 `mise run test:proofs`，分别检查普通和立方模型。记录定理类型、输入范围、前提、依赖与复现命令。

**交付**：为编译器、平台和实际产物记录版本。只有各层定理的输入和假设相接，才能合并结论。尚未证明的前端、运行库或宿主必须明确列为信任前提。

**反例**：解释器和目标机若共用一份写错的减法，两者仍可能一致。需要独立的行为规格检验减法本身，不能把一致性当作这个运算正确的证明。
