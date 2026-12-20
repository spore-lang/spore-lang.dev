import './styles/tokens.css';
import './styles/main.css';
import './styles/guide.css';
import './styles/lab.css';
import './styles/responsive.css';
import { decisionLabel, showLab } from './lab';
import { showFriend } from './guide';
import { features, spec, stages } from './data/architecture';

const rail = document.querySelector<HTMLElement>('.stage-rail')!;
const strip = document.querySelector<HTMLElement>('.pillar-strip')!;
const bench = document.getElementById('workbench')!;
const code = document.getElementById('code')!;
const copy = document.getElementById('copy-specimen')!;
const callouts = document.getElementById('callouts')!;
const explanation = document.getElementById('explanation')!;
const icons: Record<string, string> = {
  syntax: 'M5 3h10l4 4v14H5z M14 3v5h5 M9 12h6 M9 16h6',
  purity: 'M12 3v18 M3 7h18 M7 7l-4 8h8z M17 7l-4 8h8z',
  refinement: 'M3 19C3 8 9 4 21 3c-1 12-5 18-16 16 M3 21l10-10',
  paths: 'M5 15Q12 -3 19 15 M7 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0 M21 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  task: 'M6 3l14 9-14 9z',
  verification: 'M12 2l8 3v6q0 7-8 11-8-4-8-11V5z M8 11l3 3 5-5',
};
let stage = stages[2];
let selected = '';
let copyTimer: number;

