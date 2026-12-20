import { features, implementation, spec } from './data/architecture';
import { decisionLabel } from './lab';

const friends = document.getElementById('friends')!;
const choices = document.getElementById('choices')!;
friends.innerHTML = features.map(feature => `
  <button>
    <img src="./friends/${feature.name.toLowerCase()}.webp" width="544" height="544" alt="" />
    <span>${feature.name} · ${feature.friend}</span>
    <strong>${feature.label}</strong>
  </button>`).join('');

export function showFriend(index: number) {
  const feature = features[index];
  const discussion = document.querySelector<HTMLAnchorElement>('#friend-decision')!;
  discussion.href = `#${feature.decision}`;
  discussion.textContent = `查看 ${decisionLabel(feature.decision)}`;
  friends.querySelectorAll('button').forEach((button, i) => button.setAttribute('aria-pressed', String(index === i)));
  document.getElementById('experiment-question')!.textContent = feature.question;
  const [before, after] = feature.code.split('$');
  choices.replaceChildren();
  const buttons = feature.choices.map((value, i) => {
    const button = document.createElement('button');
    button.textContent = value;
    button.addEventListener('click', () => choose(i));
    choices.append(button);
    return button;
  });
  function choose(i: number) {
    buttons.forEach((button, j) => button.setAttribute('aria-pressed', String(i === j)));
    const mark = document.createElement('mark');
    mark.textContent = feature.choices[i];
    document.getElementById('letter')!.replaceChildren(before, mark, after);
    document.getElementById('answer')!.textContent = feature.answers[i];
  }
  choose(0);
}

friends.querySelectorAll('button').forEach((button, i) => button.addEventListener('click', () => showFriend(i)));
showFriend(0);

const excerpts = [
  {
    module: 'builtin', title: '把值和证据放在一起', lines: '298-L305',
    code: `pub type@<u, v> Refined[A: Type@<u>, P: A -> Type@<v>] {
    pub field value: A;
    pub erased field valid: P(value);

    refines value;
}`,
    note: 'Refined 的 value 是原始值，valid 证明它满足条件 P。需要 A 时可以取出 value；反过来，只有补得出证据，才能把 A 当作精化值。',
  },
  {
    module: 'os', title: '一个字节能放多大的整数？', lines: '7-L11',
    code: `pub static Byte = Int when byte_range(self);

fn byte_range(value: Int) -> Bool {
    if value >= 0, value < 256 { true } else { false }
}`,
    note: 'os.Byte 把每个字节限制在 0 到 255 之间。os.Path 保存路径的字节序列，构造它并不访问文件，也不保证文件存在。这里的 Path 和表示相等的路径类型不同。',
  },
  {
    module: 'task', title: '纯函数怎样描述持续交互？', lines: '266-L270',
    code: `pub type@<u, v, w> Machine[S: Type@<u>, Event: Type@<v>, Command: Type@<w>] {
    pub field initial: S;
    pub field update: (S, Event) -> (: S, : List[Command]);`,
    note: 'Machine 从 initial 开始。每来一个事件，update 只计算下一个状态和待执行的命令。它可以单独测试；持续等待事件和执行命令的循环由 run_machine 驱动。',
  },
];

const modules = document.getElementById('modules')!;
modules.innerHTML = excerpts.map(item => `<button><code>${item.module}.sp</code>${item.title}</button>`).join('');
const moduleButtons = modules.querySelectorAll('button');
function showModule(index: number) {
  const item = excerpts[index];
  moduleButtons.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  const link = document.querySelector<HTMLAnchorElement>('#library-source')!;
  link.href = `${implementation}/stdlib/${item.module}.sp#L${item.lines}`;
  link.textContent = `stdlib/${item.module}.sp · 查看完整定义`;
  document.getElementById('library-code')!.textContent = item.code;
  document.getElementById('library-note')!.textContent = item.note;
}
moduleButtons.forEach((button, i) => button.addEventListener('click', () => showModule(i)));
showModule(0);

const cases = `${spec}/spec/conformance/cases`;
document.getElementById('evidence')!.innerHTML = `
  <details open>
    <summary>语法与结构</summary>
    <p><code>static anonymous: Int = @{};</code> 可以作为草稿解析。即使知道这里需要整数，也不能把空缺当作整数运行。</p>
    <a href="${cases}/syntax/accept/explicit-holes.sp">查看显式洞案例</a>
  </details>
  <details>
    <summary>静态判断</summary>
    <p>先构造元组 <code>(Int.is_nonzero(d), n % d == 0)</code> 会直接求值两个分量。第二项没有得到 d 非零的证据，预期拒绝。</p>
    <a href="${cases}/static/reject/tuple-unguarded-division.sp">查看拒绝案例</a>
  </details>
  <details>
    <summary>动态结果</summary>
    <p>给 <code>divide_or(7, 0, 42)</code> 传入零作除数时，应当返回备用值 42。套件将该预期与实现观察逐项比较。</p>
    <a href="${cases}/dynamic/ok/integer-division.toml">查看预期结果</a>
  </details>`;

document.getElementById('proof-links')!.innerHTML = `
  <a href="${spec}/spec/rules.toml">规则清单</a>
  <a href="${spec}/proofs/README.md">Agda 模型</a>
  <a href="#proof-goals">证明目标</a>
  <a href="#delivery">实现进度</a>`;
