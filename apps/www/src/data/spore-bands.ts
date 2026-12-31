import type { HomepageLocale } from './homepage-content';

export const silkBandData: Record<
  HomepageLocale,
  {
    title: string;
    lead: string;
    tabs: {
      id: string;
      label: string;
      file: string;
      code: string;
      status: string;
      note: string;
    }[];
  }
> = {
  en: {
    title: 'Signatures that state behavior, interfaces, and call roles',
    lead: 'Signatures go past parameter and return types: a return type can reference parameters, declare `<:` structural subtyping directly inside type headers, or interpret one value as both a type and a callable via `as`.',
    tabs: [
      {
        id: 'dependent',
        label: 'Dependent fn',
        file: 'grow.sp',
        code: `fn grow(n: Int) -> Int { n + 1 }

fn grows_by_one(n: Int)
    -> (grow(n) ~= n + 1) {
    refl(n + 1)
}`,
        status: '✓ Checked · Result type refers to parameter n across all Int',
        note: 'Ordinary value parameter `n` appears directly inside the return type `(grow(n) ~= n + 1)`.',
      },
      {
        id: 'subtyping',
        label: 'Subtyping <:',
        file: 'subtype-relations.sp',
        code: `type Display {
    pub field render: () -> Str;
}

type Badge where Badge <: Display {
    pub field ticket: Ticket;
    pub method render() -> Str {
        self.ticket.code
    }
}`,
        status: '✓ Checked · Methods satisfy function fields statically (no standalone impl blocks)',
        note: '`where Badge <: Display` checks conformance inside the definition and lets `show` accept any `Badge` safely.',
      },
      {
        id: 'interpretation',
        label: 'Position as',
        file: 'step.sp',
        code: `fn grow(n: Int) -> Int { n + 1 }

type Step {
    as type = Int;
    as fn: Int -> Int = grow;
}
static step = Step {};
static next: step = step(2);`,
        status: '✓ Checked · next = 3 (step resolves to Int in types and grow in calls)',
        note: 'Coherent `as type` and `as fn` interpretations avoid wrapper boilerplate while keeping meaning unambiguous by position.',
      },
    ],
  },
  'zh-CN': {
    title: '能写清行为、接口契约与位置角色的函数签名',
    lead: 'Spore 的签名不止描述输入和输出的类型：返回类型可直接引用形参值，可在类型定义头内声明 `<:` 结构子类型，还能用 `as` 指定同一个值在类型位和调用位的解释。',
    tabs: [
      {
        id: 'dependent',
        label: '依值签名',
        file: 'grow.sp',
        code: `fn grow(n: Int) -> Int { n + 1 }

fn grows_by_one(n: Int)
    -> (grow(n) ~= n + 1) {
    refl(n + 1)
}`,
        status: '✓ 通过检查 · 返回类型在所有 Int 上直接绑定形参 n',
        note: '普通形参 `n` 直接出现在返回类型 `(grow(n) ~= n + 1)` 中，无需 const 泛型变通写法。',
      },
      {
        id: 'subtyping',
        label: '子类型 <:',
        file: 'subtype-relations.sp',
        code: `type Display {
    pub field render: () -> Str;
}

type Badge where Badge <: Display {
    pub field ticket: Ticket;
    pub method render() -> Str {
        self.ticket.code
    }
}`,
        status: '✓ 通过检查 · 方法在类型定义内部满足函数字段（不使用独立 impl 块）',
        note: '用 `where Badge <: Display` 把已有 `Ticket` 包装为 `Display` 子类型，既固定接口又防止外部篡改无关类型。',
      },
      {
        id: 'interpretation',
        label: '位置解释 as',
        file: 'step.sp',
        code: `fn grow(n: Int) -> Int { n + 1 }

type Step {
    as type = Int;
    as fn: Int -> Int = grow;
}
static step = Step {};
static next: step = step(2);`,
        status: '✓ 通过检查 · next 归约为 3（类型位展开为 Int，调用位调用 grow）',
        note: '`step` 在类型注解里代表 `Int`，写成 `step(2)` 时自动调用 `grow(2)`，消除包装样板代码。',
      },
    ],
  },
};

