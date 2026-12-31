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

export const evolutionRepo = 'https://github.com/spore-lang/spore-evolution';
export const specRepo = 'https://github.com/spore-lang/spore-spec';
export const blogUrls: Record<HomepageLocale, string> = {
  en: 'https://blog.spore-lang.dev/',
  'zh-CN': 'https://blog.spore-lang.dev/zh/',
};

export const growSteps = ['signature', 'implementation', 'property', 'proof'] as const;

export const homepageCopyByLocale = {
  en: {
    pageTitle: 'Spore programming language',
    metaDescription:
      'Write programs, specifications, and proofs in Spore. See how a platform defines an app’s I/O interface and how the launcher selects a provider.',
    lead: 'One dependently typed language',
    emphasis: 'for programs, specifications, and proofs.',
    sublead:
      'An app chooses a platform for I/O. The launcher selects a provider to implement its API and decides which permissions to grant.',
    previewBadge: 'Research preview',
    illustration:
      'In a sunny woodland clearing, Orbit stands on a mossy cliff ledge and tosses a green seed from a leaf pocket. It sprouts in Orbit’s palm.',
    pause: 'Pause the animation',
    play: 'Resume the animation',
    replay: 'Replay the proof walkthrough',
    nav: 'Main navigation',
    docs: 'Docs',
    docsUrl: 'https://docs.spore-lang.dev/getting-started/',
    blog: 'Blog',
    tour: 'Code tour',
    friends: 'S·P·O·R·E',
    friendsTitle: 'Explore Spore via S·P·O·R·E',
    proposals: 'Proposals',
    install: 'Install Spore',
    copyShell: 'Copy shell install command',
    copyUv: 'Copy uv install command',
    copyPrompt: 'Copy agent prompt',
    promptCopied: 'Copied. Paste it into your agent.',
    readPrompt: 'Read full prompt',
    copyCode: 'Copy example',
    copied: 'Copied',
    copyFailed: 'Select and copy manually',
    anchorRailLabel: 'Jump to S·P·O·R·E language features below',
    factsLabel: 'Spore at a glance',
    facts: [
      {
        title: 'Programs and proofs',
        body: 'Write a function and prove a property of its result in the same `.sp` file.',
      },
      {
        title: 'Checked before erasure',
        body: 'Spore checks a proof field marked `erased` at compile time. The running program stores no value for that field.',
      },
      {
        title: 'Trace a write',
        body: 'In `write-cli`, use `spore audit` to trace the path from `cli.write` to standard output without running the app.',
      },
      {
        title: 'Hole-driven workflow',
        body: 'Fix signatures and properties first, leave `@{}` open, and test candidates safely via `spore check-fill`.',
      },
    ],
    exampleTitle: 'Open holes & the Agent loop',
    stage: 'Example step',
    steps: {
      signature: {
        label: 'Signature',
        caption: 'Leave a hole',
        result: 'Expected body type',
        detail:
          '`grow` takes and returns an `Int`. Both `n + 1` and `n + 2` fit this signature. Each `@{}` marks an unresolved obligation.',
      },
      implementation: {
        label: 'Body',
        caption: 'Fill the hole',
        result: 'Example evaluation',
        detail:
          'Fill the first hole with `n + 1` so `grow(2)` reduces to `3`. With the proof hole `@{}` still open, Spore refuses to run.',
      },
      property: {
        label: 'Property',
        caption: 'Unfold grow',
        result: 'Unfolded goal',
        detail:
          'The return type of `grows_by_one` depends on input `n`. Unfolding `grow(n)` puts `n + 1` on both sides of `~=`.',
      },
      proof: {
        label: 'Proof',
        caption: 'Reflexivity',
        result: 'Proof term',
        detail:
          '`refl(n + 1)` proves the equality for every integer `n`. Try switching the body to `n + 2` to watch the compiler catch the broken promise.',
      },
    },
    tryChange: 'Break body with n + 2',
    conflict: 'Proof mismatch',
    conflictDetail:
      'The function still returns `Int`, but the left side now reduces to `n + 2`. The compiler reports `type_mismatch` at `refl(n + 1)`.',
    download: 'Download grow.sp',
    tryIt: 'Includes `main` and prints `42`.',
    cliHeading: 'CLI & Agent check-fill workflow',
    vision: 'Language design',
    visionTitle: 'From types to proofs',
    source: 'Source code',
    preview: 'Spore is a research preview.',
    home: 'Back to top',
  },
  'zh-CN': {
    pageTitle: 'Spore 编程语言',
    metaDescription:
      '用 Spore 编写程序、规格与证明。跟着一次文本输出，了解平台如何定义接口、启动器如何选择提供者，以及怎样在运行前审计应用所需的能力。',
    lead: '一门依值类型语言',
    emphasis: '程序、规格与证明都用同一种语言写。',
    sublead:
      '应用选择平台，通过平台公开的接口读写数据。启动器选择实现这些接口的提供者，并决定授予哪些权限。',
    previewBadge: '研究预览版',
    illustration: '阳光洒进林间空地，小孢站在苔藓崖台上，从腰间的叶兜里取出一颗绿珠，抛起又接住，掌心冒出嫩芽。',
    pause: '暂停首屏动画',
    play: '继续首屏动画',
    replay: '重新播放证明演示',
    nav: '主导航',
    docs: '文档',
    docsUrl: 'https://docs.spore-lang.dev/zh/getting-started/',
    blog: '博客',
    tour: '代码导览',
    friends: 'S·P·O·R·E',
    friendsTitle: '从 S·P·O·R·E 五位伙伴认识 Spore',
    proposals: '语言提案',
    install: '安装 Spore',
    copyShell: '复制安装脚本命令',
    copyUv: '复制 uv 安装命令',
    copyPrompt: '复制 Agent 提示词',
    promptCopied: '已复制，粘贴给 Agent 即可',
    readPrompt: '查看完整提示词',
    copyCode: '复制示例代码',
    copied: '已复制',
    copyFailed: '请选中文本手动复制',
    anchorRailLabel: '页内跳转至 S·P·O·R·E 五项核心特性',
    factsLabel: '核心工程定位一览',
    facts: [
      {
        title: '程序与证明',
        body: '在同一个 `.sp` 文件里写下函数，再证明它的返回值满足哪些性质。',
      },
      {
        title: '先检查，再擦除',
        body: '编译器会检查标记为 `erased` 的证明字段。程序运行时无需存储这个字段的值。',
      },
      {
        title: '追踪一次输出',
        body: '在 `write-cli` 中，用 `spore audit` 查看 `cli.write` 到标准输出的依赖路径，整个过程无需运行应用。',
      },
      {
        title: '类型洞人机协作闭环',
        body: '先固定签名与待证性质，将待写实现留成 `@{}`，让人或 Agent 用 `spore check-fill` 安全验洞。',
      },
    ],
    exampleTitle: '类型洞与人机验证闭环',
    stage: '示例步骤',
    steps: {
      signature: {
        label: '签名',
        caption: '留下待填的洞',
        result: '函数体的期望类型',
        detail:
          '`grow` 接收整数并返回整数，`n + 1` 和 `n + 2` 都满足这个签名。两个 `@{}` 分别标出实现与证明的未解空位。',
      },
      implementation: {
        label: '实现',
        caption: '填入函数体',
        result: '代入示例',
        detail:
          '在第一个洞填上 `n + 1`，就能算出 `grow(2)` 等于 `3`。但只要证明洞 `@{}` 还空着，Spore 就拒绝运行程序。',
      },
      property: {
        label: '性质',
        caption: '展开 grow 的定义',
        result: '展开后的目标',
        detail:
          '`grows_by_one` 的返回类型直接引用输入 `n`。展开 `grow(n)` 后，等式 `~=` 两边都变成 `n + 1`。',
      },
      proof: {
        label: '证明',
        caption: '用自反性证明',
        result: '证明项',
        detail:
          '`refl(n + 1)` 对任意整数 `n` 一次性完成证明。勾上左侧把实现改成 `n + 2`，编译器会立刻抓住违背规格的改动。',
      },
    },
    tryChange: '把函数体改成 n + 2 试试',
    conflict: '证明不匹配',
    conflictDetail:
      '函数仍然返回 `Int`，但等式左边现在展开为 `n + 2`。`refl(n + 1)` 无法通过，`spore check` 报错 `type_mismatch`。',
    download: '下载 grow.sp',
    tryIt: '完整文件包含 `main`，运行输出 `42`。',
    cliHeading: 'CLI 与 Agent 填洞命令流',
    vision: '语言设计',
    visionTitle: '从类型到证明',
    source: '源代码',
    preview: 'Spore 目前是研究预览版。',
    home: '回到顶部',
  },
} as const;
