import lab from './data/lab.json';

const bench = document.getElementById('spore-pillars')!;
const delivery = document.getElementById('delivery')!;
const next = document.querySelector<HTMLAnchorElement>('#next-question')!;
const undo = document.querySelector<HTMLButtonElement>('#undo-pick')!;
const copyPicks = document.querySelector<HTMLButtonElement>('#copy-picks')!;
const status = document.getElementById('draft-status')!;

function enableCopy(button: HTMLButtonElement, getText: () => string) {
  const label = button.textContent;
  let timer: number;
  button.setAttribute('aria-live', 'polite');
  button.onclick = async () => {
    const text = getText();
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = '已复制';
      clearTimeout(timer);
      timer = window.setTimeout(() => { button.textContent = label; }, 1800);
    } catch {
      const field = document.createElement('textarea');
      field.readOnly = true;
      field.value = text;
      field.setAttribute('aria-label', '请手动复制已选中的内容');
      field.onblur = () => field.remove();
      button.after(field);
      field.focus();
      field.select();
    }
  };
}

function reader(id: string, source: typeof lab.questions) {
  const root = document.getElementById(id)!;
  const article = document.createElement('article');
  article.innerHTML = source.html;
  article.querySelectorAll<HTMLAnchorElement>('a[href^="#"], a[href^="proof-goals.md"], a[href^="open-questions.md"]').forEach(link => {
    link.href = link.hash.split('-')[0] || (id === 'questions' ? '#proof-goals' : '#questions');
  });
  const settled = article.querySelector('#已定设计');
  settled?.querySelectorAll('.level3').forEach(item => {
    const term = document.createElement('dt');
    term.id = item.id.split('-')[0];
    term.textContent = item.querySelector('h3')!.textContent;
    const detail = document.createElement('dd');
    detail.append(...item.querySelectorAll('p'));
    document.getElementById('decisions')!.append(term, detail);
  });
  settled?.remove();

  const aside = document.createElement('aside');
  const nav = document.createElement('nav');
  const select = document.createElement('select');
  const title = article.querySelector('h1')!.textContent!;
  nav.setAttribute('aria-label', title);
  select.setAttribute('aria-label', title);
  select.onchange = () => { location.hash = select.value; };

  const intro = article.querySelector('p')!;
  const copy = document.createElement('button');
  copy.textContent = id === 'questions' ? '复制问题与定案' : '复制全部证明目标';
  enableCopy(copy, () => source.markdown);
  const info = document.createElement('div');
  info.className = 'lab-info';
  info.append(intro, copy);
  aside.append(nav, info);
  const topics = Array.from(article.querySelectorAll<HTMLElement>('.level2'), page => {
    const heading = page.querySelector('h2')!;
    const label = heading.textContent!;
    const key = label.split(' ')[0].toLowerCase();
    page.id = key;
    const link = document.createElement('a');
    link.href = `#${key}`;
    link.textContent = label;
    nav.append(link);
    const option = new Option(label, key);
    select.add(option);
    heading.remove();
    page.hidden = true;
    return { key, label, page, link, option };
  });
  article.replaceChildren(...topics.map(topic => topic.page));
  article.setAttribute('aria-label', title);
  root.prepend(aside, select, article);

  function show(key: string) {
    select.value = key;
    for (const topic of topics) {
      topic.page.hidden = topic.key !== key;
      if (topic.page.hidden) topic.link.removeAttribute('aria-current');
      else topic.link.setAttribute('aria-current', 'location');
    }
  }
  show(topics[0].key);
  return { root, topics, show };
}

const questions = reader('questions', lab.questions);
const goals = reader('proof-goals', lab.goals);

export function decisionLabel(id: string) {
  return document.getElementById(id)!.textContent!;
}

// Store the wording, not just A/B/C: a revised option must be chosen again.
let persistent = true;
function record(input: HTMLInputElement) {
  const storageKey = `spore-lab:${input.name}`;
  try {
    if (input.checked) localStorage.setItem(storageKey, input.value);
    else localStorage.removeItem(storageKey);
  } catch { persistent = false; }
  updateDraft();
}

for (const { page, key } of questions.topics) {
  const storageKey = `spore-lab:${key}`;
  let previous: string | null = null;
  try { previous = localStorage.getItem(storageKey); } catch { persistent = false; }
  const options = page.querySelector('ul')!;
  options.setAttribute('role', 'radiogroup');
  options.setAttribute('aria-label', page.querySelector('h3')!.textContent!);
  options.querySelectorAll('li').forEach(item => {
    item.setAttribute('role', 'presentation');
    const label = document.createElement('label');
    const description = document.createElement('span');
    description.append(...item.childNodes);
    const input = document.createElement('input');
    input.type = 'radio';
    input.name = key;
    input.value = description.textContent!;
    input.checked = input.value === previous;
    input.onchange = () => record(input);
    label.append(input, description);
    item.append(label);
  });
}

function picks() {
  return questions.topics.map(topic => ({
    topic, choice: topic.page.querySelector<HTMLInputElement>('input:checked'),
  }));
}

function updateDraft() {
  const entries = picks();
  const count = entries.filter(item => item.choice).length;
  entries.forEach(({ topic, choice }, i) => {
    const note = choice ? ` · 选 ${choice.value[0]}` : '';
    topic.link.textContent = topic.option.text = topic.label + note;
    if (!topic.page.hidden) {
      undo.disabled = !choice;
      next.hidden = i === entries.length - 1;
      if (!next.hidden) next.href = `#${entries[i + 1].topic.key}`;
    }
  });
  status.textContent = `个人选择 ${count}/${entries.length} · ${persistent ? '仅保存在本机' : '仅本页有效，请复制留存'}`;
  copyPicks.disabled = count === 0;
}

undo.onclick = () => {
  const current = questions.root.querySelector<HTMLInputElement>('.level2:not([hidden]) input:checked')!;
  current.checked = false;
  record(current);
  current.focus();
};
enableCopy(copyPicks, () => {
  const lines = picks().map(({ topic, choice }) => `- ${topic.label}：${choice?.value ?? '待定'}`);
  return `# Spore Lab 个人选择草案\n\n${lines.join('\n')}\n`;
});

export function showLab() {
  const target = document.getElementById(location.hash.slice(1));
  if (!target || !bench.contains(target)) return;
  const pane = target.closest('.lab-reading, #delivery') ?? questions.root;
  for (const view of [questions.root, delivery, goals.root]) view.hidden = view !== pane;
  if (target.classList.contains('level2')) {
    const book = pane === goals.root ? goals : questions;
    book.show(target.id);
  }
  const active = pane === questions.root ? bench : pane;
  bench.querySelectorAll<HTMLAnchorElement>('.lab-head nav a').forEach(link => {
    if (link.hash === `#${active.id}`) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
  updateDraft();
  // Native fragment scrolling also runs on initial load and repeat clicks.
  if (target !== bench && target.tagName !== 'DT') {
    target.style.scrollMarginTop = `${target.getBoundingClientRect().top - bench.getBoundingClientRect().top}px`;
  }
  target.scrollIntoView();
}

bench.querySelector('.lab-head nav a')!.setAttribute('aria-current', 'location');
updateDraft();
window.addEventListener('hashchange', showLab);
