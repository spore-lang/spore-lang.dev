---
title: 学习 Spore 语言
description: 用记录、模式匹配和列表给苗圃清点幼苗。先验证计数规则，再让程序记住每批到货后的总数。
sidebar:
  order: 2
---

在[开始使用](/zh/getting-started/)里，我们算出了 `grow(41)` 的结果是 `42`。假设苗圃已经清点了 41 株幼苗，又收到一株散苗，随后送来一整盘，每盘两行，每行四株。现在库存表上该填多少？

下面每段 Spore 代码都是**完整的程序**。在空目录里把第一段保存为 `tally.sp`。每学一步，就用新代码替换整个文件，再运行：

```bash
spore check tally.sp
spore run tally.sp
```

## 给中间结果起名

```spore
fn grow(n: Int) -> Int { n + 1 }

fn main() -> Int {
    let after_one = grow(41);
    let in_tray = 2 * 4;
    after_one + in_tray
}
```

结果是 `50`。读一读 `fn grow(n: Int) -> Int`：函数名是 `grow`，参数 `n` 是整数，返回值也是整数。箭头 `->` 表示这是一个会终止的纯计算：`grow` 只根据输入计算结果，不读写可变状态。入口函数 `main` 没有参数。对于这样的单文件程序，`spore run` 会显示 `main` 的返回值。

`let` 给一个值绑定局部名称。每条绑定以 `;` 结尾，最后一个表达式不加分号，它的值就是整个代码块的结果。算完最后那次加法，`after_one` 仍然是 `42`。

## 用记录描述一盘苗

只看 `2 * 4`，不容易分清哪个数是行数。用**记录**给两个数分别命名，再用**精化类型**排除负数。

```spore
static Count = Int when (self >= 0);

type Tray {
    pub field rows: Count;
    pub field per_row: Count;
}

fn size(t: Tray) -> Int { t.rows.value * t.per_row.value }

fn main() -> Int {
    let small = Tray { rows: 2, per_row: 4 };
    42 + size(small)
}
```

`static` 给精化后的类型取名为 `Count`。`when (self >= 0)` 里的 `self` 指待检查的整数。这里编译器能直接验证 `2` 和 `4` 都满足条件。`pub` 允许在 `Tray` 外使用这些字段。`t.rows` 的类型是 `Count`，再用 `.value` 就能取出底层的 `Int` 做乘法。

先试试 `rows: 0`，再改成 `rows: -1`。零符合条件，所以第一次运行得到 `42`。第二次连检查都过不了，因为无法证明 `-1 >= 0`。这里的非负约束只加在两个字段上，程序里其他的 `Int` 不受影响。比如 `size` 返回的仍然是 `Int`。

## 用模式匹配区分散苗和整盘苗

整盘苗要记下行数和每行的株数，散苗只需记一株。用 `cases` 定义一个**归纳分支类型**（类似其他语言的枚举），让每个分支只携带自己需要的数据。

```spore
static Count = Int when (self >= 0);

type Tray {
    pub field rows: Count;
    pub field per_row: Count;
}

fn size(t: Tray) -> Int { t.rows.value * t.per_row.value }

type Entry {
    cases {
        Single;
        Full { pub field tray: Tray; }
    }
}

fn step(n: Int, entry: Entry) -> Int {
    match entry {
        Entry.Single {} => n + 1,
        Entry.Full { tray: let t } => n + size(t),
    }
}

fn single_adds_one(n: Int) -> (step(n, Entry.Single {}) ~= n + 1) {
    refl(n + 1)
}

fn main() -> Int {
    let small = Tray { rows: 2, per_row: 4 };
    let after_one = step(41, Entry.Single {});
    step(after_one, Entry.Full { tray: small })
}
```

结果仍是 `50`。在 `main` 里，`tray: small` 把值填进字段；在 `match` 里，`tray: let t` 把字段的值取出来，在这个分支内叫作 `t`。在模式里引入新名字时，别漏掉 `let`。即使 `Single` 没有字段，也要写 `{}`。两个分支都要返回 `Int`，而且 `match` 必须覆盖所有可能的情况。

`single_adds_one` 沿用了 `grow` 的证明思路。它的返回类型依赖参数 `n`，要求**无论起初有多少株**，记入一株散苗后都恰好多一株。编译器展开 `step`，不用知道 `n` 的值就能选中 `Single` 分支。此时 `~=` 两边都是 `n + 1`，用 `refl(n + 1)` 就能证明它们相等。

只把 `Single` 分支改为 `n + 2` 试试。函数仍然返回整数，但证明不成立了。把它改回 `n + 1`。那要是算错了一整盘的株数呢？这条证明只涉及散苗，所以下一步我们给整盘苗写个测试。

## 用列表处理一批到货记录

整盘苗送到后，又来了一株散苗。这次我们不用再写一次 `step` 调用，而是把三条到货记录按顺序放进列表，再把 `step` 这个函数交给 `List.fold_left`。

