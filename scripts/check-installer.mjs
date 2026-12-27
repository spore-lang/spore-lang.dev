import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { version as fallbackVersion } from '../apps/www/src/data/release.mjs';
import {
  compareVersions,
  handleInstallerRequest,
  parseVersion,
  renderInstallerScript,
  selectReleaseVersionFromAtom,
} from '../apps/www/worker/installer.mjs';

const prereleaseAtom = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <entry>
    <id>tag:github.com,2008:Repository/1196176463/v0.0.1-alpha.2</id>
    <link rel="alternate" type="text/html" href="https://github.com/spore-lang/spore/releases/tag/v0.0.1-alpha.2"/>
  </entry>
  <entry>
    <id>tag:github.com,2008:Repository/1196176463/v0.0.1-alpha.10</id>
    <link rel="alternate" type="text/html" href="https://github.com/spore-lang/spore/releases/tag/v0.0.1-alpha.10"/>
  </entry>
</feed>`;

assert.equal(selectReleaseVersionFromAtom(prereleaseAtom), '0.0.1-alpha.10');

const mixedAtom = `<?xml version="1.0" encoding="UTF-8"?>
<feed xmlns="http://www.w3.org/2005/Atom">
  <entry><link rel="alternate" href="https://github.com/spore-lang/spore/releases/tag/v0.2.0-alpha.1"/></entry>
  <entry><link rel="alternate" href="https://github.com/spore-lang/spore/releases/tag/v0.1.0"/></entry>
  <entry><link rel="alternate" href="https://github.com/spore-lang/spore/releases/tag/v0.0.1-alpha.3"/></entry>
</feed>`;

assert.equal(selectReleaseVersionFromAtom(mixedAtom), '0.1.0');
assert.equal(selectReleaseVersionFromAtom(mixedAtom, { includePrerelease: true }), '0.2.0-alpha.1');
assert.equal(selectReleaseVersionFromAtom('<feed/>'), null);
assert.ok(compareVersions(parseVersion('v0.1.0'), parseVersion('0.1.0-rc.1')) > 0);
assert.equal(parseVersion('0.0.1;rm -rf /'), null);

const mockAtomFetch = async () => new Response(prereleaseAtom, { status: 200 });
const failingFetch = async () => {
  throw new Error('network down');
};

{
  const passThrough = await handleInstallerRequest(new Request('https://spore-lang.dev/zh/'));
  assert.equal(passThrough, null);

  const methodNotAllowed = await handleInstallerRequest(
    new Request('https://spore-lang.dev/install.sh', { method: 'POST' }),
  );
  assert.equal(methodNotAllowed.status, 405);
  assert.equal(methodNotAllowed.headers.get('Allow'), 'GET, HEAD');

  const badQuery = await handleInstallerRequest(
    new Request('https://spore-lang.dev/install.sh?v=../bad'),
  );
  assert.equal(badQuery.status, 400);

  const badCmd = await handleInstallerRequest(
    new Request('https://spore-lang.dev/install.sh?v=0.0.1;rm'),
  );
  assert.equal(badCmd.status, 400);

  const pinned = await handleInstallerRequest(
    new Request('https://spore-lang.dev/install.sh?v=v0.0.1-alpha.2'),
    { fetchImpl: failingFetch },
  );
  assert.equal(pinned.status, 200);
  assert.equal(pinned.headers.get('X-Spore-Version'), '0.0.1-alpha.2');
  const pinnedBody = await pinned.text();
  assert.ok(pinnedBody.includes("DEFAULT_VERSION='0.0.1-alpha.2'"));

  const latest = await handleInstallerRequest(new Request('https://spore-lang.dev/install.sh'), {
    fetchImpl: mockAtomFetch,
  });
  assert.equal(latest.status, 200);
  assert.equal(latest.headers.get('Content-Type'), 'text/x-shellscript; charset=utf-8');
  assert.equal(latest.headers.get('X-Content-Type-Options'), 'nosniff');
  assert.equal(latest.headers.get('X-Spore-Version'), '0.0.1-alpha.10');
  const latestBody = await latest.text();
  assert.ok(latestBody.includes("DEFAULT_VERSION='0.0.1-alpha.10'"));

  const head = await handleInstallerRequest(
    new Request('https://spore-lang.dev/install.sh', { method: 'HEAD' }),
    { fetchImpl: mockAtomFetch },
  );
  assert.equal(head.status, 200);
  assert.equal(head.headers.get('X-Spore-Version'), '0.0.1-alpha.10');
  assert.equal(await head.text(), '');

  const fallback = await handleInstallerRequest(new Request('https://spore-lang.dev/install.sh'), {
    fetchImpl: failingFetch,
  });
  assert.equal(fallback.status, 200);
  assert.equal(fallback.headers.get('X-Spore-Version'), fallbackVersion);
}

// Validate shell syntax and offline execution of the rendered bootstrapper.
{
  const tempRoot = mkdtempSync(join(tmpdir(), 'spore-installer-test-'));
  try {
    const scriptPath = join(tempRoot, 'bootstrap.sh');
    const mockReleasePath = join(tempRoot, 'release-install.sh');
    const markerPath = join(tempRoot, 'ran.txt');
    const installDir = join(tempRoot, 'bin');

    const rendered = renderInstallerScript(fallbackVersion);
    writeFileSync(scriptPath, rendered, 'utf8');
    writeFileSync(
      mockReleasePath,
      `#!/bin/sh\nset -eu\nprintf '%s\\n' "$SPORE_INSTALL_DIR" > '${markerPath}'\n`,
      'utf8',
    );

    execFileSync('sh', ['-n', scriptPath]);
    execFileSync('sh', [scriptPath], {
      env: {
        ...process.env,
        SPORE_INSTALLER_URL: 'file://' + mockReleasePath,
        SPORE_INSTALL_DIR: installDir,
      },
    });
    assert.equal(readFileSync(markerPath, 'utf8').trim(), installDir);

    assert.throws(
      () =>
        execFileSync('sh', [scriptPath], {
          env: {
            ...process.env,
            SPORE_VERSION: '../bad',
            SPORE_INSTALLER_URL: 'file://' + mockReleasePath,
          },
          stdio: 'pipe',
        }),
      /Command failed/,
    );
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
}