// Excerpts from examples/write-cli and its audit with --host host.toml --json.
const writeCli = {
  app: String.raw`import cli;

fn main() ~> Int {
    if cli.write("Hi, 孢子!\n") { 0 } else { 1 }
}`,
  platform: `pub extern fn write(text: Str) ~> Bool;`,
  provider: `pub fn provide(out: Output) -> ports.Provider {
    ports.Provider { write: text => write(out, text) }
}`,
  audit: `{
  "target": "write-cli-v1",
  "required_capabilities": ["stdout.write"],
  "unresolved": 0
}`,
};

export const pipBandData: Record<
  HomepageLocale,
  {
    title: string;
    lead: string;
    tabs: { arrowsLabel: string; platformLabel: string };
    arrowPrompt: string;
    arrowOptions: {
      id: string;
      arrow: string;
      label: string;
      ok: boolean;
      code: string;
      badge: string;
      diagnostic: string;
    }[];
    platformViews: {
      id: string;
      label: string;
      code: string;
      caption: string;
    }[];
  }
> = {
  en: {
    title: 'How does an app write to the terminal?',
    lead: 'A pure function (`->`) can format a message. Writing it to the terminal takes a runtime function (`~>`). The arrow alone grants no access to the terminal.',
    tabs: {
      arrowsLabel: 'Arrows',
      platformLabel: 'Platform & tasks',
    },
    arrowPrompt: 'Choose the function arrow on count(box):',
    arrowOptions: [
      {
        id: 'runtime',
        arrow: '~>',
        label: 'Runtime ~>',
        ok: true,
        code: `fn grow(n: Int) -> Int { n + 1 }

fn count(box: Ref[Int]) ~> Int {
    Ref.get(box)
}`,
        badge: '✓ Compiled',
        diagnostic:
          'Runtime arrow `~>` permits reading mutable `Ref[Int]` while keeping pure callers (`->`) unable to invoke `count`.',
      },
      {
        id: 'pure',
        arrow: '->',
        label: 'Pure ->',
        ok: false,
        code: `fn grow(n: Int) -> Int { n + 1 }

fn count(box: Ref[Int]) -> Int {
    Ref.get(box)
}`,
        badge: '✗ purity_mismatch',
        diagnostic:
          'Error: `Ref.get` is a runtime operation and cannot be called inside a pure `->` function.',
      },
    ],
    platformViews: [
      {
        id: 'app',
        label: 'App',
        code: writeCli.app,
        caption:
          'In `write-cli`, the app selects a platform in `spore.toml` and imports `cli`.',
      },
      {
        id: 'native',
        label: 'Platform',
        code: writeCli.platform,
        caption:
          '`cli.write` calls `native.write`, declared here in the private `native` module.',
      },
      {
        id: 'provider',
        label: 'Provider',
        code: writeCli.provider,
        caption:
          'With `--host host.toml`, the launcher gives `provider.sp` a callback for stdout.',
      },
      {
        id: 'audit',
        label: 'Audit excerpt',
        code: writeCli.audit,
        caption:
          '`spore audit` lists stdout as a requirement without running the app.',
      },
      {
        id: 'task',
        label: 'Task.race',
        code: `let open = task.Task.with_resource[Int, Reply, Int](
    1,
    _ => driver.issue(2),
    handle => task.Cleanup.request[Int, Reply](handle),
);
let timeout = task.Task.done[Int, Reply, Int](0);
task.run(host, task.Task.race[Int, Reply, Int, Int](open, timeout));`,
        caption:
          'In `cancellation.sp`, the executor waits for any open handle to close.',
      },
    ],
  },
  'zh-CN': {
    title: '应用怎样把一行字写到终端？',
    lead: '纯函数 `->` 可以把消息排好版。写到终端要用运行时函数 `~>`。这个箭头本身不授予终端访问权限。',
    tabs: {
      arrowsLabel: '箭头纯度对比',
      platformLabel: '平台与任务',
    },
    arrowPrompt: '切换 count(box) 的函数箭头：',
    arrowOptions: [
      {
        id: 'runtime',
        arrow: '~>',
        label: '运行时 ~>',
        ok: true,
        code: `fn grow(n: Int) -> Int { n + 1 }

fn count(box: Ref[Int]) ~> Int {
    Ref.get(box)
}`,
        badge: '✓ 检查通过',
        diagnostic:
          '运行时函数 `~>` 可以通过 `Ref.get` 读取可变状态。纯函数 `->` 无法调用这里的 `count`。',
      },
      {
        id: 'pure',
        arrow: '->',
        label: '纯箭头 ->',
        ok: false,
        code: `fn grow(n: Int) -> Int { n + 1 }

fn count(box: Ref[Int]) -> Int {
    Ref.get(box)
}`,
        badge: '✗ purity_mismatch',
        diagnostic: '报错：Ref.get 属于运行时操作，编译器拒绝在承诺纯计算的 `->` 函数里调用它。',
      },
    ],
    platformViews: [
      {
        id: 'app',
        label: '应用',
        code: writeCli.app,
        caption:
          '在 `write-cli` 里，应用在 `spore.toml` 中选择平台，再导入 `cli`。',
      },
      {
        id: 'native',
        label: '平台',
        code: writeCli.platform,
        caption:
          '`cli.write` 调用 `native.write`。这条声明位于平台的私有模块 `native` 中。',
      },
      {
        id: 'provider',
        label: '提供者',
        code: writeCli.provider,
        caption:
          '指定 `--host host.toml` 后，启动器把输出回调交给 `provider.sp`。',
      },
      {
        id: 'audit',
        label: '审计节选',
        code: writeCli.audit,
        caption:
          '`spore audit` 无需执行应用就能列出它可能需要的标准输出能力。',
      },
      {
        id: 'task',
        label: 'Task.race',
        code: `let open = task.Task.with_resource[Int, Reply, Int](
    1,
    _ => driver.issue(2),
    handle => task.Cleanup.request[Int, Reply](handle),
);
let timeout = task.Task.done[Int, Reply, Int](0);
task.run(host, task.Task.race[Int, Reply, Int, Int](open, timeout));`,
        caption:
          '在 `cancellation.sp` 里，如果超时前宿主已打开句柄，执行器会等待释放。',
      },
    ],
  },
};

