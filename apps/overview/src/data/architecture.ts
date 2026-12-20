export const spec = 'https://github.com/spore-lang/spore-spec/blob/2c1450b';
export const implementation = 'https://github.com/spore-lang/spore/blob/37ab101';

interface Rule {
  id: string;
  status: 'checked' | 'documented';
  summary: string;
  boundary: string;
  guarantee: string;
}

interface Stage {
  id: string;
  name: string;
  meta: string;
  title: string;
  example: string;
  code: string;
  tokens: Record<string, string>;
  rules: Rule[];
  question: string;
  answer: string;
  proof: string;
  theorem: string;
  decision: string;
}

export const stages: Stage[] = [
  {
    id: 'syntax', name: '签名与结构', meta: 'type · as type · as fn',
    title: '同一个值，两种用法', example: 'dynamic/ok/interpretation-positions',
    code: `# amount 是构造 Offset 时要给出的整数
type Offset {
    pub field amount: Int;
    as type = Int;
    as fn: (Int -> Int) = x => amount + x;
}

static shift = Offset { amount: 20 };

# 用 shift 注明输入的类型
static input: shift = 2;
static projection: Int = shift.amount;

# 两次调用各加 20，结果为 42
static output: Int = shift(shift(input));`,
    tokens: {
      'Int -> Int': '这个签名要求输入和输出都是整数。它还没有说要加多少，右侧的函数体才给出了算法。',
      'as type': '在 input: shift 中，shift 出现在类型位置。按声明展开一步，输入类型是 Int。',
      'as fn': '在 shift(input) 中，shift 位于调用位置。它执行这里的函数，把 amount 加到 input 上。',
      'field': 'amount 是实例携带的字段。普通传值仍然传递 Offset 实例，读取字段写作 shift.amount。',
    },
    rules: [
      { id: 'G-scope-declarations', status: 'checked', summary: '文件就是模块。type 声明类型，fn 写函数签名和定义，static 绑定容器中的值。', boundary: '文件、模块与类型', guarantee: '实例的 field 与容器的 static 分开声明。' },
      { id: 'S-definition-completeness', status: 'documented', summary: '可以先写签名，稍后提供与之相符的定义。', boundary: '同一作用域内的声明', guarantee: '单独的函数签名不等于可用的实现。' },
      { id: 'S-interpretation', status: 'documented', summary: '一个实例可以既指定类型，又提供调用方式。', boundary: '类型位置和直接调用', guarantee: '每种解释至多一条，使用时只隐式展开一步。' },
    ],
    question: '签名能告诉调用者什么？',
    answer: '用参数、函数箭头和依赖结果类型表达约束。实现要满足声明的类型。',
    proof: 'Inference/Interpretation', theorem: '类型位置与调用位置怎样选择解释', decision: 'd2',
  },
  {
    id: 'purity', name: '类型与纯度', meta: 'Pure ≤ Runtime',
    title: '从箭头读出纯度', example: 'static/accept/purity-polymorphism',
    code: String.raw`fn inc(x: Int) -> Int { x + 1 }

fn bump(counter: Ref[Int]) ~> Int {
    let next = Ref.get(counter) + 1;
    Ref.set(counter, next);
    next
}

fn apply[p: Purity](f: () -[p]-> Int) -[p]-> Int {
    f()
}

fn compose[p: Purity, q: Purity](
    f: Int -[p]-> Int, g: Int -[q]-> Int,
) -> (Int -[p \/ q]-> Int) {
    x => g(f(x))
}`,
    tokens: {
      'inc': 'inc 的箭头是 ->。它不读写外部状态，而且必须终止。这样的调用可以出现在类型、条件和证明里。',
      '~>': 'bump 读写同一个可变单元。运行时函数允许副作用或发散，不能当纯函数调用。',
      'Purity': 'p 是静态纯度参数。apply 使用回调的纯度，不必把所有回调都限制为纯函数。',
      'p \\/ q': '组合后的纯度取二者的并。只要有一个回调是 Runtime，组合后的调用就是 Runtime。',
    },
    rules: [
      { id: 'S-universe', status: 'documented', summary: '类型也有类型。Type@<u> 指定宇宙层级，数据和命题都在这套层级中。', boundary: '声明上的层级参数 @<u>', guarantee: '层级不同不能自动提升，具名声明会泛化剩余层级。' },
      { id: 'S-purity', status: 'documented', summary: 'Pure ≤ Runtime。纯函数可以用在运行时，反向替换不成立。', boundary: '函数调用与回调', guarantee: '类型和证明不能靠一次运行时读取来决定。' },
      { id: 'S-termination', status: 'documented', summary: '纯函数需要终止依据，例如递归中严格减小的度量。', boundary: '纯递归与相互递归', guarantee: '没有终止证明的递归只能留在运行时。' },
    ],
    question: '从签名能否看出一次调用会读写外部状态？',
    answer: '箭头区分纯计算与运行时调用。具体能做什么，由显式传入的能力决定。',
    proof: 'Purity/Lattice', theorem: '纯度格，以及运行时调用为何不能视作纯调用', decision: 'd4',
  },
  {
    id: 'refinement', name: '精化与擦除', meta: 'when · erased · @{}',
    title: 'Spore 精化与擦除示例', example: 'static/accept/erased-field-refinement',
    code: `# 除数不能为零。检查成功后，用 h 记录这个事实
# 如果检查失败，就返回 0
fn divide(x: Int, y: Int) -> Int {
    if h: Int.is_nonzero(y) {
        safe_div(x, y, h)
    } else { 0 }
}

# 也可以直接在类型中限定整数的范围
static Positive = Int when (self > 0);
fn draft() -> Positive { @{} }

# ok 证明 y 非零。计算商时只读取 x 和 y
fn safe_div(x: Int, y: Int,
    erased ok: when (Int.is_nonzero(y)),
) -> Int { x / y }`,
    tokens: {
      'when': 'Positive 只接受大于零的整数。后缀 when 限定取值范围，参数 ok 后面的 when 则表示条件成立的证据类型。',
      'erased': '调用 safe_div 时必须给出非零证据。该参数不能被运行时读取，但传参时原有的求值顺序仍须保留。',
      'if': '成功分支里，h 是 y 非零的证据。把它传给 safe_div 就能安全地做除法；失败分支直接返回 0。',
      '@{}': '这里期望一个 Positive。可以填 1，不能填 0。写 _ 则是在要求推断，不是保留待办。',
    },
    rules: [
      { id: 'S-refinement', status: 'documented', summary: 'Positive 是带条件的 Int，取值必须大于零。', boundary: '纯且会终止的条件', guarantee: '1 满足条件，0 不满足。' },
      { id: 'S-erased-parameter', status: 'documented', summary: 'erased 标明哪些参数或字段只用于静态检查。', boundary: '参数和实例字段', guarantee: '不读取证据，仍保留实参的副作用。' },
      { id: 'S-holes', status: 'documented', summary: '每个 @{} 都是一处独立的空缺，保留当前位置的上下文和期望类型。', boundary: '尚未完成的程序或证明', guarantee: '未填的洞不能充当公设或证明。' },
    ],
    question: '怎样区分留给作者的空缺和交给检查器的推断？',
    answer: '用 @{} 留下独立的洞，用 _ 请求推断。两者都不能绕过类型检查。',
    proof: 'Erasure/Demand', theorem: '哪些绑定的值在运行时仍然需要', decision: 'd1',
  },
  {
    id: 'paths', name: '同一与立方路径', meta: 'Id · Path · funext',
    title: '为什么多一粒？', example: 'static/accept/identity-path-bridges',
    code: `fn grow(n: Int) -> Int {
    n + 1
}

# 展开 grow 后，等式两边都是 n + 1
fn grows_by_one(n: Int)
    -> (grow(n) ~= n + 1) {
    refl(n + 1)
}

# 把同一证明转换成有两个端点的路径
fn along(n: Int) -> (grow(n) ~~ n + 1) {
    id_to_path(grows_by_one(n))
}

fn end(p: 3 ~~ 3) -> Int { p@1 }`,
    tokens: {
      '~=': '这是同一类型 Id。返回类型依赖 n，所以函数必须对每个输入给出证明。普通比较运算符 == 不能充当证明。',
      'refl': 'refl(x) 证明 x 与自身相等。把 grow 的实现改成 n + 2 后，两边不再相同，这个证明就不成立。',
      '~~': 'Path 用一条路径连接两个端点。id_to_path 把同一证明变成路径，反向转换用 path_to_id。',
      '@1': '用 @i 指定维度位置，p@0 和 p@1 分别得到左右端点。这里右端点是 3。维度和宇宙层级 @<u> 不同。',
    },
    rules: [
      { id: 'S-id', status: 'documented', summary: 'a ~= b 要求给出两个项相等的证据。定义展开能消掉的差异可以直接用 refl 证明。', boundary: '同一类型 Id', guarantee: '对反身证据做归纳时，结果直接归约到基例。' },
      { id: 'S-path', status: 'documented', summary: 'a ~~ b 要求载体是 Kan 类型。@i => e 构造路径，p@i 在维度上取值。', boundary: '维度与端点约束', guarantee: '在 Kan 载体上可与 Id 显式互转，计算规则不同。' },
      { id: 'S-equality', status: 'documented', summary: '在指定的类型视图下比较项。证明两个纯函数相等可以从逐点证明出发。', boundary: '当前视图与纯函数', guarantee: 'funext 由路径构造导出，不推广到运行时调用。' },
    ],
    question: '检查几个输入，能否说明所有输入都满足性质？',
    answer: '示例只能覆盖选定的输入。把命题写成依赖于 n 的返回类型，证明就必须对每个 n 都成立。',
    proof: 'Cubical/Identity', theorem: '同一类型、路径与显式转换的立方模型', decision: 'd4',
  },
  {
    id: 'task', name: '任务与平台', meta: 'Task · Cleanup · Driver',
    title: '先描述请求，再执行', example: 'static/accept/task-basic',
    code: `import task;

# 节选：请求和应答类型由应用定义
fn read_scoped(path: Str)
    -> task.Task[AppReq, AppReply, Str] {
    task.Task.with_resource[AppReq, AppReply, Str](
        AppReq.Open { path: path },
        fd => task.Task.request[AppReq, AppReply](
            AppReq.Read { fd: fd }),
        fd => task.Cleanup.request[AppReq, AppReply](
            AppReq.Close { fd: fd }),
    )
}`,
    tokens: {
      'Task': '函数返回任务描述，并没有当场打开文件。task { … } 中的 await 用于组织后续请求，真正执行需要 Driver。',
      'with_resource': '先获取资源，再把成功应答交给使用和释放函数。外层计算要等清理结束才能继续。',
      'Cleanup': '释放操作有独立的类型，取消任务不能再取消清理。保证以驱动遵守协议且清理请求得到应答为前提。',
    },
    rules: [
      { id: 'S-task', status: 'documented', summary: 'Task 是纯的请求树。每个请求的应答类型可以依赖请求本身。', boundary: '任务组合与资源作用域', guarantee: 'race 等待败者取消和清理，all 按输入顺序收集结果。' },
      { id: 'S-platform', status: 'documented', summary: '最终程序选择平台。纯函数 connect 将应用接到平台契约，宿主负责实际操作。', boundary: '应用、库与平台', guarantee: '普通依赖不能间接取得平台权限。' },
      { id: 'D-machine', status: 'documented', summary: '长期交互用 Machine 表达状态和更新。可以用有限的事件列表模拟。', boundary: '有界模拟与持续运行', guarantee: '无界的 run_machine 循环只在运行时驱动。' },
    ],
    question: '任务被取消时，由谁把打开的文件关掉？',
    answer: '把获取、使用和清理写进同一个任务。驱动负责执行请求和处理取消。',
    proof: 'Task/Cancellation', theorem: '遵守驱动契约时，资源获取与清理一一对应', decision: 'd6',
  },
  {
    id: 'verification', name: '验证边界', meta: '案例 · Agda · 证明边界',
    title: '除数为零时会怎样？', example: 'dynamic/ok/integer-division',
    code: `fn quotient(x: Int, y: Int.NonZero) -> Int {
    x / y
}

fn divide_or(x: Int, y: Int, fallback: Int)
    -> Int {
    if Int.is_nonzero(y) {
        x / y
    } else { fallback }
}

static divisor: Int.NonZero = 3;
static checked = quotient(7, divisor);
static fallback = divide_or(7, 0, 42);
static negative_remainder = -7 % 3;`,
    tokens: {
      'NonZero': '静态问题：能否证明除数非零？这里由参数类型保证。直接使用未经检查的 Int 作除数应被拒绝。',
      'is_nonzero': '成功分支的条件提供非零证据。即使走不到某个分支，分支内的表达式也要在局部上下文中合法。',
      'divide_or': '动态问题：代入 7、0 和 42 后，预期返回 42。这是案例的期望值，不是网页运行编译器的输出。',
      '%': '欧几里得除法要求余数非负。−7 = (−3) × 3 + 2，因此这里的余数是 2。',
    },
    rules: [
      { id: 'S-integer-division', status: 'checked', summary: '除法和取余都要求非零除数。套件能比对实现提交的接受或拒绝结论。', boundary: '静态判断', guarantee: '缺少证据必须静态拒绝，不能推迟到运行时。' },
      { id: 'S-safety', status: 'checked', summary: '即使表达式会被擦除，也要先检查它是否安全。', boundary: '纯函数和运行时函数', guarantee: '不能用删去未使用的结果来掩盖不合法的运算。' },
      { id: 'S-axiom', status: 'documented', summary: '公设只给出签名，不提供归约规则。公设函数必须是纯函数。', boundary: '证明和可执行入口', guarantee: '不能用未经证明的公设绕过安全前提。' },
    ],
    question: '一条观察记录能证明整个实现正确吗？',
    answer: '套件逐项比对实现观察。Agda 定理另行说明模型中的性质，两者各有适用范围。',
    proof: 'Arithmetic/Euclidean', theorem: '非零除数下商余的存在、唯一性与范围', decision: 'd3',
  },
];

