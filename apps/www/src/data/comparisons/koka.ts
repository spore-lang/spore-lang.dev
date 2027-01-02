import { type Comparison, type Reference, semantics, text } from './model';

export const kokaHandlers: Reference = [
  text('Koka · Effect handlers', 'Koka · 代数效应处理器'),
  'https://koka-lang.github.io/koka/doc/book.html#sec-handlers',
];

export const koka: Comparison = {
  slug: 'koka',
  language: 'Koka',
  portrait: 'pip',
  topic: text('Effect rows and handlers', '效应行与处理器'),
  shared: text(
    'Both can describe a higher-order function whose effects depend on the callback it receives.',
    '两者都能用类型说明，高阶函数的副作用取决于传给它的回调。'),
  difference: text(
    'Koka tracks named effects in a row and lets a local handler interpret an operation. Spore tracks whether a call is pure or can use runtime effects. It passes a particular implementation as a function.',
    'Koka 用效应行列出需要哪些操作，局部处理器决定如何解释它们。Spore 通过箭头区分纯计算和允许运行时副作用的计算，具体行为可以用函数传入。'),
  examples: [
    {
      question: text('How do you replace a counter in a test?', '测试里，怎么把计数器换成固定值？'),
      setup: text(
        'Start at 10. Calling `next` twice gives 11 and 12, so the sum is 23. In a test we want both calls to return 10 and the sum to be 20. Keep `twice` unchanged.',
        '计数器从 10 开始，两次取号得到 11 和 12，加起来是 23。写测试时，希望两次都拿到 10，结果变成 20。保持 `twice` 不动，在哪里换？'),
      pair: [
        {
          language: 'Koka', file: 'counter.kk', highlight: 12,
          explanation: text(
            '`e` stands for the effects of `tick`. Passing `next` brings in the `counter` effect. The enclosing handler interprets that operation. Replace its clause with `fun next() { 10 }` to change every call it handles.',
            '`e` 代表回调的效应。传入 `next` 时引入 `counter`，由外层处理器接手。把高亮行改成 `fun next() { 10 }`，这个处理器接到的所有取号请求就都会返回 10。'),
        },
        {
          language: 'Spore', file: 'Tick.sp', highlight: 7,
          explanation: text(
            'The closure updates a `Ref`, so the call has runtime purity `~>`. Replace the whole call with `twice(() => 10)`. The callback is pure, and the purity parameter `p` lets `twice` stay pure too.',
            '这里传入的闭包会修改 `Ref`，所以调用使用运行时箭头 `~>`。把整次调用换成 `twice(() => 10)`，回调就成了纯函数。纯度参数 `p` 让这次调用也能用纯箭头 `->`。'),
        },
      ],
    },
  ],
  design: {
    title: text('Can the type tell you why the sum is 23?', '能从类型看出答案一定是 23 吗？'),
    body: text(
      'The same `counter` operation can increment or return a constant. Likewise, a runtime function may update a reference or leave it alone. If the result must follow a sequence, specify the starting state and the transition rule as well.',
      '同一个 `counter` 操作可以递增，也可以返回常数。允许运行时副作用的函数也可以完全不改状态。想保证拿到连续的号码，还得规定初始状态和每次取号后的变化。'),
  },
  choosePeer: text(
    'Choose Koka when a library needs to name operations such as asking for the time, emitting a log or choosing a branch, and callers must be able to handle each one in a different scope.',
    '写工作流或解释器，深层函数要读时钟、记日志或选择分支，希望调用方能分层接管这些操作，按需替换其中一项。'),
  chooseSpore: text(
    'Choose Spore when isolating a pure state transition matters more than distinguishing effects by name. You can prove a property of the transition and keep mutable references at the runtime boundary.',
    '做发号器或状态机，最关心把状态转移提取成可证明的纯函数，让读写可变引用的代码留在运行时边界。'),
  instructions: text(
    'Run `koka -e counter.kk` and `spore run Tick.sp`. Expect 23. Replacing both increments with a constant 10 gives 20.',
    '运行 `koka -e counter.kk` 和 `spore run Tick.sp`，结果都是 23。换成每次都返回 10 的实现，结果就会变成 20。'),
  references: [
    kokaHandlers,
    [text('Koka · The Koka book', 'Koka · 官方语言手册'), 'https://koka-lang.github.io/koka/doc/book.html'],
    [text('Spore · Purity and references', 'Spore · 纯度与引用'), semantics + '#s-purity'],
  ],
};
