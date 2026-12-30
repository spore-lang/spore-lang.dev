import { type Comparison, sporeTag, text } from './model';
import { languageRepo } from '../release.mjs';

const revision = '3237c1496bb7566637d2bacf51c67d8c984d4e56';
const source = 'https://github.com/anthropics/rattle/blob/' + revision;

export const rattle: Comparison = {
  slug: 'rattle',
  language: 'Rattle',
  version: 'anthropics/rattle · ' + revision.slice(0, 7),
  portrait: 'orbit',
  evidence: 'documented',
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
        '规格能直接调用程序里的解释器吗？'),
      setup: text(
        'A surface language is the notation a programmer reads and writes. Both projects have an example called exprc that uses an interpreter to specify a compiler. Compare twin.interpret in the Rattle contract with eval(e) in the Spore proof.',
        '表面语言指程序员直接读写的那套语法。两个项目都有一个叫 exprc 的例子，都拿解释器的求值结果来规定编译器应当保留什么。请对照 Rattle 契约中的 twin.interpret 和 Spore 证明中的 eval(e)。'),
      pair: [
        {
          language: 'Rattle', file: 'exprc/README.md',
          quotation: 'pub fn compile(expr: Expr) -> Vec<u8>\n    ensures { Prints result (twin.interpret expr) }',
          explanation: text(
            'The `ensures` clause sits on a Rattle function, but its contents are AnTT. In this revision the contract cannot call the Rattle interpreter directly. It uses `twin.interpret`, a matching definition in AnTT. The interpreter’s own contract requires a proof that the two agree.',
            '`ensures` 紧跟在 Rattle 函数签名后面，花括号里写的是 AnTT。这个版本的契约不能直接调用 Rattle 的解释器，因而引用 AnTT 中的对应定义 `twin.interpret`，再通过解释器自身的契约证明两者一致。'),
        },
        {
          language: 'Spore', file: 'exprc.sp', excerpt: [70, 71],
          explanation: text(
            'The return type of `correct` calls the same pure `eval` function the program runs. The equation says that executing the compiled expression is equivalent to pushing its value on the stack and running the remaining code `k`. There is no second definition of `eval` to link.',
            '`correct` 的返回类型直接调用程序运行时用的那个纯函数 `eval`。等式要求，执行编译产物与“先求值、压栈、再执行后续代码 `k`”结果一致。作者只需维护一份 `eval` 定义。'),
        },
      ],
    },
  ],
  observations: [
    {
      title: text('Spore · The stack is part of the model', 'Spore · 栈机是程序定义的模型'),
      body: text(
        'The checker accepts `correct`. Both the native run and the reference interpreter give −41 for the expression and −41 at the top of the model stack. The general claim comes from the checked proof. The two runs illustrate a single input. The theorem does not cover Spore’s own native code generator.',
        '`correct` 通过了检查。用 Spore 原生后端和参考解释器分别运行，直接求值和模型栈顶的值均为 −41。普遍结论来自通过检查的证明，两次运行仅覆盖同一个输入。该定理没有覆盖 Spore 自身的原生代码生成器。'),
    },
    {
      title: text('Rattle · The environment is part of the claim', 'Rattle · 环境假设也是命题的一部分'),
      body: text(
        'The `Prints` predicate relates the generated x86 Linux executable bytes to the interpreter’s output. The model covers loading, instructions and system calls. Given its launch and successful-write assumptions, fair executions print the specified text and exit with status zero. The project lists source-to-MIR lowering in the trusted base.',
        '`Prints` 把 x86 Linux 可执行文件的字节和解释器的输出联系起来。模型覆盖文件加载、指令执行与系统调用。在满足启动条件、写入成功等假设时，公平执行会输出规定的文本，并以状态码零退出。项目把源码到中间表示 MIR 的转换列为信任前提。'),
    },
  ],
  limit: text(
    'Only the Spore program was run here. Rattle describes this release as an unmaintained research preview. The examples establish different properties and do not compare compiler speed or production readiness.',
    '本页仅复跑 Spore 程序。Rattle 将该版本标记为不再维护的研究预览。两个示例证明的性质不同，本文没有比较编译速度或生产可用性。'),
  choosePeer: text('To study how a research compiler relates machine code and externally visible behavior in a formal machine model.', '研究如何在形式化机器模型下，把机器码同外部能观察到的行为联系起来。'),
  chooseSpore: text('To reuse a pure interpreter directly in a specification and write the proof with the same functions and pattern matching as the program.', '希望直接复用程序里的纯函数来写规格，并用与实现相同的函数语法和模式匹配写证明。'),
  checks: [
    ['spore check --json exprc.sp', 'pass'],
    ['spore run exprc.sp', 'pass', '-41'],
    ['spore run --interpret exprc.sp', 'pass', '-41'],
  ],
  references: [
    [text('Rattle · Original contract and execution assumptions', 'Rattle · 契约原文与执行假设'), source + '/rattle/examples/exprc/README.md'],
    [text('Rattle · Trusted base', 'Rattle · 信任前提'), source + '/rattle/docs/THREAT_MODEL.md'],
    [text('Rattle · Language, AnTT and project status', 'Rattle · 编程语言、AnTT 与项目状态'), source + '/README.md'],
    [text('Spore · Original exprc source', 'Spore · exprc 原始代码'), languageRepo + '/blob/' + sporeTag + '/examples/exprc.sp'],
  ],
};