export const features = [
  {
    name: 'Silk', friend: '阿织', decision: 'd2', label: '函数签名', stage: 'syntax', token: 'Int -> Int',
    question: '只看签名，知道要多寄几粒吗？',
    code: 'fn grow(n: Int) -> Int { $ }',
    choices: ['n + 1', 'n + 2'],
    answers: ['输入 2，得到 3。签名只约定输入和输出都是整数。换一个实现，看看它还符合签名吗？', '输入 2，得到 4。它同样满足 Int -> Int，却没有做到只多一粒。选墨尾，看看证明如何发现区别。'],
  },
  {
    name: 'Pip', friend: '小邮', decision: 'd7', label: '调用纯度', stage: 'purity', token: '~>',
    question: '能在纯函数里读取最新的粒数吗？',
    code: 'fn count(box: Ref[Int]) $ Int {\n    Ref.get(box)\n}',
    choices: ['->', '~>'],
    answers: ['不能。两次读取之间，盒里的数可能已经变了。Ref.get 是运行时操作，不符合纯箭头的要求。', '可以在运行时读取。~> 允许访问可变状态，但这次读取不能用来决定类型或证明。'],
  },
  {
    name: 'Orbit', friend: '小孢', decision: 'd1', label: '类型洞 @{}', stage: 'refinement', token: '@{}',
    question: '还没想好怎么算，怎样留下空位？',
    code: 'fn grow(n: Int) -> Int { $ }',
    choices: ['@{}', 'n + 1'],
    answers: ['这里能用的输入是 n: Int，洞里需要一个 Int。知道期望类型还不够，这份草稿暂时不能运行。', '填入 n + 1 后，函数有了具体实现。这里不再有洞，但“总是多一粒”还需要单独证明。'],
  },
  {
    name: 'Ruler', friend: '探探', decision: 'd3', label: '类型精化', stage: 'refinement', token: 'when',
    question: '空信封可以有零粒，能有负一粒吗？',
    code: 'static Count = Int when (self >= 0);\nstatic received: Count = $;',
    choices: ['0', '-1'],
    answers: ['零粒也满足 0 >= 0。Count 把这个条件写进了类型，收信时就能检查。', '−1 虽然是整数，却不满足 self >= 0，所以不能交给要求 Count 的位置。'],
  },
  {
    name: 'Etch', friend: '墨尾', decision: 'd4', label: '相等证明', stage: 'paths', token: 'refl',
    question: '能对每一封信都保证多一粒吗？',
    code: 'fn grow(n: Int) -> Int { $ }\n\nfn grows_by_one(n: Int)\n    -> (grow(n) ~= n + 1) {\n    refl(n + 1)\n}',
    choices: ['n + 1', 'n + 2'],
    answers: ['展开 grow(n)，目标两边都是 n + 1。refl(n + 1) 对任意整数 n 都给出了证明。', '展开后要证明 n + 2 ~= n + 1。函数仍然返回整数，但 refl(n + 1) 只能证明一个值等于自身。'],
  },
];