export const orbitAgentData: Record<
  HomepageLocale,
  {
    fillLabel: string;
    candidates: {
      id: 'hole' | 'wrong' | 'right';
      expr: string;
      stepTarget: 'signature' | 'implementation' | 'proof';
      counterexample: boolean;
      verdict: string;
      ok: boolean;
      detail: string;
    }[];
    cliHeading: string;
  }
> = {
  en: {
    fillLabel: 'Test candidate fill in grow:',
    candidates: [
      {
        id: 'hole',
        expr: '@{}',
        stepTarget: 'signature',
        counterexample: false,
        verdict: '✗ unsolved_hole',
        ok: false,
        detail: '`check` and `run` both reject any file with an open `@{}` hole.',
      },
      {
        id: 'wrong',
        expr: 'n + 2',
        stepTarget: 'proof',
        counterexample: true,
        verdict: '✗ type_mismatch',
        ok: false,
        detail: 'Still returns `Int`, so an ordinary type checker passes—but `grows_by_one` rejects `n + 2 ~= n + 1`.',
      },
      {
        id: 'right',
        expr: 'n + 1',
        stepTarget: 'proof',
        counterexample: false,
        verdict: '✓ checked · grow(41) = 42',
        ok: true,
        detail: 'Unfolding `grow(n)` matches both sides of `grow(n) ~= n + 1`, completing the proof.',
      },
    ],
    cliHeading: 'Agent hole-check commands (no file writes until verified):',
  },
  'zh-CN': {
    fillLabel: '在 grow 函数体试填不同候选表达式：',
    candidates: [
      {
        id: 'hole',
        expr: '@{}',
        stepTarget: 'signature',
        counterexample: false,
        verdict: '✗ unsolved_hole',
        ok: false,
        detail: '只要文件里还有未填的 `@{}`，`spore check` 和 `spore run` 都拒绝通过。',
      },
      {
        id: 'wrong',
        expr: 'n + 2',
        stepTarget: 'proof',
        counterexample: true,
        verdict: '✗ type_mismatch',
        ok: false,
        detail: '普通类型检查器只看返回值是 `Int` 就放行了；Spore 会在 `refl(n + 1)` 处精准拦截这个错实现。',
      },
      {
        id: 'right',
        expr: 'n + 1',
        stepTarget: 'proof',
        counterexample: false,
        verdict: '✓ 验证通过 · grow(41) = 42',
        ok: true,
        detail: '展开 `grow(n)` 后等式两边同为 `n + 1`，`refl(n + 1)` 一次证毕。',
      },
    ],
    cliHeading: '编程 Agent 常用的不落盘验洞命令：',
  },
};

