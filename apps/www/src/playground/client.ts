import { editor, markError, type Mode } from './editor';
import { metrics } from './metrics';
import { runner, type Job, type Result } from './runner';
import { initial, sandboxPresets, shipping, solution } from './shipping.mjs';

type PresetId = keyof typeof sandboxPresets;
const zh = document.documentElement.lang === 'zh-CN';
const t = (cn: string, en: string) => zh ? cn : en;
const el = (id: string) => document.getElementById(id)!;
const button = (id: string) => el(id) as HTMLButtonElement;
const root = el('playground');
const panel = root.querySelector<HTMLElement>('.pg-outcome')!;
const amount = root.querySelector('select')!;
const stats = metrics(el('consent') as HTMLInputElement, el('follow-up'));
const money = (fen: number) => '¥' + (fen / 100).toFixed(2);
const status = (pass: boolean) => t(pass ? '通过' : '未通过', pass ? 'Passed' : 'Failed');
let activePreset: PresetId = 'postage';
const initialCode = (target: Mode) =>
  target === 'shipping' ? initial : sandboxPresets[activePreset].code;
let mode: Mode = 'shipping';
let job: Job;
let errorRange: { anchor: number, head: number } | undefined;
let edited = false;
let revealed = false;
let busy = false;
let manual = false;
let inserting = false;
const runLabel = el('run-label').textContent;
const engine = runner(finish);
const code = editor(el('editor'), changed, () => run(true));

function feedback(tone: string, title: string, detail = '', raw = '') {
  el('feedback').dataset.tone = tone;
  el('verdict').textContent = title;
  el('explanation').textContent = detail;
  el('message').textContent = raw;
  el('diagnostic').hidden = !raw;
  el('locate').hidden = !errorRange;
  el('next').hidden = tone !== 'success' || mode !== 'shipping';
}

function badge(id: string, pass?: boolean, text = '—') {
  const row = el('result-' + id);
  row.dataset.state = pass === undefined ? 'idle' : pass ? 'pass' : 'fail';
  row.querySelector('span')!.textContent = text;
}

function clear() {
  errorRange = undefined;
  code.view.dispatch({ effects: markError.of(null) });
  for (const id of ['total', 'freight', 'output', 'suite', 'checked']) el(id).textContent = '—';
  for (const id of ['tests', 'local', 'policy']) badge(id);
  el('difference').hidden = true;
  el('diagnostic').removeAttribute('open');
  panel.removeAttribute('data-order');
}

function pending(value: boolean) {
  busy = value;
  panel.setAttribute('aria-busy', String(value));
  button('check').disabled = value;
  button('run').disabled = value;
  el('run-label').textContent = value ? t('检查中…', 'Checking…') : runLabel;
}

