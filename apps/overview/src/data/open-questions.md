# Spore Lab 开放问题

[D1–D8 已在 Lab 定案](#d1-填洞与写入权限)，部分实现仍是草稿。个人选择只针对新问题。[证明目标](proof-goals.md)另列。

## D9 不可达的匹配臂

### 一条规则永远选不到，编译器要提醒吗？

按 [D7](#d7-匹配与条件) 的守卫设计，传感器有正读数时返回 2，零或负数返回 1，缺失返回 0。下面的代码可在[编译器草稿 #225](https://github.com/spore-lang/spore/pull/225) 运行。

```spore
type Reading {
  cases {
    case Missing;
    case Value { field n: Int; }
  }
}

fn classify(r: Reading) -> Int {
  match r {
    Reading.Value { n: let x }
      when x > 0 => 2,
    Reading.Value { ... } => 1,
    Reading.Missing {} => 0
  }
}

static main = classify(
  Reading.Value { n: 3 }
);
```

**覆盖与顺序是两个问题。** 读数为 0 时，第一臂的条件不成立，第二臂返回 1。删掉第二臂就会漏掉零和负数。如果第二臂也绑定 `x` 并加上 `when x <= 0`，两个条件虽然互补，编译器仍会报覆盖不足。它只用无守卫的臂判断穷尽性。

**试着交换前两臂。** `main` 的结果从 2 变成 1。匹配仍然穷尽，但正数那一臂永远不会执行。[匹配规则](https://github.com/spore-lang/spore-spec/blob/2c1450b/spec/semantics.md#s-match)允许重叠，还没规定怎样诊断完全不可达的臂。

- **A · 不提示。** 只检查有没有遗漏，顺序错误由行为测试发现。
- **B · 警告。** 只有前面的无守卫模式已覆盖整条臂时才提示，并标出遮住它的位置。
- **C · 拒绝。** 同样只看能确定的遮挡，但要求作者删除或调整不可达的臂才能通过检查。

**建议 B。** 原顺序不能报警，交换后应指出第二臂。不要因为前面出现过带守卫的同一模式就断定后面不可达。

## D10 洞的名字

### 两个洞都需要整数，怎样区分它们？

一个解码器里，长度和偏移量可能都是 `Int`。[现行语法](https://github.com/spore-lang/spore-spec/blob/2c1450b/spec/syntax.md#g-holes)只接受 `@{}`，每个洞都是独立义务。[D1](#d1-填洞与写入权限) 解决了谁能写入，没有规定作者能否给洞加一个便于讨论的名字。

- **A · 只用位置。** 以文件、所在定义和范围区分，不增加语法。
- **B · 编辑器显示标签。** 从绑定或字段名生成提示，不写进源码。换编辑器后提示可能不同。
- **C · 在源码中命名。** 例如用 `@{length}` 标注意图。需要扩展语法，同名也不能共享解或授权。

**建议 B。** 先看长度与偏移量的提示是否足够。无论选哪项，移动源码后都须重新确认目标，旧的洞 ID 不能授权新位置。

## 已定设计

### D1 填洞与写入权限

**B · 授权一次替换。** [工具草稿 #212](https://github.com/spore-lang/spore/pull/212) 的 `check-fill` 默认只读。作者加 `--apply` 才写入指定洞的一个表达式。写前重验原有性质，源码、清单或 `spore.lock` 变化都会让旧洞 ID 失效。固定 [Grow](https://github.com/spore-lang/spore/blob/37ab101/examples/grow.sp) 的加一性质后，`n + 1` 通过，`n + 2` 被拒绝。

### D2 泛型候选

**A · 登记时固定输入。** 沿用[主干规则](https://github.com/spore-lang/spore-spec/blob/2c1450b/spec/semantics.md#s-overload)。登记时显式实例化 `keep[A]`，不等调用时再推断输入。即使没有调用，也要[拒绝未固定的候选](https://github.com/spore-lang/spore-spec/blob/2c1450b/spec/conformance/cases/static/reject/overload-unfixed.sp)。

### D3 算术证据

**A · 显式引理。** 用 `Int.nonzero_of_pos(d, h)` 从正数证据推出非零。`Int.division_equation` 和 `Int.remainder_bounds` 要求同一组操作数的 `Int.division_valid` 成功证据，不是所有输入的正确性公设。[规范草稿 #84](https://github.com/spore-lang/spore-spec/pull/84) · [标准库草稿 #223](https://github.com/spore-lang/spore/pull/223)

### D4 相等证据复用

**B · 只推荐局部证据。** [编辑器草稿 #212](https://github.com/spore-lang/spore/pull/212) 在局部有唯一匹配的 `UniqueId` 或 `UniquePath` 时，复查并建议显式调用 `squash` 或 `path_squash`。不因端点相同就把两份证明当作定义相等。

### D5 模块归约

**C · 模块外只依赖签名和导出的性质。** [主干规范](https://github.com/spore-lang/spore-spec/blob/2c1450b/spec/semantics.md#s-visibility)仍允许跨模块展开透明定义。限制归约不影响运行时调用。[规范草稿 #69](https://github.com/spore-lang/spore-spec/pull/69) · [编译器草稿 #210](https://github.com/spore-lang/spore/pull/210)

### D6 资源清理

**A · 原作用域负责到底。** 沿用[任务语义](https://github.com/spore-lang/spore-spec/blob/2c1450b/spec/semantics.md#d-task)。取消时若 `AlreadyCompleted` 带回句柄，仍须释放一次。父任务等清理完成才返回，即使清理很慢。[主干测试](https://github.com/spore-lang/spore/blob/37ab101/crates/sporec-driver/tests/platform/executor.rs) · [G6 证明边界](proof-goals.md#g6-任务与宿主)

### D7 匹配与条件

**B · 只用 `P when C => e` 作守卫。** 模式成功后才求值条件，成功证据只在本臂有效。守卫失败不能排除这个模式。解释器与原生后端都保留已发生的副作用，继续下一臂时不重复读取主语。`if` 仍是分支表达式。只有无守卫的模式计入穷尽性。[规范草稿 #83](https://github.com/spore-lang/spore-spec/pull/83) · [编译器草稿 #225](https://github.com/spore-lang/spore/pull/225) · [读数示例](#d9-不可达的匹配臂)

### D8 包与类型身份

**A · 按解析后的包实例区分。** 主干只共享依赖图中已统一的实例。两条路径解析到同一规范目录可以共享；同名、同版本或源码相同，都不足以合并两个实例。[回归测试草稿 #222](https://github.com/spore-lang/spore/pull/222) 覆盖菱形依赖和不同来源。