export const rulerBandData: Record<
  HomepageLocale,
  {
    title: string;
    lead: string;
    tabs: { boundary: string; erasure: string };
    valuePrompt: string;
    values: {
      val: string;
      ok: boolean;
      code: string;
      badge: string;
      note: string;
    }[];
    erasurePrompt: string;
    erasureModes: {
      id: 'check' | 'runtime';
      label: string;
      code: string;
      badge: string;
      note: string;
    }[];
  }
> = {
  en: {
    title: 'Check the proof, keep the value',
    lead: 'Use `when` to require a nonnegative count. Mark the proof field `erased` so the program stores just the count at runtime.',
    tabs: {
      boundary: 'Refinement',
      erasure: 'Erasure',
    },
    valuePrompt: 'Pick a value for received: Count:',
    values: [
      {
        val: '-1',
        ok: false,
        code: `static Count =
    Int when (self >= 0);
static received: Count = -1;`,
        badge: '✗ missing_evidence',
        note: 'Cannot satisfy `-1 >= 0`. Rejected at compile time before any binary runs.',
      },
      {
        val: '0',
        ok: true,
        code: `static Count =
    Int when (self >= 0);
static received: Count = 0;`,
        badge: '✓ 0 >= 0 (Zero counts)',
        note: 'Spore reduces constant expressions and reuses evidence in scope: literal `0` checks cleanly on the lower boundary.',
      },
      {
        val: '1',
        ok: true,
        code: `static Count =
    Int when (self >= 0);
static received: Count = 1;`,
        badge: '✓ 1 >= 0 checked',
        note: 'Positive constant satisfies the refinement without extra manual proof annotations.',
      },
      {
        val: '42',
        ok: true,
        code: `static Count =
    Int when (self >= 0);
static received: Count = 42;`,
        badge: '✓ 42 >= 0 checked',
        note: 'The compiler checks `42 >= 0` when it checks the declaration.',
      },
    ],
    erasurePrompt: 'Stage',
    erasureModes: [
      {
        id: 'check',
        label: 'Check',
        code: `type NonNeg {
    pub field value: Int;
    pub erased field valid: when (value >= 0);
}
static zero = NonNeg { value: 0, valid: () };`,
        badge: '✓ Proof checked',
        note: '`()` proves `0 >= 0`. Try `-1` and the proof fails.',
      },
      {
        id: 'runtime',
        label: 'Runtime',
        code: `# Data retained for zero
value: 0`,
        badge: 'One data field',
        note: 'The record stores `value` and omits `valid`.',
      },
    ],
  },
  'zh-CN': {
    title: '检查证明，保留数值',
    lead: '用 `when` 要求计数非负。把证明字段标成 `erased`，程序运行时就只需保存计数。',
    tabs: {
      boundary: '精化条件',
      erasure: '证明擦除',
    },
    valuePrompt: '选择赋给 received: Count 的整数：',
    values: [
      {
        val: '-1',
        ok: false,
        code: `static Count =
    Int when (self >= 0);
static received: Count = -1;`,
        badge: '✗ missing_evidence',
        note: '无法证明 `-1 >= 0`，编译器在编译期直接拒绝，不会等到运行时越界或出错。',
      },
      {
        val: '0',
        ok: true,
        code: `static Count =
    Int when (self >= 0);
static received: Count = 0;`,
        badge: '✓ 0 >= 0（零刻度也算数）',
        note: 'Spore 能在编译期自动归约常量表达式：字面量 `0` 刚好卡在边界上，无需额外手写证明就能通过。',
      },
      {
        val: '1',
        ok: true,
        code: `static Count =
    Int when (self >= 0);
static received: Count = 1;`,
        badge: '✓ 1 >= 0 检查通过',
        note: '满足非负约束，正常进入后续编译流程。',
      },
      {
        val: '42',
        ok: true,
        code: `static Count =
    Int when (self >= 0);
static received: Count = 42;`,
        badge: '✓ 42 >= 0 检查通过',
        note: '编译器检查这条声明时，就能确认 `42 >= 0`。',
      },
    ],
    erasurePrompt: '阶段',
    erasureModes: [
      {
        id: 'check',
        label: '编译期',
        code: `type NonNeg {
    pub field value: Int;
    pub erased field valid: when (value >= 0);
}
static zero = NonNeg { value: 0, valid: () };`,
        badge: '✓ 证明通过检查',
        note: '`()` 能证明 `0 >= 0`。换成 `-1` 就无法通过。',
      },
      {
        id: 'runtime',
        label: '运行时',
        code: `# zero 在运行时保留的数据
value: 0`,
        badge: '保留一个数据字段',
        note: '记录保留 `value`，省去证明字段 `valid`。',
      },
    ],
  },
};

