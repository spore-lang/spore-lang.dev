import { type Comparison, type Reference, semantics, text } from './model';

export const agdaCubical: Reference = [
  text('Agda · Cubical mode', 'Agda · 立方模式'),
  'https://agda.readthedocs.io/en/latest/language/cubical.html',
];

export const agda: Comparison = {
  slug: 'agda',
  language: 'Agda',
  portrait: 'etch',
  topic: text('Interactive development and cubical paths', '交互式开发与立方路径'),
  shared: text(
    'Agda with `--cubical` and Spore both let you construct a path between two functions from paths between their outputs.',
    '开启 `--cubical` 的 Agda 和 Spore 都能从每个输入上的输出相等，构造出两个函数之间的路径。'),
  difference: text(
    'In Cubical Agda you can explore a construction interactively with holes and a library of paths and higher inductive types. Spore puts paths (`~~`) alongside identity proofs (`~=`), purity and host interfaces in a brace-based language.',
    'Cubical Agda 适合在编辑器里借助类型洞、路径和高阶归纳类型库逐步构造证明。Spore 把路径 `~~`、恒等证明 `~=`、纯度和宿主接口放进同一套花括号语法。'),
  examples: [
    {
      question: text('When can we swap one normalizer for another?', '什么时候可以替换一个规范化函数？'),
      setup: text(
        'A parser receives a function that normalizes field names. You have already shown that the old and new versions agree for every input. The parser expects an equality between the functions themselves. The bridge is called function extensionality.',
        '解析器接收一个函数，用来统一字段名。假设已经证明新旧两版对每一个输入都给出相同结果，接下来要在解析器里替换整个函数。把“逐个输入相等”变成“函数相等”，就叫函数外延性。'),
      pair: [
        {
          language: 'Agda', file: 'FunExt.agda', highlight: 8,
          explanation: text(
            'This file enables cubical mode and imports Agda’s built-in path type. `p x` is a path between the two outputs. At position `i` along that path, taking `x` as an argument builds the intermediate function.',
            '文件先开启立方模式，导入 Agda 内置的路径类型。`p x` 是两个输出之间的路径。固定路径上的位置 `i`，再接收输入 `x`，就得到了这个位置上的函数。'),
        },
        {
          language: 'Spore', file: 'FunExt.sp', highlight: 7,
          explanation: text(
            '`@i =>` introduces a path. For any `x`, `pointwise(x)@i` reads the output path at the same position. At the two endpoints the resulting function is `f` or `g`. The result uses the path type `~~`.',
            '`@i =>` 开始构造一条路径。对任意 `x`，`pointwise(x)@i` 取出对应输出路径在 `i` 处的值。到达两个端点时，得到的函数分别是 `f` 和 `g`。所以返回类型用路径 `~~`。'),
        },
      ],
    },
  ],
  design: {
    title: text('Who proves the two versions agree?', '谁来证明新旧两版逐点相等？'),
    body: text(
      'The premise `p` or `pointwise` is work you still owe. If one implementation trims a trailing space and the other keeps it, `"id "` breaks that premise. Checking a few names cannot supply a proof for every input. The path compares pure results and says nothing about external writes.',
      '`p` 和 `pointwise` 都是调用者要交出的证明。假如一版去掉尾空格，另一版保留，`"id "` 就能推翻前提。试几个字段名也代替不了对所有输入的证明。这里的路径只比较纯函数的结果，外部写入还要单独约束。'),
  },
  choosePeer: text(
    'Choose Cubical Agda for work on type theory or topology where existing constructions in the Cubical library and interactive refinement of goals are central to the project.',
    '研究类型论或拓扑，需要复用 Cubical 库的构造，在编辑器里查看每个待填位置的目标和上下文，逐步补完证明。'),
  chooseSpore: text(
    'Choose Spore when a replaceable pure transformation is part of an application and the same team reviews both its equality proof and the Platform interface that reads or writes data.',
    '把可替换的纯转换接入应用，希望团队能在同一套语法下审查替换依据，以及负责读写数据的 Platform 接口。'),
  instructions: text(
    'Use `agda --no-libraries FunExt.agda` and `spore check FunExt.sp`. Both files define a proof, so there is no main function.',
    '运行 `agda --no-libraries FunExt.agda` 和 `spore check FunExt.sp` 检查证明。两份文件都只定义证明，没有主函数。'),
  references: [
    agdaCubical,
    [text('Agda · Interactive editing', 'Agda · 交互式编辑'), 'https://agda.readthedocs.io/en/latest/tools/emacs-mode.html'],
    [text('Cubical · Library and setup', 'Cubical · 库与安装方法'), 'https://github.com/agda/cubical'],
    [text('Spore · Paths', 'Spore · 路径'), semantics + '#s-path'],
    [text('Spore · Typed holes', 'Spore · 类型洞'), semantics + '#s-holes'],
    [text('Spore · Platform contracts', 'Spore · 平台契约'), semantics + '#s-platform'],
  ],
};