function escapeHtml(text: string) {
  return text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

rail.innerHTML = stages.map((item, i) => `
  <button id="tab-${item.id}" class="stage-card" role="tab" aria-controls="workbench">
    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[item.id]}"/></svg>
    <span class="stage-num">0${i + 1}</span>
    <strong>${item.name}</strong>
    <span class="stage-meta">${escapeHtml(item.meta)}</span>
  </button>`).join('');
const tabs = rail.querySelectorAll('button');
strip.innerHTML = features.map(feature => `
  <button>
    <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
      <path fill="currentColor" d="M11 16C4 16 2 11 2 6c7 0 10 4 9 10ZM13 12C12 5 16 2 22 2c0 7-3 10-9 10Z"/>
      <path fill="none" stroke="currentColor" stroke-width="1.8" d="M12 22q-2-6 2-12"/>
    </svg>
    <b>${feature.name[0]}</b>${feature.label}
  </button>`).join('');
const shortcuts = strip.querySelectorAll('button');

function highlight(source: string, tokens: string[]) {
  const marked = tokens.map(token => token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  const pattern = new RegExp(['#[^\\n]*', ...marked, '\\b[A-Za-z_]\\w*\\b'].join('|'), 'g');
  let html = '';
  let start = 0;
  for (const match of source.matchAll(pattern)) {
    const word = match[0];
    html += escapeHtml(source.slice(start, match.index));
    if (tokens.includes(word)) {
      html += `<button class="token">${escapeHtml(word)}</button>`;
    } else if (word.startsWith('#')) {
      html += `<span class="comment">${escapeHtml(word)}</span>`;
    } else if (/^(fn|type|static|as|pub|field|let|if|else|import|erased|when)$/.test(word)) {
      html += `<span class="keyword">${word}</span>`;
    } else {
      html += /^[A-Z]/.test(word) ? `<span class="type">${word}</span>` : word;
    }
    start = match.index + word.length;
  }
  return html + escapeHtml(source.slice(start));
}

function explain(token: string) {
  selected = token;
  bench.querySelectorAll<HTMLButtonElement>('.token, #callouts button').forEach(button => {
    button.setAttribute('aria-pressed', String(button.textContent === selected));
  });
  shortcuts.forEach((button, i) => {
    const feature = features[i];
    button.setAttribute('aria-pressed', String(stage.id === feature.stage && selected === feature.token));
  });
  explanation.textContent = stage.tokens[selected] ?? '';
}

function ruleLink(id: string) {
  const chapter = id.startsWith('G-') ? 'syntax' : 'semantics';
  return `${spec}/spec/${chapter}.md#${id.toLowerCase()}`;
}

function render(token = '') {
  tabs.forEach((button, i) => {
    const active = stage === stages[i];
    button.setAttribute('aria-selected', String(active));
    button.tabIndex = active ? 0 : -1;
  });
  bench.setAttribute('aria-labelledby', `tab-${stage.id}`);
  document.getElementById('rule-list')!.innerHTML = stage.rules.map(rule => `
    <article class="rule-card">
      <h3><a href="${ruleLink(rule.id)}">${rule.id}</a><span class="${rule.status}">${rule.status}</span></h3>
      <p>${escapeHtml(rule.summary)}</p>
      <dl><dt>适用范围</dt><dd>${escapeHtml(rule.boundary)}</dd>
          <dt>规则要求</dt><dd>${escapeHtml(rule.guarantee)}</dd></dl>
    </article>`).join('');

  const source = stage.code;
  const tokens = Object.keys(stage.tokens);
  document.getElementById('specimen-title')!.textContent = stage.title;
  copy.textContent = '复制源码';
  code.innerHTML = highlight(source, tokens);
  document.querySelector('.code-gutter')!.textContent = source.split('\n').map((_, i) => i + 1).join('\n');
  document.querySelector('.specimen-body')!.scrollTo(0, 0);
  callouts.innerHTML = '<span>查看释义</span>' + tokens.map(word => `<button>${escapeHtml(word)}</button>`).join('');
  explain(token);

  document.getElementById('question')!.textContent = stage.question;
  document.getElementById('answer-summary')!.textContent = stage.answer;
  document.getElementById('sources')!.innerHTML = `
    <a href="${spec}/spec/conformance/cases/${stage.example}.sp"><code>${stage.example.split('/').pop()}.sp</code>相关案例，示例有节选或改写</a>
    <a href="${spec}/proofs/${stage.proof}.agda"><code>${stage.proof}.agda</code>${stage.theorem}</a>
    <a href="#${stage.decision}">设计决定：${decisionLabel(stage.decision)}</a>`;
}

function selectStage(index: number) {
  stage = stages[index];
  render();
  tabs[index].focus({ preventScroll: true });
}

tabs.forEach((button, i) => {
  button.addEventListener('click', () => selectStage(i));
  button.addEventListener('keydown', event => {
    const n = tabs.length;
    const destination: Record<string, number> = {
      ArrowLeft: (i + n - 1) % n, ArrowRight: (i + 1) % n, Home: 0, End: n - 1,
    };
    if (event.key in destination) {
      event.preventDefault();
      selectStage(destination[event.key]);
    }
  });
});

shortcuts.forEach((button, i) => button.addEventListener('click', () => {
  const feature = features[i];
  stage = stages.find(item => item.id === feature.stage)!;
  render(feature.token);
  showFriend(i);
  if (explanation.getBoundingClientRect().bottom > innerHeight) bench.scrollIntoView();
}));

bench.addEventListener('click', event => {
  const button = (event.target as Element).closest<HTMLButtonElement>('.token, #callouts button');
  if (!button) return;
  explain(button.textContent === selected ? '' : button.textContent!);
  if (selected) explanation.scrollIntoView({ block: 'nearest' });
});

copy.addEventListener('click', async () => {
  const source = code.textContent!;
  try {
    await navigator.clipboard.writeText(source);
    if (code.textContent === source) copy.textContent = '已复制';
  } catch {
    copy.textContent = '请手动复制';
    window.getSelection()?.selectAllChildren(code);
  }
  clearTimeout(copyTimer);
  copyTimer = window.setTimeout(() => { copy.textContent = '复制源码'; }, 1800);
});

const nav = Array.from(document.querySelectorAll<HTMLAnchorElement>('.topnav a'));
const sections = nav.map(link => document.querySelector(link.hash)!);
function updateNav() {
  const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  let index = 0;
  sections.forEach((section, i) => {
    if (bottom || section.getBoundingClientRect().top <= 145) index = i;
  });
  if (!nav[index].hasAttribute('aria-current')) {
    nav.forEach(link => link.removeAttribute('aria-current'));
    nav[index].setAttribute('aria-current', 'location');
  }
}
window.addEventListener('scroll', updateNav, { passive: true });
window.addEventListener('resize', updateNav);
render();
showLab();
updateNav();
