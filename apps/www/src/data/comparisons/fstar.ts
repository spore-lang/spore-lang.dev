import { type Comparison, text } from './model';

export const fstar: Comparison = {
  slug: 'fstar',
  language: 'F*',
  version: 'F* 2026.12.20',
  portrait: 'ruler',
  evidence: 'paired',
  topic: text('Proof automation', '证明自动化'),
  shared: text(
    'Both languages can restrict a count to nonnegative integers and check that a function preserves the bound.',
    '两者都能用精化类型限定非负计数，并检查函数是否保持这个下界。'),
  difference: text(
    'F* automatically proves that adding one preserves this bound. In the tested Spore preview, the author supplies evidence when constructing the result.',
    'F* 自动证明计数加一后仍然非负。实测的 Spore 预览版要求作者在构造返回值时显式给出这份证明。'),
  examples: [
    {
      question: text('Who proves that a count stays nonnegative?', '计数加一后仍然非负，谁来证明？'),
      setup: text(
        'A count may be zero. A function taking and returning a count must establish that its result is at least zero for every allowed input. This is weaker than requiring an exact increment.',
        '计数可以为零。输入和输出都使用非负计数类型，就要求每个合法输入都得到非负结果。这个条件比“结果必须恰好多一”更弱。'),
      pair: [
        {
          language: 'F*', file: 'Seeds.fst',
          explanation: text(
            'The refinement makes `n >= 0` available when checking `n + 1 >= 0`. F* discharges the obligation in its normal verification pipeline, which can use an SMT solver. This run did not trace individual solver calls.',
            '检查 `n + 1 >= 0` 时，输入的精化条件提供了 `n >= 0`。F* 在默认验证流程中完成检查，该流程可调用 SMT 求解器。本实验没有跟踪每一步是否调用了求解器。'),
        },
        {
          language: 'Spore', file: 'CountFixed.sp',
          explanation: text(
            'The literal zero checks directly. For the variable input, `n.valid` supplies the existing bound and `Int.succ_nonneg` derives evidence for the successor. The result packages the value with this evidence.',
            '字面量零可以直接通过检查。对于变量，`n.valid` 提供已有的非负证据，`Int.succ_nonneg` 据此证明后继仍然非负。返回值同时包含数值和证据。'),
        },
      ],
    },
  ],
  observations: [
    {
      title: text('A false claim', '命题不成立'),
      body: text(
        'Change the F* body to `n - 1`. For input zero, the output is −1. F* rejects this implementation. The boundary case explains why a stronger precondition would be needed for subtraction.',
        '把 F* 函数体改为 `n - 1`。输入零时，输出是 −1。F* 拒绝这个实现。要让减一也保留非负性，就要排除零这个输入，或改变零处的行为。'),
    },
    {
      title: text('A true claim with missing evidence', '命题成立，但缺少证据'),
      body: text(
        'In `Count.sp`, the Spore body just returns `n + 1`. The checker reports `missing_evidence`. Adding the explicit construction shown above preserves the arithmetic and passes the check.',
        '在 `Count.sp` 里，Spore 函数体只返回 `n + 1`，检查器报告 `missing_evidence`。补上上面的显式构造后，数值计算保持原样，检查通过。'),
    },
  ],
  limit: text(
    'The two failures have different causes. This test covers a single lower bound. It says nothing about fixed-width overflow, solver performance or automation on arbitrary predicates.',
    '两个失败案例的原因不同。实测只覆盖一个下界条件，未考察定宽整数溢出、求解性能或一般谓词的自动化能力。'),
  choosePeer: text('For verification work with many arithmetic refinements where solver-assisted automation matters.', '需要验证大量算术精化条件，希望借助求解器自动完成常见推导。'),
  chooseSpore: text('To study the evidence behind a refinement and inspect exactly which witness a constructor receives.', '希望在源码中逐步检查精化值的构造，以及每份证据从何而来。'),
  checks: [
    ['fstar.exe Seeds.fst', 'pass', 'Verified'],
    ['spore check --json CountFixed.sp', 'pass'],
    ['fstar.exe Losing.fst', 'reject', 'Error 19'],
    ['spore check --json Count.sp', 'reject', 'missing_evidence'],
  ],
  references: [
    [text('F* · Refinements and SMT', 'F* · 精化类型与 SMT'), 'https://fstar-lang.org/tutorial/book/part1/part1_getting_off_the_ground.html'],
    [text('F* · Tested release', 'F* · 实测版本'), 'https://github.com/FStarLang/FStar/releases/tag/v2026.12.20'],
  ],
};
