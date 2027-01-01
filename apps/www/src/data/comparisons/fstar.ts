import { type Comparison, type Reference, semantics, text } from './model';

export const fstarRefinements: Reference = [text('F* · Refinements and SMT', 'F* · 精化类型与 SMT'), 'https://fstar-lang.org/tutorial/book/part1/part1_getting_off_the_ground.html'];

export const fstar: Comparison = {
  slug: 'fstar',
  language: 'F*',
  portrait: 'ruler',
  topic: text('Proof automation', '证明自动化'),
  shared: text(
    'Both languages can express a nonnegative count as a refinement of an integer.',
    '两者都能用精化类型把整数限定为非负计数。'),
  difference: text(
    'F* generates proof obligations that an SMT solver can discharge. In Spore a refined value pairs a value with evidence that it satisfies the predicate.',
    'F* 可以把精化条件交给 SMT 求解器证明。Spore 的精化类型把值和它满足条件的证明放在一起。'),
  examples: [
    {
      question: text('Who proves that a count stays nonnegative?', '计数加一后仍然非负，谁来证明？'),
      setup: text(
        'Adding one to a nonnegative integer preserves its lower bound. The interesting design question is where the argument for that fact appears in the program.',
        '已知 n 非负，就能推出 n + 1 也非负。这一步推理在两种语言里分别写在哪里？'),
      pair: [
        {
          language: 'F*', file: 'Seeds.fst',
          explanation: text(
            'The input type provides `n >= 0`. The return type requires `n + 1 >= 0`. F* can use the SMT solver to derive the second fact from the first, leaving only the arithmetic in the function body.',
            '输入类型给出 `n >= 0`，返回类型要求 `n + 1 >= 0`。F* 可以借助 SMT 求解器从前者推出后者，函数体里只需写加法。'),
        },
        {
          language: 'Spore', file: 'CountFixed.sp',
          explanation: text(
            'The constructor separates the result, `value`, from its proof, `valid`. The call to `Int.succ_nonneg` uses `n.valid` as evidence for the input and returns evidence for its successor.',
            '构造器把结果写在 `value` 中，把证明写在 `valid` 中。`n.valid` 是输入非负的证据，`Int.succ_nonneg` 用它构造后继仍然非负的证明。'),
        },
      ],
    },
  ],
  design: {
    title: text('What can be left implicit?', '哪些推理可以省略？'),
    body: text(
      'F* can use explicit lemmas when a solver needs help. Spore can reuse evidence in scope and reduce constant expressions, so the literal zero needs no separate proof here. For a variable successor, the author names the lemma. The proof field is erased at runtime.',
      'F* 也允许作者用引理引导求解。Spore 可以复用上下文中已有的证据，也可以归约常量表达式，所以字面量零无需另写证明。对变量加一时，作者明确写出所用的引理。证明字段会在运行前擦除。'),
  },
  choosePeer: text('For verification work with many arithmetic refinements where solver-assisted automation matters.', '需要验证大量算术精化条件，希望借助求解器自动完成常见推导。'),
  chooseSpore: text(
    'When you want to follow the construction of a refined result from an input’s evidence through a named lemma.',
    '希望从输入的证据和所用的引理，直接读出返回值为什么满足条件。'),
  references: [
    [text('Spore · Refinements and evidence', 'Spore · 精化与证据'), semantics + '#s-refinement'],
    fstarRefinements,
  ],
};
