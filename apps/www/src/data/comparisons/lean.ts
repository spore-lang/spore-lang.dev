import { type Comparison, text } from './model';

export const lean: Comparison = {
  slug: 'lean',
  language: 'Lean 4',
  version: 'Lean 4.37.1',
  portrait: 'etch',
  evidence: 'paired',
  topic: text('Proof syntax', '证明语法'),
  shared: text(
    'Lean 4 and Spore both use dependent types to express and prove equations about programs.',
    'Lean 4 和 Spore 都用依值类型来表达和证明程序的性质。'),
  difference: text(
    'The clearest difference is declaration syntax. Lean uses def for a function and theorem for its law. Spore uses fn for both and puts the law in the return type.',
    'Lean 用 def 定义函数，用 theorem 声明定理。Spore 用同一种 fn 语法写程序和证明，把命题写在返回类型里。'),
  examples: [
    {
      question: text(
        'How do you write a function and prove its law?',
        '同一条翻转定律，两种语法怎么写？'),
      setup: text(
        'Flipping a switch twice should restore its original state for every Boolean input b. Compare the declaration of the flip with the declaration of its proof, then look at how each proof handles the two cases.',
        '开关拨两次，应当回到原来的状态。对任意布尔值 b，都要求 flip(flip(b)) = b。先看翻转函数和定理各自的声明，再看两边怎样分情况证明。'),
      pair: [
        {
          language: 'Lean 4', file: 'Switch.lean',
          explanation: text(
            'In `twice`, `cases` splits the goal and `rfl` closes both branches. The second theorem, `direct`, gives a proof term by pattern matching. Both establish the same proposition.',
            '在 `twice` 中，`cases` 把目标分成两支，各用 `rfl` 完成证明。第二个定理 `direct` 直接用模式匹配写出证明项，两种写法证明同一个命题。'),
        },
        {
          language: 'Spore', file: 'Switch.sp',
          explanation: text(
            'The result of `twice` is an identity proof (`~=`). In each branch the two flips reduce to the original value, so `refl` supplies the required evidence.',
            '`twice` 返回相等证明，`~=` 表示恒等类型。在两个分支中，翻转两次的表达式都能归约到原值，因而可以用 `refl` 给出证明。'),
        },
      ],
    },
  ],
  observations: [
    {
      title: text('Change the implementation only', '只改实现，保留原命题'),
      body: text(
        'Make both branches return true. For `b = false` the left side reduces to true and the right side is false. Lean rejects both proofs and Spore reports `type_mismatch`. The Boolean function itself still has the declared type.',
        '让两个分支都返回真。当 `b = false` 时，等式左边归约为真，右边为假。Lean 的两份证明都无法通过，Spore 报告 `type_mismatch`。翻转函数本身仍符合原来的布尔签名。'),
    },
    {
      title: text('What if the switch never moves?', '如果开关根本没动呢？'),
      body: text(
        'The identity function also satisfies this equation. To specify an actual flip, require the output to differ from the input on every call. A checked proof is only as specific as its statement.',
        '原样返回输入的函数同样满足这条等式。要刻画真正的翻转，还得要求每次输出都与输入不同。审查证明之前，先看命题有没有排除这种实现。'),
    },
  ],
  limit: text(
    'A two-case proof exercises reduction and equality. It gives no measure of automation or library coverage for larger developments.',
    '这个两分支证明只考察归约与相等，无法据此评估大型证明所需的自动化程度或库覆盖面。'),
  choosePeer: text('For a formal mathematics project that builds on Mathlib or depends on tactic-driven interactive proofs.', '形式化数学项目要复用 Mathlib 中的定理，或团队依赖交互式策略编写证明。'),
  chooseSpore: text('To explore how program definitions and small proofs share one function syntax in a preview compiler.', '想在预览版编译器里，用同一套函数语法组织程序定义和小型证明。'),
  checks: [
    ['lean Switch.lean', 'pass'],
    ['spore check --json Switch.sp', 'pass'],
    ['lean Identity.lean', 'pass'],
    ['spore check --json Identity.sp', 'pass'],
    ['lean Stuck.lean', 'reject', 'rfl'],
    ['spore check --json Stuck.sp', 'reject', 'type_mismatch'],
  ],
  references: [
    [text('Lean · Dependent type theory', 'Lean · 依值类型论'), 'https://lean-lang.org/theorem_proving_in_lean4/Dependent-Type-Theory/'],
    [text('Lean · Tactics and proof terms', 'Lean · 策略与证明项'), 'https://lean-lang.org/theorem_proving_in_lean4/Tactics/'],
    [text('Mathlib · Lean 4 mathematical library', 'Mathlib · Lean 4 数学库'), 'https://github.com/leanprover-community/mathlib4'],
  ],
};
