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
    pickFriend: 'Choose a friend to explore a language feature',
    proposals: 'Proposals',
    language: '中文',
    getStarted: 'Build from source',
    copyCommand: 'Copy check command',
    copyCode: 'Copy example',
    copied: 'Copied',
    copyFailed: 'Select and copy manually',
    exampleTitle: 'From signature to proof',
    stage: 'Example step',
    steps: {
      signature: {
        label: 'Signature', caption: 'Leave a hole', result: 'Expected body type',
        detail: '`grow` takes an integer and returns an integer. Both `n + 1` and `n + 2` fit that signature. Each `@{}` marks a separate hole: one for the body, one for the proof.',
      },
      implementation: {
        label: 'Body', caption: 'Fill the hole', result: 'Example',
        detail: 'Fill the first hole with `n + 1`. Now `grow(2)` reduces to `3`. The remaining `@{}` needs a proof for every integer. Spore won’t run the program with a hole still open.',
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
    specNote: 'Save the Proof step as `grow.sp`. Run `spore check grow.sp` with the CLI built from source. PyPI 0.0.3 predates this syntax.',
    vision: 'Language design',
    visionTitle: 'What can a type tell you?',
    visionIntro: 'Spore aims to make a program’s guarantees as explicit as its inputs and outputs. A dependent type can refer to a particular input and say how the result must relate to it.',
    refinement: 'Which values are valid?',
    refinementDetail: 'An empty envelope holds `0` seeds. That satisfies `self >= 0`. Try `-1` instead: it’s an integer, but it doesn’t meet the condition for `Count`.',
    purity: 'Can this function read a changing value?',
    purityDetail: 'The `->` in `grow` requires a pure calculation that terminates. `Ref.get` reads mutable state, so `count` needs the runtime arrow `~>`. Change it to `->` and the compiler rejects the definition.',
    interpretation: 'How is a value used?',
    interpretationDetail: 'The value `step` has type `Step`. In a type annotation it stands for `Int`. In a call, `step(2)` invokes `grow(2)` from the example above.',
    source: 'Source code',
    preview: 'Spore is a research preview.',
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
    pickFriend: '选一位朋友，了解一项语言特性',
    proposals: '语言提案',
    language: 'English',
    getStarted: '从源码构建',
    copyCommand: '复制检查命令',
    copyCode: '复制示例代码',
    copied: '已复制',
    copyFailed: '请选中文本手动复制',
    exampleTitle: '从签名到证明',
    stage: '示例步骤',
    steps: {
      signature: {
        label: '签名', caption: '留下待填的洞', result: '函数体的期望类型',
        detail: '`grow` 接收一个整数，也返回一个整数。`n + 1` 和 `n + 2` 都符合这个签名。每个 `@{}` 都是独立的洞，这里一处要填函数体，另一处要填证明。',
      },
      implementation: {
        label: '实现', caption: '填入函数体', result: '代入示例',
        detail: '把第一个洞填成 `n + 1`，就能算出 `grow(2)` 等于 `3`。剩下的 `@{}` 需要一个对所有整数都成立的证明。只要还有洞，程序就不能运行。',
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
    specNote: '把「证明」一步的代码保存为 `grow.sp`，用源码构建的编译器运行 `spore check grow.sp`。PyPI 上的 0.0.3 版不支持这段语法。',
    vision: '语言设计',
    visionTitle: '类型能告诉我们什么？',
    visionIntro: 'Spore 的目标是让程序对结果的保证，像输入和输出一样明确。借助依赖类型，你可以在返回类型里直接引用输入，写出结果与它的关系。',
    refinement: '一个值能取什么范围',
    refinementDetail: '空信封里有 `0` 粒种子，满足 `self >= 0`。试着换成 `-1`：它虽然是整数，却不满足 `Count` 要求的条件。',
    purity: '能读取随时会变的值吗？',
    purityDetail: '`grow` 的 `->` 要求计算是纯的，而且一定终止。`Ref.get` 读取可变状态，所以 `count` 要用运行时箭头 `~>`。换成 `->`，编译器就会拒绝这个定义。',
    interpretation: '一个值在不同位置怎样解释',
    interpretationDetail: '`step` 本身的类型是 `Step`。在类型注解里，`step` 表示 `Int`。写成调用 `step(2)` 时，实际调用的是上面的 `grow(2)`。',
    source: '源代码',
    preview: 'Spore 目前是研究预览版。',
    home: '回到顶部',
  },
} as const;
