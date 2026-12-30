import { type Comparison, text } from './model';

export const rust: Comparison = {
  slug: 'rust',
  language: 'Rust',
  version: 'rustc 1.95.0',
  portrait: 'silk',
  evidence: 'paired',
  topic: text('Borrowing and purity', '借用与纯度'),
  question: text('Can two names share one mutable value?', '两个名字能共享同一个可变值吗？'),
  summary: text(
    'Rust checks whether exclusive borrows overlap. Shared references to a Cell still allow mutation. The Spore example checks whether the enclosing function may use mutable state.',
    'Rust 检查独占借用是否重叠，借助 Cell 也能通过共享引用修改值。Spore 这个例子检查的是外层函数能否使用可变状态。'),
  setup: text(
    'Start at zero, write one through a, then read through b in a single thread. Both programs below print 1. What would cause each checker to reject a related program?',
    '初值为零，在同一个线程里，先经由 a 写入一，再经由 b 读取。下面两个程序都输出 1。分别改动什么，才会触发两个检查器的报错？'),
  examples: [
    {
      language: 'Rust', file: 'shared.rs',
      explanation: text(
        'Both names are shared references to a single `Cell<i32>`. Its interior mutability API lets `set` replace the value and `get` copy it out. Neither operation hands out an exclusive reference to the contents.',
        '两个名字都是指向同一个 `Cell<i32>` 的共享引用。利用内部可变性，`set` 替换值，`get` 复制出值。两次操作都没有把内部值的独占引用交给调用者。'),
    },
    {
      language: 'Spore', file: 'Ref.sp',
      explanation: text(
        'The binding `b = a` gives a second name to the reference. The `~>` arrow permits the effectful calls to create, write and read the reference. The final read observes the update.',
        '绑定 `b = a` 让两个名字指向同一引用。`~>` 允许在函数体中调用创建、写入和读取引用的非纯操作。最后一次读取能看到写入的值。'),
    },
  ],
  observations: [
    {
      title: text('Rust · Overlap two exclusive borrows', 'Rust · 让两次独占借用重叠'),
      body: text(
        'In `borrow.rs`, bind `a = &mut n`, then `b = &mut n`, then write through a. Because a is still used after b is created, rustc reports `E0499`. Move the write before the second borrow as in `ordered.rs` and the program prints 1.',
        '在 `borrow.rs` 中，依次绑定 `a = &mut n` 和 `b = &mut n`，再经由 a 写入。创建 b 之后还要使用 a，两个借用重叠，触发 `E0499`。把写入移到第二次借用之前，`ordered.rs` 就能输出 1。'),
    },
    {
      title: text('Spore · Promise a pure function', 'Spore · 把函数声明为纯函数'),
      body: text(
        'Change only `~>` to `->`. The body still calls effectful operations, so the checker reports `purity_mismatch`. The same diagnostic appears in `OneName.sp` after removing the alias.',
        '只把 `~>` 改成 `->`。函数体仍然调用非纯操作，检查器报告 `purity_mismatch`。在 `OneName.sp` 中删除别名，仍然得到同一条诊断。'),
    },
  ],
  limit: text(
    'These examples separate access to a location from permission to perform effects. They do not establish equivalent aliasing guarantees, thread safety or relative memory costs.',
    '这里区分了对存储位置的访问约束与函数调用的纯度约束。不能由相同输出推断两者有相同的别名保证、线程安全性或内存开销。'),
  choosePeer: text('For systems work where ownership, lifetimes and exclusive access must be checked at compile time.', '系统编程中需要在编译期检查所有权、生命周期和独占访问。'),
  chooseSpore: text('To prototype a pure computation alongside stateful operations and make the call boundary explicit in the function type.', '希望把纯计算和有状态操作分开，在函数类型中标明哪些调用允许产生副作用。'),
  checks: [
    ['rustc shared.rs && ./shared', 'pass', '1'],
    ['spore run Ref.sp', 'pass', '1'],
    ['rustc borrow.rs', 'reject', 'E0499'],
    ['rustc ordered.rs && ./ordered', 'pass', '1'],
    ['spore check --json RefPure.sp', 'reject', 'purity_mismatch'],
    ['spore check --json OneName.sp', 'reject', 'purity_mismatch'],
  ],
  references: [
    [text('Rust · References and borrowing', 'Rust · 引用与借用'), 'https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html'],
    [text('Rust · Interior mutability with Cell', 'Rust · Cell 与内部可变性'), 'https://doc.rust-lang.org/std/cell/struct.Cell.html'],
    [text('rustc · E0499', 'rustc · E0499'), 'https://doc.rust-lang.org/error_codes/E0499.html'],
  ],
};
