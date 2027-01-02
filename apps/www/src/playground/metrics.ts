import { campaign, trackingAllowed } from './attribution';
import { dayAt, endpoint, validEvent } from './traffic.mjs';

const key = 'spore-playground-follow';
const source = campaign();
type EventName = 'open' | 'ready' | 'engine_error' | 'edit' | 'run' | 'verified' | 'guided'
  | 'custom' | 'follow' | 'return_7d' | 'download' | 'install';
type Cohort = typeof source & { day: number };

function storedCohort(): Cohort | undefined {
  try {
    const data = JSON.parse(localStorage.getItem(key) ?? 'null');
    if (data && validEvent({ ...data, event: 'follow' }, dayAt(Date.now()))) return data;
    localStorage.removeItem(key);
  } catch { /* No persistent tracking without storage. */ }
}

export function metrics(consent: HTMLInputElement, optIn: HTMLElement) {
  // Session totals have no persistent identifier. A later visit cannot be linked
  // until the reader expressly opts in after solving the task independently.
  const session = 'spore-playground-session';
  const day = dayAt(Date.now());
  const tag = [source.source, source.medium, source.campaign, day].join('.');
  let sent = new Set<EventName>();
  if (trackingAllowed) {
    try {
      const previous = JSON.parse(sessionStorage.getItem(session) ?? 'null');
      if (previous?.tag === tag && Array.isArray(previous.events)) sent = new Set(previous.events);
      consent.checked = !!storedCohort();
      optIn.hidden = !consent.checked;
    } catch { /* Fall back to one count per page. */ }
  }

  function count(event: EventName, cohort: Cohort = { ...source, day }) {
    if (!trackingAllowed || sent.has(event)) return;
    sent.add(event);
    try {
      sessionStorage.setItem(session, JSON.stringify({ tag, events: [...sent] }));
    } catch { /* Do not block execution. */ }
    void fetch(endpoint, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event, ...cohort }), credentials: 'omit',
      referrerPolicy: 'no-referrer', keepalive: true,
    }).catch(() => {});
  }

  consent.addEventListener('change', () => {
    try {
      if (consent.checked) {
        const cohort = { ...source, day: dayAt(Date.now()) };
        localStorage.setItem(key, JSON.stringify(cohort));
        count('follow', cohort);
      } else {
        localStorage.removeItem(key);
      }
    } catch { consent.checked = false; }
  });

  function complete(guided: boolean) {
    if (!sent.has('verified') && !sent.has('guided')) count(guided ? 'guided' : 'verified');
    if (sent.has('verified') && trackingAllowed) optIn.hidden = false;
  }

  function customRun() {
    count('custom');
    if (!trackingAllowed || !consent.checked) return;
    const cohort = storedCohort();
    if (cohort && dayAt(Date.now()) > cohort.day) {
      count('return_7d', cohort);
      try { localStorage.removeItem(key); } catch { /* Best effort. */ }
      consent.checked = false;
      optIn.hidden = true;
    }
  }

  return { count, complete, customRun };
}
