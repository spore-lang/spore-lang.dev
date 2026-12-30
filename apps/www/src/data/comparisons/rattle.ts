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
  topic: text('Verification boundaries', '验证边界'),
  question: text('What does a compiler correctness proof cover?', '编译器正确性究竟证明到了哪一步？'),
  summary: text(
    'Spore’s exprc relates evaluation to a model of a stack machine. Rattle’s published exprc contract describes the output of a generated x86 Linux executable under explicit assumptions.',
    'Spore 的 exprc 证明求值与模型栈机的执行结果一致。Rattle 公开的 exprc 契约则在明确的环境假设下，约束所生成的 x86 Linux 可执行文件的输出。'),
  setup: text(
    'A source proof such as grow(n) = n + 1 leaves a separate question about the generated code. Both projects have an expression compiler called exprc. Each uses an interpreter as a specification, but the input languages and target machines differ.',
    '证明 grow(n) = n + 1 之后，还可以追问生成的代码是否保留了它的含义。两个项目都有一个名为 exprc 的表达式编译器，都拿解释器作规格，但输入语言和目标机器有所不同。'),
  examples: [
    {
      language: 'Rattle', file: 'exprc/README.md',
      quotation: 'pub fn compile(expr: Expr) -> Vec<u8>\n    ensures { Prints result (twin.interpret expr) }',
      explanation: text(
        'In the published contract, `result` contains executable bytes. The AnTT predicate `Prints` relates those bytes to the text computed by the interpreter. This is an excerpt from the project’s example. Only Spore was run locally.',
        '这段契约摘自项目原文。`result` 是可执行文件的字节，AnTT 中的谓词 `Prints` 把这些字节与解释器算出的文本联系起来。这里没有本地运行 Rattle。'),
    },
    {
      language: 'Spore', file: 'exprc.sp', excerpt: [70, 71],
      explanation: text(
        'For any expression `e`, remaining code `k` and initial stack `s`, running the compiled code has the same result as evaluating e, pushing its value onto s, then running k. Both `execute` and the stack are defined in the example.',
        '对任意表达式 `e`、后续代码 `k` 和初始栈 `s`，执行编译产物与“先求值、把结果压栈、再执行 k”得到相同结果。`execute` 和栈都由这份示例自行定义。'),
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
        'The published example models loading the file, executing instructions and handling system calls. Given its launch and successful-write assumptions, fair executions print the specified text and exit with status zero. The project lists source-to-MIR lowering in the trusted base.',
        '官方示例对文件加载、指令执行与系统调用建模。在满足启动条件、写入成功等假设时，公平执行会输出规定的文本，并以状态码零退出。项目把源码到中间表示 MIR 的转换列为信任前提。'),
    },
  ],
  limit: text(
    'Only the Spore program was run here. Rattle describes this release as an unmaintained research preview. The examples establish different properties and do not compare compiler speed or production readiness.',
    '本页仅复跑 Spore 程序。Rattle 将该版本标记为不再维护的研究预览。两个示例证明的性质不同，本文没有比较编译速度或生产可用性。'),
  choosePeer: text('To study how a research compiler relates machine code and externally visible behavior in a formal machine model.', '研究如何在形式化机器模型下，把机器码同外部能观察到的行为联系起来。'),
  chooseSpore: text('To build a small interpreter and a target machine in one source file, then check a preservation proof over both definitions.', '想在一个源文件中定义解释器和目标机器，并检查两者之间的语义保持证明。'),
  checks: [
    ['spore check --json exprc.sp', 'pass'],
    ['spore run exprc.sp', 'pass', '-41'],
    ['spore run --interpret exprc.sp', 'pass', '-41'],
  ],
  references: [
    [text('Rattle · Original contract and execution assumptions', 'Rattle · 契约原文与执行假设'), source + '/rattle/examples/exprc/README.md'],
    [text('Rattle · Trusted base', 'Rattle · 信任前提'), source + '/rattle/docs/THREAT_MODEL.md'],
    [text('Rattle · Research status', 'Rattle · 研究状态'), source + '/README.md'],
    [text('Spore · Original exprc source', 'Spore · exprc 原始代码'), languageRepo + '/blob/' + sporeTag + '/examples/exprc.sp'],
  ],
};
