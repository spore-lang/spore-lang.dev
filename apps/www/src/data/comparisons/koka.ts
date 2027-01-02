import { type Comparison, type Reference, exampleRevision, semantics, text } from './model';
import { languageRepo } from '../release.mjs';

export const kokaHandlers: Reference = [
  text('Koka · Effect handlers', 'Koka · 代数效应处理器'),
  'https://koka-lang.github.io/koka/doc/book.html#sec-handlers',
];

export const koka: Comparison = {
  slug: 'koka',
  language: 'Koka',
  portrait: 'pip',
  topic: text('Effects and purity', '效应与纯度'),
  shared: text(
    'Both languages track side effects explicitly in function signatures while leaving pure functions pure by default.',
    '两者都默认函数是纯的，并在函数签名里显式标注可能发生的副作用。'),
  difference: text(
    'Koka models arbitrary user effects with polymorphic rows and algebraic effect handlers; Spore settles on a two-tier purity lattice (`->` vs `~>`) with host drivers rather than general effect rows or resumable handlers.',
    'Koka 用多态效应行和可恢复代数效应处理器抽象控制流与状态；Spore 刻意收敛为 `->` 纯计算与 `~>` 运行时两级纯度格，宿主交互交给结构化 `Task` 与平台，而不是用户自定义代数效应。'),
  examples: [
    {
      question: text('How does a callback keep the caller’s purity open?', '高阶函数怎样根据传入回调决定自身纯度？'),
      setup: text(
        'Passing a counter callback to `twice` runs it two times. Compare Koka’s extensible effect row variable `e` against Spore’s purity variable `[p: Purity]`.',
        '高阶函数 `twice` 把传进来的计数器调用两次。对比 Koka 怎样用效应行变量 `e` 传出 `counter` 效应，以及 Spore 怎样用纯度参数 `p` 约束箭头。'),
      pair: [
        {
          language: 'Koka',
          file: 'counter.kk',
          explanation: text(
            'In `twice`, the effect row `<counter|e>` names the `counter` operations plus any surrounding effects `e`. `run_counter` intercepts `next` inside a `with handler` block.',
            '`twice` 在效应行 `<counter|e>` 里声明需要 `counter` 效应及外层其余效应 `e`；`run_counter` 用 `with handler` 在局部截获并实现 `next`。'),
        },
        {
          language: 'Spore',
          file: 'Tick.sp',
          explanation: text(
            'Here `twice` is polymorphic over one lattice value `p: Purity`: pure callers get `->`, while `main` instantiates `p` with runtime purity `~>` to mutate a `Ref`.',
            '`twice` 只参数化一个纯度标签 `p: Purity`：纯回调对应纯箭头 `->`，而 `main` 传入操作 `Ref` 的闭包时实例化为运行时箭头 `~>`。'),
        },
      ],
    },
  ],
  design: {
    title: text('Rich algebraic handlers or a compact purity lattice?', '完整的代数效应处理器，还是两级纯度格？'),
    body: text(
      'Early Spore proposals explored full algebraic effects and handlers inspired by Koka. As the language design settled on formal verification and platform-isolated concurrency, keeping purity to one lattice (`pure` and `runtime`) with explicit `Task`/`Cleanup` trees avoided effect-row polymorphism in proofs while preserving pure reduction.',
      'Spore 早期提案曾参考 Koka 探索通用代数效应与处理器；后来为了同时兼顾依值类型归约与取消清理契约，设计收敛为单一的两级纯度格（`->` 与 `~>`），搭配显式的 `Task` 与平台驱动，不在核验路径里引入多态效应行或可恢复续延。'),
  },
  choosePeer: text(
    'When you want custom algebraic effect handlers, delimited continuations, and effect polymorphism for domain control flow.',
    '希望在语言内自定义控制流与可恢复代数效应处理器，并依赖效应行多态编写抽象库。'),
  chooseSpore: text(
    'When a binary split between reducible pure code (`->`) and platform/stateful runtime code (`~>`) keeps proofs and auditing predictable.',
    '希望只用「可归约纯计算（`->`）」与「受审计运行时（`~>`）」两层来界定能力边界，并在此之上写证明。'),
  references: [
    [text('Spore · Purity and references', 'Spore · 纯度与引用'), semantics + '#s-purity'],
    kokaHandlers,
    [text('Koka · The Koka book', 'Koka · 官方语言手册'), 'https://koka-lang.github.io/koka/doc/book.html'],
    [text('Spore · Purity polymorphism example', 'Spore · 纯度多态示例'), languageRepo + '/blob/' + exampleRevision + '/examples/tick.sp'],
  ],
};
