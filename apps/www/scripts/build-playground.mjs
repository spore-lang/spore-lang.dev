import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const cwd = fileURLToPath(new URL('../playground/', import.meta.url));
const target = 'wasm32-unknown-unknown';
const run = (cmd, ...args) => execFileSync(cmd, args, { cwd, stdio: 'inherit' });

// Workers Builds does not guarantee rustup. Bootstrap only inside its ephemeral
// Linux builder, verify the official archive and never change a developer's PATH.
async function bootstrap() {
  const [arch, checksum] = {
    x64: ['x86_64', 'dd881cd289f588cae10e098b675fe77e2dc66cba7246a2ef2381f33a0f363c13'],
    arm64: ['aarch64', '62688ed6e38d7331725d3d7d6029811188350be85d74f07f6edf22929a8a9125'],
  }[process.arch];
  const response = await fetch('https://static.rust-lang.org/rustup/archive/1.29.4/' +
    arch + '-unknown-linux-gnu/rustup-init');
  const binary = Buffer.from(await response.arrayBuffer());
  if (!response.ok || createHash('sha256').update(binary).digest('hex') !== checksum) {
    throw new Error('Cannot verify rustup-init');
  }
  const dir = mkdtempSync(join(tmpdir(), 'spore-rust-'));
  try {
    const init = join(dir, 'rustup-init');
    writeFileSync(init, binary, { mode: 0o700 });
    process.env.CARGO_HOME = join(dir, 'cargo');
    process.env.RUSTUP_HOME = join(dir, 'rustup');
    process.env.PATH = process.env.CARGO_HOME + '/bin:' + process.env.PATH;
    run(init, '-y', '--no-modify-path', '--default-toolchain', 'none');
    build();
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

function build() {
  if (process.env.WORKERS_CI || process.env.GITHUB_ACTIONS) {
    process.env.RUSTUP_TOOLCHAIN = '1.95.0';
    run('rustup', 'toolchain', 'install', '1.95.0', '--profile', 'minimal', '--target', target, '--no-self-update');
  }
  process.env.CARGO_NET_GIT_FETCH_WITH_CLI ??= 'true';
  run('cargo', 'rustc', '--locked', '--release', '--target', target, '--target-dir', 'target',
    '--', '-C', 'link-arg=--max-memory=134217728', '-C', 'link-arg=-zstack-size=4194304');
}

if (process.env.WORKERS_CI && spawnSync('rustup', ['--version']).error?.code === 'ENOENT') {
  await bootstrap();
} else {
  build();
}