export const etchBandData: Record<
  HomepageLocale,
  {
    title: string;
    lead: string;
    tabs: { id: string; label: string }[];
    utf8: {
      prompt: string;
      splits: { id: string; label: string; left: string; right: string }[];
      code: string;
      badge: string;
      note: string;
    };
    compiler: {
      code: string;
      badge: string;
      note: string;
    };
    specCheck: {
      prompt: string;
      modes: {
        id: string;
        label: string;
        ok: boolean;
        code: string;
        badge: string;
        note: string;
      }[];
    };
  }
> = {
  en: {
    title: 'Equality proofs on real programs—not toy math alone',
    lead: 'Use `~=` to state what stays the same when you split a byte stream or compile an arithmetic expression to stack instructions.',
    tabs: [
      { id: 'utf8', label: 'Streaming UTF-8' },
      { id: 'compiler', label: 'Stack compiler' },
      { id: 'spec', label: 'Spec Discipline' },
    ],
    utf8: {
      prompt: 'Split UTF-8 bytes of “孢” (E5 AD A2) across reads:',
      splits: [
        { id: '2-1', label: '[E5 AD] | [A2]', left: 'E5 AD', right: 'A2' },
        { id: '1-2', label: '[E5] | [AD A2]', left: 'E5', right: 'AD A2' },
        { id: '3-0', label: '[E5 AD A2] | []', left: 'E5 AD A2', right: '[]' },
      ],
      code: `pub fn feed(state: Decoder, bytes: List[os.Byte]) -> Decoder {
    List.fold_left[os.Byte, Decoder](step, state, bytes)
}

pub fn chunks(state: Decoder, a: List[os.Byte], b: List[os.Byte]) -> (
    feed(state, List.append[os.Byte](a, b))
        ~= feed(feed(state, a), b)
) { List.fold_left_append[os.Byte, Decoder](step, state, a, b) }`,
      badge: '✓ Proved for EVERY starting state & byte split',
      note: 'Real theorem from examples/formats/text/src/utf8.sp using stdlib theorem List.fold_left_append.',
    },
    compiler: {
      code: `# examples/exprc.sp (proof body omitted)
fn correct(e: Expr, k: Code, s: Stack) ->
    (execute(compile(e, k), s) ~= execute(k, push(eval(e), s))) {
    # Structural induction + Id.compose / Id.map / step
}

# Evaluated output on sample: 1 - (6 * 7)
fn main() -> (: Int, : Stack) {
    (eval(sample), execute(compile(sample, Code.Halt {}), []))
}`,
      badge: '✓ Value: -41 · Final stack: [-41]',
      note: 'Proves that compiling expression trees into continuation-style stack code agrees with direct evaluation.',
    },
    specCheck: {
      prompt: 'Compare a meaningful specification vs a weak tautology (while grow returns n + 2):',
      modes: [
        {
          id: 'strong',
          label: 'grows_by_one: grow(n) ~= n + 1',
          ok: false,
          code: `fn grow(n: Int) -> Int { n + 2 }

fn grows_by_one(n: Int)
    -> (grow(n) ~= n + 1) { refl(n + 1) }`,
          badge: '✗ Bug caught (type_mismatch)',
          note: 'Fixing signatures first guarantees that `grow` returning `n + 2` cannot pass silently.',
        },
        {
          id: 'tautology',
          label: 'Weakened: grow(n) ~= grow(n)',
          ok: true,
          code: `fn grow(n: Int) -> Int { n + 2 }

fn grows_by_one(n: Int)
    -> (grow(n) ~= grow(n)) { refl(grow(n)) }`,
          badge: '⚠ Compiles, prints 43 — human spec review required',
          note: 'The compiler checks that code satisfies the written claim; it cannot catch a weakened specification. Review signature diffs.',
        },
      ],
    },
  },
  'zh-CN': {
    title: '给真实程序写的相等证明，不止算“一加一”',
    lead: '把字节流拆成两段，或把算术表达式编成栈机指令，结果会变吗？用 `~=` 写出你要证明的等式。',
    tabs: [
      { id: 'utf8', label: 'UTF-8 流式分块证明' },
      { id: 'compiler', label: '栈机编译器' },
      { id: 'spec', label: '为什么仍要审规格' },
    ],
    utf8: {
      prompt: '尝试把汉字「孢」的三个 UTF-8 字节（E5 AD A2）在不同位置拆成两次读取：',
      splits: [
        { id: '2-1', label: '[E5 AD] | [A2]', left: 'E5 AD', right: 'A2' },
        { id: '1-2', label: '[E5] | [AD A2]', left: 'E5', right: 'AD A2' },
        { id: '3-0', label: '[E5 AD A2] | []', left: 'E5 AD A2', right: '[]' },
      ],
      code: `pub fn feed(state: Decoder, bytes: List[os.Byte]) -> Decoder {
    List.fold_left[os.Byte, Decoder](step, state, bytes)
}

pub fn chunks(state: Decoder, a: List[os.Byte], b: List[os.Byte]) -> (
    feed(state, List.append[os.Byte](a, b))
        ~= feed(feed(state, a), b)
) { List.fold_left_append[os.Byte, Decoder](step, state, a, b) }`,
      badge: '✓ 对任意起始状态与任意字节拆分点均成立',
      note: '节选自真实示例 examples/formats/text/src/utf8.sp，调用标准库定理 List.fold_left_append 完成证明。',
    },
    compiler: {
      code: `# examples/exprc.sp 节选，省略证明过程
fn correct(e: Expr, k: Code, s: Stack) ->
    (execute(compile(e, k), s) ~= execute(k, push(eval(e), s))) {
    # 对表达式树做结构归纳，结合 Id.compose / Id.map
}

# 计算样例 1 - (6 * 7)：
fn main() -> (: Int, : Stack) {
    (eval(sample), execute(compile(sample, Code.Halt {}), []))
}`,
      badge: '✓ 直接求值为 -41，执行后的栈为 [-41]',
      note: '在语言内部直接证明将表达式树编译为栈机指令后，执行结果与树求值语义等价。',
    },
    specCheck: {
      prompt: '对比「守住强规格」与「把规格改弱成永真式」（假设 grow 被误改为 n + 2）：',
      modes: [
        {
          id: 'strong',
          label: '严格规格：grow(n) ~= n + 1',
          ok: false,
          code: `fn grow(n: Int) -> Int { n + 2 }

fn grows_by_one(n: Int)
    -> (grow(n) ~= n + 1) { refl(n + 1) }`,
          badge: '✗ 成功拦截错误（type_mismatch）',
          note: '只要先锁住签名和待证性质，误把函数体写成 `n + 2` 就无法蒙混过关。',
        },
        {
          id: 'tautology',
          label: '被改弱的规格：grow(n) ~= grow(n)',
          ok: true,
          code: `fn grow(n: Int) -> Int { n + 2 }

fn grows_by_one(n: Int)
    -> (grow(n) ~= grow(n)) { refl(grow(n)) }`,
          badge: '⚠ 能过检查并输出 43 —— 提醒：签名改动必须由人复核',
          note: '编译器只核对程序是否满足写下来的性质，无法替代人判断“性质本身是不是你想要的”。',
        },
      ],
    },
  },
};

