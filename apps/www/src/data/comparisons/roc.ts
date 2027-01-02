import { type Comparison, type Reference, exampleRevision, semantics, text } from './model';
import { languageRepo } from '../release.mjs';

export const rocPlatforms: Reference = [
  text('Roc · Platforms and applications', 'Roc · 平台与应用'),
  'https://www.roc-lang.org/docs/stable/langref/platforms/',
];

export const roc: Comparison = {
  slug: 'roc',
  language: 'Roc',
  portrait: 'pip',
  topic: text('Platforms and applications', '平台与宿主'),
  shared: text(
    'Both cleanly separate pure application logic from host I/O through an explicit platform boundary.',
    '两者都通过「平台（Platform）」把应用逻辑与宿主输入输出彻底分开，应用不直接接触底层外设。'),
  difference: text(
    'Roc marks effectful calls with `!` and leaves host interfaces untyped across purity boundaries; Spore distinguishes pure `->` computations from `~>` runtime calls, tracks structured cleanup contracts, and lets you prove laws about pure functions.',
    'Roc 用 `!` 标记副作用并完全由平台提供任务接口；Spore 在其基础上用 `->` 与 `~>` 区分纯计算与运行时调用，支持 `spore audit` 能力审计，还能为应用调用的纯函数证明等式性质。'),
  examples: [
    {
      question: text('Who connects the console to the application?', '谁把终端接到应用上？'),
      setup: text(
        'A command-line application needs to write to standard output without linking arbitrary OS APIs directly. Compare how a Roc app imports a platform URL and how a Spore app selects a verified platform manifest.',
        '命令行程序需要输出文本，但不应自己随意引入底层系统调用。对照 Roc 应用怎样在文件头接入平台，以及 Spore 应用怎样通过平台清单公开受控模块。'),
      pair: [
        {
          language: 'Roc',
          file: 'hello.roc',
          explanation: text(
            'The header declares the entry `main!` and points `cli` to a pinned platform package. The app imports `cli.Stdout` and performs I/O through effectful calls ending in `!`.',
            '文件头声明入口 `main!` 并为 `cli` 指定固定平台包；应用导入 `cli.Stdout`，通过带 `!` 后缀的效应函数完成终端输出。'),
        },
        {
          language: 'Spore',
          file: 'console/console/spore.toml',
          excerpt: [6, 11],
          explanation: text(
            'The app selects `console` in its manifest and imports `cli`. The platform manifest exposes only `cli`, while internal `native` hooks and `connect` stay inside the platform.',
            '应用清单选定 `console` 并导入 `cli`。平台清单只向应用公开 `cli`，而 `native` 宿主钩子与 `connect` 适配器都收口在平台内部。'),
        },
      ],
    },
  ],
  design: {
    title: text('What lives on top of a platform boundary?', '在平台边界之上，还能多检查什么？'),
    body: text(
      'Roc’s platform split inspired Spore’s application architecture directly. Beyond keeping applications decoupled from host bindings, Spore carries purity (`->` vs `~>`), structured `Task`/`Cleanup` cancellation guarantees, static `spore audit` traces, and equality proofs inside the same language.',
      'Spore 的平台架构直接借鉴自 Roc 的平台与包分离模型。除了把应用与宿主解耦，Spore 还把 `->`/`~>` 纯度隔离、不可中断清理契约、`spore audit` 静态审计以及纯函数等式证明放进了同一套语言规范里。'),
  },
  choosePeer: text(
    'When you want a fast functional language with an explicit platform boundary and ergonomic tagged unions without writing proofs.',
    '需要轻量函数式语法、显式平台边界和标签联合类型，而不需要编写形式化证明。'),
  chooseSpore: text(
    'When you want Roc-style platform isolation paired with dependent types, `spore audit` dependency traces, and equality proofs on pure core logic.',
    '希望在平台隔离的基础上，继续使用依值类型、`spore audit` 能力追踪，并为纯核心逻辑提供等式证明。'),
  references: [
    [text('Spore · Platform contracts', 'Spore · 平台契约'), semantics + '#s-platform'],
    [text('Spore · Equality', 'Spore · 相等证明'), semantics + '#s-equality'],
    rocPlatforms,
    [text('Roc · basic-cli platform', 'Roc · basic-cli 平台仓库'), 'https://github.com/roc-lang/basic-cli'],
    [text('Spore · Console platform example', 'Spore · 终端平台示例'), languageRepo + '/tree/' + exampleRevision + '/examples/platform'],
  ],
};
