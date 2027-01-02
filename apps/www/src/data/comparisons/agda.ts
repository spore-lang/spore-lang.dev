import { type Comparison, type Reference, exampleRevision, semantics, text } from './model';
import { languageRepo } from '../release.mjs';

export const agdaCubical: Reference = [
  text('Agda · Cubical mode documentation', 'Agda · 立方类型论（Cubical Agda）文档'),
  'https://agda.readthedocs.io/en/latest/language/cubical.html',
];

export const agda: Comparison = {
  slug: 'agda',
  language: 'Agda',
  portrait: 'etch',
  topic: text('Cubical paths and holes', '立方路径与类型洞'),
  shared: text(
    'Both treat first-class typed holes and computational cubical paths as foundational parts of writing programs and proofs.',
    '两者都原生支持类型洞和计算型立方路径（`Path`），理论基础均接续立方类型论。'),
  difference: text(
    'Cubical Agda centers on an interactive proof assistant workflow in Unicode syntax; Spore puts paths (`~~`), identity proofs (`~=`), and CLI/JSON holes (`@{}`) inside brace-style application syntax with purity separation and Platform boundaries.',
    'Cubical Agda 是面向编辑器会话的交互式证明助手；Spore 把立方路径 `~~`、相等类型 `~=` 与 `@{}` 洞包进接近 Rust/C 的大括号工程语法里，并结合 `->`/`~>` 纯度隔离与 Platform 宿主契约。'),
  examples: [
    {
      question: text('How is function extensionality written with cubical paths?', '函数外延性怎样直接用路径维度写出？'),
      setup: text(
        'If two functions produce equal paths on every argument `x`, cubical type theory constructs the path between the functions themselves by swapping the argument and dimension binders.',
        '如果两个函数在任意输入 `x` 处都能连出路径，立方类型论只需要交换维度变量与参数绑定，就能构造两个函数之间的路径。对比两边的写法。'),
      pair: [
        {
          language: 'Agda',
          file: 'FunExt.agda',
          explanation: text(
            'Cubical Agda binds an interval dimension `i` before `x` and applies `p x i`, turning pointwise `≡` paths into `f ≡ g` directly with full interactive editor hole support.',
            'Cubical Agda 直接引入区间维度变量 `i` 和输入 `x`，返回 `p x i` 即完成证明；在编辑器里配合 `{! !}` 可逐步交互填洞。'),
        },
        {
          language: 'Spore',
          file: 'FunExt.sp',
          explanation: text(
            'Spore binds the interval variable with `@i =>` inside `~~` (`Path`), keeping conventional `fn` headers, `->`/`~>` purity distinction, and CLI `@{}` holes.',
            'Spore 在标准 `fn` 与花括号语法中用 `@i =>` 绑定维度、用 `pointwise(x)@i` 采样路径，`~=` 与 `~~` 之间还可由标准库互相桥接。'),
        },
      ],
    },
  ],
  design: {
    title: text('Proof assistant or application language with paths?', '证明助手，还是自带立方路径的应用语言？'),
    body: text(
      'Agda’s interactive holes and `spore-spec`’s own Cubical Agda formalization directly shaped Spore’s hole workflow and path primitives. Spore deliberately avoids user-defined mixfix operators and keeps I/O outside core logic through Platforms, while making holes inspectable as structured CLI JSON for humans and coding agents.',
      'Agda 的一等类型洞直接启发了 Spore 的 `@{}` 工作流，而 `spore-spec` 本身也使用 Cubical Agda 检验内核与任务清理模型的一致性。在此之上，Spore 取消了自定义中缀运算符，将副作用隔离在 `Platform` 外，并把类型洞做成面向终端和 Agent 的结构化 JSON 协议。'),
  },
  choosePeer: text(
    'When working on interactive mathematics, homotopy type theory, or research in dependently typed foundations inside Emacs or VS Code.',
    '从事同伦类型论、单价性与数学基础研究，或者偏好在编辑器中开展重度交互式证明。'),
  chooseSpore: text(
    'When you want cubical path equality and typed holes inside conventional `fn` syntax, compiled to native binaries or WebAssembly behind explicit Platforms.',
    '希望用常规 `fn` 与花括号工程语法直接写 `Path` 与等式证明，并输出对接显式平台的原生或 WebAssembly 程序。'),
  references: [
    [text('Spore · Equality', 'Spore · 相等证明'), semantics + '#s-equality'],
    [text('Spore · Platform contracts', 'Spore · 平台契约'), semantics + '#s-platform'],
    agdaCubical,
    [text('Spore · Builtin paths and funext', 'Spore · 标准库路径与函数外延性'), languageRepo + '/blob/' + exampleRevision + '/stdlib/builtin.sp'],
  ],
};
