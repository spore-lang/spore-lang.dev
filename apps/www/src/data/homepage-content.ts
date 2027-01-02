export type HomepageLocale = 'en' | 'zh-CN';

export const homepagePathByLocale = {
  en: '/',
  'zh-CN': '/zh/',
} as const;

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
      'Write programs, specifications, and proofs in one language. The Spore compiler checks the code your agent writes against its specification and proof.',
    lead: 'One dependently typed language',
    emphasis: 'for programs, specifications, and proofs.',
    sublead:
      'Keep the code your agent writes in the same file as its specification and proof. The compiler checks them together.',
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
    compare: 'Compare',
    friends: 'S·P·O·R·E',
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
    line: {
      title: 'Program, specification and proof on one line',
      prompt: 'Write the body as',
      stops: {
        program: { title: 'Program', detail: 'The function takes an integer and returns one.' },
        spec: { title: 'Specification', detail: 'The result must be one more than the input.' },
        proof: {
          title: 'Proof',
          detail: 'It holds for every integer `n`.',
          broken: '`grow(n)` is now `n + 2`. The compiler reports `type_mismatch`.',
        },
        run: {
          title: 'Run',
          detail: 'Everything checks. The program prints `42`.',
          broken: 'The proof fails, so the program does not run.',
        },
      },
    },
    castTitle: 'Five friends, one feature each',
    castLead: 'Each letter of S·P·O·R·E is a friend with one part of the language to show you.',
    castAlt: 'Pip, Ruler, Orbit, Silk, and Etch standing side by side.',
    steps: {
      signature: { caption: 'Leave a hole' },
      implementation: { caption: 'Fill the hole' },
      property: { caption: 'Unfold grow' },
      proof: { caption: 'Reflexivity' },
    },
    conflict: 'Proof mismatch',
    download: 'Download grow.sp',
    tryIt: 'Includes `main` and prints `42`.',
    vision: 'Language design',
    visionTitle: 'From types to proofs',
    source: 'Source code',
    preview: 'Spore is a research preview.',
    home: 'Back to top',
  },
  'zh-CN': {
    pageTitle: 'Spore 编程语言',
    metaDescription:
      '用同一种语言编写程序、规格与证明。Agent 写的代码和它要满足的规格、证明放在一起，由 Spore 编译器检查。',
    lead: '一门依值类型语言',
    emphasis: '程序、规格与证明都用同一种语言写。',
    sublead:
      'Agent 写的代码，和它要满足的规格、证明放在同一个文件里，由编译器一起检查。',
    previewBadge: '研究预览版',
    illustration: '阳光洒进林间空地，小孢站在苔藓崖台上，从腰间的叶兜里取出一颗绿珠，抛起又接住，掌心冒出嫩芽。',
    pause: '暂停首屏动画',
    play: '继续首屏动画',
    replay: '重新播放证明演示',
    nav: '主导航',
    docs: '文档',
    docsUrl: 'https://docs.spore-lang.dev/zh/getting-started/',
    blog: '博客',
    compare: '语言对比',
    friends: 'S·P·O·R·E',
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
    line: {
      title: '程序、规格、证明，一条线走到底',
      prompt: '把函数体写成',
      stops: {
        program: { title: '程序', detail: '函数接收一个整数，再返回一个整数。' },
        spec: { title: '规格', detail: '结果要比输入大一。' },
        proof: {
          title: '证明',
          detail: '对每个整数 `n` 都成立。',
          broken: '`grow(n)` 现在等于 `n + 2`，编译器报错 `type_mismatch`。',
        },
        run: {
          title: '运行',
          detail: '检查通过，程序输出 `42`。',
          broken: '证明没通过，程序不会运行。',
        },
      },
    },
    castTitle: '五位伙伴，各讲一个特性',
    castLead: 'S·P·O·R·E 的每个字母对应一位伙伴，也对应语言的一个部分。',
    castAlt: '小邮、探探、小孢、阿织和墨尾并肩站在一起。',
    steps: {
      signature: { caption: '留下待填的洞' },
      implementation: { caption: '填入函数体' },
      property: { caption: '展开 grow 的定义' },
      proof: { caption: '用自反性证明' },
    },
    conflict: '证明不匹配',
    download: '下载 grow.sp',
    tryIt: '完整文件包含 `main`，运行输出 `42`。',
    vision: '语言设计',
    visionTitle: '从类型到证明',
    source: '源代码',
    preview: 'Spore 目前是研究预览版。',
    home: '回到顶部',
  },
} as const;
