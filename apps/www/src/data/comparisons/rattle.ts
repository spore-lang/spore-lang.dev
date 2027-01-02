import { type Comparison, type Reference, exampleRevision, semantics, text } from './model';
import { languageRepo } from '../release.mjs';

const revision = '3237c1496bb7566637d2bacf51c67d8c984d4e56';
const source = 'https://github.com/anthropics/rattle/blob/' + revision;

export const rattleContract: Reference = [
  text('Rattle · Compiler contract and execution assumptions', 'Rattle · 编译器契约与执行假设'),
  source + '/rattle/examples/exprc/README.md',
];

export const rattle: Comparison = {
  slug: 'rattle',
  language: 'Rattle',
  portrait: 'orbit',
  topic: text('Verified systems programming', '可验证系统编程'),
  shared: text(
    'Both let a team give a code generator a precise acceptance criterion. The generated program must agree with a reference interpreter.',
    '两者都能给代码生成器写下精确的验收条件，让生成的程序与参考解释器算出相同结果。'),
  difference: text(
    'Rattle uses two surface languages. Implementations are in Rattle, contracts and proofs in AnTT. Spore uses one surface language for all three, so a specification can call the very same pure function that the application runs.',
    'Rattle 用两套表面语言，Rattle 写实现，AnTT 写契约和证明。Spore 只用一套语法，程序、规格和证明可以直接共用同一个纯函数定义。'),
  examples: [
    {
      question: text('Who decides what a compiled expression should do?', '谁来规定编译后的程序应该算出什么？'),
      setup: text(
        'Swapping the operands of a subtraction can slip through tests that only add numbers. Both projects have an expression compiler called `exprc`. Follow each contract to see where the meaning of subtraction lives and which output the proof covers.',
        '只用加法测试，编译器把两个操作数放反了也不容易发现。遇到减法，顺序就很重要。两个项目都有一个叫 `exprc` 的表达式编译器。沿着契约看下去，就能找到减法的定义和证明覆盖的输出。'),
      pair: [
        {
          language: 'Rattle', file: 'exprc/README.md', highlight: 2,
          quotation: 'pub fn compile(expr: Expr) -> Vec<u8>\n    ensures { Prints result (twin.interpret expr) }',
          explanation: text(
            'The signature is Rattle. Inside `ensures`, AnTT’s `Prints` describes the output of a generated x86 Linux executable under the example’s machine and host assumptions. The Rattle interpreter has its own contract relating it to `twin.interpret`.',
            '函数签名用 Rattle 写。`ensures` 里的 `Prints` 属于 AnTT，在给定机器和宿主假设下描述生成的 x86 Linux 可执行文件会打印什么。Rattle 解释器另有契约，负责把它和 `twin.interpret` 对应起来。'),
        },
        {
          language: 'Spore', file: 'exprc.sp', excerpt: [70, 71], highlight: 71,
          explanation: text(
            '`correct` calls the executable definition `eval` in its return type. For every stack `s` and continuation `k`, executing the compiled code must match evaluating the expression, pushing the result, then running `k`.',
            '`correct` 的返回类型直接调用可运行的 `eval`。给定任意栈 `s` 和后续代码 `k`，执行编译结果，必须和先求值、把结果压栈、再执行 `k` 得到相同的栈。'),
        },
      ],
    },
  ],
  design: {
    title: text('How far does the compiler proof reach?', '这份证明一直管到哪一步？'),
    body: text(
      'In the Spore download, `1 − 6 × 7` evaluates to `−41`. Reversing the subtraction gives `41`. The theorem compares the interpreter with a stack machine defined in Spore. Rattle’s example goes on to describe an executable and its output. In either project, review the reference semantics too. A mistake shared by both sides can satisfy an equality.',
      '下载的 Spore 示例里，`1 − 6 × 7` 等于 `−41`，减法顺序放反就成了 `41`。这里的定理比较解释器与 Spore 定义的栈机。Rattle 的示例还描述了可执行文件的输出。两边都得审查参考语义，因为两份实现犯同一个错，等式也可能成立。'),
  },
  choosePeer: text(
    'Choose Rattle when verifying low-level code against an explicit machine model is central and you want separate contracts for code generation, linking and process output.',
    '要对照具体的机器模型验证底层程序，希望把指令生成、链接和进程输出分开规定，再把各步骤的契约组合起来。'),
  chooseSpore: text(
    'Choose Spore when evolving a rules engine or small compiler. Reviewers can read one definition of the reference evaluator and follow it from the running code into the proof of each rewrite.',
    '维护规则引擎或小型编译器，解释器和优化规则经常一起变。希望审查者只读一份求值定义，就能沿用它检查每次改写是否保持语义。'),
  instructions: text(
    'Use `spore run exprc.sp`. Look for −41 both as a value and on the stack. The Rattle contract is an excerpt. The first reference links to the full upstream example.',
    '运行 `spore run exprc.sp`。解释器的结果和栈顶的值都应是 −41。Rattle 契约为节选，完整示例见下方第一条参考资料。'),
  references: [
    rattleContract,
    [text('Rattle · Trusted base', 'Rattle · 信任前提'), source + '/rattle/docs/THREAT_MODEL.md'],
    [text('Rattle · The role of AnTT', 'Rattle · AnTT 的作用'), source + '/README.md'],
    [text('Spore · Original exprc source', 'Spore · exprc 原始代码'), languageRepo + '/blob/' + exampleRevision + '/examples/exprc.sp'],
    [text('Spore · Functions and application', 'Spore · 函数与应用'), semantics + '#s-app'],
  ],
};
