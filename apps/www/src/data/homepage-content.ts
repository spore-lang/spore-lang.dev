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
      'Spore is a dependently typed programming language. Follow a function from its signature to a proof that it adds one to every integer.',
    lead: 'A dependently typed language',
    emphasis: 'for programs and proofs.',
    illustration: 'Spore’s seedling in a sunlit forest.',
    pause: 'Pause the proof walkthrough',
    play: 'Resume the proof walkthrough',
    replay: 'Replay the proof walkthrough',
    nav: 'Main navigation',
    docs: 'Docs',
    docsUrl: 'https://docs.spore-lang.dev/',
    tour: 'Code tour',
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
        label: 'Proof', caption: 'Prove by reflexivity', result: 'Proof term',
        detail: '`refl(x)` proves that `x` equals itself. Both sides reduce to the same expression, so `refl(n + 1)` fills the second hole for every integer `n`.',
      },
    },
    tryChange: 'Try n + 2',
    conflict: 'Proof mismatch',
    conflictDetail: 'The function still returns an `Int`, but the left side now reduces to `n + 2`. The two sides differ, so `refl(n + 1)` no longer proves the stated property.',
    specNote: 'This example follows the language spec. The alpha CLI does not yet support this syntax.',
    vision: 'Language design',
    visionTitle: 'What can a type tell you?',
    visionIntro: 'Spore aims to make a program’s guarantees as explicit as its inputs and outputs. A dependent type can refer to a particular input and say how the result must relate to it.',
    refinement: 'Which values are valid?',
    refinementDetail: 'A count cannot be negative. This type pairs an integer with evidence that it meets that condition.',
    effects: 'What may a call do?',
    effectsDetail: 'The plain arrow on two promises a pure function that terminates. The arrow on read also permits requests to the Ask effect.',
    interpretation: 'How is a value used?',
    interpretationDetail: 'The value step has type Step. In a type annotation it stands for Int. When called directly, it invokes the grow function from the example above.',
    source: 'Source code',
    alpha: 'Spore is in alpha.',
    home: 'Back to top',
  },
  'zh-CN': {
    pageTitle: 'Spore 编程语言',
    metaDescription:
      'Spore 是一门依赖类型编程语言。从函数签名出发，写出实现，再证明对每个整数，结果都比输入大一。',
    lead: '一门依赖类型编程语言。',
    emphasis: '把程序和证明写在一起。',
    illustration: '阳光洒进森林，小孢站在长满苔藓的岩石上。',
    pause: '暂停证明演示',
    play: '继续证明演示',
    replay: '重新播放证明演示',
    nav: '主导航',
    docs: '文档',
    docsUrl: 'https://docs.spore-lang.dev/zh/',
    tour: '代码导览',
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
    specNote: '示例遵循语言规范，Alpha 版 CLI 尚不支持这段语法。',
    vision: '语言设计',
    visionTitle: '类型能告诉我们什么？',
    visionIntro: 'Spore 的目标是让程序对结果的保证，像输入和输出一样明确。借助依赖类型，你可以在返回类型里直接引用输入，写出结果与它的关系。',
    refinement: '一个值能取什么范围',
    refinementDetail: '计数不能为负。这个类型把整数和它满足范围条件的证据放在一起。',
    effects: '一次调用能做什么',
    effectsDetail: 'two 的普通箭头要求函数没有副作用且一定终止。read 的箭头还允许它发出 Ask 请求。',
    interpretation: '一个值在不同位置怎样解释',
    interpretationDetail: 'step 本身的类型是 Step。放在类型注解里，step 表示 Int。直接调用 step 时，用的是上面定义的 grow 函数。',
    source: '源代码',
    alpha: 'Spore 目前处于 Alpha 阶段。',
    home: '回到顶部',
  },
} as const;
