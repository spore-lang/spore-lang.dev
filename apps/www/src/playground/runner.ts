import type { Mode } from './editor';

export interface FileResult {
  error?: { code: string, message: string, start: number, end: number };
  runtimeError?: string;
  checked?: boolean;
  tests?: { name: string, passed: boolean }[];
  output?: string;
}

export interface Result {
  run?: FileResult;
  partial?: FileResult;
  check?: FileResult;
  failure?: 'size' | 'load' | 'timeout' | 'trap';
}

export type Job = { mode: Mode, code: string, amount: number, checkOnly: boolean };

// Keep the compiled module warm. Each evaluation gets fresh memory and no host capabilities.
// Terminate, rather than just ignoring, work superseded by a new edit.
export function runner(complete: (result: Result) => void) {
  let worker: Worker | undefined;
  let timer: number | undefined;

  function stop() {
    worker?.terminate();
    worker = undefined;
    window.clearTimeout(timer);
    timer = undefined;
  }

  function fail(reason: Result['failure']) {
    stop();
    complete({ failure: reason });
  }

  function start(job: Job) {
    if (timer !== undefined) stop();
    try {
      worker ??= new Worker(new URL('./compiler.worker.ts', import.meta.url), { type: 'module' });
      const current = worker;
      timer = window.setTimeout(() => fail('load'), 30000);
      current.onmessage = ({ data }) => {
        if (current !== worker) return;
        window.clearTimeout(timer);
        timer = undefined;
        if (data.running) {
          timer = window.setTimeout(() => fail('timeout'), 5000);
        } else {
          complete(data);
        }
      };
      current.onerror = () => { if (current === worker) fail('load'); };
      current.postMessage(job);
    } catch { fail('load'); }
  }

  return { start, cancel: () => { if (timer !== undefined) stop(); } };
}
