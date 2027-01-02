import { rationals } from './rationals.mjs';

// Amounts are integer fen. Keep the business rule separate from the code under test.
export const initial = `fn free(n: Int) -> Bool {
    if n >= 10000 {
        false
    } else {
        n >= 9900
    }
}`;

export const solution = `fn free(n: Int) -> Bool {
    n >= 9900
}`;

export const checkout = `fn due(n: Int, ok: Bool) -> Int {
    if ok { n } else { n + 800 }
}

fn total(n: Int) -> Int {
    due(n, free(n))
}`;

export const examples = `fn test_below() -> Bool {
    total(9899) == 10699
}

fn test_above() -> Bool {
    total(9901) == 9901
}`;

export const localProofs = `fn edge() -> (total(9900) ~= 9900) {
    refl(9900)
}

fn waived(n: Int) -> (due(n, true) ~= n) {
    refl(n)
}`;

export const policy = `fn expected(n: Int) -> Int {
    if n >= 9900 { n } else { n + 800 }
}

fn policy(n: Int) -> (
    total(n) ~= expected(n)
) {
    refl(expected(n))
}`;

export function shipping(code, amount) {
  if (!Number.isSafeInteger(amount) || amount < 0) throw new RangeError('Invalid amount');
  const main = `fn main() -> Int { total(${amount}) }`;
  const program = [code, checkout, examples, main].join('\n\n');
  return {
    program,
    local: program + '\n\n' + localProofs,
    full: [program, localProofs, policy].join('\n\n'),
  };
}

// An independent starting point for the next program. No baked-in policy here.
export const sandbox = `fn postage(n: Int) -> Int {
    if n >= 9900 { 0 } else { 800 }
}

fn main() -> Int { postage(7500) }

fn test_threshold() -> Bool { postage(9900) == 0 }`;

export const sandboxPresets = {
  postage: { file: 'main.sp', code: sandbox },
  rationals: { file: 'rationals.sp', code: rationals },
};
