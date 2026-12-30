import { type Comparison, text } from './model';

export const rust: Comparison = {
  slug: 'rust',
  language: 'Rust',
  version: 'rustc 1.95.0',
  portrait: 'silk',
  evidence: 'paired',
  topic: text('Dependent types', '依值类型'),
  shared: text(
    'Of these examples, Rust comes closest to Spore in function syntax. Both use fn, a return arrow and braces.',
    '在这组例子中，Rust 的函数语法和 Spore 最像。两者都用 fn、返回箭头和花括号。'),
  difference: text(
    'Spore is dependently typed. Its return type can refer to the value of an ordinary function parameter. Rust can use const generics in types, but an ordinary argument cannot play that role.',
    'Spore 是依值类型语言，返回类型可以直接引用普通形参的值。Rust 的类型可以引用 const 泛型参数，普通形参的值则不能这样用。'),
  examples: [
    {
      question: text('What does twice return?', '同样写 fn，twice 返回的是什么？'),
      setup: text(
        'The two flip functions differ only in the capitalization of Bool. Compare the return types of twice. Then keep twice unchanged and make flip always return true.',
        '两个 flip 函数只差布尔类型名称的大小写。对照两边 twice 的返回类型，再保持 twice 不变，把 flip 改成总是返回真。'),
      pair: [
        {
          language: 'Rust', file: 'switch.rs',
          explanation: text(
            'The body computes a `bool` using `==`. Running `switch.rs` prints `true true`, covering both possible inputs. The changed version in `stuck.rs` still satisfies the signature. It compiles and prints `false true`.',
            '函数体用 `==` 算出一个 `bool`。`switch.rs` 输出 `true true`，覆盖了全部两种输入。改动后的 `stuck.rs` 仍符合签名，编译通过，运行时输出 `false true`。'),
        },
        {
          language: 'Spore', file: 'Switch.sp',
          explanation: text(
            'The input `b` determines the equality that `twice` must prove. Both branches of `Switch.sp` check by reflexivity. In `Stuck.sp` the branch for false would have to prove `true ~= false`. The checker reports `type_mismatch`.',
            '输入值 `b` 决定了 `twice` 要证明的等式。`Switch.sp` 的两支证明都通过检查。改动后的 `Stuck.sp` 需要在假值分支证明 `true ~= false`，检查器报告 `type_mismatch`。'),
        },
      ],
    },
    {
      question: text('Can two names share one mutable value?', '两个名字能共享同一个可变值吗？'),
      setup: text(
        'Start at zero, write one through a, then read through b in a single thread. Both programs below print 1. What would cause each checker to reject a related program?',
        '初值为零，在同一个线程里，先经由 a 写入一，再经由 b 读取。下面两个程序都输出 1。分别改动什么，才会触发两个检查器的报错？'),
      pair: [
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
    'Rust allows a const generic parameter N in the array type [u8; N]. The b in twice is an ordinary argument. The second example separates exclusive access from purity. Neither experiment compares thread safety or memory costs.',
    'Rust 的数组类型 [u8; N] 可以引用常量泛型参数 N。翻转示例中的 b 是普通函数参数。共享状态示例则区分了独占访问和调用纯度。两项实验都没有比较线程安全性或内存开销。'),
  choosePeer: text('For systems work where ownership, lifetimes and exclusive access must be checked at compile time.', '系统编程中需要在编译期检查所有权、生命周期和独占访问。'),
  chooseSpore: text('To express a property of an input in a function’s return type and have the compiler check its proof alongside the program.', '希望在返回类型中写出与输入值有关的性质，让编译器一起检查实现与证明。'),
  checks: [
    ['rustc switch.rs && ./switch', 'pass', 'true true'],
    ['spore check --json Switch.sp', 'pass'],
    ['rustc stuck.rs && ./stuck', 'pass', 'false true'],
    ['spore check --json Stuck.sp', 'reject', 'type_mismatch'],
    ['rustc shared.rs && ./shared', 'pass', '1'],
    ['spore run Ref.sp', 'pass', '1'],
    ['rustc borrow.rs', 'reject', 'E0499'],
    ['rustc ordered.rs && ./ordered', 'pass', '1'],
    ['spore check --json RefPure.sp', 'reject', 'purity_mismatch'],
    ['spore check --json OneName.sp', 'reject', 'purity_mismatch'],
  ],
  references: [
    [text('Rust · Functions', 'Rust · 函数'), 'https://doc.rust-lang.org/reference/items/functions.html'],
    [text('Rust · Const generics', 'Rust · 常量泛型'), 'https://doc.rust-lang.org/reference/items/generics.html#const-generics'],
    [text('Rust · References and borrowing', 'Rust · 引用与借用'), 'https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html'],
    [text('Rust · Interior mutability with Cell', 'Rust · Cell 与内部可变性'), 'https://doc.rust-lang.org/std/cell/struct.Cell.html'],
    [text('rustc · E0499', 'rustc · E0499'), 'https://doc.rust-lang.org/error_codes/E0499.html'],
  ],
};
