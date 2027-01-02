import { tryCode } from './engine.mjs';
import url from '../../playground/target/wasm32-unknown-unknown/release/spore_playground.wasm?url';

let compiler: WebAssembly.Module | undefined;

self.onmessage = async ({ data }) => {
  if (!compiler) {
    try {
      const response = await fetch(url, { credentials: 'omit', referrerPolicy: 'no-referrer' });
      if (!response.ok) throw new Error('Compiler unavailable');
      compiler = response.headers.get('content-type')?.startsWith('application/wasm')
        ? await WebAssembly.compileStreaming(response)
        : await WebAssembly.compile(await response.arrayBuffer());
    } catch {
      self.postMessage({ failure: 'load' });
      return;
    }
  }
  self.postMessage({ running: true });
  try {
    self.postMessage(tryCode(compiler, data));
  } catch {
    self.postMessage({ failure: 'trap' });
  }
};