export const verificationBandData: Record<
  HomepageLocale,
  {
    verifyTitle: string;
    verifyLead: string;
    pipeline: { title: string; detail: string }[];
    boundaries: { heading: string; points: string[] }[];
    compareTitle: string;
    compareLead: string;
    peers: {
      friendKey: 'silk' | 'pip' | 'orbit' | 'ruler' | 'etch';
      language: string;
      focus: string;
      summary: string;
    }[];
    pathsTitle: string;
    paths: {
      title: string;
      detail: string;
      href: string;
    }[];
    threadAlt: string;
    threadCaption: string;
  }
> = {
  en: {
    verifyTitle: 'Follow a message from the app to the host',
    verifyLead:
      'In `examples/write-cli`, run `spore audit app`. Add `--host host.toml` to see which provider connects the app to standard output. Use `--json` for the full report.',
    pipeline: [
      {
        title: 'Application',
        detail: 'The app selects a platform in `spore.toml` and calls `cli.write`.',
      },
      {
        title: 'Platform',
        detail: 'The public function calls `native.write`, an `extern` in a private module.',
      },
      {
        title: 'Provider',
        detail: 'The launcher selects `provider.sp` via `host.toml`. The provider encodes the text as UTF-8.',
      },
      {
        title: 'Host',
        detail: 'The host supplies `stdout.write_some` to write the bytes to standard output.',
      },
    ],
    boundaries: [
      {
        heading: 'What Spore checks',
        points: [
          '`spore check` checks types, purity, refinements and proofs. With a provider, it also checks the implementation against the platform signatures.',
          '`spore audit` reports logical and runtime dependencies without executing the app. An unresolved binding is visible before you try to run it.',
        ],
      },
      {
        heading: 'What the launcher controls',
        points: [
          'The launcher chooses the provider and controls access to host resources. An app cannot grant itself permissions in its manifest.',
          'The audit lists capabilities the app may need. Review the actual grants and host implementation before running the app.',
        ],
      },
      {
        heading: 'What the evidence covers',
        points: [
          'Review the claim itself. A proof of `grow(n) ~= grow(n)` says nothing about whether the result increased by one.',
          'The Agda models in `spore-spec` cover specific language properties. Conformance tests compare the Rust implementation with individual specification cases.',
        ],
      },
    ],
    compareTitle: 'Where Spore sits alongside neighboring languages',
    compareLead:
      'Look at the design trade-off represented by each S·P·O·R·E mascot compared to peers solving adjacent problems:',
    peers: [
      {
        friendKey: 'silk',
        language: 'Rust',
        focus: 'Dependent return types',
        summary:
          'Closest syntax family (`fn`, braces), but Spore lets ordinary function parameters appear inside return types directly.',
      },
      {
        friendKey: 'pip',
        language: 'Blood',
        focus: 'Services vs platforms',
        summary:
          'Blood lists required services on each function with `needs`. In Spore, the app selects a platform and imports its public API.',
      },
      {
        friendKey: 'orbit',
        language: 'Rattle',
        focus: 'One surface vs two',
        summary:
          'Rattle separates executable Rattle code from AnTT proof specs; Spore writes programs, specifications, and proofs in one language.',
      },
      {
        friendKey: 'ruler',
        language: 'F*',
        focus: 'Explicit evidence vs SMT',
        summary:
          'F* relies heavily on SMT automation; Spore reduces constants & scope evidence cleanly with explicit, predictable lemma calls.',
      },
      {
        friendKey: 'etch',
        language: 'Lean',
        focus: 'Proofs in applications',
        summary:
          'Lean and Spore both express theorems as types. In Spore, you can prove a law about a pure function and use it in an app that gets I/O from a platform.',
      },
    ],
    pathsTitle: 'Pick your path',
    paths: [
      {
        title: '5-minute Quickstart',
        detail: 'Install `spore`, download `grow.sp`, break a proof deliberately, and test `when` and `~>`.',
        href: 'https://docs.spore-lang.dev/getting-started/',
      },
      {
        title: 'Applications & Scripts',
        detail: 'Choose a platform, lock dependencies and build a native executable with `spore build`.',
        href: 'https://docs.spore-lang.dev/applications/',
      },
      {
        title: 'Platforms & Host Audit',
        detail: 'Compare `spore audit` results before and after selecting a provider for `write-cli`.',
        href: 'https://docs.spore-lang.dev/platforms/',
      },
      {
        title: 'Verification & Spec Status',
        detail: 'Compare compiler checks, conformance suites, and Agda formal models in `spore-spec`.',
        href: 'https://docs.spore-lang.dev/reference/implementation-status/',
      },
    ],
    threadAlt: 'Pip, Ruler, Orbit, Silk, and Etch standing side by side in smooth hand-inked 2D artwork.',
    threadCaption: 'Pip · Ruler · Orbit · Silk · Etch — five companions across one unified language.',
  },
  'zh-CN': {
    verifyTitle: '从应用到宿主，追踪一次输出',
    verifyLead:
      '在 `examples/write-cli` 里运行 `spore audit app`。加上 `--host host.toml` 再运行一次，就能看到哪个提供者把应用接到标准输出。用 `--json` 查看完整报告。',
    pipeline: [
      {
        title: '应用',
        detail: '应用在 `spore.toml` 里选择平台，调用平台公开的 `cli.write`。',
      },
      {
        title: '平台',
        detail: '公开函数调用 `native.write`。平台在私有模块里用 `extern` 声明它的签名。',
      },
      {
        title: '提供者',
        detail: '启动器通过 `host.toml` 选择 `provider.sp`。提供者把文本编码为 UTF-8 字节。',
      },
      {
        title: '宿主',
        detail: '宿主提供 `stdout.write_some`，把字节写入标准输出。',
      },
    ],
    boundaries: [
      {
        heading: '编译器检查什么',
        points: [
          '`spore check` 检查类型、纯度、精化条件和证明。指定提供者后，还会检查实现是否符合平台声明的签名。',
          '`spore audit` 无需执行应用就能列出逻辑依赖和运行时依赖。哪些外部操作还没绑定，运行前就能看到。',
        ],
      },
      {
        heading: '启动器决定什么',
        points: [
          '启动器选择提供者，决定授予哪些宿主资源的访问权限。应用无法通过清单自行授权。',
          '审计列出程序可能需要的能力。运行前仍要核对实际授权和宿主实现。',
        ],
      },
      {
        heading: '证明和测试覆盖什么',
        points: [
          '先核对命题本身。即使证明了 `grow(n) ~= grow(n)`，也无法据此断定结果比输入大一。',
          '`spore-spec` 中的 Agda 模型证明特定的语言性质。符合性测试逐例核对 Rust 实现的行为是否符合规范。',
        ],
      },
    ],
    compareTitle: '在相近语言坐标系中的位置',
    compareLead: '结合 S·P·O·R·E 五位伙伴代表的五项设计取舍，快速看清 Spore 与相邻语言的异同：',
    peers: [
      {
        friendKey: 'silk',
        language: 'Rust',
        focus: '依值返回类型',
        summary: '函数语法最相近（`fn`、花括号），但 Spore 允许返回类型直接引用普通形参的值。',
      },
      {
        friendKey: 'pip',
        language: 'Blood',
        focus: '逐函数服务 vs 平台契约',
        summary:
          'Blood 在函数上用 `needs` 标明所需服务。Spore 应用在清单里选择平台，导入平台公开的接口。',
      },
      {
        friendKey: 'orbit',
        language: 'Rattle',
        focus: '一门语言 vs 双表面语言',
        summary:
          'Rattle 用 Rattle 写程序、AnTT 写契约和证明；Spore 让程序、规格与证明共用同一种表面语言。',
      },
      {
        friendKey: 'ruler',
        language: 'F*',
        focus: '可控证据推导 vs SMT 求解',
        summary:
          'F* 依赖外部 SMT 自动推导；Spore 自动归约常量并复用上下文证据，复杂引理显式可预测。',
      },
      {
        friendKey: 'etch',
        language: 'Lean',
        focus: '应用里的证明',
        summary:
          'Lean 和 Spore 都能用类型表达定理。在 Spore 里，可以证明纯函数的性质，再把它用在通过平台读写数据的应用中。',
      },
    ],
    pathsTitle: '选择你的下一步',
    paths: [
      {
        title: '5 分钟入门指南',
        detail: '安装命令行、运行 `grow.sp`，亲手破坏一次证明，并体验 `when` 与 `~>` 检查。',
        href: 'https://docs.spore-lang.dev/zh/getting-started/',
      },
      {
        title: '开发应用、脚本与构建导出',
        detail: '选择平台，锁定依赖，用 `spore build` 构建原生可执行文件。',
        href: 'https://docs.spore-lang.dev/zh/applications/',
      },
      {
        title: '开发平台与宿主审计',
        detail: '给 `write-cli` 选择提供者，对比选择前后 `spore audit` 的结果。',
        href: 'https://docs.spore-lang.dev/zh/platforms/',
      },
      {
        title: '实现边界与规范状态',
        detail: '分清编译器检查、符合性套件、`spore-spec` 文档与 Agda 形式化模型各自的职责。',
        href: 'https://docs.spore-lang.dev/zh/reference/implementation-status/',
      },
    ],
    threadAlt: '小邮、探探、小孢、阿织和墨尾并肩站在平滑手绘 2D 角色群像中。',
    threadCaption: 'Pip · Ruler · Orbit · Silk · Etch — 共属同一门语言的五位伙伴。',
  },
};
