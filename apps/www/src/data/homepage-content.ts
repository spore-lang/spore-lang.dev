export type HomepageLocale = 'en' | 'zh-CN';

export const homepagePathByLocale = {
  en: '/',
  'zh-CN': '/zh/',
} as const;

export const homepageAlternateLinks = [
  { hreflang: 'en', href: 'https://spore-lang.dev/' },
  { hreflang: 'zh-CN', href: 'https://spore-lang.dev/zh/' },
  { hreflang: 'x-default', href: 'https://spore-lang.dev/' },
] as const;

export const languageRepo = 'https://github.com/spore-lang/spore';
export const evolutionRepo = 'https://github.com/spore-lang/spore-evolution';

export const growSteps = ['signature', 'implementation', 'property', 'proof'] as const;

export const homepageCopyByLocale = {
  en: {
    pageTitle: 'Spore programming language',
    metaDescription:
      'Write programs, specifications, and proofs in Spore, a dependently typed language. See how the compiler checks that a function adds one to every integer.',
    lead: 'A dependently typed language',
    emphasis: 'for programs, specifications, and proofs.',
    illustration: 'In a sunny clearing, Orbit tosses a green seed from a leaf pocket. It sprouts in Orbit’s palm.',
    pause: 'Pause the animation',
    play: 'Resume the animation',
    replay: 'Replay the proof walkthrough',
    nav: 'Main navigation',
    docs: 'Docs',
    docsUrl: 'https://docs.spore-lang.dev/',
    tour: 'Code tour',
    friends: 'Friends',
    friendsTitle: 'Orbit and friends',
    promise: 'Send Orbit a letter with `n` seeds. The reply always holds `n + 1`.',
    pickFriend: 'Choose a friend to read their story',
    overview: 'Overview (中文)',
    proposals: 'Proposals',
    language: '中文',
    getStarted: 'Get started',
    copyCommand: 'Copy install command',
    copyCode: 'Copy example',
    copied: 'Copied',
    copyFailed: 'Select and copy manually',
    exampleTitle: 'From signature to proof',
    stage: 'Example step',
    steps: {
      signature: {
        label: 'Signature', caption: 'Leave a hole', result: 'Expected type',
        detail: '`grow` takes an integer and returns an integer. Each `@{}` marks a separate piece of unfinished work. Here we need a function body and a proof.',
      },
      implementation: {
        label: 'Body', caption: 'Fill the hole', result: 'Example',
        detail: 'Fill the first hole with `n + 1`. Now `grow(2)` gives `3`. How can we say that the result is one more than the input for every integer?',
      },
      property: {
        label: 'Property', caption: 'Unfold grow', result: 'Unfolded goal',
        detail: 'The return type of `grows_by_one` depends on `n`. The type `grow(n) ~= n + 1` asks for a proof of equality. Unfold `grow` and both sides read `n + 1`.',
      },
      proof: {
        label: 'Proof', caption: 'Reflexivity', result: 'Proof term',
        detail: '`refl(x)` proves that `x` equals itself. Both sides reduce to the same expression, so `refl(n + 1)` fills the second hole for every integer `n`.',
      },
    },
    tryChange: 'Try n + 2',
    conflict: 'Proof mismatch',
    conflictDetail: 'The function still returns an `Int`, but the left side now reduces to `n + 2`. The two sides differ, so `refl(n + 1)` no longer proves the stated property.',
    specNote: 'Both functions are written in Spore. The compiler built from source checks the proof directly. The PyPI release (0.0.3) predates this syntax.',
    vision: 'Language design',
    visionTitle: 'What can a type tell you?',
    visionIntro: 'Spore aims to make a program’s guarantees as explicit as its inputs and outputs. A dependent type can refer to a particular input and say how the result must relate to it.',
    refinement: 'Which values are valid?',
    refinementDetail: 'A seed count can be zero, but never negative. `Count` pairs an integer with evidence that it is at least zero.',
    effects: 'What may a call do?',
    effectsDetail: 'The plain arrow on `two` promises a pure function that terminates. The arrow on `read` lets it ask for an integer. The handler answers with `2`, so `k(two())` resumes the calculation at `grow(2)`.',
    interpretation: 'How is a value used?',
    interpretationDetail: 'The value `step` has type `Step`. In a type annotation it stands for `Int`. In a call, `step(2)` invokes `grow(2)` from the example above.',
    source: 'Source code',
    alpha: 'Spore is in alpha.',
    home: 'Back to top',
  },
  'zh-CN': {
    pageTitle: 'Spore 编程语言',
    metaDescription:
      '程序、规格和证明都用 Spore 写。通过一个整数加一的例子，看看这门依赖类型语言的编译器如何检查证明。',
    lead: '一门依赖类型编程语言。',
    emphasis: '程序、规格和证明都用 Spore 写。',
    illustration: '阳光洒进林间空地。小孢从腰间的叶兜里取出一颗绿珠，抛起又接住。掌心冒出了嫩芽。',
    pause: '暂停首屏动画',
    play: '继续首屏动画',
    replay: '重新播放证明演示',
    nav: '主导航',
    docs: '文档',
    docsUrl: 'https://docs.spore-lang.dev/zh/',
    tour: '代码导览',
    friends: '伙伴们',
    friendsTitle: '小孢和朋友们',
    promise: '给小孢寄去 `n` 粒种子，回信里就有 `n + 1` 粒。',
    pickFriend: '选一位朋友，读它的故事',
    overview: '语言全貌',
    proposals: '语言提案',
    language: 'English',
    getStarted: '开始使用',
    copyCommand: '复制安装命令',
    copyCode: '复制示例代码',
    copied: '已复制',
    copyFailed: '请选中文本手动复制',
    exampleTitle: '从签名到证明',
    stage: '示例步骤',
    steps: {
      signature: {
        label: '签名', caption: '留下待填的洞', result: '期望类型',
        detail: '`grow` 接收一个整数，也返回一个整数。每个 `@{}` 都标出一处独立的空缺。这里要补两处，一处是函数体，另一处是证明。',
      },
      implementation: {
        label: '实现', caption: '填入函数体', result: '代入示例',
        detail: '把第一个洞填成 `n + 1`，就能算出 `grow(2)` 的值是 `3`。怎么说明对任意整数，结果都比输入大一？',
      },
      property: {
        label: '性质', caption: '展开 grow 的定义', result: '展开后的目标',
        detail: '`grows_by_one` 的返回类型依赖输入 `n`。`grow(n) ~= n + 1` 要求给出两边相等的证明。展开 `grow` 的定义，两边都是 `n + 1`。',
      },
      proof: {
        label: '证明', caption: '用自反性证明', result: '证明项',
        detail: '`refl(x)` 证明 `x` 等于自身。等式两边能化成同一个表达式，所以用 `refl(n + 1)` 就能填上第二个洞。这个证明对每个整数 `n` 都成立。',
      },
    },
    tryChange: '试试 n + 2',
    conflict: '证明不匹配',
    conflictDetail: '函数仍然返回 `Int`，但等式左边现在展开为 `n + 2`。两边不再相同，`refl(n + 1)` 也就无法证明原来的性质。',
    specNote: '两个函数都用 Spore 写。用源码构建的 Spore 编译器就能检查这段证明。PyPI 上的 0.0.3 版还不支持这段语法。',
    vision: '语言设计',
    visionTitle: '类型能告诉我们什么？',
    visionIntro: 'Spore 的目标是让程序对结果的保证，像输入和输出一样明确。借助依赖类型，你可以在返回类型里直接引用输入，写出结果与它的关系。',
    refinement: '一个值能取什么范围',
    refinementDetail: '种子可以有零粒，数量却不能是负数。`Count` 把一个整数和它大于等于零的证据放在一起。',
    effects: '一次调用能做什么',
    effectsDetail: '`two` 的普通箭头要求函数没有副作用且一定终止。`read` 的箭头允许它请求一个整数。处理器用 `k(two())` 回答 `2`，计算便从 `grow(2)` 继续。',
    interpretation: '一个值在不同位置怎样解释',
    interpretationDetail: '`step` 本身的类型是 `Step`。在类型注解里，`step` 表示 `Int`。写成调用 `step(2)` 时，实际调用的是上面的 `grow(2)`。',
    source: '源代码',
    alpha: 'Spore 目前处于 Alpha 阶段。',
    home: '回到顶部',
  },
} as const;
