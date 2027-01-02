import { shipping } from './shipping.mjs';

const encoder = new TextEncoder();
const decoder = new TextDecoder();
export const maxBytes = 32 * 1024;

// The checker reports UTF-8 byte spans. CodeMirror uses UTF-16 positions.
function position(bytes, offset) {
  return decoder.decode(bytes.subarray(0, offset)).length;
}

export function evaluate(module, source, execute, restrictedBytes = 0) {
  const bytes = encoder.encode(source);
  // One fresh linear memory per file, no WASI or host imports.
  const api = new WebAssembly.Instance(module, {}).exports;
  const start = api.reserve(bytes.length);
  new Uint8Array(api.memory.buffer, start, bytes.length).set(bytes);
  const address = api.evaluate_file(execute ? 1 : 0, restrictedBytes);
  const result = JSON.parse(decoder.decode(new Uint8Array(api.memory.buffer, address, api.result_length())));
  if (result.error) {
    result.error.start = position(bytes, result.error.start);
    result.error.end = position(bytes, result.error.end);
  }
  return result;
}

export function tryCode(module, { code, mode, amount, checkOnly = false }) {
  const bytes = encoder.encode(code).length;
  if (bytes > maxBytes) return { failure: 'size' };
  if (mode === 'sandbox') return { run: evaluate(module, code, !checkOnly) };

  const { program, local, full } = shipping(code, amount);
  const run = evaluate(module, program, true, bytes);
  if (run.error || run.runtimeError) return { run };
  // Do not let a rejected proof hide an observable counterexample or passing tests.
  const partial = evaluate(module, local, false);
  if (!partial.checked) return { run, partial };
  const check = evaluate(module, full, false);
  return { run, partial, check };
}
