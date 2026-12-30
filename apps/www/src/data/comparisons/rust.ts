import { type Comparison, type Reference, semantics, text } from './model';

export const rustBorrowing: Reference = [text('Rust · References and borrowing', 'Rust · 引用与借用'), 'https://doc.rust-lang.org/book/ch04-02-references-and-borrowing.html'];

export const rust: Comparison = {
  slug: 'rust',
  language: 'Rust',
  portrait: 'silk',
  topic: text('Dependent types', '依值类型'),
  shared: text(
    'Among these languages, Rust is the closest syntactic match for Spore’s function definitions. Both use fn, a return arrow and braces.',
    '在这几门语言中，Rust 的函数语法和 Spore 最像。两者都用 fn、返回箭头和花括号。'),
  difference: text(
    'Spore is dependently typed. A function’s return type can refer to the value of an ordinary parameter. Rust can use const generics in types, but an ordinary argument cannot play that role.',
    'Spore 是依值类型语言，返回类型可以直接引用普通形参的值。Rust 的类型可以引用 const 泛型参数，普通形参的值则不能这样用。'),
  examples: [
    {
      question: text('What does twice return?', '同样写 fn，twice 返回的是什么？'),
      setup: text(
        'The definitions of flip differ only in the spelling of the Boolean type. Now look at twice. The equation appears in the body of the Rust function and in the return type of the Spore function.',
        '两个 flip 函数只差布尔类型名称的大小写。再看 twice 里的“翻转两次回到原值”这条等式，一边把它写在函数体里，另一边写在返回类型里。'),
      pair: [
        {
          language: 'Rust', file: 'switch.rs', excerpt: [1, 6],
          explanation: text(
            'The function takes a Boolean and returns a Boolean. In its body, `==` computes whether the equation holds for the supplied input. The signature permits either result.',
            '`twice` 接受布尔值，也返回布尔值。函数体里的 `==` 判断等式对这次输入是否成立。签名允许返回真或假。'),
        },
        {
          language: 'Spore', file: 'Switch.sp',
          explanation: text(
            'The value of `b` determines the exact proposition in the return type. The body must construct a proof of that proposition for every input. In each branch, the two flips reduce to the original value, so `refl` supplies the proof.',
            '输入值 `b` 决定返回类型中的具体命题。函数体要对每个输入构造相应的证明。两个分支里的翻转表达式都能归约到原值，因此可用 `refl` 给出证明。'),
        },
      ],
    },
    {
      question: text('Can two names share one mutable value?', '两个名字能共享同一个可变值吗？'),
      setup: text(
        'Consider one cell with two names. Writing through one name and reading through the other highlights two distinct design questions. Who may access the cell, and where may an effectful call appear?',
        '同一份可变状态有两个名字。通过一个名字写入、另一个名字读取，涉及两个问题。谁可以访问这份状态？哪些函数可以调用读写操作？'),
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
  design: {
    title: text('How an ordinary parameter differs from a const generic', '普通参数和常量泛型有什么区别？'),
    body: text(
      'Rust can use a const generic `N` in the type `[u8; N]`. The caller fixes that constant as part of instantiating the generic function. In Spore, `b` in `twice` is an ordinary argument. Calling the function on a different value changes the proposition in its return type.',
      'Rust 可以在数组类型 `[u8; N]` 中引用常量泛型参数 `N`，实例化泛型函数时就确定了这个常量。Spore 的 `twice` 直接引用普通参数 `b`。传入的值变了，返回类型里要证明的命题也随之改变。'),
  },
  choosePeer: text('For systems work where ownership, lifetimes and exclusive access must be checked at compile time.', '系统编程中需要在编译期检查所有权、生命周期和独占访问。'),
  chooseSpore: text('To express a property of an input in a function’s return type and have the compiler check its proof alongside the program.', '希望在返回类型中写出与输入值有关的性质，让编译器一起检查实现与证明。'),
  references: [
    [text('Spore · Purity and references', 'Spore · 纯度与引用'), semantics + '#s-purity'],
    [text('Rust · Functions', 'Rust · 函数'), 'https://doc.rust-lang.org/reference/items/functions.html'],
    [text('Rust · Const generics', 'Rust · 常量泛型'), 'https://doc.rust-lang.org/reference/items/generics.html#const-generics'],
    rustBorrowing,
    [text('Rust · Interior mutability with Cell', 'Rust · Cell 与内部可变性'), 'https://doc.rust-lang.org/std/cell/struct.Cell.html'],
  ],
};
