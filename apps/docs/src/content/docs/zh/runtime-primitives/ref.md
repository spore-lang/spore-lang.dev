---
title: Ref[A]：无环共享可变单元
description: 了解 builtin.Ref[A] 的原语签名、从左到右求值语义、静态无环约束如何保证即时引用计数回收，以及何时选择纯函数替代方案。
sidebar:
  order: 3
---

`builtin.Ref[A]` 是 Spore 用于进程内共享可变状态的唯一单元类型。所有对 `Ref` 的分配与读写都要求运行时箭头 `~>`，使状态变更保持显式求值顺序，并与纯逻辑证明隔离。完整条目见 [builtin 标准库参考](/zh/reference/stdlib/builtin/) 与 [`D-ref`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#d-ref)。

## 原语接口

`builtin.sp` 将 `Ref` 声明为宇宙多态原语类型，并只暴露三个内核操作：

```spore
pub primitive type@<u> Ref[A: Type@<u>] {
    pub primitive fn@<v> new[T: Type@<v>](initial: T) ~> Ref[T];
    pub primitive fn@<v> get[T: Type@<v>](cell: Ref[T]) ~> T;
    pub primitive fn@<v> set[T: Type@<v>](cell: Ref[T], value: T) ~> Unit;
}
```

程序不能用记录字面量 `Ref {}` 伪造单元，也不能在用户模块重新声明原语副本；一切分配与读写都经过这组接口。

## 动态求值语义

三项操作严格遵循从左到右按值求值：

1. **`Ref.new(initial)`** 先求值 `initial` 一次，分配一个独立可变单元并写入该初值，返回句柄。两次 `Ref.new` 分配的单元彼此完全独立。
2. **`Ref.get(cell)`** 求值 `cell` 一次，读取该单元当前保存的值。
3. **`Ref.set(cell, value)`** 先求值 `cell`，再求值 `value`，用新值覆盖原值并返回 `()`。

当同一单元格句柄以别名传入多个函数或被多个闭包捕获时，所有读写按实际运行时的执行顺序共享观测结果：

```spore
fn bump(cell: Ref[Int], delta: Int) ~> Int {
    let next = Ref.get(cell) + delta;
    Ref.set(cell, next);
    next
}

fn isolated() ~> Int {
    let first = Ref.new(10);
    let second = Ref.new(20);
    Ref.set(first, 15);
    Ref.get(first) * 100 + Ref.get(second)
}

fn alias() ~> Int {
    let cell = Ref.new(1);
    let same = cell;
    let step = () => bump(same, 4);
    let a = step();
    let b = bump(cell, 2);
    10 * a + b
}
```

`isolated()` 返回 `1520`，而 `alias()` 返回 `57`（先执行 `a = 5`，随后在同一 `cell` 上执行 `b = 7`）。其中 `let step = () => bump(same, 4)` 在构造闭包时并不修改 `cell`，直到 `step()` 真正被调用才触发读写。

## 无环元素约束与确定性回收

Spore 不使用追踪式垃圾收集器（GC），而是依赖引用计数进行确定性回收。如果允许在 `Ref[A]` 中存放闭包、嵌套的 `Ref` 或可成环数据，写入自身可达堆图就可能产生无法自动解开的循环引用。

为在源头阻止通过可变单元构环，并确保 `Ref` 单元及其被覆盖的旧值在不再可达时立即回收，[`S-purity`](https://github.com/spore-lang/spore-spec/blob/main/spec/semantics.md#s-purity) 将 `Ref[A]` 的元素限制为静态**无环数据**（经泛型实例与字段展开按结构检查）：

| 在 `Ref[A]` 中的资格 | 覆盖的类型范围 |
| --- | --- |
| **允许**（静态无环数据） | 纯基础与数值原语（`Int`、`Rat`、`Scalar`、`Str`、`numeric.*`）、`ByteArray`、`HostHandle`、`Id`、`Type@<u>`、`when (C)` 精化类型、元组与依值对，以及所有可达非擦除字段均无环的记录与归纳类型（`erased field` 不进入运行存储，不阻碍无环判定） |
| **拒绝**（可携带闭包、函数或闭环） | `Ref` 本身（如 `Ref[Ref[Int]]`）、任意函数箭头（`->`、`~>`、`-[p]->`）、携带查找函数字段的 `Array[A]`、`Path` 与维度类型，以及 `cyclic type` 声明或字段可达 `cyclic type` 的类型 |

同时，`Ref[A]` 不属于 Kan 载体（`non_kan_carrier`）：你可以用 `Id`（`~=`）和 `refl` 陈述同一引用句柄的命题相等，但不能构造 `Path[Ref[Int], a, b]` 或沿着路径运输可变单元。

## 何时使用 `Ref[A]` 与替代方案

只有当 `~>` 计算的多条路径或闭包必须通过同一个身份共享修改时，才引入 `Ref[A]`：

- **线性的状态演进**：使用纯参数传递（`->`），例如折叠、`Parser` 状态或 `task.Machine`，这样函数仍可参与证明且不污染调用者签名。
- **二进制协议与字节缓冲**：使用值语义的纯函数类型 `ByteArray`（`->`）与 `bytes` 模块，唯一引用（`RC == 1`）即可直接原地修改，无需可变别名。
- **外部系统资源**：使用宿主签发的 `HostHandle`（`~>`），让文件、时钟与套接字的生命周期留在宿主表中统一校验。
- **进程内共享状态**：当明确需要跨调用共享一个可写计数器、无环状态快照或工作区配置时，使用 `Ref[A]`（`~>`）。
