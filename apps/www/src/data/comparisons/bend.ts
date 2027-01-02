import { languageRepo } from '../release.mjs';
import { type Comparison, type Reference, semantics, text } from './model';

const bendDocs = 'https://github.com/bendlang/bend/blob/v2.0.41/guide/';
const guide = bendDocs + 'GUIDE.md';
const sporeSource = languageRepo + '/blob/v0.0.1-alpha.6/';

export const bendParallel: Reference = [
  text('Bend 2 · Parallel calls on CPU and GPU', 'Bend 2 · CPU 与 GPU 上的并行调用'),
  guide + '#parallelism',
];

export const bendGPU: Reference = [
  text('Bend 2 · GPU work distribution', 'Bend 2 · GPU 如何分配工作'),
  bendDocs + 'SHADERS.md#the-machine',
];

export const sporeChunks: Reference = [
  text('Spore alpha.6 · Independent byte chunks', 'Spore alpha.6 · 独立字节块的并行条件'),
  sporeSource + 'examples/applications.md#map-independent-byte-chunks',
];

export const bend: Comparison = {
  slug: 'bend',
  language: 'Bend',
  portrait: 'etch',
  topic: text('Parallel computing', '并行计算'),
  shared: text(
    'Both languages can run independent parts of a pure computation in parallel. Both support dependent types, so you can also prove that a rewrite preserves the result.',
    '两者都能让纯计算中互不依赖的部分并行执行，也都支持依值类型，可以证明改写前后的结果一致。'),
  difference: text(
    'Bend 2 gives you syntax for splitting work, joining results and sending a call to the GPU. Spore’s `List.parallel_map` specifies the same ordered result as `map`. Its runtime can distribute eligible byte chunks across CPU workers.',
    'Bend 2 让你在代码里决定哪里分叉、哪里合并、哪次调用交给 GPU。Spore 的 `List.parallel_map` 约定结果和顺序版 `map` 一致，运行时决定是否把符合条件的字节块分给多个 CPU 线程。'),
  examples: [
    {
      illustration: 'tile-split',
      question: text('How should you split an image across cores?', '一张图交给多个核心，怎么拆？'),
      setup: text(
        'Invert a grayscale image by replacing each pixel `p` with `255 − p`. Each tile can start without waiting for its neighbors. Suppose eight tiles take equal work. Try two ways of joining the results in Bend.',
        '给图片反色，只要把每个像素的灰度 `p` 换成 `255 − p`，各块都能独立处理。假设 8 个图块工作量相同。换一种拆法，看看 Bend 要分几轮才能拼好。'),
      pair: [
        {
          language: 'Bend',
          file: 'tiles.bend', excerpt: [3, 19], highlight: 18,
          explanation: text(
            'Here the caller supplies `U32` values in the range 0–255. Bend variables are affine by default. Here each branch uses its own input once. The highlighted line forks the calls. Building the `Join` node requires both results. Bend 2 assigns each task once, so a worker that finishes early cannot take half of a busy neighbor’s task.',
            '这里约定输入的 `U32` 在 0 到 255 之间。Bend 的变量默认最多用一次，两边各用自己的输入。高亮行标出可以并行的两次调用，拼回 `Join` 节点要等两边都算完。Bend 2 的调度器不会重新分派已分出的任务，先算完的一边没法替另一边分担。'),
          execution: text(
            'Bend 1 emphasized automatic parallelism. In Bend 2 you mark the parallel calls. In a native build `invert(img)` uses the CPU and `invert!(img)` requests the GPU, falling back to the CPU if unavailable. JavaScript runs both sequentially.',
            '早期的 Bend 1 主打自动并行。这里用的 Bend 2 由你标出并行调用。原生版中，`invert(img)` 走 CPU，`invert!(img)` 请求 GPU，没有 GPU 时回到 CPU。JavaScript 后端会顺序执行。'),
        },
        {
          language: 'Spore',
          file: 'Tiles.sp', excerpt: [1, 15], highlight: 14,
          explanation: text(
            '`Byte` already limits a pixel to 0–255. Supply a flat list of tiles and a pure `paint` function. Even if the last tile finishes first, it stays last in the output. A callback that writes to a file fails the purity check.',
            '`Byte` 本身就把灰度限制在 0 到 255。把图块排成列表，给每块应用同一个纯函数 `paint`。即使最后一块先算完，它仍排在最后。要是在 `paint` 里写文件，就过不了纯度检查。'),
          execution: text(
            'The eight one-byte tiles in the download run sequentially. In Spore alpha.6 a direct native call with a compiled, capture-free byte-chunk function needs 2–128 chunks totaling at least 64 KiB to be eligible for parallel execution.',
            '示例里的 8 个单字节块会顺序执行。Spore alpha.6 原生版要求直接传入已编译、不捕获外部变量的字节块处理函数。输入有 2 到 128 块、合计至少 64 KiB，才可能并行。'),
        },
      ],
    },
    {
      question: text('Would you catch two tiles in the wrong order?', '如果左右两块拼反了，能发现吗？'),
      setup: text(
        'Keep a sequential reference, `serial`. The requirement `same` rules out a rewrite that swaps two different tiles. But both versions share `paint`. If it leaves every pixel alone, they still agree. The separate check `black` catches that mistake by requiring black to turn white.',
        '留一份顺序实现 `serial`。`same` 要求两版结果一致，能排除把两块不同的图拼反的改写。可两版共用 `paint`，如果它原样返回像素，两版仍然一致。再用 `black` 单独要求黑色变白，才能发现这个错误。'),
      pair: [
        {
          language: 'Bend',
          file: 'tiles.bend', excerpt: [28, 33], highlight: 30,
          explanation: text(
            'The first `law` covers every tile tree. Its proof in `def same` follows the two branches recursively. The second law checks a single pixel, `0`.',
            '第一条 `law` 对任意图块树成立，配套的 `def same` 沿左右分支递归证明。第二条只检查灰度为 `0` 的像素。'),
        },
        {
          language: 'Spore',
          file: 'Tiles.sp', excerpt: [21, 27], highlight: 21,
          explanation: text(
            'The source definition of `parallel_map` unfolds to `map`, so a constant path `~~` connects the functions. The second signature uses `~=` for one pixel. These claims concern source results. They do not verify a scheduler or predict a speedup.',
            '`parallel_map` 的源码定义展开就是 `map`，所以可以用常值路径证明两个函数相等。第二个签名用 `~=` 检查一个像素。证明覆盖源码表达的结果，调度器的实现和提速幅度都不在其中。'),
        },
      ],
    },
  ],
  design: {
    title: text('What if the time goes into downloading images?', '如果时间都花在下载图片上呢？'),
    body: text(
      'Start the second download while waiting for the first. Bend coordinates concurrent work with `IO.fork` and `IO.join`. Spore combines tasks with `Task.all` and accesses the network through a Platform. This lets the waits overlap. Once the image arrives, using multiple cores on it requires independent pieces of computation.',
      '等第一张图下载时，可以先发出第二个请求。Bend 用 `IO.fork` 和 `IO.join` 组织并发。Spore 用 `Task.all` 组合任务，通过 Platform 访问网络。这样能让两个请求的等待时间重叠。图片到手后，要让多个核心一起处理同一张图，得找到能独立计算的部分。'),
  },
  choosePeer: text(
    'Choose Bend to control task size and CPU or GPU placement in a renderer or particle simulation. Give the GPU many similar batches, each with enough arithmetic to do. If one corner of a scene contains most of the geometry, try splitting by estimated work instead of area.',
    '做分块渲染、粒子模拟，想自己决定任务大小和 CPU、GPU 分工时，优先看 Bend。适合交给 GPU 的是大量工作相似、每块都有足够计算量的任务。若场景的几何细节集中在一角，按面积平分就可能失衡，值得改按工作量切块。'),
  chooseSpore: text(
    'For a pipeline that transforms independent byte blocks, preserves their order and writes a file, Spore lets you state the relationship to a reference implementation in a function signature and isolate the file write behind a Platform. The same rule applies even when the runtime chooses a sequential loop.',
    '做批量图像转换、清洗定长记录，关心每块怎么变、顺序能否保留、谁可以写文件时，优先看 Spore。把输出应满足的关系写进函数签名，用顺序版约束纯转换，把写文件留给 Platform。即使运行时选择顺序执行，规则仍然适用。'),
  instructions: text(
    'Use Bend 2.0.41 with `bend tiles.bend --verdict` to check the laws. Use `spore check Tiles.sp` and `spore run Tiles.sp` to check the Spore proof and see the inverted tiles.',
    '用 Bend 2.0.41 运行 `bend tiles.bend --verdict` 检查定律。运行 `spore check Tiles.sp` 和 `spore run Tiles.sp` 检查证明并查看反色结果。'),
  references: [
    bendParallel,
    bendGPU,
    [text('Bend 2 · Affine variables', 'Bend 2 · 仿射变量'), guide + '#types-and-functions'],
    [text('Bend 2 · I/O and concurrency', 'Bend 2 · 输入输出与并发'), guide + '#io-and-concurrency'],
    [text('Bend 2 · Laws and proofs', 'Bend 2 · 定律与证明'), guide + '#laws-and-proofs'],
    [text('Bend 1 · Automatic parallelism', 'Bend 1 · 自动并行'), 'https://github.com/HigherOrderCO/Bend1'],
    sporeChunks,
    [text('Spore · Definition of parallel_map', 'Spore · parallel_map 的定义'), sporeSource + 'stdlib/builtin.sp#L787-L793'],
    [text('Spore · Tasks and the host', 'Spore · 任务与宿主'), semantics + '#s-task'],
    [text('Spore · Cubical paths', 'Spore · 立方路径'), semantics + '#s-path'],
  ],
};
