import { type Comparison, type Reference, semantics, text } from './model';
import { languageRepo } from '../release.mjs';

export const rocPlatforms: Reference = [
  text('Roc · Platforms and applications', 'Roc · 平台与应用'),
  'https://www.roc-lang.org/docs/stable/langref/platforms/',
];
export const sporePlatforms: Reference = [
  text('Spore · Platform modules and host trust', 'Spore · 平台模块与宿主信任边界'),
  languageRepo + '/blob/v0.0.1-alpha.6/examples/platform/README.md',
];

export const roc: Comparison = {
  slug: 'roc',
  language: 'Roc',
  portrait: 'pip',
  topic: text('Applications and platforms', '应用与平台分工'),
  shared: text(
    'Both let a platform define the entry point an app must provide and the operations it can use to interact with its host.',
    '两者都让平台规定应用要提供什么入口、可以通过哪些接口和外界交互。'),
  difference: text(
    'A Roc platform can supply the runtime and libraries for a whole family of apps. Spore adopts this split and adds dependent types, so you can state and prove what the pure code between two I/O calls must preserve.',
    'Roc 把运行环境和领域接口打包成可复用的平台。Spore 借鉴了这套分工，再用依值类型约束两次读写之间的纯计算，证明处理数据时必须保留哪些性质。'),
  examples: [
    {
      question: text('Who gives this tool permission to print?', '一个小工具从哪里拿到输出能力？'),
      setup: text(
        'Both downloads print `hello` followed by a newline. Trace the connection from two ends. The Roc app imports from the basic-cli platform. The Spore manifest shows a platform choosing what the app may import.',
        '两份示例都向终端写出 `hello` 并换行。沿着这次输出，从两头看。Roc 应用怎样调用平台接口？Spore 平台又向应用开放了哪些模块？'),
      pair: [
        {
          language: 'Roc', file: 'hello.roc', excerpt: [5, 9], highlight: 5,
          explanation: text(
            'The application binds `cli` to a particular basic-cli release. It provides `main!`, imports the platform’s `Stdout` module and uses `line!` to print. The exclamation mark signals an effectful operation.',
            '文件头把 `cli` 绑定到指定版本的 basic-cli，提供入口 `main!`，从平台导入 `Stdout`，调用 `line!` 打印文本。感叹号标出了有副作用的操作。'),
        },
        {
          language: 'Spore', file: 'console/console/spore.toml', excerpt: [6, 11], highlight: 10,
          explanation: text(
            'The platform exposes `cli`. In `console/src/main.sp` the application imports it and calls `cli.print`. The bridge can use `native` internally. Adding `import native;` to the application would cross the declared boundary.',
            '平台只公开 `cli`。应用在 `console/src/main.sp` 里导入它，调用 `cli.print`。适配器内部可以用 `native`，应用直接加上 `import native;` 则会越过清单规定的边界。'),
        },
      ],
    },
  ],
  design: {
    title: text('Does a small interface make a host trustworthy?', '只开放一个模块，就能信任宿主吗？'),
    body: text(
      'A public interface tells you which calls application code may make. In Spore, `spore audit` also lists external declarations and dependencies for review. A host can still do work behind a single call. Check the provider and its operating system permissions before running it.',
      '公开接口限定了应用能调用什么。Spore 还可以用 `spore audit` 查看外部声明及其依赖。至于宿主收到一次调用后实际做了什么，仍要审查提供方的实现和操作系统授予它的权限。'),
  },
  choosePeer: text(
    'Choose Roc when a team maintains the host for many CLI tools, web services or games and wants application authors to focus on the functions that platform asks for.',
    '给一批命令行工具、Web 服务或游戏提供统一的运行环境，希望应用作者只用实现平台约定的入口，直接复用现成接口。'),
  chooseSpore: text(
    'Choose Spore when that split is useful and the shared transformation has a rule worth proving. For example, normalizing an already clean record must leave it unchanged.',
    '也要复用平台，而且多个应用共用的转换有明确的正确性要求。例如每次重试都要清洗记录，已经清洗过的数据必须保持不变。'),
  instructions: text(
    'Run `roc hello.roc` and `spore run console`. Both print hello. Roc fetches its platform on first use. Use `spore audit console` to inspect the external operations.',
    '运行 `roc hello.roc` 和 `spore run console`，两者都输出 hello。Roc 首次运行需要下载平台。用 `spore audit console` 查看外部操作。'),
  references: [
    rocPlatforms,
    [text('Roc · basic-cli 0.29.0', 'Roc · basic-cli 0.29.0'), 'https://github.com/roc-lang/basic-cli/releases/tag/0.29.0'],
    sporePlatforms,
    [text('Spore · Platform contracts', 'Spore · 平台契约'), semantics + '#s-platform'],
  ],
};
