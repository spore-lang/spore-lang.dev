import { languageRepo } from '../release.mjs';
import { blood, bloodServices } from './blood';
import { fstar, fstarRefinements } from './fstar';
import { lean } from './lean';
import { exampleRevision, semantics, text, type Reference, type Text } from './model';
import { rattle, rattleContract } from './rattle';
import { rust, rustBorrowing } from './rust';

export interface UseCase {
  slug: string;
  title: Text;
  question: Text;
  problem: Text;
  choices: { language: string; priority: Text; applications: Text; approach: Text }[];
  when: Text;
  boundary: Text;
  references: Reference[];
}

export const useCases: UseCase[] = [
  {
    slug: 'platforms',
    title: text('Applications and hosts', '应用与宿主'),
    question: text(
      'How can two importers share the same cleanup rules?',
      '多个导入工具如何共用清洗规则？'),
    problem: text(
      'A command-line tool reads a file and a scheduled job reads a data feed. Both normalize addresses, remove duplicates and save the list. A retry might process an already cleaned list.',
      '命令行工具从文件读取通讯录，定时任务从远端拉取名单。两者都要统一地址格式、去重，再保存结果。任务重试时，已经清洗过的名单可能再走一遍流程。'),
    choices: [
      {
        language: blood.language,
        priority: text('Swap out a service for one step', '单独替换某一步依赖的服务'),
        applications: text('Data sync and import jobs', '数据同步、批量导入'),
        approach: text(
          'Declare the services a function uses in `needs`. A caller can supply an in-memory store through `provide` and leave the reader untouched.',
          '用 `needs` 列出函数需要的服务。调用方可以用 `provide` 把存储换成内存实现，读取名单的服务照旧。'),
      },
      {
        language: 'Roc',
        priority: text('Give a family of tools a common host', '让一组工具共用一套宿主接口'),
        applications: text('CLI suites and editor plugins', '命令行工具集、编辑器插件'),
        approach: text(
          'A platform defines the entry points an app supplies and the I/O available to it. An importer and an exporter can share that platform and each supply its own logic.',
          '平台规定应用要提供哪些入口、可以使用哪些输入输出操作。导入和导出工具可以共用这个平台，各自实现业务逻辑。'),
      },
      {
        language: 'Spore',
        priority: text('Share a rule and prove it survives a second pass', '证明重复清洗不改变结果'),
        applications: text('Data cleaning and normalization', '数据清洗、格式规范化'),
        approach: text(
          'As in Roc, the platform provides I/O. Both apps can call the same pure `clean` function and reuse a proof that `clean(clean(xs)) ~= clean(xs)`.',
          '和 Roc 一样，Spore 由平台提供输入输出接口。两个应用可以共用纯函数 `clean`，也能复用同一份 `clean(clean(xs)) ~= clean(xs)` 的证明。'),
      },
    ],
    when: text(
      'If retries must preserve every entry and its position, Spore lets you prove that property once for the shared function. Both importers can rely on the proof. Changes to the rule must still satisfy it.',
      '如果重试时必须保留首次清洗后的内容和顺序，可以选 Spore。只需为共享的清洗函数证明一次这个性质，两个入口就能复用。以后修改清洗规则，仍需满足同一个等式。'),
    boundary: text(
      'That guarantee ends at the returned list. A second database insert can still create duplicate rows. The storage layer needs its own rule for retries.',
      '这个保证只覆盖函数返回的名单。把同一份名单写入数据库两次，仍可能插入重复记录。存储层还需要自己的重试策略。'),
    references: [
      bloodServices,
      [text('Roc · Platforms and applications', 'Roc · 平台与应用'), 'https://www.roc-lang.org/docs/stable/langref/platforms/'],
      [text('Spore · Platform contracts', 'Spore · 平台契约'), semantics + '#s-platform'],
      [text('Spore · Equality', 'Spore · 相等证明'), semantics + '#s-equality'],
    ],
  },
  {
    slug: 'algorithms',
    title: text('Algorithms and proofs', '算法与证明'),
    question: text(
      'How can an allocation algorithm guarantee it never exceeds a quota?',
      '分配名额时，怎样保证总数不超限？'),
    problem: text(
      'Two teams request 60 and 50 seats from a pool of 100. Each request fits on its own. Together they exceed the quota. All three languages have dependent types. The choice here turns on how you want to organize the proof.',
      '有 100 个名额，两个小组分别申请 60 个和 50 个。单看每份申请都没超限，合起来却多了 10 个。三门语言都有依值类型，选型的关键在于团队希望怎样组织证明。'),
    choices: [
      {
        language: lean.language,
        priority: text('Prove a general theorem for a family of algorithms', '为一类分配算法建立通用定理'),
        applications: text('Scheduling theory and resource allocation', '调度理论、资源分配'),
        approach: text(
          'Use Mathlib’s finite sum lemmas and interactive tactics to prove a bound for any finite set of teams, then reuse it across allocation policies.',
          '用 Mathlib 的有限求和引理和交互式证明策略，对任意有限个小组证明总量上界，再让多种分配策略复用这条定理。'),
      },
      {
        language: fstar.language,
        priority: text('Automate the arithmetic at each step', '自动处理每一步的算术条件'),
        applications: text('Index bounds and budget checks', '索引范围、预算扣减'),
        approach: text(
          'Refine the grant to lie between zero and the remaining quota. An SMT solver can then show that subtracting it leaves a nonnegative balance.',
          '用精化类型规定每轮发放量非负且不超过剩余名额。SMT 求解器可以据此推出扣减后的余量仍然非负。'),
      },
      {
        language: 'Spore',
        priority: text('Pass evidence with the result to the next step', '让下一步直接复用分配结果的证明'),
        applications: text('Quota allocation and batch processing', '多轮分配、分批处理'),
        approach: text(
          'Return the grant and balance with evidence that both are nonnegative and their sum equals the input quota. The next call can use the balance together with its proof.',
          '返回发放量、余量，以及两者都非负、相加等于输入额度的证明。下一轮可以直接使用余量及其非负证明。'),
      },
    ],
    when: text(
      'Consider Spore if you want to read the calculation and its proof as ordinary functions in the same `fn` syntax. After the first grant of 60, the second team can get at most 40 of the 50 seats it requested. A reviewer can trace that limit back to the original 100 through each function’s return type.',
      '如果团队希望用同一套 `fn` 语法写分配算法和证明，并在评审时逐步核对每次扣减的依据，可以选 Spore。第一轮发出 60 个，第二轮即使申请 50 个，最多也只能再发 40 个。沿着函数的返回类型，就能把这个上限追溯到最初的 100 个名额。'),
    boundary: text(
      'Splitting the seats 60–40 or 50–50 satisfies the same quota. Deciding which split is fair requires an additional rule.',
      '两组分别拿到 60 和 40 个，或各拿 50 个，都没有超限。哪种分配更公平，需要另外定义规则。'),
    references: [
      [text('Lean · Finite sums in Mathlib', 'Lean · Mathlib 有限求和'), 'https://leanprover-community.github.io/mathlib4_docs/Mathlib/Algebra/BigOperators/Group/Finset/Basic.html'],
      fstarRefinements,
      [text('F* · Dependent types', 'F* · 依值类型'), 'https://fstar-lang.org/tutorial/book/intro.html'],
      [text('Spore · Refinements and evidence', 'Spore · 精化与证据'), semantics + '#s-refinement'],
    ],
  },
  {
    slug: 'compilers',
    title: text('Compilers and interpreters', '编译器与解释器'),
    question: text(
      'Does rewriting a formula preserve its value?',
      '改写公式后，怎样保证求值结果不变？'),
    problem: text(
      'A formula engine can evaluate `x + (2 × 3)` directly or compile it after simplifying it to `x + 6`. It needs a way to manage the syntax tree and a way to say what the generated code should compute.',
      '公式引擎可以直接算出 `x + (2 × 3)` 的值，也可以先化简为 `x + 6`，再编译执行。实现者既要管理语法树，也要说明生成的代码应该算出什么。'),
    choices: [
      {
        language: rust.language,
        priority: text('Control access to the tree and output buffer', '控制谁能改写语法树和输出缓冲区'),
        applications: text('Parsers and compiler backends', '解析器、编译器后端'),
        approach: text(
          'Use ownership and borrowing to let a pass read the tree while holding exclusive mutable access to the output buffer. The compiler checks that the borrows are compatible.',
          '用所有权和借用让编译阶段只读语法树、独占可写的输出缓冲区。编译器会检查这些借用是否冲突。'),
      },
      {
        language: rattle.language,
        priority: text('Relate a systems implementation to a separate model', '把系统实现和独立的逻辑模型联系起来'),
        applications: text('Machine code generation and systems tools', '机器码生成、系统工具'),
        approach: text(
          'Write the implementation in Rattle and its contracts and proofs in AnTT. The `exprc` contract describes what a generated executable prints under explicit machine and operating system assumptions.',
          '用 Rattle 写实现，用 AnTT 写契约和证明。以 `exprc` 为例，契约在明确的机器与操作系统假设下描述生成的可执行文件会打印什么。'),
      },
      {
        language: 'Spore',
        priority: text('Use the interpreter itself as the specification', '直接用解释器定义改写前后的等价性'),
        applications: text('Query optimization and expression rewriting', '查询优化、表达式化简'),
        approach: text(
          'For any environment `env`, reuse the interpreter’s pure function `eval` in the proposition `eval(optimize(e), env) ~= eval(e, env)`. The program and its proof share one surface language.',
          '对任意变量环境 `env`，命题 `eval(optimize(e), env) ~= eval(e, env)` 直接引用解释器的纯函数。程序、规格和证明共用一套表面语言。'),
      },
    ],
    when: text(
      'Spore is a good fit for a query planner, rules engine or compiler with an executable reference interpreter. Each new rewrite needs a proof against that same definition. Treating multiplication as addition would give `x + 5`. The equation would fail even with valid memory accesses.',
      '如果已经有一份可执行的参考解释器，希望以它为准证明每条优化规则都保持语义，可以选 Spore。比如把乘法误写成加法，原来的式子就会被化简为 `x + 5`。即使所有内存访问都合法，这条规则也无法满足等式。'),
    boundary: text(
      'This equation covers the rewrite under `eval`. Extending it to a native executable requires a model of the target and a proof connecting code generation to that model.',
      '这个等式只说明改写前后的表达式在 `eval` 下等价。要把结论扩展到原生可执行文件，还需要目标机器模型，以及连接代码生成与该模型的证明。'),
    references: [
      rustBorrowing,
      rattleContract,
      [text('Spore · Interpreter and stack machine proof', 'Spore · 解释器与栈机证明'), languageRepo + '/blob/' + exampleRevision + '/examples/exprc.sp'],
    ],
  },
];

export const languageList = (item: UseCase) => item.choices.map(choice => choice.language).join(' · ');

export const includesLanguage = (item: UseCase, language: string) =>
  item.choices.some(choice => choice.language === language);

export const useCaseRoute = (slug: string) => 'compare/use-cases/' + slug + '/';
