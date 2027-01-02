import { type Comparison, type Reference, semantics, text } from './model';

export const rustBorrowing: Reference = [text('Rust · References and borrowing', 'Rust · 引用与借用'), 'https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html'];

export const rust: Comparison = {
  slug: 'rust',
  language: 'Rust',
  portrait: 'silk',
  topic: text('Ownership and borrowing', '所有权与借用'),
  shared: text(
    'Spore looks familiar to a Rust programmer. Both use `fn`, pattern matching and `Option` for a value that might be missing.',
    'Spore 的语法很像 Rust。两边都用 `fn` 定义函数，用模式匹配拆数据，用 `Option` 表示可能缺失的值。'),
  difference: text(
    'Rust tracks who owns a buffer and how long a reference can be used. Spore has dependent types. A function can return a proof that the byte it picked is the first byte of this particular input.',
    'Rust 用所有权和借用规则检查谁能修改缓冲区、引用能用到什么时候。Spore 用依值类型把结果和具体输入联系起来，可以证明取出的字节就是这份数据的第一个字节。'),
  examples: [
    {
      question: text('Can you clear the receive buffer before logging the packet type?', '记日志前，能先清空接收缓冲区吗？'),
      setup: text(
        'The first byte identifies a packet. For `[7, 9]` the logger needs `7`, even after the buffer is reused. The Rust example deliberately keeps a reference alive too long. The Spore function takes an immutable list and returns a value.',
        '数据包的首字节表示包类型。收到 `[7, 9]`，复用缓冲区后还得把 `7` 写进日志。Rust 例子故意让引用用得太久，Spore 这边先把问题简化成从不可变列表里取一个值。'),
      pair: [
        {
          language: 'Rust', file: 'borrow.rs', highlight: 8,
          explanation: text(
            '`first` may hold a reference into `frame`. The later print keeps that borrow active across `clear`, which needs exclusive access. Rust rejects this call. Moving the print above it would end the borrow in time.',
            '`first` 可能指向 `frame` 里的元素。后面的打印还要用它，`clear` 却要独占缓冲区，借用检查器会拒绝这一行。把打印挪到清空之前就可以。'),
        },
        {
          language: 'Spore', file: 'Tag.sp', excerpt: [1, 7], highlight: 5,
          explanation: text(
            'An empty list gives `None`. A nonempty one gives `Some` containing a byte. This signature says what kind of value comes back. It still permits an implementation that always returns `None`.',
            '空列表返回 `None`，非空列表返回装着一个字节的 `Some`。只看这个签名，函数就算永远返回 `None`，类型也对得上。'),
        },
      ],
    },
    {
      question: text('What if the parser returns the second byte?', '如果解析器取成了第二个字节呢？'),
      setup: text(
        'Keep the log after the clear. Copying one byte solves the lifetime problem. A separate question remains for code review. How do we know which byte was copied?',
        '日志还得在清空之后写。复制一个字节就能解决引用的寿命问题。接下来做代码审查，还要确认复制的是哪一个字节。'),
      pair: [
        {
          language: 'Rust', file: 'owned.rs', highlight: 2,
          explanation: text(
            '`copied` turns `Option<&u8>` into `Option<u8>`. This prints `Some(7)`. Changing `first()` to `get(1)` would be just as safe to borrow, but would log `9` for this packet.',
            '`copied` 把 `Option<&u8>` 变成 `Option<u8>`，这里打印 `Some(7)`。若把 `first()` 改成 `get(1)`，借用依旧安全，这个包却会记成 `9`。'),
        },
        {
          language: 'Spore', file: 'Tag.sp', excerpt: [9, 18], highlight: 11,
          explanation: text(
            '`first` quantifies over every head `x` and tail `rest`. The implementation reduces to `Some(x)`, so reflexivity (`refl`) proves the equality. Selecting the second byte would break this proof.',
            '`first` 要求对任意首字节 `x` 和任意剩余数据 `rest`，结果都等于 `Some(x)`。按定义计算后两边相同，`refl` 就能作证。改取第二个字节，这份证明就过不了。'),
        },
      ],
    },
  ],
  design: {
    title: text('Where does the guarantee end?', '两道检查各管到哪里？'),
    body: text(
      'A parser can be memory-safe and still report the wrong tag. The Spore equality covers nonempty lists. It says nothing about how a driver fills the buffer, whether it can be shared across threads, or how empty packets should be handled. Those need their own contracts.',
      '解析器可以既内存安全，又把包类型记错。这里的等式只覆盖非空列表。驱动有没有填对缓冲区、线程间能否共享、空包该怎样处理，都得另行约定。'),
  },
  choosePeer: text(
    'Choose Rust for a network proxy or driver where slices share storage and the key decision is when each thread can read, mutate or recycle it.',
    '写网络代理、驱动或零拷贝解析器，多处切片共享存储，最关心哪一刻可以读、写或回收这块内存。'),
  chooseSpore: text(
    'Choose Spore for the protocol rules when each parser change must preserve a relationship between an input and a result, such as always reading a tag at the specified position.',
    '为协议写解析规则，想让每次重构都重新检查输入与输出的关系，例如包类型必须取自约定位置。'),
  instructions: text(
    '`rustc --edition 2024 borrow.rs` should fail with E0502. Run `rustc --edition 2024 owned.rs` then `./owned` to see Some(7). Use `spore check Tag.sp` to check the proof.',
    '`rustc --edition 2024 borrow.rs` 预期报错 E0502。运行 `rustc --edition 2024 owned.rs`，再运行 `./owned`，会看到 Some(7)。用 `spore check Tag.sp` 检查证明。'),
  references: [
    rustBorrowing,
    [text('Rust · Reading a slice', 'Rust · 读取切片首元素'), 'https://doc.rust-lang.org/std/primitive.slice.html#method.first'],
    [text('Rust · Copying a value out of Option', 'Rust · 从 Option 中复制值'), 'https://doc.rust-lang.org/std/option/enum.Option.html#method.copied'],
    [text('Spore · Equality', 'Spore · 相等证明'), semantics + '#s-equality'],
  ],
};
