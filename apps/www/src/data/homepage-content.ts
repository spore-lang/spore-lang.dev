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
      'One dependently typed language for programs, specifications, and proofs. Explore Spore through the S·P·O·R·E mascots: signatures, purity, open holes, refinements, and equality proofs.',
    lead: 'One dependently typed language',
    emphasis: 'for programs, specifications, and proofs.',
    sublead:
      'The compiler checks proofs directly, erases them before execution, and compiles to native binaries, WebAssembly, or C objects.',
    previewBadge: 'Research preview',
    illustration:
      'In a sunny clearing, Orbit tosses a green seed from a leaf pocket. It sprouts in Orbit’s palm.',
    pause: 'Pause the animation',
    play: 'Resume the animation',
    replay: 'Replay the proof walkthrough',
    nav: 'Main navigation',
    navSpore: 'S·P·O·R·E',
    navVerify: 'Verification',
    docs: 'Docs',
    docsUrl: 'https://docs.spore-lang.dev/getting-started/',
    blog: 'Blog',
    tour: 'Code tour',
    friends: 'S·P·O·R·E',
    friendsTitle: 'Explore Spore via S·P·O·R·E',
    proposals: 'Proposals',
    install: 'Install Spore',
    getStarted: 'Get started',
    browseSpore: 'Explore S·P·O·R·E',
    heroTabs: {
      terminal: 'Terminal',
      agent: 'Coding Agent',
      packages: 'uv / Archives',
    },
    heroInstallNote: 'Official SHA-256 installer into ~/.local/bin. Pin with ?v= or SPORE_VERSION.',
    heroAgentLead:
      'Copy the self-contained prompt to set up Spore, install skills/spore, and run grow.sp:',
    heroUvNote: 'Manage the CLI in an isolated uv environment, or download platform archives directly:',
    copyShell: 'Copy shell install command',
    copyUv: 'Copy uv install command',
    copyPrompt: 'Copy agent prompt',
    promptCopied: 'Copied. Paste it into your agent.',
    readPrompt: 'Read full prompt',
    copyCode: 'Copy example',
    copied: 'Copied',
    copyFailed: 'Select and copy manually',
    anchorRailLabel: 'Core language pillars spelled by S·P·O·R·E',
    factsLabel: 'Spore at a glance',
    facts: [
      {
        title: 'One surface language',
        body: 'Programs, refinement conditions, and equality proofs live in the same `.sp` file with no separate proof language.',
      },
      {
        title: 'Erased before runtime',
        body: 'Mark proof fields `erased`: checked at compile time and stripped before native executables, `--wasm-batch`, or C scalars.',
      },
      {
        title: 'Explicit host boundaries',
        body: 'Applications select platforms; `pub extern fn` capabilities stay traceable offline with `spore audit`.',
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
    instructions: 'CLI & Agent check-fill workflow',
    vision: 'Language design',
    visionTitle: 'From types to proofs',
    visionIntro: '',
    refinement: 'Refinements',
    refinementDetail: '',
    purity: 'Purity',
    purityDetail: '',
    interpretation: 'Interpretations',
    interpretationDetail: '',
    source: 'Source code',
    preview: 'Spore is a research preview.',
    home: 'Back to top',
  },
  'zh-CN': {
    pageTitle: 'Spore 编程语言',
    metaDescription:
      '程序、规格与证明都用同一种依赖类型语言编写。通过 S·P·O·R·E 五位伙伴认识 Spore 的签名、调用纯度、类型洞、类型精化与等式证明。',
    lead: '一门依赖类型编程语言',
    emphasis: '程序、规格与证明都用同一种语言写。',
    sublead:
      '编译器直接核验等式与精化证明并在运行前彻底擦除，编译到原生可执行文件、WebAssembly 或 C 目标模块。',
    previewBadge: '研究预览版',
    illustration: '阳光洒进林间空地。小孢从腰间的叶兜里取出一颗绿珠，抛起又接住。掌心冒出了嫩芽。',
    pause: '暂停首屏动画',
    play: '继续首屏动画',
    replay: '重新播放证明演示',
    nav: '主导航',
    navSpore: 'S·P·O·R·E',
    navVerify: '验证与边界',
    docs: '文档',
    docsUrl: 'https://docs.spore-lang.dev/zh/getting-started/',
    blog: '博客',
    tour: '代码导览',
    friends: 'S·P·O·R·E',
    friendsTitle: '从 S·P·O·R·E 五位伙伴认识 Spore',
    proposals: '语言提案',
    install: '安装 Spore',
    getStarted: '开始使用',
    browseSpore: '浏览 S·P·O·R·E 特性',
    heroTabs: {
      terminal: '终端安装',
      agent: 'Agent 协作',
      packages: 'uv / 离线包',
    },
    heroInstallNote: '官方脚本先校验 SHA-256 再安装到 ~/.local/bin，可用 ?v= 或 SPORE_VERSION 锁定版本。',
    heroAgentLead: '一键复制完整提示词，让编程 Agent 自动安装命令行、配置 `skills/spore` 并运行 `grow.sp`：',
    heroUvNote: '用 uv 在隔离环境中安装，或直接下载对应平台的预编译压缩包：',
    copyShell: '复制安装脚本命令',
    copyUv: '复制 uv 安装命令',
    copyPrompt: '复制 Agent 提示词',
    promptCopied: '已复制，粘贴给 Agent 即可',
    readPrompt: '查看完整提示词',
    copyCode: '复制示例代码',
    copied: '已复制',
    copyFailed: '请选中文本手动复制',
    anchorRailLabel: 'S·P·O·R·E 对应的五项核心语言特性',
    factsLabel: '核心工程定位一览',
    facts: [
      {
        title: '同一门表面语言',
        body: '程序逻辑、精化条件和等式证明写在同一个 `.sp` 文件里，无需再学一套独立的证明助手语言。',
      },
      {
        title: '证明零开销擦除',
        body: '`erased` 证明仅在编译期核验，代码生成前彻底擦除，支持原生二进制、`--wasm-batch` 与 C 导出。',
      },
      {
        title: '宿主权限显式隔离',
        body: '应用只面向平台契约；每条 `pub extern fn` 能力都可用 `spore audit` 离线追踪，纯 `->` 函数无法偷做 I/O。',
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
    instructions: '查看 CLI 与 Agent 填洞命令流',
    vision: '语言设计',
    visionTitle: '从类型到证明',
    visionIntro: '',
    refinement: '类型精化',
    refinementDetail: '',
    purity: '调用纯度',
    purityDetail: '',
    interpretation: '位置解释',
    interpretationDetail: '',
    source: '源代码',
    preview: 'Spore 目前是研究预览版。',
    home: '回到顶部',
  },
} as const;
