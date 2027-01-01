import { type Comparison, type Reference, exampleRevision, semantics, text } from './model';
import { languageRepo } from '../release.mjs';

const revision = '3237c1496bb7566637d2bacf51c67d8c984d4e56';
const source = 'https://github.com/anthropics/rattle/blob/' + revision;

export const rattleContract: Reference = [text('Rattle · Original contract and execution assumptions', 'Rattle · 契约原文与执行假设'), source + '/rattle/examples/exprc/README.md'];

export const rattle: Comparison = {
  slug: 'rattle',
  language: 'Rattle',
  portrait: 'orbit',
  topic: text('Surface language', '表面语言'),
  shared: text(
    'Both let authors state a property in source code and prove that an implementation satisfies it.',
    '两者都允许在源码中写下规格，并证明实现符合规格。'),
  difference: text(
    'Spore has one surface language for programs, specifications and proofs. Rattle uses two, with Rattle for the implementation and AnTT for contracts and proofs.',
    'Spore 只有一套表面语言，程序、规格和证明都用 Spore 写。Rattle 使用两套语言，用 Rattle 写实现，用 AnTT 写契约和证明。'),
  examples: [
    {
      question: text(
        'Can a specification call the interpreter directly?',
        '规格能直接复用解释器吗？'),
      setup: text(
        'A surface language is the notation a programmer reads and writes. Both projects have an expression compiler called exprc. Its specification ties compiled behavior to an interpreter. The key question is which interpreter definition the specification can refer to.',
        '表面语言指程序员直接读写的那套语法。两个项目都有一个叫 exprc 的表达式编译器，都拿解释器的求值结果作为编译器的规格。区别在于这份规格如何引用解释器。'),
      pair: [
        {
          language: 'Rattle', file: 'exprc/README.md',
          quotation: 'pub fn compile(expr: Expr) -> Vec<u8>\n    ensures { Prints result (twin.interpret expr) }',
          explanation: text(
            'The `ensures` clause is attached to a Rattle function. Inside the braces, `Prints` and `twin.interpret` are AnTT expressions. The interpreter’s own contract connects the Rattle implementation to its AnTT counterpart.',
            '`ensures` 写在 Rattle 函数签名之后，花括号里的 `Prints` 和 `twin.interpret` 属于 AnTT。解释器自身的契约负责把 Rattle 实现和 AnTT 中的对应定义联系起来。'),
        },
        {
          language: 'Spore', file: 'exprc.sp', excerpt: [70, 71],
          explanation: text(
            'The return type of `correct` calls the same pure `eval` function the program uses. The equation says that running the compiled expression has the same effect on the model stack as evaluating it, pushing the result and continuing with `k`.',
            '`correct` 的返回类型直接调用程序里的纯函数 `eval`。等式要求执行编译产物与“先求值、把结果压栈、再执行后续代码 `k`”对模型栈产生相同的效果。'),
        },
      ],
    },
  ],
  design: {
    title: text('One definition or two connected definitions?', '同一个含义，要维护几份定义？'),
    body: text(
      'In Rattle’s exprc, the interpreter and compiler contracts both refer to the AnTT definition. The interpreter’s proof must establish that the two definitions agree. Spore reuses `eval` in the proof itself. The target of the proof is a separate choice. Rattle’s `Prints` describes an x86 Linux executable under stated assumptions. Spore’s `correct` describes a stack machine defined in the program.',
      '在 Rattle 的 exprc 中，解释器和编译器的契约都引用 AnTT 定义。作者需要证明解释器实现与该定义一致。Spore 的证明直接复用 `eval`。至于证明覆盖哪一层，则是另一个设计选择。Rattle 的 `Prints` 描述给定环境假设下 x86 Linux 可执行文件的行为，Spore 的 `correct` 描述程序中定义的栈机。'),
  },
  choosePeer: text(
    'To separate a systems implementation from its logical model and connect them through contracts, as in the executable specification of exprc.',
    '希望把系统程序和逻辑模型分别表达，再用契约建立它们之间的联系，例如描述生成的可执行文件应当怎样运行。'),
  chooseSpore: text('To reuse a pure interpreter directly in a specification and write the proof with the same functions and pattern matching as the program.', '希望直接复用程序里的纯函数来写规格，并用与实现相同的函数语法和模式匹配写证明。'),
  references: [
    [text('Spore · Functions and application', 'Spore · 函数与应用'), semantics + '#s-app'],
    rattleContract,
    [text('Rattle · Trusted base', 'Rattle · 信任前提'), source + '/rattle/docs/THREAT_MODEL.md'],
    [text('Rattle · The role of AnTT', 'Rattle · AnTT 的作用'), source + '/README.md'],
    [text('Spore · Original exprc source', 'Spore · exprc 原始代码'), languageRepo + '/blob/' + exampleRevision + '/examples/exprc.sp'],
  ],
};
