import { type Comparison, type Reference, semantics, text } from './model';

const guide = 'https://github.com/bendlang/bend/blob/v2.0.41/guide/GUIDE.md';

export const bendLaws: Reference = [
  text('Bend 2 · Laws and proofs', 'Bend 2 · 定律与证明'),
  guide + '#laws-and-proofs',
];

export const bend: Comparison = {
  slug: 'bend',
  language: 'Bend',
  portrait: 'etch',
  topic: text('Laws and equality', '定律与相等证明'),
  shared: text(
    'Bend 2 and Spore both use dependent types. You can state a rule about an executable function and give the type checker a proof in the same language.',
    'Bend 2 和 Spore 都支持依值类型。两者都能用写程序的语言给函数定下规则，再把证明交给类型检查器。'),
  difference: text(
    'Bend gives a rule its own declaration, `law`, and pairs it with a `def` that proves it. Spore puts the rule in the return type of a regular `fn` and distinguishes identity (`~=`) from cubical paths (`~~`).',
    'Bend 用 `law` 声明一条定律，用同名 `def` 证明它。Spore 把命题写进普通 `fn` 的返回类型，可以表达恒等关系 `~=`，也可以表达立方路径 `~~`。'),
  examples: [
    {
      question: text('If swapping twice restores a row, did the columns actually swap?', '连按两次「交换列」能还原，真的交换过吗？'),
      setup: text(
        'A spreadsheet row contains two counts. Starting with `(2, 5)`, we expect `(5, 2)` after one click and `(2, 5)` after two. Start by proving just the second requirement for every row.',
        '表格一行有两列计数。起初是 `(2, 5)`，点一次应变成 `(5, 2)`，再点一次应还原为 `(2, 5)`。先只证明第二条要求对任意一行都成立。'),
      pair: [
        {
          language: 'Bend',
          file: 'swap.bend', excerpt: [1, 16],
          explanation: text(
            'Bend variables are affine by default. Here `swap` uses each column once. To prove `law twice`, the matching `def` unpacks the row. Both sides then reduce to the same value, so `{==}` suffices.',
            'Bend 的变量默认最多用一次。这里 `swap` 刚好把每列各用一次。证明 `law twice` 时，同名的 `def` 拆开这一行，等式两边化简到相同的值，`{==}` 就够了。'),
        },
        {
          language: 'Spore',
          file: 'Swap.sp', excerpt: [1, 12],
          explanation: text(
            'Read the return type of `twice` as the rule. The checker unfolds the two calls to `swap` and checks `refl(r)` against that equality.',
            '读 `twice` 的返回类型就能看到规则。检查器展开两次 `swap`，确认 `refl(r)` 给出的证明符合这个等式。'),
        },
      ],
    },
    {
      question: text('What if the button does nothing?', '如果按钮什么都没做呢？'),
      setup: text(
        'Make `swap` return the input unchanged. Two clicks still restore every row, so `twice` still holds. But one click leaves `(2, 5)` unchanged. Add a rule that says where both values must go after the first click.',
        '把 `swap` 改成原样返回输入。连按两次，任意一行都能还原，`twice` 依然成立。可是点一次，左列仍是 `2`，右列仍是 `5`。还得写清第一次点击后，两个数各自该去哪一列。'),
      pair: [
        {
          language: 'Bend',
          file: 'swap.bend', excerpt: [18, 24],
          explanation: text(
            'The law `once` requires `Row{b, a}` for every pair. With the unchanged row, `{==}` would have to equate `a` and `b` without any reason to do so.',
            '`law once` 要求任意一对数都换位。原样返回时，要让 `{==}` 完成证明，就得把任意两个数 `a` 和 `b` 当成相等。'),
        },
        {
          language: 'Spore',
          file: 'Swap.sp', excerpt: [14, 19],
          explanation: text(
            'The result row appears directly in the return type of `once`. With the original `swap`, the two rows agree by computation. With a no-op, `refl` no longer proves the claim.',
            '`once` 的返回类型直接写出了目标行。真正交换时，两边算出的是同一行。原样返回时，`refl` 就无法证明这个等式了。'),
        },
      ],
    },
  ],
  design: {
    title: text('Where does a reviewer look for the rule?', '审阅代码时，去哪里找规则？'),
    body: text(
      'Bend also lets a `def` return an equality directly. Naming a `law` gives the team a separate declaration to review. One convention keeps those claims in `LAWS.bend` and the proofs in `PROOF.bend`. In Spore, read the signature of `once` and call it like any other function when another proof needs the result. In both languages, someone has to notice that two clicks alone leave a loophole.',
      'Bend 的 `def` 也可以直接返回等式。用 `law` 给定律命名后，团队可以单独审阅声明。按项目惯例，还可以把定律集中在 `LAWS.bend`，证明放进 `PROOF.bend`。在 Spore 里，读 `once` 的函数签名就能看到要求，其他证明需要这个结论时直接调用它。两边都需要人看出，只规定点两次的结果会留下漏洞。'),
  },
  choosePeer: text(
    'When a team wants to review a stable set of laws separately while an agent revises the code and proofs. Bend also offers parallel calls for independent branches with similar amounts of work.',
    '团队希望集中审阅一组稳定的定律，让 AI 分别修改实现和证明。如果计算能拆成工作量相近的独立分支，还可以用 Bend 的并行调用语法。'),
  chooseSpore: text(
    'When you want to express rules in ordinary function signatures and build a path between two implementations from paths between their results for each input.',
    '团队习惯从函数签名读懂规则，或想证明两种实现等价。比如已经能为每个输入构造结果之间的路径，就可以把它们组合成函数之间的路径。'),
  references: [
    bendLaws,
    [text('Bend 2 · Affine variables', 'Bend 2 · 仿射变量'), guide + '#types-and-functions'],
    [text('Bend 2 · Parallel calls', 'Bend 2 · 并行调用'), guide + '#parallelism'],
    [text('Spore · Identity types', 'Spore · 恒等类型'), semantics + '#s-id'],
    [text('Spore · Cubical paths', 'Spore · 立方路径'), semantics + '#s-path'],
  ],
};