// Ignore changes limited to indentation, spaces or added comments.
function modified() {
  const compact = (value: string) => value.replace(/#[^\n]*/g, '').replace(/\s+/g, '');
  return compact(code.view.state.doc.toString()) !== compact(initialCode(mode));
}

function changed() {
  engine.cancel();
  pending(false);
  clear();
  feedback('neutral', t('代码已修改', 'Code changed'), t('重新运行，查看这次的结果。', 'Run again for fresh results.'));
  if (!inserting && modified()) {
    edited = true;
    if (mode === 'shipping' && !revealed) stats.count('edit');
  }
}

function run(user: boolean, checkOnly = false) {
  if (busy) return;
  clear();
  pending(true);
  manual = user;
  job = { code: code.view.state.doc.toString(), mode, amount: Number(amount.value), checkOnly };
  feedback('neutral', user ? t('正在检查…', 'Checking…') : t('正在本机运行…', 'Running locally…'));
  engine.start(job);
}

function finish(result: Result) {
  pending(false);
  display(result);
  if (manual && window.matchMedia('(max-width: 47.99rem)').matches) {
    el('feedback').scrollIntoView({ block: 'nearest' });
  }
}

function display({ run: result, partial, check, failure }: Result) {
  if (failure || !result) {
    const reasons = {
      size: t('单个文件不能超过 32 KiB。', 'Use a file of 32 KiB or less.'),
      load: t('编译器未能加载。检查网络和 WebAssembly 支持，再试一次。', 'Check your connection and WebAssembly support, then try again.'),
      timeout: t('本次计算超过 5 秒，已停止。请简化代码再试。', 'Execution stopped after 5 seconds. Try a smaller program.'),
      trap: t('本次计算中断。请检查递归深度或缩小输入。', 'Execution stopped. Check recursion or reduce the input.'),
    };
    if (failure === 'load') stats.count('engine_error');
    feedback('error', t('没有运行结果', 'No result'), reasons[failure ?? 'trap']);
    return;
  }
  stats.count('ready');
  const { error, runtimeError, tests = [], output } = result;
  if (error) {
    const inEditor = error.start <= job.code.length;
    const title = error.code === 'exercise'
      ? t('这道题只需保留 free 函数', 'Keep only the free function here')
      : error.code === 'unsolved_hole' ? t('还有未填的类型洞', 'Unfilled hole')
      : error.code === 'parse_error' ? t('语法有误', 'Syntax error') : t('检查未通过', 'Check failed');
    let where = t('请保留 free(n: Int) -> Bool 的签名。', 'Keep the free(n: Int) -> Bool signature.');
    if (inEditor) {
      errorRange = { anchor: error.start, head: Math.min(job.code.length, error.end) };
      code.view.dispatch({ effects: markError.of(error.start) });
      const line = code.view.state.doc.lineAt(error.start).number;
      where = t('第 ' + line + ' 行', 'Line ' + line);
    }
    el('checked').textContent = status(false);
    feedback('error', title, where + ' · ' + error.message, error.code);
    return;
  }

  const testsPass = tests.every(test => test.passed);
  if (mode === 'sandbox') {
    el('output').textContent = output ?? '—';
    el('checked').textContent = status(!!result.checked);
    el('suite').textContent = job.checkOnly ? t('未运行', 'Not run') :
      tests.map(test => test.name + '  ' + status(test.passed)).join('\n') || t('没有 test_ 函数', 'No test_ functions');
    if (runtimeError) {
      feedback('error', t('执行出错', 'Execution error'), runtimeError);
    } else if (job.checkOnly) {
      feedback('success', t('类型检查通过', 'Type check passed'), t('没有运行程序或测试。', 'The program and tests were not run.'));
    } else if (!testsPass) {
      feedback('error', t('测试未通过', 'A test failed'), t('对照测试里的期望值，看看规则有没有一起改。', 'Check the expected result in the test against your rule.'));
    } else {
      feedback('success', t('程序运行成功', 'Program completed'), t('检查范围取决于你写下的类型和证明。', 'Only the properties you specify are checked.'));
      if (manual && edited && modified()) stats.customRun();
    }
    return;
  }

  if (runtimeError || output === undefined) {
    feedback('error', t('执行出错', 'Execution error'), runtimeError);
    return;
  }
  const total = Number(output);
  const delta = total - (job.amount < 9900 ? job.amount + 800 : job.amount);
  el('total').textContent = money(total);
  el('freight').textContent = money(total - job.amount);
  panel.dataset.order = delta ? 'mismatch' : 'match';
  el('difference').hidden = false;
  el('difference').textContent = !delta ? t('金额正确', 'Correct') :
    (delta > 0 ? t('多收 ', 'Over by ') : t('少收 ', 'Short by ')) + money(Math.abs(delta));
  const passed = tests.filter(test => test.passed).length;
  badge('tests', testsPass, passed + ' / ' + tests.length);
  badge('local', !!partial?.checked, partial?.checked ? '2 / 2' : status(false));
  if (check) badge('policy', !!check.checked, check.checked ? t('已证明', 'Proved') : t('未证明', 'Not proved'));
  else badge('policy', undefined, t('暂未检查', 'Not checked'));

  const independent = manual && edited && modified() && !revealed;
  if (independent) stats.count('run');
  const proofError = partial?.error ?? check?.error;
  const details = proofError ? proofError.code + '\n' + proofError.message : '';
  if (!delta && testsPass && check?.checked) {
    feedback('success', t('所有金额都符合规则', 'The rule holds for every amount'),
      t('Spore 已检查 total(n) 与独立写下的 expected(n) 对任意整数 n 都相等。', 'Spore checked that total(n) equals the independent expected(n) for every integer n.'));
    if (manual && (independent || revealed)) stats.complete(revealed);
  } else if (delta) {
    feedback('error', t('这笔订单算错了', 'This order is wrong'),
      t('应付 ', 'Expected ') + money(total - delta) + t('。看看 free 在这笔金额下返回什么。', '. Trace the branch that free takes for this subtotal.'), details);
  } else if (!testsPass) {
    const below = tests.some(test => test.name === 'test_below' && !test.passed);
    feedback('error', t('还有订单算错了', 'Another order fails'),
      below ? t('98.99 元还差 1 分，应该收运费。', '¥98.99 is one fen below the threshold. Charge shipping.') :
        t('99.01 元已经达到免邮门槛。', '¥99.01 qualifies for free shipping.'), details);
  } else if (partial?.error) {
    feedback('error', t('再看看恰好 99 元的订单', 'Check exactly ¥99'),
      t('满 99 元包括 99 元本身。', 'The threshold is inclusive.'), details);
  } else {
    feedback('neutral', t('这笔算对了，整条规则还没证明', 'This order works, but the proof is incomplete'),
      t('再试一笔别的金额，或展开整单规则，看看当前证法要求什么。', 'Try another subtotal or inspect the all-amounts proof below.'), details);
  }
}

function switchTo(next: Mode) {
  if (mode === next) return;
  engine.cancel();
  pending(false);
  code.switchTo(mode, next);
  mode = next;
  root.dataset.mode = mode;
  el('file').textContent = mode === 'shipping' ? 'shipping.sp' : sandboxPresets[activePreset].file;
  for (const id of ['shipping', 'sandbox']) el(id).setAttribute('aria-pressed', String(mode === id));
  clear();
  if (code.view.state.doc.toString() === initialCode(mode)) run(false);
  else feedback('neutral', t('保留了你的代码', 'Edits restored'), t('运行后查看结果。', 'Run again for results.'));
}

function selectPreset(next: PresetId) {
  if (!(next in sandboxPresets)) return;
  activePreset = next;
  for (const btn of root.querySelectorAll<HTMLButtonElement>('[data-preset]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.preset === activePreset));
  }
  if (mode === 'sandbox') {
    engine.cancel();
    pending(false);
    el('file').textContent = sandboxPresets[activePreset].file;
    clear();
    insert(sandboxPresets[activePreset].code);
    edited = false;
    run(false);
  }
}

function insert(value: string) {
  inserting = true;
  code.replace(value);
  inserting = false;
}

function hint(show: boolean) {
  el('hint').hidden = !show;
  el('hint-button').setAttribute('aria-expanded', String(show));
}

button('shipping').onclick = () => switchTo('shipping');
button('sandbox').onclick = () => switchTo('sandbox');
button('next').onclick = () => {
  switchTo('sandbox');
  root.scrollIntoView({ block: 'start' });
};
button('run').onclick = () => run(true);
button('check').onclick = () => run(true, true);
button('hint-button').onclick = () => hint(el('hint').hidden);
button('reveal').onclick = () => {
  revealed = true;
  hint(false);
  insert(solution);
};
button('reset').onclick = () => {
  hint(false);
  insert(initialCode(mode));
  edited = false;
  if (mode === 'shipping') amount.value = '10000';
  run(false);
};
for (const btn of root.querySelectorAll<HTMLButtonElement>('[data-preset]')) {
  btn.onclick = () => selectPreset(btn.dataset.preset as PresetId);
}
button('locate').onclick = () => {
  if (!errorRange) return;
  code.view.focus();
  code.view.dispatch({ selection: errorRange, scrollIntoView: true });
};
button('download').onclick = () => {
  const text = code.view.state.doc.toString();
  const file = mode === 'shipping' ? shipping(text, Number(amount.value)).full : text;
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([file + '\n'], { type: 'text/plain;charset=utf-8' }));
  link.download = el('file').textContent!;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  stats.count('download');
};
amount.onchange = () => {
  engine.cancel();
  pending(false);
  run(false);
};
el('install-link').addEventListener('click', () => stats.count('install'));
for (const link of root.querySelectorAll<HTMLElement>('[data-explain]')) {
  link.onclick = () => { el('about-' + link.dataset.explain).setAttribute('open', ''); };
}
const requested = new URLSearchParams(window.location.search).get('example');
if (requested && requested in sandboxPresets) {
  activePreset = requested as PresetId;
  for (const btn of root.querySelectorAll<HTMLButtonElement>('[data-preset]')) {
    btn.setAttribute('aria-pressed', String(btn.dataset.preset === activePreset));
  }
  code.switchTo('shipping', 'sandbox');
  mode = 'sandbox';
  root.dataset.mode = 'sandbox';
  el('file').textContent = sandboxPresets[activePreset].file;
  for (const id of ['shipping', 'sandbox']) el(id).setAttribute('aria-pressed', String(mode === id));
  insert(sandboxPresets[activePreset].code);
  clear();
}
if (/Mac|iPhone|iPad/.test(navigator.userAgent)) el('shortcut').textContent = '⌘ ↵';
stats.count('open');
run(false);
