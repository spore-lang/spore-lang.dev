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

export const homepageCopyByLocale = {
  en: {
    pageTitle: 'Spore programming language',
    metaDescription:
      'Start with a signature, leave typed holes for unfinished code, and check your program as you go. Explore Spore and install the alpha CLI.',
    lead: 'An intent-first programming language',
    emphasis: 'for humans and AI agents.',
    illustration: 'Spore’s seedling mascot watches a butterfly in a sunlit forest.',
    greet: 'Say hello to the seedling',
    pause: 'Pause forest animation',
    play: 'Play forest animation',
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
    exampleTitle: 'From signature to implementation',
    stage: 'Example step',
    signature: 'Signature',
    hole: 'Typed hole',
    implementation: 'Implementation',
    signatureDetail:
      'The signature tells the compiler that `grow` takes an `I32` and returns an `I32`. It can check the call in `main` before you write the body.',
    holeDetail:
      'The name `?next` marks a missing expression. The compiler tells you and your agent what type belongs here and which values are in scope.',
    implementationDetail:
      'Replace `?next` with `seed + 1`. The signature and the call stay the same. Now `grow(41)` returns `42`.',
    vision: 'Read the language vision',
    source: 'Source code',
    alpha: 'Spore is in alpha.',
    home: 'Back to top',
  },
  'zh-CN': {
    pageTitle: 'Spore 编程语言',
    metaDescription:
      '先写函数签名，用类型洞标出还没写完的部分，边写边检查。通过代码示例了解 Spore，安装 Alpha 版命令行工具。',
    lead: '一门面向人与智能体协作的',
    emphasis: '意图编程语言。',
    illustration: '阳光洒进森林，Spore 吉祥物小孢正望着一只蝴蝶。',
    greet: '向小孢打招呼',
    pause: '暂停森林动画',
    play: '播放森林动画',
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
    exampleTitle: '从签名到实现',
    stage: '示例步骤',
    signature: '函数签名',
    hole: '类型洞',
    implementation: '填入实现',
    signatureDetail:
      '签名告诉编译器，`grow` 接收一个 `I32`，也返回一个 `I32`。即使函数体还没写完，编译器也能检查 `main` 里的调用。',
    holeDetail:
      '用 `?next` 标出待补的表达式。编译器会告诉你和智能体，这里需要什么类型，当前又有哪些值可以用。',
    implementationDetail:
      '用 `seed + 1` 填上 `?next`。函数签名和调用方式都保持不变，现在 `grow(41)` 返回 `42`。',
    vision: '阅读语言愿景（英文）',
    source: '源代码',
    alpha: 'Spore 目前处于 Alpha 阶段。',
    home: '回到顶部',
  },
} as const;
