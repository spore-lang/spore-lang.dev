import { type Comparison, type Reference, semantics, text } from './model';
import { languageRepo } from '../release.mjs';

export const leanFold: Reference = [
  text('Lean · Folding over appended lists', 'Lean · 拼接列表上的左折叠'),
  'https://lean-lang.org/doc/api/Init/Data/List/Lemmas.html#List.foldl_append',
];
export const sporeFold: Reference = [
  text('Spore · List.fold_left_append', 'Spore · List.fold_left_append'),
  languageRepo + '/blob/v0.0.1-alpha.6/stdlib/builtin.sp#L800-L813',
];

export const lean: Comparison = {
  slug: 'lean',
  language: 'Lean 4',
  portrait: 'etch',
  topic: text('Interactive proofs and Mathlib', '交互式证明与 Mathlib'),
  shared: text(
    'Both use dependent types. A theorem about a function can refer directly to its implementation, and a proof can reuse earlier results.',
    '两者都用依值类型。定理可以直接引用函数实现，证明可以复用已有结论。'),
  difference: text(
    'The biggest visible difference is syntax. Lean lets you state a `theorem` and work on goals with tactics inside `by`. Spore uses the same `fn`, braces and function calls for the program and its proof.',
    '最直观的差异是语法。Lean 可以用 `theorem` 陈述定理，在 `by` 后用策略逐步解决目标。Spore 写程序和证明都沿用 `fn`、花括号和函数调用。'),
  examples: [
    {
      question: text('Does resuming a batch give the same balance?', '流水分两批处理，余额还一样吗？'),
      setup: text(
        'Start at 10. Apply +3 and −2, save 11, then apply +5 to get 16. Running all three at once also gives 16. Can we show this for every starting balance and every split, including an empty batch?',
        '初始余额是 10。第一批加 3、减 2，存下余额 11。第二批再加 5，得到 16，和一次算完一样。换个初始余额、换个分批位置，甚至有一批为空，这个结论还成立吗？'),
      pair: [
        {
          language: 'Lean 4', file: 'Resume.lean', highlight: 9,
          explanation: text(
            '`foldl` applies each change in order. The goal has exactly the shape of `List.foldl_append`, so the tactic `exact` supplies that theorem. Lean infers the arguments. This lemma ships with Lean itself.',
            '`foldl` 按顺序把每笔变动计入余额。目标恰好符合 `List.foldl_append`，用 `exact` 交给 Lean 这条定理，它就能推断参数。该定理随 Lean 提供。'),
        },
        {
          language: 'Spore', file: 'Resume.sp', highlight: 11,
          explanation: text(
            'Read `resume` as a function. Its inputs are the balance and both batches. Its return type states that processing the concatenation equals passing the first result into the second fold. One library call supplies the proof.',
            '把 `resume` 当作普通函数读。参数是余额和两批流水，返回类型用 `~=` 写出“拼起来算等于接着算”。把更新函数、余额和两批流水传给标准库引理，就得到了证明。'),
        },
      ],
    },
  ],
  design: {
    title: text('What if the last batch runs twice?', '最后一批重放了一次呢？'),
    body: text(
      'Both proofs preserve the order and multiplicity of entries. Replaying +5 gives 21, and neither proof excludes that. A recovery protocol must also specify which entries have been committed. Lean can use a direct proof term here as well. Tactics become useful when a larger goal needs several rewrites or cases.',
      '两个证明都保留了流水的顺序和次数。最后一笔多加一次，余额就成了 21。要排除重放，还要规定恢复时哪些记录已经入账。Lean 也能直接写证明项，遇到需要多次改写、分类讨论的目标时，再用策略逐步处理。'),
  },
  choosePeer: text(
    'Choose Lean for a mathematical development such as proving a convergence bound. You can search Mathlib for existing results and inspect the remaining goals after each step.',
    '要证明算法的收敛界，已有的分析学定理能省下大量基础工作。可以查 Mathlib，在编辑器里逐步查看还缺哪些条件。'),
  chooseSpore: text(
    'Choose Spore when maintaining an executable data pipeline and you want reviewers to read its invariants as function signatures alongside the code they change.',
    '维护一条要实际运行的数据处理流程，希望审查更新函数的开发者也能沿着熟悉的函数签名，读懂并维护断点续算的保证。'),
  instructions: text(
    'Run `lean Resume.lean` and `spore run Resume.sp`. Both compute 16. The proofs quantify over any two lists.',
    '运行 `lean Resume.lean` 和 `spore run Resume.sp`，结果都是 16。两份证明覆盖任意两批流水。'),
  references: [
    leanFold,
    sporeFold,
    [text('Lean · Tactics and proof terms', 'Lean · 策略与证明项'), 'https://lean-lang.org/theorem_proving_in_lean4/Tactics/'],
    [text('Mathlib · Lean 4 mathematics library', 'Mathlib · Lean 4 数学库'), 'https://github.com/leanprover-community/mathlib4'],
    [text('Spore · Equality', 'Spore · 相等证明'), semantics + '#s-equality'],
  ],
};
