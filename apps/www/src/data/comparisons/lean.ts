import { type Comparison, semantics, text } from './model';

export const lean: Comparison = {
  slug: 'lean',
  language: 'Lean 4',
  portrait: 'etch',
  topic: text('Proof syntax', '证明语法'),
  shared: text(
    'Lean 4 and Spore both use dependent types to express and prove equations about programs.',
    'Lean 4 和 Spore 都用依值类型来表达和证明程序的性质。'),
  difference: text(
    'Lean uses def to define a function and theorem to state a theorem. Spore uses the same fn syntax for both, with the proposition as the return type of the proof.',
    'Lean 用 def 定义函数，用 theorem 声明定理。Spore 用同一种 fn 语法写程序和证明，把命题写在证明函数的返回类型里。'),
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
  design: {
    title: text('How the syntax guides the reader', '从哪里看出一段代码在做证明？'),
    body: text(
      'In Lean, `theorem` signals a proof before you read the proposition. You can give a proof term directly or build one with tactics. In Spore, look to the right of `->`. A function returning `Bool` computes a value. One returning `flip(flip(b)) ~= b` supplies evidence for that equality. Both bodies can use the same pattern matching.',
      '读 Lean 时，看到 `theorem` 就知道接下来是一条定理。作者可以直接给出证明项，也可以用策略构造它。读 Spore 时，先看 `->` 右边。返回 `Bool` 的函数计算布尔值，返回 `flip(flip(b)) ~= b` 的函数给出等式的证明。两种函数体都可以用同样的模式匹配。'),
  },
  choosePeer: text('For a formal mathematics project that builds on Mathlib or depends on tactic-driven interactive proofs.', '形式化数学项目要复用 Mathlib 中的定理，或团队依赖交互式策略编写证明。'),
  chooseSpore: text(
    'When you want one function syntax for computations and proofs, with the return type stating what each definition provides.',
    '希望用统一的函数语法组织计算和证明，直接从返回类型读出每个定义要给出什么。'),
  references: [
    [text('Spore · Equality', 'Spore · 相等证明'), semantics + '#s-equality'],
    [text('Lean · Dependent type theory', 'Lean · 依值类型论'), 'https://lean-lang.org/theorem_proving_in_lean4/Dependent-Type-Theory/'],
    [text('Lean · Tactics and proof terms', 'Lean · 策略与证明项'), 'https://lean-lang.org/theorem_proving_in_lean4/Tactics/'],
    [text('Mathlib · Lean 4 mathematical library', 'Mathlib · Lean 4 数学库'), 'https://github.com/leanprover-community/mathlib4'],
  ],
};