```spore
static Count = Int when (self >= 0);

type Tray {
    pub field rows: Count;
    pub field per_row: Count;
}

fn size(t: Tray) -> Int { t.rows.value * t.per_row.value }

type Entry {
    cases {
        Single;
        Full { pub field tray: Tray; }
    }
}

fn step(n: Int, entry: Entry) -> Int {
    match entry {
        Entry.Single {} => n + 1,
        Entry.Full { tray: let t } => n + size(t),
    }
}

fn single_adds_one(n: Int) -> (step(n, Entry.Single {}) ~= n + 1) {
    refl(n + 1)
}

fn tally(start: Int, entries: List[Entry]) -> Int {
    List.fold_left[Entry, Int](step, start, entries)
}

fn test_empty() -> Bool { tally(41, []) == 41 }

fn test_tray() -> Bool {
    let small = Tray { rows: 2, per_row: 4 };
    tally(0, [Entry.Full { tray: small }]) == 8
}

fn main() -> Int {
    let small = Tray { rows: 2, per_row: 4 };
    tally(41, [Entry.Single {}, Entry.Full { tray: small }, Entry.Single {}])
}
```

`List` 是泛型，`List[Entry]` 装到货记录，`List[Int]` 装整数。`List.fold_left[Entry, Int]` 的方括号里是两个类型参数，先写列表元素的类型，再写累计值的类型。后面的圆括号里才是三个值：函数、初始总数和列表。`List` 来自自动加载的 `builtin`，不需要导入。

从左到右跟着 `main` 算一遍。每次调用 `step`，第一个参数是当前总数，第二个是下一条记录。总数从 `41` 变成 `42`，接着变成 `50`，最后是 `51`。如果列表是 `[]`，就没有记录要处理，直接返回初始总数。

运行 `spore test tally.sp`。以 `test_` 开头的纯函数不接收参数，返回 `true` 才算通过。这里 `==` 比较具体输入下的两个整数，返回 `Bool`；`~=` 则写出一个需要证明的相等命题。试着把 `size` 里的 `*` 改成 `+`：`check` 仍会通过，但 `test_tray` 会失败，因为二加四只有六。继续前记得改回 `*`。

## 分批更新库存

如果手头已经有全部记录，纯函数 `tally` 就够用了。现在分两批送货，每批送到时都要更新同一个计数器。我们把读写计数器的操作放进一个运行时函数，计数规则仍由纯函数处理。

```spore
static Count = Int when (self >= 0);

type Tray {
    pub field rows: Count;
    pub field per_row: Count;
}

fn size(t: Tray) -> Int { t.rows.value * t.per_row.value }

type Entry {
    cases {
        Single;
        Full { pub field tray: Tray; }
    }
}

fn step(n: Int, entry: Entry) -> Int {
    match entry {
        Entry.Single {} => n + 1,
        Entry.Full { tray: let t } => n + size(t),
    }
}

fn single_adds_one(n: Int) -> (step(n, Entry.Single {}) ~= n + 1) {
    refl(n + 1)
}

fn tally(start: Int, entries: List[Entry]) -> Int {
    List.fold_left[Entry, Int](step, start, entries)
}

fn test_empty() -> Bool { tally(41, []) == 41 }

fn test_tray() -> Bool {
    let small = Tray { rows: 2, per_row: 4 };
    tally(0, [Entry.Full { tray: small }]) == 8
}

fn receive(counter: Ref[Int], entries: List[Entry]) ~> Unit {
    let before = Ref.get(counter);
    Ref.set(counter, tally(before, entries))
}

fn main() ~> Int {
    let counter = Ref.new(41);
    let small = Tray { rows: 2, per_row: 4 };
    receive(counter, [Entry.Single {}, Entry.Full { tray: small }]);
    receive(counter, [Entry.Single {}]);
    Ref.get(counter)
}
```

`Ref.new` 创建一个可变的存储单元。`counter` 始终指向同一个单元，`Ref.set` 改变的是里面的值。第一次调用 `receive` 存入 `50`，第二次读出这个值，再存入 `51`。最后 `main` 返回 `51`。计数器只在这次运行期间有效。

`receive` 负责更新计数器，不需要返回新的总数，所以返回类型是 `Unit`。运行时箭头 `~>` 允许这种副作用。运行时函数可以调用纯函数，所以 `receive` 可以调用 `tally`。试着只把 `receive` 的箭头改成 `->`：编译器会报告 `purity_mismatch`，因为哪怕只是读取可变单元，也属于运行时操作。

## 再收一批苗

恢复 `~>`。第三次调用 `receive`，这批有两整盘，每盘三行，每行五株。先算算结果，再运行程序，应该得到 `81`。接着写一个纯函数 `test_two_trays`，检查从零开始清点这批苗时，`tally` 是否返回 `30`。

- 阅读[工具指南](/zh/tooling/)，学习查看诊断信息和格式化文件。
- 在[标准库参考](/zh/reference/stdlib/)里查阅 `List.fold_left` 和 `Ref`。
- 阅读[使用 guard 与 return 提前返回](/zh/reference/control-exit/)，了解如何展平前置检查与提前返回。
- 在[内存模型与字节数组](/zh/reference/memory-and-bytes/)中了解 `Ref`、`HostHandle` 以及纯函数 `ByteArray` 与 `bytes` 编解码器。
- 继续[开发应用](/zh/applications/)，让程序接收外部输入。
