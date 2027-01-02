import { type Comparison, type Reference, semantics, text } from './model';

export const moonbitVerification: Reference = [
  text('MoonBit · Formal verification with moon prove', 'MoonBit · 使用 moon prove 验证程序'),
  'https://docs.moonbitlang.com/en/latest/language/verification.html',
];
export const moonTargets: Reference = [
  text('MoonBit · Build and test targets', 'MoonBit · 构建与测试目标'),
  'https://docs.moonbitlang.com/en/latest/toolchain/moon/commands.html',
];

export const moonbit: Comparison = {
  slug: 'moonbit',
  language: 'MoonBit',
  portrait: 'ruler',
  topic: text('Multiple compilation targets', '多后端编译与交付'),
  shared: text(
    'Both can put checkout rules in a typed function and check more than individual examples.',
    '两者都可以把结账规则写成有类型的函数，也都能验证超出几个样例的性质。'),
  difference: text(
    'MoonBit can build and test one package for several targets, including JavaScript, WebAssembly and native code. Spore makes a rule about all inputs a return type that its own type checker checks with the program.',
    'MoonBit 可以把同一个包编译到 JavaScript、WebAssembly 和原生等多个目标。Spore 可以把针对所有输入的规则写成返回类型，由语言自身的类型检查器连同实现一起检查。'),
  examples: [
    {
      question: text('Does shipping stay free above ¥99?', '满 99 元免邮，到了 100 元呢？'),
      setup: text(
        'The product page and the checkout service must agree. Use integer fen so that ¥99 is `9900`. Start with ¥98.99, ¥99 and ¥99.01. There are two distinct questions here. Do those cases work on each target? Does the rule hold for other amounts too?',
        '商品页和结账服务必须遵守同一条规则。金额用整数分表示，99 元写作 `9900`。先看 98.99、99 和 99.01 元。换个运行环境，这三笔还对吗？换个金额，规则还成立吗？'),
      pair: [
        {
          language: 'MoonBit', file: 'shipping.mbt', highlight: 7,
          explanation: text(
            'Run the package tests with `moon test --target js` and `moon test --target wasm-gc`. The three cases exercise the same code on each target. The middle case catches changing `>=` to `>`.',
            '在示例目录里分别运行 `moon test --target js` 和 `moon test --target wasm-gc`，同一组测试就能覆盖两个目标。中间那笔正好能抓到把 `>=` 写成 `>` 的错误。'),
        },
        {
          language: 'Spore', file: 'Shipping.sp', highlight: 5,
          explanation: text(
            'The type of `rule` compares `free(n)` with the threshold for every integer `n`. They compute to the same expression, so reflexivity proves it. The theorem covers eligibility. Converting currencies and displaying a price are separate concerns.',
            '`rule` 要求对任意整数 `n`，`free(n)` 都和门槛条件相等。把函数展开后两边相同，`refl` 就能作证。这里证明的是免邮资格，金额换算和价格展示还要另行检查。'),
        },
      ],
    },
  ],
  design: {
    title: text('All three cases pass. What could still go wrong?', '三笔都对了，还会漏掉什么？'),
    body: text(
      'If an extra branch denies free shipping from ¥100, all three tests still pass on both targets. The Spore proof breaks at that change. MoonBit can also express a general contract. Its `moon prove` workflow translates verification conditions through Why3 to external solvers. That is a separate step from target tests.',
      '假如多了一个分支，让满 100 元的订单反而不免邮，两个目标上的三笔测试仍然全过，Spore 的这条证明却无法通过。MoonBit 也能写通用契约，使用 `moon prove` 经 Why3 交给外部求解器验证。这一步要和分目标运行测试分开看。'),
  },
  playground: text('Try the ¥100 counterexample in the playground', '去在线试写里修复 100 元不免邮的问题'),
  choosePeer: text(
    'Choose MoonBit when a team ships a shared library to a browser and a server and needs to build, test and integrate each target from the same project.',
    '团队要给浏览器和服务端交付同一个业务库，需要沿用一套包管理和测试流程，分别构建和集成不同目标。'),
  chooseSpore: text(
    'Choose Spore for the policy itself when a change to eligibility must satisfy a rule for every amount and downstream code should be able to reuse the proof.',
    '负责维护优惠或计费规则，希望每次改动都要满足覆盖所有金额的约束，下游计算还可以直接复用这份证明。'),
  instructions: text(
    'Run `moon test --target js` and `moon test --target wasm-gc` from the folder with moon.pkg. Each should report one passing test. Run `spore check Shipping.sp` to check the general rule.',
    '在 moon.pkg 所在目录运行 `moon test --target js` 和 `moon test --target wasm-gc`，每个目标应有一个测试通过。运行 `spore check Shipping.sp` 检查通用规则。'),
  references: [
    moonTargets,
    moonbitVerification,
    [text('Spore · Equality', 'Spore · 相等证明'), semantics + '#s-equality'],
  ],
};
