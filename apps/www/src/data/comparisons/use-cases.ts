import { languageRepo } from '../release.mjs';
import { agda } from './agda';
import { bend, bendGPU, bendParallel, sporeChunks } from './bend';
import { fstar, fstarRefinements } from './fstar';
import { koka, kokaHandlers } from './koka';
import { lean, leanFold, sporeFold } from './lean';
import { exampleRevision, semantics, text, type Reference, type Text } from './model';
import { moonbit, moonbitVerification, moonTargets } from './moonbit';
import { rattle, rattleContract } from './rattle';
import { roc, rocPlatforms, sporePlatforms } from './roc';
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
    title: text('Apps and hosts', '应用与宿主'),
    question: text(
      'A contact import fails halfway. What happens on retry?',
      '通讯录导入中断，重试会怎样？'),
    problem: text(
      'A desktop importer reads a CSV file. A scheduled job fetches contacts over HTTP. Both remove duplicate names and trim spaces. After a timeout, a job can receive data that has already been cleaned. Who controls the I/O, and what should cleaning twice do?',
      '桌面工具从 CSV 读通讯录，定时任务从网络拉取。两边都要去掉名字两端的空格、合并重名项。超时重试时，输入可能已经清洗过一次。谁负责读写？再清洗一遍会改动结果吗？'),
    choices: [
      {
        language: roc.language,
        priority: text('Share the application interface', '让多个应用沿用同一套接口'),
        applications: text('CLI suites and hosted apps', '命令行工具集、托管应用'),
        approach: text(
          'Give the desktop tool a file platform and the scheduled job a network platform. They can both call the same pure cleanup package while each platform defines its own entry point and I/O.',
          '桌面版由平台提供文件接口，定时任务由另一平台提供网络接口。两者按各自的入口约定运行，都可以调用同一个纯函数包清洗数据。'),
      },
      {
        language: koka.language,
        priority: text('Replay a failure on demand', '让某次读取按计划失败'),
        applications: text('Workflow tests and simulations', '工作流测试、故障模拟'),
        approach: text(
          'Express fetching as an effect. Install a test handler that returns two pages, then signals a timeout. The retry logic can run unchanged without a network connection.',
          '把取下一页写成一个效应。测试时换上局部处理器，前两次返回数据，第三次报告超时，就能离线走一遍原有重试逻辑。'),
      },
      {
        language: 'Spore',
        priority: text('Keep cleanup stable on retry', '证明重复清洗不再改动结果'),
        applications: text('Import pipelines with reviewable rules', '需要逐条审查规则的导入流程'),
        approach: text(
          'Expose only the required modules through the Platform. Specify `clean(clean(xs)) ~= clean(xs)` for every contact list. A second pass that still removes a space would break the proof.',
          '由 Platform 公开所需模块，给纯函数写下 `clean(clean(xs)) ~= clean(xs)`。如果每次只去掉一个空格，第二次还能继续删，这条等式就无法成立。'),
      },
    ],
    when: text(
      'Choose Spore when the rule must survive changes to both importers. For example, `"Ada"` with two leading spaces should reach its final form after one pass. A single proof about the shared function can cover both callers.',
      '当两个入口都要长期遵守同一条规则，可以在 Spore 里只给共用函数证明一次。例如 `"Ada"` 前面有两个空格，清洗一遍就应该得到最终结果。'),
    boundary: text(
      'A function that deletes every contact also satisfies that equality. Preserving contacts needs another property. Preventing a duplicate database write requires a storage protocol.',
      '把所有联系人删光也满足这条等式。要保证不丢人名，得另写保留条件。要防止重试时重复入库，还得约束存储层的写入行为。'),
    references: [
      rocPlatforms,
      kokaHandlers,
      sporePlatforms,
      [text('Spore · Equality', 'Spore · 相等证明'), semantics + '#s-equality'],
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
      'Can a running average resume from a checkpoint?',
      '分批求平均值，存下均值就够了吗？'),
    problem: text(
      'The first batch contains 10 and 20, the second just 90. Averaging the two batch means gives 52.5, but all three readings average 40. Keep the sum and count together and postpone division. What would you like the language to check?',
      '第一批读数是 10 和 20，第二批只有 90。把两批的均值再平均，得到 52.5，三次读数的总平均值却是 40。要保存总和与个数，合并后再做除法。接下来你最想检查什么？'),
    choices: [
      {
        language: agda.language,
        priority: text('Represent the size in the data type', '让类型记住批次大小'),
        applications: text('Length-indexed data and reusable lemmas', '带长度的数据结构、可复用的引理'),
        approach: text(
          'Give a batch a length index. Define how summaries of sizes m and n combine into one of size m + n. Refine holes interactively to see how each constructor changes the goal.',
          '把长度作为类型的索引，规定规模为 m、n 的两批必须合成规模为 m + n 的一批。借助交互式类型洞，逐个查看不同构造分支要满足的条件。'),
      },
      {
        language: lean.language,
        priority: text('Connect the algorithm to the mathematics', '把算法和数学定义对上'),
        applications: text('Finite sums, rational means and bounds', '有限求和、有理数均值、误差界'),
        approach: text(
          'Use a list lemma to split a fold, then use Mathlib to relate the result to the mean over rational numbers. Tactics can simplify the algebra and leave the nonzero-denominator goal visible.',
          '先用列表定理把分批累积展开，再用 Mathlib 里的数学结论把结果和有理数均值联系起来。用策略化简代数式，单独处理分母非零的条件。'),
      },
      {
        language: fstar.language,
        priority: text('Discharge arithmetic side conditions', '自动处理算术前提'),
        applications: text('Streaming counters and bounds checks', '流式计数、上下界检查'),
        approach: text(
          'Require a positive count at the point of division. Given nonnegative counts and at least one nonempty batch, the SMT solver can derive that the sum of the counts is positive.',
          '要求调用除法前个数为正。两个计数都非负、至少一批非空时，求解器可以推出两个计数的和为正。'),
      },
      {
        language: 'Spore',
        priority: text('Preserve the exact checkpoint state', '保证续算得到同一份状态'),
        applications: text('Incremental aggregation and recovery', '增量统计、断点恢复'),
        approach: text(
          'Use one pure function to update the pair of sum and count. Apply `List.fold_left_append` to prove that processing the second batch from the saved state yields the same pair as processing the concatenated list.',
          '用一个纯函数更新总和与个数，再用 `List.fold_left_append` 证明，从第一批的状态接着处理第二批，得到的两个值与合起来处理完全一致。'),
      },
    ],
    when: text(
      'Choose Spore when the checkpoint format evolves with a production function and you want a reusable statement about every split. The first batch here stores (30, 2). Resuming with 90 gives (120, 3), even if another empty batch arrives.',
      '如果断点格式和更新函数需要一起演进，可以用 Spore 给任意分批位置写下同一条验收条件。这里先存 (30, 2)，接着读入 90 得到 (120, 3)，再来一批空数据也不会改变结果。'),
    boundary: text(
      'An update that ignores every reading also obeys the split law. Specify what the sum and count mean separately. A completely empty input needs an explicit outcome, and floating-point rounding requires its own analysis.',
      '一个完全忽略读数的更新函数也满足分批等式。还要分别规定总和与个数的含义。所有批次都为空时返回什么、浮点数如何舍入，也需要单独处理。'),
    references: [
      [text('Agda · Indexed data types', 'Agda · 带索引的数据类型'), 'https://agda.readthedocs.io/en/latest/language/data-types.html'],
      leanFold,
      [text('Lean · Finite sums in Mathlib', 'Lean · Mathlib 有限求和'), 'https://leanprover-community.github.io/mathlib4_docs/Mathlib/Algebra/BigOperators/Group/Finset/Basic.html'],
      fstarRefinements,
      sporeFold,
    ],
  },
  {
    slug: 'compilers',
    title: text('Compilers and rule engines', '编译器与规则引擎'),
    question: text(
      'Can the checkout disagree with the coupon preview?',
      '优惠券预览减了 5 元，结账也一样吗？'),
    problem: text(
      'A browser previews a promotion by interpreting a formula. A backend compiles it for repeated use. At a price of 20, `20 − 5` must produce 15. Swapping the operands would give −15. Which part of this system is hardest for your team to trust?',
      '浏览器解释优惠公式，服务端把同一条公式编译后反复执行。商品 20 元，减 5 元应该收 15 元，减法顺序一反就成了负 15 元。这条链路里，你最担心哪一步？'),
    choices: [
      {
        language: rust.language,
        priority: text('Manage memory across parser stages', '管理解析各阶段的内存'),
        applications: text('Zero-copy parsers and native runtimes', '零拷贝解析器、原生运行时'),
        approach: text(
          'Let tokens borrow slices of the formula. Ownership and lifetimes constrain when that source buffer can be replaced or reused. The meaning of a subtraction still needs a separate check.',
          '词法单元可以直接借用公式文本的切片。所有权和生命周期约束缓冲区何时能被替换和复用。至于减法顺序，仍要单独检查。'),
      },
      {
        language: moonbit.language,
        priority: text('Ship one evaluator to several targets', '让多个目标复用求值器'),
        applications: text('Web previews and backend libraries', '网页预览、服务端业务库'),
        approach: text(
          'Share a package between JavaScript or Wasm in the browser and a native backend. Run the same subtraction cases on each target. Add a contract with `moon prove` if the package needs a general guarantee.',
          '浏览器使用 JavaScript 或 Wasm，服务端使用原生代码。两个目标共用同一个包和同一批减法用例。需要更一般的保证时，还可以给包写契约，用 `moon prove` 验证。'),
      },
      {
        language: rattle.language,
        priority: text('Specify what the emitted binary does', '描述生成的二进制程序会做什么'),
        applications: text('Machine-code generation and linking', '机器码生成、链接'),
        approach: text(
          'If the deliverable is an executable, the Rattle `exprc` example shows how to connect a function contract in AnTT to the output of a generated x86 Linux program under explicit assumptions.',
          '如果交付物是可执行文件，可以参考 Rattle 的 `exprc`，用 AnTT 契约把求值结果和生成的 x86 Linux 程序在给定假设下的输出联系起来。'),
      },
      {
        language: 'Spore',
        priority: text('Prove each rewrite preserves the price', '证明每次改写都保持计价结果'),
        applications: text('Pricing rules and bytecode compilers', '计价规则、字节码编译器'),
        approach: text(
          'Use the running interpreter as the specification. Require a rewrite to preserve `eval` for every expression and price. Compiling subtraction with the operands reversed would break that equality.',
          '直接把可运行的解释器当成规格。每次改写都要对任意表达式和价格保持 `eval` 的结果。若编译时交换了减法的操作数，这条等式就不成立。'),
      },
    ],
    when: text(
      'Choose Spore when the rule language keeps changing and the same team owns its interpreter and optimizations. A new coupon operator needs one reference definition that both reviewers and proofs can use.',
      '如果优惠规则经常变，解释器和优化器又由同一个团队负责，Spore 可以让新运算只维护一份参考定义，供代码审查和证明共同使用。'),
    boundary: text(
      'Agreement with the interpreter cannot tell you whether a coupon applies before tax. The product rule, rounding and minimum charge need separate decisions. A proof about a model stack stops at that model.',
      '和解释器一致，也回答不了优惠该在税前还是税后计算。最低应付额、舍入和税费顺序都要先约定。针对模型栈的证明也只覆盖那台模型机。'),
    references: [
      rustBorrowing,
      moonTargets,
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
