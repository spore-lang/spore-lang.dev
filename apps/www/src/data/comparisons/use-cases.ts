import { languageRepo } from '../release.mjs';
import { agda, agdaCubical } from './agda';
import { bend, bendGPU, bendParallel, sporeChunks } from './bend';
import { fstar, fstarRefinements } from './fstar';
import { koka, kokaHandlers } from './koka';
import { lean } from './lean';
import { exampleRevision, semantics, text, type Reference, type Text } from './model';
import { moonbit, moonbitVerification } from './moonbit';
import { rattle, rattleContract } from './rattle';
import { roc, rocPlatforms } from './roc';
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
      '多个导入工具如何共用清洗规则与宿主边界？'),
    problem: text(
      'A command-line tool reads a file and a scheduled job reads a data feed. Both normalize addresses, remove duplicates and save the list. The team wants host I/O cleanly isolated while guaranteeing retries stay idempotent.',
      '命令行工具从文件读取通讯录，定时任务从远端拉取名单。两者都要统一地址格式、去重，再保存结果。团队既希望把宿主输入输出隔离开，也想保证任务重试时不会改乱已清洗的结果。'),
    choices: [
      {
        language: roc.language,
        priority: text('Give a family of tools a common host', '让一组工具共用一套宿主平台'),
        applications: text('CLI suites and editor plugins', '命令行工具集、插件宿主'),
        approach: text(
          'A platform defines the entry points an app supplies and the `!` effectful APIs available to it. Importers and exporters can share that host while keeping business logic pure.',
          '平台规定应用要提供哪些入口、通过 `!` 效应调用哪些接口。多个工具可以共用同一套宿主适配，业务代码保持分离。'),
      },
      {
        language: koka.language,
        priority: text('Compose and intercept custom effect handlers', '按效应行组合并局部替换处理器'),
        applications: text('Control-flow abstractions and mocked services', '自定义控制流、测试替身服务'),
        approach: text(
          'Track side effects in extensible rows like `<state|e>` and run operations against a local `with handler` implementation during tests or execution.',
          '用可扩展效应行标记所需操作，并在运行时或测试里用 `with handler` 局部拦截并替换处理逻辑。'),
      },
      {
        language: 'Spore',
        priority: text('Isolate hosts via platforms and prove shared rules idempotent', '在平台隔离之上证明共享清洗规则幂等'),
        applications: text('Auditable CLI tools and verified normalization pipelines', '可审计应用、需验证的规范化管道'),
        approach: text(
          'Combine Roc-style platform separation with a binary `->` vs `~>` purity order and static `spore audit` tracing, then prove once that `clean(clean(xs)) ~= clean(xs)`.',
          '吸收 Roc 的平台分层并采用 `->`/`~>` 两级纯度格，用 `spore audit` 静态列出外部能力路径，再为共用纯函数证明 `clean(clean(xs)) ~= clean(xs)`。'),
      },
    ],
    when: text(
      'Choose Spore when you want host I/O bounded by a platform contract without effect-row polymorphism, plus compiler-checked proofs that shared pure normalization rules keep retries identical.',
      '如果希望由平台统一把控宿主能力，同时把纯度简化成可静态审计的两级结构并证明重复清洗不改结果，可以选 Spore。'),
    boundary: text(
      'The equality proof covers the pure transformation; database uniqueness or external filesystem atomicity still depends on the platform host.',
      '等式证明覆盖纯转换本身；外部存储是否出现重复写入仍取决于平台宿主层的具体实现。'),
    references: [
      rocPlatforms,
      kokaHandlers,
      [text('Spore · Platform contracts', 'Spore · 平台契约'), semantics + '#s-platform'],
      [text('Spore · Purity and references', 'Spore · 纯度与引用'), semantics + '#s-purity'],
    ],
  },
  {
    slug: 'parallel',
    title: text('Parallel computing', '并行计算'),
    question: text(
      'How do you split a large image across cores without leaving seams?',
      '分块处理一张大图，怎么避免接缝？'),
    problem: text(
      'Blur a scan by averaging each pixel with its left and right neighbors. In `0, 0 | 240, 240` the divider marks a tile boundary. Reading across it gives `80` and `160` for the two middle pixels. If each tile repeats its own edge instead, they stay at `0` and `240`, leaving a sharp seam.',
      '给扫描件做模糊处理，把每个像素和左右邻居取平均值。看这一行 `0, 0 | 240, 240`，竖线是分块的位置。跨过竖线取邻居，中间两个像素应该变成 `80` 和 `160`。如果各块都用自己的边缘补齐邻居，结果还是 `0` 和 `240`，接缝就留了下来。'),
    choices: [
      {
        language: bend.language,
        priority: text('Shape the work for a CPU or GPU', '控制任务怎么拆、在哪儿算'),
        applications: text('Shading tiles and updating particles', '分块渲染、逐帧更新粒子'),
        approach: text(
          'In Bend 2, fork two calls of similar cost and join the results. Use `!` to send a call and its parallel branches to the GPU in a native build. For a blur, give each branch enough pixels from the original image to compute its own edges.',
          'Bend 2 让你把工作量接近的两次调用并行展开，再合并结果。原生版用 `!` 指定交给 GPU 的调用。做模糊时，给每个分支留足原图里的相邻像素。'),
      },
      {
        language: rust.language,
        priority: text('Write to disjoint regions of one buffer', '让多个线程写同一块缓冲区的不同位置'),
        applications: text('CPU filters on an existing pixel buffer', '已有像素缓冲区上的多核 CPU 滤镜'),
        approach: text(
          'For a blur, read the original image and split the output into non-overlapping mutable slices with `par_chunks_mut` from the Rayon library. Each worker writes only its own slice. Idle workers can pick up queued work from another thread.',
          '做模糊时，线程共享只读原图。用 Rayon 库的 `par_chunks_mut` 把输出切成互不重叠的可变切片，每个线程只写自己的部分。空闲线程可以从其他线程的队列领取待办任务。'),
      },
      {
        language: 'Spore',
        priority: text('Check the split against a reference filter', '核对分块前后的处理规则'),
        applications: text('Reproducible scans and ordered byte conversions', '扫描件批处理、保序的字节转换'),
        approach: text(
          'Pack each tile and its neighbors into a byte block. A pure `List.parallel_map` callback emits only the center region. The list preserves order. You can specify separately that stitching these regions gives the same pixels as filtering the whole image.',
          '把每块和所需的相邻像素一起打包，传给 `List.parallel_map`。让纯函数只输出中央区域，按原顺序拼回去。还可以单独规定拼接结果应与整图处理逐像素一致。'),
      },
    ],
    when: text(
      'Choose Spore when filter changes must preserve the output of a simple reference implementation. You can put that rule in a function signature and check a proof separately from how many workers the runtime uses.',
      '如果换一种切法或改写滤镜后，仍要保证和整图处理逐像素一致，可以选 Spore。把这个要求写进函数签名，检查相应证明。运行时启用几个工作线程，不改变这条规则。'),
    boundary: text(
      'Replacing `map` with `parallel_map` preserves the results on the same blocks. You still need to justify how you chose the border pixels and stitched the blocks. A missing border can make both versions produce the same seam.',
      '把 `map` 换成 `parallel_map`，只能保证同一批输入块得到相同结果。取多少邻接像素、如何拼回原图，还得另行证明。少取一圈像素，两版可能留下完全一样的接缝。'),
    references: [
      bendParallel,
      bendGPU,
      rustBorrowing,
      [text('Rayon · Mutable parallel chunks', 'Rayon · 并行处理可变切片'), 'https://docs.rs/rayon/latest/rayon/slice/trait.ParallelSliceMut.html#method.par_chunks_mut'],
      [text('Rayon · Work stealing', 'Rayon · 线程间的任务调度'), 'https://github.com/rayon-rs/rayon/blob/main/FAQ.md#how-does-rayon-balance-work-between-threads'],
      sporeChunks,
      [text('Spore · Cubical paths', 'Spore · 立方路径'), semantics + '#s-path'],
    ],
  },
  {
    slug: 'algorithms',
    title: text('Algorithms and proofs', '算法与证明'),
    question: text(
      'How should a team balance manual proof terms, cubical paths, and automation?',
      '分配与等价证明，在类型检查器与交互/自动证明之间怎么选？'),
    problem: text(
      'Suppose a quota check, switch identity, or function law needs machine verification. Different dependently typed languages split work differently between interactive proof assistants, SMT solvers, and uniform source functions.',
      '遇到名额不超限、路径等价或函数定律需要机器验证时，不同依值类型语言把证明工作分配给了交互式编辑器、SMT 求解器或普通源码函数。'),
    choices: [
      {
        language: agda.language,
        priority: text('Reason with computational cubical paths interactively', '以计算型立方路径做交互式证明'),
        applications: text('Type theory, higher structures, and kernel modeling', '类型论研究、立方结构与形式化模型'),
        approach: text(
          'Define functions over path intervals and use interactive `{! !}` holes in an editor to build proofs directly as Martin-Löf / cubical terms.',
          '直接操作区间变量与立方路径，在编辑器中借 `{! !}` 类型洞交互推进结构证明。'),
      },
      {
        language: lean.language,
        priority: text('Prove general theorems with tactics and Mathlib', '用策略脚本与 Mathlib 建立通用定理'),
        applications: text('Formal mathematics and algorithm libraries', '形式化数学、通用算法库'),
        approach: text(
          'Write `theorem` declarations backed by `by` tactics and Mathlib’s finite sum and algebraic lemma library.',
          '用 `theorem` 与策略脚本调用 Mathlib 中丰富的代数与有限求和引理完成复杂定理。'),
      },
      {
        language: fstar.language,
        priority: text('Discharge refinement arithmetic automatically', '借助 SMT 自动消去算术精化条件'),
        applications: text('Index bounds, quotas, and systems protocols', '索引边界、预算扣减、协议实现'),
        approach: text(
          'Attach predicates like `n >= 0` directly to refinements and let Z3 verify bounds and subtraction steps automatically.',
          '把范围约束写进精化类型里，交给 SMT 求解器自动推理加减后的边界成立。'),
      },
      {
        language: 'Spore',
        priority: text('Check identity and cubical paths inside unified `fn` syntax', '用统一 `fn` 语法在类型检查器内检验路径与证据'),
        applications: text('Self-contained engineering invariants without external SMT', '无外部求解器依赖的工程不变量'),
        approach: text(
          'Use `when` refinements, `~=` identity, and `~~` cubical paths in one brace-style `fn` syntax, erasing proofs before runtime.',
          '在统一大括号 `fn` 语法里并用 `when` 精化、`~=` 相等和 `~~` 立方路径，只靠核心归约与显式引理完成证明并在运行前擦除。'),
      },
    ],
    when: text(
      'Choose Spore when you want Agda-style paths and Lean-style dependent propositions inside ordinary engineering syntax, with predictable type-checker verification that never depends on external SMT heuristics.',
      '如果希望在一个接近常规工程语法的语言里兼顾 Agda 的路径思路与 Lean 的依值命题表达，同时不依赖外部 SMT 求解器，可以选 Spore。'),
    boundary: text(
      'Complex non-linear theorems require explicit lemma decomposition rather than tactic search or black-box SMT dispatch.',
      '对于较深层的数学结论，仍需显式编写引理分步证明，不像交互式策略库或 SMT 那样自动搜索大段推理。'),
    references: [
      agdaCubical,
      [text('Lean · Finite sums in Mathlib', 'Lean · Mathlib 有限求和'), 'https://leanprover-community.github.io/mathlib4_docs/Mathlib/Algebra/BigOperators/Group/Finset/Basic.html'],
      fstarRefinements,
      [text('Spore · Refinements and evidence', 'Spore · 精化与证据'), semantics + '#s-refinement'],
    ],
  },
  {
    slug: 'compilers',
    title: text('Compilers and verified engineering', '编译器与验证工程'),
    question: text(
      'How do systems and verified languages keep implementation and spec aligned?',
      '系统代码与改写逻辑，怎样跟规约严格对齐？'),
    problem: text(
      'An expression compiler or formula engine transforms ASTs to stack bytecode and also needs strong memory, contract, or semantic preservation guarantees.',
      '表达式编译器与公式引擎不仅要保证代码质量、控制数据读写，往往还要证明改写和优化前后的语义等价性。'),
    choices: [
      {
        language: rust.language,
        priority: text('Control access to the AST and output buffer statically', '在编译期约束语法树与缓冲区的独占访问'),
        applications: text('Parsers, runtimes, and compiler backends', '解析器、运行时、原生编译器后端'),
        approach: text(
          'Use ownership and borrowing so a pass reads immutable AST slices while writing exclusively into the codegen buffer.',
          '借助所有权和借用规则检查独占与共享引用冲突，实现无 GC 内存安全。'),
      },
      {
        language: moonbit.language,
        priority: text('Verify engineering contracts cleanly via Why3 and SMT', '在多后端工程中经由 Why3 接入求解器验证'),
        applications: text('Verified packages targeting native or Wasm', '面向原生与 WebAssembly 的关键模块'),
        approach: text(
          'Annotate functions with `proof_ensure` contracts and `.mbtp` predicates and check them with `moon prove` and configured solvers.',
          '在源码上书写 `proof_ensure` 后置条件并配合 `.mbtp` 谓词，通过 `moon prove` 与 Why3 调用求解器完成证明。'),
      },
      {
        language: rattle.language,
        priority: text('Relate a low-level implementation to a separate proof model', '通过外部双表面语言连接系统实现与逻辑模型'),
        applications: text('Verified code emission and standalone binaries', '低层机器码发射与独立可执行文件验证'),
        approach: text(
          'Write systems logic in Rattle and contracts or machine equivalence specs separately in AnTT.',
          '用 Rattle 写系统实现，用单独的契约语言 AnTT 描述并验证程序与目标机器行为之间的等价关系。'),
      },
      {
        language: 'Spore',
        priority: text('Reuse the executable interpreter directly inside one surface language', '在单表面语言内直接复用纯解释器充当规格'),
        applications: text('Compilers, AST rewrites, and native/Wasm engines', '编译器前端/优化验证、原生与 Wasm 工具'),
        approach: text(
          'State `execute(compile(e)) ~= eval(e)` directly in standard `fn` syntax using the program’s own `eval` function, checked internally without a separate contract language or solver.',
          '在同一套 `fn` 语法里直接引用程序自身的纯函数 `eval` 证明 `execute(compile(e)) ~= eval(e)`，不拆成双语言，也不挂外部求解器。'),
      },
    ],
    when: text(
      'Choose Spore when you want Rust-like readability and MoonBit-like native/Wasm scope while letting specifications reuse the exact pure functions of the implementation.',
      '如果希望保持接近 Rust 的阅读习惯、同时面向原生/Wasm 交付，并让规格与证明直接复用实现里的纯函数而无需引入第二套证明语法或求解器，可以选 Spore。'),
    boundary: text(
      'Semantic equivalence on the AST or model stack does not by itself prove machine-code lowering; target machine models remain separate verification targets.',
      '基于程序模型证明改写等价，不等同于自动覆盖底层机器码生成的正确性；后端降级仍需各自验证。'),
    references: [
      rustBorrowing,
      moonbitVerification,
      rattleContract,
      [text('Spore · Interpreter and stack machine proof', 'Spore · 解释器与栈机证明'), languageRepo + '/blob/' + exampleRevision + '/examples/exprc.sp'],
    ],
  },
];

export const languageList = (item: UseCase) => item.choices.map(choice => choice.language).join(' · ');

export const includesLanguage = (item: UseCase, language: string) =>
  item.choices.some(choice => choice.language === language);

export const useCaseRoute = (slug: string) => 'compare/use-cases/' + slug + '/';
