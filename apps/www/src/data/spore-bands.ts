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
    title: 'Pure logic, runtime arrows, and auditable platform boundaries',
    lead: 'Spore keeps pure `->` computations isolated from runtime state (`~>`), pushes OS/IO capabilities behind explicit platform contracts, and verifies resource cleanup across raced tasks.',
    tabs: {
      arrowsLabel: 'Arrow comparison',
      platformLabel: 'Platform & Task',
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
        id: 'native',
        label: 'platform/native.sp',
        code: `pub extern fn write(text: Str) ~> Bool;`,
        caption:
          'Apps import only the safe `cli` module exposed by their platform; host operations stay internal to `native.sp` without an implementation body.',
      },
      {
        id: 'audit',
        label: 'spore audit --json',
        code: `{
  "external": "write-cli::native.write",
  "provider": "provider.provide.write -> stdout.write_some",
  "unresolved": 0
}`,
        caption:
          '`spore audit` traces every declared `extern` and `axiom` statically—including erased proof dependencies—without executing user code.',
      },
      {
        id: 'task',
        label: 'Task.race cleanup',
        code: `let open = task.Task.with_resource[Int, Reply, Int](
    1,
    _ => driver.issue(2),
    handle => task.Cleanup.request[Int, Reply](handle),
);
task.run(host, task.Task.race(open, timeout));`,
        caption:
          'When `timeout` wins a `Task.race`, the runtime cancels the losing branch and awaits `Cleanup.request` before continuing.',
      },
    ],
  },
  'zh-CN': {
    title: '严格区分纯计算与运行时，宿主能力可审计、竞态必清理',
    lead: '纯函数 `->` 不能读取可变状态或触发系统副作用；I/O 权限收口在显式平台契约中，可用 `spore audit` 离线追踪；并发任务在失败或超时退出前先完成资源清理。',
    tabs: {
      arrowsLabel: '箭头纯度对比',
      platformLabel: '平台隔离与 Task 清理',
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
          '运行时箭头 `~>` 允许通过 `Ref.get` 读取可变状态；而标注了 `->` 的纯函数无法调用 `count`。',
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
        id: 'native',
        label: 'platform/native.sp',
        code: `pub extern fn write(text: Str) ~> Bool;`,
        caption:
          '应用只能导入平台公开的安全接口（如 `cli`），私有 `native.sp` 里的 `extern` 签名与宿主绑定对应用不可见。',
      },
      {
        id: 'audit',
        label: 'spore audit --json',
        code: `{
  "external": "write-cli::native.write",
  "provider": "provider.provide.write -> stdout.write_some",
  "unresolved": 0
}`,
        caption:
          '执行 `spore audit` 不运行代码即可静态列出所有 `extern` 与 `axiom` 依赖路径，在运行前确认宿主授权边界。',
      },
      {
        id: 'task',
        label: 'Task.race 资源清理',
        code: `let open = task.Task.with_resource[Int, Reply, Int](
    1,
    _ => driver.issue(2),
    handle => task.Cleanup.request[Int, Reply](handle),
);
task.run(host, task.Task.race(open, timeout));`,
        caption:
          '`Task.race` 中即便 `timeout` 立即胜出，执行器仍会取消败者分支并等待 `Cleanup.request` 释放已打开的句柄后才继续。',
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
    title: 'Exact boundaries with `when`, zero runtime cost with `erased`',
    lead: 'Constrain valid inputs right in the type—even down to `0` on Ruler’s tape—and erase checked `erased` witness fields before machine code or Wasm generation.',
    tabs: {
      boundary: 'Boundary check (when)',
      erasure: 'Zero-cost erasure (erased)',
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
        note: 'Valid Count constant; passes compile-time refinement and leaves no runtime check overhead.',
      },
    ],
    erasurePrompt: 'Inspect what stays in memory:',
    erasureModes: [
      {
        id: 'check',
        label: 'Compile time (Check)',
        code: `type NonNeg {
    pub field value: Int;
    pub erased field valid: when (value >= 0);
}
# Verified via Int.succ_nonneg(x.value, x.valid)`,
        badge: '✓ Proof verified in typeck',
        note: 'The compiler verifies `valid` on construction and every step, even for unused or erased fields.',
      },
      {
        id: 'runtime',
        label: 'Runtime layout (Native / Wasm)',
        code: `# After erasure before codegen:
NonNeg {
    value: Int   # valid proof field removed: 0 bytes at runtime
}`,
        badge: '0 runtime overhead',
        note: 'All `erased` proof fields and arguments are stripped cleanly before native Cranelift or WebAssembly codegen.',
      },
    ],
  },
  'zh-CN': {
    title: '用 `when` 守住边界刻度，`erased` 证明在运行前零开销擦除',
    lead: '直接把合法范围写进类型里——哪怕是卷尺起点上的 `0`——通过静态核验后，`erased` 证明字段会在生成原生代码或 Wasm 前完全抹去。',
    tabs: {
      boundary: '精化边界检查（when）',
      erasure: '运行前证明擦除（erased）',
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
        note: '类型检查阶段完成边界验证，不会为已知满足的常量在运行时插入多余检查。',
      },
    ],
    erasurePrompt: '对比编译期检查与运行时内存布局：',
    erasureModes: [
      {
        id: 'check',
        label: '编译期类型检查',
        code: `type NonNeg {
    pub field value: Int;
    pub erased field valid: when (value >= 0);
}
# 通过 Int.succ_nonneg(x.value, x.valid) 延续非负证据`,
        badge: '✓ typeck 核验全部 erased 证明',
        note: '构造与递增时编译器严格核验 `valid` 证明；就算只改了证明本身，缓存也会按输入严格重新校验。',
      },
      {
        id: 'runtime',
        label: '运行时内存布局（原生 / Wasm）',
        code: `# 代码生成前完成擦除：
NonNeg {
    value: Int   # valid 证明字段已移除：运行时占用 0 字节
}`,
        badge: '0 运行时开销',
        note: '所有 `erased` 字段与证明参数只在编译期生效，运行前彻底擦除，不拖慢执行速度或增加二进制体积。',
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
    lead: 'Write algebraic laws and compiler theorems directly in Spore with `~=` and `refl`, then verify them offline with the Spore compiler itself.',
    tabs: [
      { id: 'utf8', label: 'Streaming UTF-8' },
      { id: 'compiler', label: 'Verified Compiler' },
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
      code: `# Real theorem from examples/exprc.sp:
fn correct(e: Expr, k: Code, s: Stack) ->
    (execute(compile(e, k), s) ~= execute(k, push(eval(e), s))) {
    # Structural induction + Id.compose / Id.map / step
}

# Evaluated output on sample: 1 - (6 * 7)
fn main() -> (: Int, : Stack) {
    (eval(sample), execute(compile(sample, Code.Halt {}), []))
}`,
      badge: '✓ eval(sample) = -41  ~=  execute(compile(sample), []) = [-41]',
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
    lead: '直接在同一个 `.sp` 源文件里用 `~=` 和 `refl` 证明流式解码分块不变性与编译器语义等价，并由 Spore 编译器离线一次核验。',
    tabs: [
      { id: 'utf8', label: 'UTF-8 流式分块证明' },
      { id: 'compiler', label: '经证明栈机编译器' },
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
      code: `# 节选自真实示例 examples/exprc.sp：
fn correct(e: Expr, k: Code, s: Stack) ->
    (execute(compile(e, k), s) ~= execute(k, push(eval(e), s))) {
    # 对表达式树做结构归纳，结合 Id.compose / Id.map
}

# 计算样例 1 - (6 * 7)：
fn main() -> (: Int, : Stack) {
    (eval(sample), execute(compile(sample, Code.Halt {}), []))
}`,
      badge: '✓ 直接求值 eval(sample) = -41  ~=  栈机执行结果 [-41]',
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
    verifyTitle: 'From source to verified execution—with clear boundaries',
    verifyLead:
      'Every check on this page corresponds to real compiler features. Just as important: Spore is transparent about what compiler checks establish and what still calls for human review.',
    pipeline: [
      {
        title: 'Single .sp source',
        detail: 'Code, `when` refinements, and `~=` proofs in one syntax',
      },
      {
        title: 'Compiler check',
        detail: 'Rejects `@{}` holes, `purity_mismatch`, `missing_evidence`, `type_mismatch`',
      },
      {
        title: 'Proof erasure',
        detail: 'Strips all `erased` proofs & witness terms',
      },
      {
        title: 'Native / Wasm / C',
        detail: 'Standalone binaries, `--wasm-batch`, or scalar C objects',
      },
    ],
    boundaries: [
      {
        heading: 'Verified by `spore check` (no Agda needed)',
        points: [
          'Type soundness, purity arrows (`->` vs `~>`), `when` refinements, `~=` equality proofs, and closing every `@{}` hole.',
          '`spore audit` statically resolves every declared `extern` and `axiom` dependency path offline.',
        ],
      },
      {
        heading: 'Modeled in `spore-spec` Agda suites',
        points: [
          'Core pure language consistency, purity isolation, and `Task.race` zero-leak cancellation properties.',
          'Rust conformance tests (`observe` / `observe_native`) cross-check compiler behavior against specification cases—not a full-compiler formal proof.',
        ],
      },
      {
        heading: 'Always reviewed by humans',
        points: [
          'Signature and property intent (so nobody weakens `grow(n) ~= n + 1` to `grow(n) ~= grow(n)`).',
          'Host driver behavior, process-level grants, and external C / Wasm boundaries.',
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
          'Blood tracks `needs` services per function; Spore isolates OS capabilities at explicit platform contracts verified by `spore audit`.',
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
        focus: 'Programs with platforms first',
        summary:
          'Lean excels at formalized mathematics; Spore pairs built-in equality proofs with first-class platform isolation and native/Wasm targets.',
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
        detail: 'Create Unix projects, run `# /// script` files, manage lockfiles, or export C and WebAssembly.',
        href: 'https://docs.spore-lang.dev/applications/',
      },
      {
        title: 'Platforms & Host Audit',
        detail: 'See how `pub extern fn`, providers, `spore audit`, and host grants isolate real I/O.',
        href: 'https://docs.spore-lang.dev/platforms/',
      },
      {
        title: 'Verification & Spec Status',
        detail: 'Compare compiler checks, conformance suites, and Agda formal models in `spore-spec`.',
        href: 'https://docs.spore-lang.dev/reference/implementation-status/',
      },
    ],
    threadAlt:
      'Silk, Pip, Orbit, Ruler, and Etch stand side by side holding a thread from stitched pockets to Ruler’s tape measure and Etch’s sprouting ink mark.',
    threadCaption: 'Silk · Pip · Orbit · Ruler · Etch — from signature pockets to verified sprouts.',
  },
  'zh-CN': {
    verifyTitle: '从源码到可执行产物，验证边界透明写清',
    verifyLead:
      '本页展示的每一项特性都来自真实 `.sp` 代码。Spore 同时明确区分：哪些保证由编译器直接核验，哪些停留在规范与 Agda 模型层，哪些仍须由人复核。',
    pipeline: [
      {
        title: '单一 .sp 源码',
        detail: '实现、`when` 精化与 `~=` 等式同属一门语法',
      },
      {
        title: '编译器核验',
        detail: '拦截 `@{}` 未填洞、`purity_mismatch`、`missing_evidence`、`type_mismatch`',
      },
      {
        title: '证明运行前擦除',
        detail: '剥离所有 `erased` 证明与见证字段',
      },
      {
        title: '原生 / Wasm / C',
        detail: '生成独立二进制、`--wasm-batch` 或 C 标量目标文件',
      },
    ],
    boundaries: [
      {
        heading: '由 spore check 直接核验（无需安装 Agda）',
        points: [
          '依值类型、`->` / `~>` 纯度隔离、`when` 精化条件、`~=` 相等证明，以及拒绝任何未关闭的 `@{}` 洞。',
          '`spore audit` 在不执行程序的前提下离线追踪所有 `extern` 与 `axiom` 能力链。',
        ],
      },
      {
        heading: '在 spore-spec 的 Agda 模型中证明',
        points: [
          '纯核心语言一致性、纯度隔离性质，以及 `Task.race` 资源零泄漏取消模型。',
          'Rust 符合性套件（`observe` / `observe_native`）逐项核对规范案例与实现观察，但不是整套 Rust 编译器的端到端机器证明。',
        ],
      },
      {
        heading: '仍须人工审阅的边界',
        points: [
          '签名与性质是否表达真实意图（防止把 `grow(n) ~= n + 1` 偷改弱成 `grow(n) ~= grow(n)`）。',
          '宿主驱动真实实现、操作系统级授权参数以及外部 C / Wasm 调用契约。',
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
          'Blood 在函数签名上标注 `needs`；Spore 把系统 I/O 边界收口在平台契约与 `spore audit` 审计里。',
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
        focus: '面向应用与平台工程',
        summary:
          'Lean 擅长形式化数学定理库；Spore 在内置相等证明之外，把平台权限隔离和原生 / Wasm / C 作为一等目标。',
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
        detail: '新建 Unix 项目、运行 `# /// script` 单文件、锁文件管理以及 Wasm / C 导出。',
        href: 'https://docs.spore-lang.dev/zh/applications/',
      },
      {
        title: '开发平台与宿主审计',
        detail: '了解 `pub extern fn`、Spore Provider、`spore audit` 与细粒度宿主授权。',
        href: 'https://docs.spore-lang.dev/zh/platforms/',
      },
      {
        title: '实现边界与规范状态',
        detail: '分清编译器检查、符合性套件、`spore-spec` 文档与 Agda 形式化模型各自的职责。',
        href: 'https://docs.spore-lang.dev/zh/reference/implementation-status/',
      },
    ],
    threadAlt:
      '阿织、小邮、小孢、探探和墨尾站在一条长线上合作：阿织放线，小邮提线，小孢抬手招呼，探探眯眼量尺度，墨尾用长尾蘸墨画下发芽印记。',
    threadCaption: 'S · P · O · R · E 五人成线 —— 从函数签名到落印证明。',
  },
};
