import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { version } from '../src/data/release.mjs';
import { evaluate, maxBytes, tryCode } from '../src/playground/engine.mjs';
import { initial, solution, sandbox, shipping } from '../src/playground/shipping.mjs';
import { rationals } from '../src/playground/rationals.mjs';

const read = path => readFileSync(new URL('../' + path, import.meta.url));
const lock = read('playground/Cargo.lock').toString();
for (const crate of ['sporec-interp', 'sporec-parser', 'sporec-typeck']) {
  assert.ok(lock.includes('name = "' + crate + '"\nversion = "' + version + '"'), 'Pin ' + crate + ' to ' + version);
}

// Exercise the exact artifact served to visitors. An accidental host import or
// stale compiler copy should fail the build, not the first person's session.
const assets = readdirSync(new URL('../dist/_astro/', import.meta.url));
const wasm = assets.filter(name => name.match(/^spore_playground-.*\.wasm$/));
assert.equal(wasm.length, 1);
const compiler = new WebAssembly.Module(read('dist/_astro/' + wasm[0]));
assert.deepEqual(WebAssembly.Module.imports(compiler), []);
const memory = new WebAssembly.Instance(compiler).exports.memory;
assert.throws(() => memory.grow(2048), RangeError);

const attempt = (code, amount = 10000) => tryCode(compiler, { mode: 'shipping', code, amount });
const original = attempt(initial);
assert.equal(original.run.output, '10800');
assert.deepEqual(original.run.tests, [
  { name: 'test_above', passed: true },
  { name: 'test_below', passed: true },
]);
assert.ok(original.partial.checked);
assert.equal(original.check.error.code, 'type_mismatch');
for (const amount of [0, 9899, 9900, 9901, 10000, 12000]) {
  const fixed = attempt(solution, amount);
  assert.equal(fixed.run.output, String(amount < 9900 ? amount + 800 : amount));
  assert.ok(fixed.run.tests.every(test => test.passed));
  assert.ok(fixed.partial.checked && fixed.check.checked);
}

const exclusive = attempt(solution.replace('>=', '>'));
assert.equal(exclusive.run.output, '10000');
assert.equal(exclusive.partial.error.code, 'type_mismatch');
assert.equal(exclusive.check, undefined);
const tooBroad = attempt(solution.replace('n >= 9900', 'true'));
assert.equal(tooBroad.run.tests.find(test => test.name === 'test_below').passed, false);
assert.equal(tooBroad.check.error.code, 'type_mismatch');
assert.equal(attempt(initial + '\nfn extra() -> Int { 0 }').run.error.code, 'exercise');
assert.equal(attempt(solution.replace('n >= 9900', '@{}')).run.error.code, 'unsolved_hole');
assert.equal(attempt('fn free(').run.error.code, 'parse_error');
const unicode = '# 免邮 🌱\n' + solution.replace('n >= 9900', '99');
const { start, end, code } = attempt(unicode).run.error;
assert.equal(code, 'type_mismatch');
assert.equal(unicode.slice(start, end), '99');
assert.equal(attempt('界'.repeat(Math.ceil(maxBytes / 3))).failure, 'size');
assert.throws(() => shipping(initial, '10000) }'), RangeError);

const own = (code, checkOnly = false) => tryCode(compiler, { mode: 'sandbox', code, checkOnly }).run;
assert.equal(own(sandbox).output, '800');
assert.equal(own(sandbox.replace('9900', '6900')).output, '0');
assert.equal(own('fn twice(n: Int) -> Int { n + n }\nfn main() -> Int { twice(17) }').output, '34');
assert.deepEqual(own('fn proof() -> (1 ~= 1) { refl(1) }', true), { checked: true });
assert.equal(own('fn proof() -> (1 ~= 2) { refl(1) }', true).error.code, 'type_mismatch');
const grow = read('public/grow.sp').toString();
assert.equal(own(grow).output, '42');
assert.equal(own(grow.replace('n + 1', 'n + 2')).error.code, 'type_mismatch');
assert.equal(evaluate(compiler, shipping(solution, 10000).full, true).output, '10000');
const ratRun = own(rationals);
assert.equal(ratRun.checked, true);
assert.equal(ratRun.output, '(5, 6)');
assert.deepEqual(ratRun.tests, [
  { name: 'test_rat_add', passed: true },
  { name: 'test_rat_inverse', passed: true },
  { name: 'test_z_inverse', passed: true },
]);
assert.equal(
  own(rationals.replace('Z { pos: x.neg, neg: x.pos }', 'Z { pos: x.pos, neg: x.neg }'), true).error.code,
  'ambiguous_argument',
);

for (const base of ['', 'zh/']) {
  const path = '/' + base + 'playground/';
  assert.ok(read('dist/' + base + 'index.html').toString().includes('href="' + path + '"'));
  assert.ok(read('dist/sitemap.xml').toString().includes(path + '</loc>'));
  const page = read('dist' + path + 'index.html').toString();
  for (const id of ['editor', 'amount', 'run', 'result-policy', 'sandbox', 'preset-postage', 'preset-rationals']) {
    assert.ok(page.includes('id="' + id + '"'), path + ' is missing ' + id);
  }
}
console.log('Checked both playgrounds and the browser compiler for Spore ' + version + '.');
