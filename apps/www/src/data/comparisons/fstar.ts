import { type Comparison, type Reference, semantics, text } from './model';
import { languageRepo } from '../release.mjs';

export const fstarRefinements: Reference = [
  text('F* · Refinements and SMT', 'F* · 精化类型与 SMT'),
  'https://fstar-lang.org/tutorial/book/part1/part1_getting_off_the_ground.html',
];

export const fstar: Comparison = {
  slug: 'fstar',
  language: 'F*',
  portrait: 'ruler',
  topic: text('Refinements and SMT automation', '精化类型与 SMT 自动化'),
  shared: text(
    'Both languages can refine an integer type with a condition. The caller must establish the input condition and the function must justify its result.',
    '两者都可以给整数类型加条件。调用者负责满足输入条件，函数负责保证结果符合要求。'),
  difference: text(
    'F* sends many proof obligations to an SMT solver and also supports explicit proofs. In Spore, the evidence for a computed value can be an ordinary call to a lemma that you can follow in the code.',
    'F* 能把许多证明任务交给 SMT 求解器，也支持手写证明。Spore 可以把计算结果满足条件的理由写成一次函数调用，顺着代码就能找到用到的引理。'),
  examples: [
    {
      question: text('Can a reservation take the count past ten?', '只剩一个名额，再订一次会超额吗？'),
      setup: text(
        'A class has ten seats. The booking function accepts a count below ten and adds one. With nine taken, booking succeeds. Calling it again with ten would violate the input condition. For now, check just the upper bound.',
        '一节课有 10 个名额。已订人数小于 10 时才能再订。传入 9 应该得到 10，再把 10 传进去就会违反输入条件。先只检查人数上限。'),
      pair: [
        {
          language: 'F*', file: 'Reserve.fst', highlight: 6,
          explanation: text(
            '`room` supplies the fact `n < 10`. F* asks the solver whether that entails `n + 1 <= 10`. Change the increment to two and the case `n = 9` defeats the obligation.',
            '`room` 提供了 `n < 10`。F* 让求解器判断能否推出 `n + 1 <= 10`。把加 1 改成加 2，`n = 9` 就是反例。'),
        },
        {
          language: 'Spore', file: 'Reserve.sp', highlight: 7,
          explanation: text(
            '`n.valid` is the evidence for `n < 10`. The lemma turns it into evidence for `n + 1 <= 10`. If the value changes to `n + 2`, the old evidence no longer matches the result.',
            '`n.valid` 给出 `n < 10` 的证据。引理把它变成 `n + 1 <= 10` 的证据。把值改成 `n + 2`，原来的证据就和新值对不上了。'),
        },
      ],
    },
  ],
  design: {
    title: text('Would a function that always returns zero pass?', '如果每次都返回 0 呢？'),
    body: text(
      'Zero satisfies the upper bound. To rule out resetting the count, require `result == n + 1` as well. A real booking system also needs a lower bound and an atomic update. Two requests could otherwise both read nine and both accept the last seat.',
      '0 也没超过 10。要排除把人数清零的实现，就得再要求 `result == n + 1`。真实订课系统还要限制人数非负，并保证更新不可分割。否则两个请求都读到 9，就可能把最后一个名额订出去两次。'),
  },
  choosePeer: text(
    'Choose F* for code such as a binary parser with many arithmetic side conditions. Let automation handle routine bounds while you supply lemmas for the difficult cases.',
    '写二进制解析器，偏移、长度和数组边界产生了大量算术条件。希望求解器处理重复推导，只在难点补引理。'),
  chooseSpore: text(
    'Choose Spore for domain rules that reviewers need to trace from each value to a named proof, especially when a change in the rule should force a review of the evidence.',
    '维护配额、余额一类业务规则，希望审查者能从每个新值追到具体依据，规则一改就能定位需要重审的证明。'),
  instructions: text(
    'Run `fstar.exe Reserve.fst` and `spore check Reserve.sp`. Change the argument from 9 to 10 in each file and check again. Both calls should now fail.',
    '先运行 `fstar.exe Reserve.fst` 和 `spore check Reserve.sp`。再把两个文件中调用时的参数从 9 改成 10，重新检查，两次调用都应被拒绝。'),
  references: [
    fstarRefinements,
    [text('Spore · Refinements and evidence', 'Spore · 精化与证据'), semantics + '#s-refinement'],
    [text('Spore · Integer bounds', 'Spore · 整数上界引理'), languageRepo + '/blob/v0.0.1-alpha.6/stdlib/builtin.sp#L206'],
  ],
};
