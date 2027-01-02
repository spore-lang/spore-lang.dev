import { type Comparison, type Reference, exampleRevision, semantics, text } from './model';
import { languageRepo } from '../release.mjs';

export const moonbitVerification: Reference = [
  text('MoonBit · Formal verification with moon prove', 'MoonBit · 使用 moon prove 进行形式化验证'),
  'https://docs.moonbitlang.com/en/latest/language/verification.html',
];

export const moonbit: Comparison = {
  slug: 'moonbit',
  language: 'MoonBit',
  portrait: 'ruler',
  topic: text('Proof verification', '验证方式'),
  shared: text(
    'Both combine general-purpose programming and native/WebAssembly delivery with formal specification of function behavior.',
    '两者都支持现代工程开发与原生/WebAssembly 输出，并允许在源码旁写下形式化规约。'),
  difference: text(
    'MoonBit translates contracts and `.mbtp` predicates via Why3 to external SMT solvers (`moon prove`); Spore checks proofs directly inside its own dependent type checker without invoking external solvers.',
    'MoonBit 通过 Why3 把契约和 `.mbtp` 谓词转译给外部 SMT 求解器（`moon prove`）；Spore 不挂外部求解器，直接由自身类型检查器构造并检验相等证明。'),
  examples: [
    {
      question: text('What checks the contract beside an implementation?', '实现旁边的契约由谁核对？'),
      setup: text(
        'Compare adding a postcondition on `grow(n)` in MoonBit’s `where { proof_ensure: ... }` clause with returning an equality proof in Spore.',
        '同样约束 `grow(n)` 返回 `n + 1`：一边写在 MoonBit 的 `proof_ensure` 契约里，另一边直接作为 Spore 的返回证明类型。'),
      pair: [
        {
          language: 'MoonBit',
          file: 'grow.mbt',
          explanation: text(
            'The implementation includes a `where { proof_ensure: ... }` contract. Running `moon prove` lowers the function and predicates to Why3 and discharges verification conditions through configured solvers.',
            '`proof_ensure` 把后置条件附在函数签名上；运行 `moon prove` 时，工具链会把代码和 `.mbtp` 逻辑定义交给 Why3 与外部求解器验证。'),
        },
        {
          language: 'Spore',
          file: 'Grow.sp',
          explanation: text(
            'Here `grows_by_one` is an ordinary `fn` whose return type is `grow(n) ~= n + 1`. The type checker unfolds `grow(n)` cleanly and accepts `refl(n + 1)` directly as the proof term.',
            '`grows_by_one` 用普通 `fn` 返回 `grow(n) ~= n + 1`。类型检查器自己展开 `grow(n)`，直接接收 `refl(n + 1)` 作为证明项，然后在运行前擦除。'),
        },
      ],
    },
  ],
  design: {
    title: text('External solver bridge or type-level proofs?', '借助外部求解器，还是留在类型系统内部？'),
    body: text(
      'Offloading verification conditions through Why3 lets MoonBit automate imperative loops and arithmetic facts across configured SMT backends. Spore keeps proof checking self-contained inside the type checker: pure functions unfold by rules, lemmas compose explicitly, and checking results do not shift across external solver versions.',
      '通过 Why3 接入求解器可以让 MoonBit 自动推导带循环状态或算术分支的验证条件；Spore 把证明核对收进编译器本身，只靠常量归约与显式引理组合检验，核对结果不随外部求解器启发式或版本波动。'),
  },
  choosePeer: text(
    'When you already build with MoonBit for multi-backend delivery and want automated solver-assisted contracts over imperative code and loops.',
    '已有 MoonBit 多后端工程，希望用自动化求解器为含循环与状态的关键包补上形式化契约。'),
  chooseSpore: text(
    'When proofs should be explicit, first-class functions checked directly by the language type checker with zero external SMT dependency.',
    '希望证明本身就是类型系统内的一等函数，不依赖外部 SMT 求解器且能直接跨模块组合复用。'),
  references: [
    [text('Spore · Equality', 'Spore · 相等证明'), semantics + '#s-equality'],
    [text('Spore · Refinements and evidence', 'Spore · 精化与证据'), semantics + '#s-refinement'],
    moonbitVerification,
    [text('Spore · Grow source example', 'Spore · grow.sp 示例'), languageRepo + '/blob/' + exampleRevision + '/examples/grow.sp'],
  ],
};
