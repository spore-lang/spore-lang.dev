---
title: Ref 共享可变单元
description: 用 Spore alpha.6 验证 Ref 的求值顺序、别名和嵌套引用，了解何时选择字节缓冲区或宿主句柄。
sidebar:
  order: 3
---

`builtin.Ref[A]` 保存一个可被多处读写的值。创建、读取和更新都要求运行时箭头 `~>`。签名见 [builtin 标准库参考](/zh/reference/stdlib/builtin/)。

## 原语接口

`builtin.sp` 将 `Ref` 声明为宇宙多态原语类型，并只暴露三个内核操作：

```spore
pub primitive type@<u> Ref[A: Type@<u>] {
    pub primitive fn@<v> new[T: Type@<v>](initial: T) ~> Ref[T];
    pub primitive fn@<v> get[T: Type@<v>](cell: Ref[T]) ~> T;
    pub primitive fn@<v> set[T: Type@<v>](cell: Ref[T], value: T) ~> Unit;
}
```

请通过 `Ref.new` 创建新单元。编译器拒绝用记录语法 `Ref {}` 构造引用。

## 动态求值语义

三个操作均从左到右按值求值。

1. **`Ref.new(initial)`** 先求值 `initial` 一次，分配一个独立可变单元并写入该初值，返回句柄。两次 `Ref.new` 分配的单元彼此完全独立。
2. **`Ref.get(cell)`** 求值 `cell` 一次，读取该单元当前保存的值。
3. **`Ref.set(cell, value)`** 先求值 `cell`，再求值 `value`，用新值覆盖原值并返回 `()`。

把同一单元传给多个函数或保存在闭包中，每次读取都能看到它最近一次写入的值。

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

## 嵌套引用

在 `v0.0.1-alpha.6` 中，单元可以保存另一个引用。把下面这段代码保存为 `cell.sp`。

```spore
fn main() ~> Int {
    let a = Ref.new(1);
    let b = Ref.new(a);
    Ref.set(Ref.get(b), 7);
    Ref.get(a)
}
```

运行 `spore run --script cell.sp` 得到 `7`。`Ref.get(b)` 取得的就是 `a` 指向的单元，写入后通过 `a` 也能看到新值。

[编译器 #368](https://github.com/spore-lang/spore/pull/368) 和[规范 #119](https://github.com/spore-lang/spore-spec/pull/119) 提议限制单元可保存的类型，以排除引用环。alpha.6 接受嵌套引用和函数值。程序不应依赖单元的具体回收时机。

## 如何选择

- 多个调用方需要看到同一个计数器或共享状态的更新时，使用 `Ref[A]`。
- 要按偏移更新固定大小的数据时，使用 [`ByteBuffer`](/zh/reference/memory-and-bytes/)。要把结果交给纯函数，先取快照。
- 状态只从输入传到输出时，直接返回新值。对宿主持有的资源，使用 [`HostHandle`](/zh/runtime-primitives/host-handle-and-extern/)。
