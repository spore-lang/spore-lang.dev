import { languageRepo, version as fallbackVersion } from '../src/data/release.mjs';

const SEMVER_RE = /^v?([0-9]+)\.([0-9]+)\.([0-9]+)(?:-([0-9A-Za-z-]+(?:\.[0-9A-Za-z-]+)*))?$/;
const REPO_SLUG = languageRepo.replace(/^https:\/\/github\.com\//, '');
const RELEASES_ATOM_URL = `${languageRepo}/releases.atom`;
const CACHE_TTL_SECONDS = 300;
const FETCH_TIMEOUT_MS = 4000;

/**
 * Parse a SemVer tag with an optional leading `v`.
 * @param {string} raw
 */
export function parseVersion(raw) {
  if (typeof raw !== 'string') {
    return null;
  }
  const match = SEMVER_RE.exec(raw.trim());
  if (!match) {
    return null;
  }
  const major = Number(match[1]);
  const minor = Number(match[2]);
  const patch = Number(match[3]);
  const prerelease = match[4] ?? '';
  const version = `${major}.${minor}.${patch}${prerelease ? `-${prerelease}` : ''}`;
  return { version, major, minor, patch, prerelease };
}

/**
 * Compare two parsed SemVer values (`a > b` -> positive).
 * @param {{ major: number; minor: number; patch: number; prerelease: string }} a
 * @param {{ major: number; minor: number; patch: number; prerelease: string }} b
 */
export function compareVersions(a, b) {
  if (a.major !== b.major) return a.major - b.major;
  if (a.minor !== b.minor) return a.minor - b.minor;
  if (a.patch !== b.patch) return a.patch - b.patch;
  if (!a.prerelease && !b.prerelease) return 0;
  if (!a.prerelease) return 1;
  if (!b.prerelease) return -1;

  const left = a.prerelease.split('.');
  const right = b.prerelease.split('.');
  const len = Math.max(left.length, right.length);
  for (let i = 0; i < len; i++) {
    if (i >= left.length) return -1;
    if (i >= right.length) return 1;
    const l = left[i];
    const r = right[i];
    if (l === r) continue;
    const lNum = /^[0-9]+$/.test(l);
    const rNum = /^[0-9]+$/.test(r);
    if (lNum && rNum) return Number(l) - Number(r);
    if (lNum !== rNum) return lNum ? -1 : 1;
    return l < r ? -1 : 1;
  }
  return 0;
}

/**
 * Select the highest SemVer tag from GitHub's releases.atom XML.
 * Prefers stable releases when present unless `includePrerelease` is true,
 * and falls back to the highest prerelease when no stable release exists yet.
 * @param {string} xml
 * @param {{ includePrerelease?: boolean }} [options]
 */
export function selectReleaseVersionFromAtom(xml, { includePrerelease = false } = {}) {
  if (typeof xml !== 'string' || !xml) {
    return null;
  }
  /** @type {Map<string, NonNullable<ReturnType<typeof parseVersion>>>} */
  const candidates = new Map();
  const patterns = [
    /\/releases\/tag\/(v[0-9A-Za-z.-]+)/g,
    /<id>tag:github\.com,2008:Repository\/[0-9]+\/(v[0-9A-Za-z.-]+)<\/id>/g,
  ];
  for (const re of patterns) {
    for (const match of xml.matchAll(re)) {
      const parsed = parseVersion(match[1]);
      if (parsed && !candidates.has(parsed.version)) {
        candidates.set(parsed.version, parsed);
      }
    }
  }
  if (candidates.size === 0) {
    return null;
  }
  const all = [...candidates.values()];
  const stable = all.filter((item) => !item.prerelease);
  const pool = !includePrerelease && stable.length > 0 ? stable : all;
  pool.sort(compareVersions);
  return pool[pool.length - 1].version;
}

/**
 * Resolve the target version from GitHub's Atom feed, falling back cleanly if unavailable.
 * @param {{ fetchImpl?: typeof fetch; includePrerelease?: boolean; fallback?: string }} [options]
 */
export async function resolveLatestVersion({
  fetchImpl = fetch,
  includePrerelease = false,
  fallback = fallbackVersion,
} = {}) {
  try {
    const response = await fetchImpl(RELEASES_ATOM_URL, {
      headers: {
        Accept: 'application/atom+xml, application/xml;q=0.9',
        'User-Agent': 'spore-lang.dev-installer',
      },
      signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
      cf: { cacheTtl: CACHE_TTL_SECONDS, cacheEverything: true },
    });
    if (!response.ok) {
      return fallback;
    }
    const xml = await response.text();
    return selectReleaseVersionFromAtom(xml, { includePrerelease }) ?? fallback;
  } catch {
    return fallback;
  }
}

/**
 * Render the POSIX sh bootstrap script that verifies the version string and
 * delegates to the SHA-256-pinned release installer for that tag.
 * @param {string} defaultVersion
 */
export function renderInstallerScript(defaultVersion) {
  const parsed = parseVersion(defaultVersion);
  if (!parsed) {
    throw new Error(`Invalid default Spore version: ${defaultVersion}`);
  }
  const ver = parsed.version;
  return `#!/bin/sh
set -eu

REPO='${REPO_SLUG}'
DEFAULT_VERSION='${ver}'
RAW_VERSION="\${SPORE_VERSION:-$DEFAULT_VERSION}"

case "$RAW_VERSION" in
  v*) VERSION="\${RAW_VERSION#v}" ;;
  *) VERSION="$RAW_VERSION" ;;
esac

case "$VERSION" in
  ''|*[!0-9A-Za-z.-]*|*..*|*-|*.|.*|-*)
    printf 'Invalid Spore version: %s\\n' "$RAW_VERSION" >&2
    exit 1
    ;;
esac

BASE_VER="\${VERSION%%-*}"
PRE_VER=""
case "$VERSION" in
  *-*) PRE_VER="\${VERSION#*-}" ;;
esac

MAJOR="\${BASE_VER%%.*}"
REST="\${BASE_VER#*.}"
MINOR="\${REST%%.*}"
PATCH="\${REST#*.}"

for part in "$MAJOR" "$MINOR" "$PATCH"; do
  case "$part" in
    ''|*[!0-9]*)
      printf 'Invalid Spore version: %s\\n' "$RAW_VERSION" >&2
      exit 1
      ;;
  esac
done

case "$BASE_VER" in
  "$MAJOR.$MINOR.$PATCH") ;;
  *)
    printf 'Invalid Spore version: %s\\n' "$RAW_VERSION" >&2
    exit 1
    ;;
esac

if [ -n "$PRE_VER" ]; then
  case "$PRE_VER" in
    .*|*.|*..*)
      printf 'Invalid Spore version: %s\\n' "$RAW_VERSION" >&2
      exit 1
      ;;
  esac
fi

TAG="v$VERSION"
RELEASE_INSTALLER_URL="\${SPORE_INSTALLER_URL:-https://github.com/$REPO/releases/download/$TAG/install.sh}"

TMP_DIR="$(mktemp -d)"
trap 'rm -rf "$TMP_DIR"' EXIT HUP INT TERM

INSTALLER="$TMP_DIR/install.sh"
case "$RELEASE_INSTALLER_URL" in
  file://*)
    cp "\${RELEASE_INSTALLER_URL#file://}" "$INSTALLER"
    ;;
  https://*)
    if ! command -v curl >/dev/null 2>&1; then
      printf 'Missing curl to download Spore installer\\n' >&2
      exit 1
    fi
    curl -fsSL --proto '=https' --tlsv1.2 "$RELEASE_INSTALLER_URL" -o "$INSTALLER"
    ;;
  *)
    printf 'Unsupported SPORE_INSTALLER_URL scheme: %s\\n' "$RELEASE_INSTALLER_URL" >&2
    exit 1
    ;;
esac

if [ ! -s "$INSTALLER" ]; then
  printf 'Downloaded installer for Spore %s is empty\\n' "$VERSION" >&2
  exit 1
fi

sh "$INSTALLER"
`;
}

/**
 * Handle `GET /install.sh` and `HEAD /install.sh`; returns `null` for all other routes.
 * @param {Request} request
 * @param {{ fetchImpl?: typeof fetch; fallback?: string }} [options]
 */
export async function handleInstallerRequest(
  request,
  { fetchImpl = fetch, fallback = fallbackVersion } = {},
) {
  const url = new URL(request.url);
  if (url.pathname !== '/install.sh') {
    return null;
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response('Method Not Allowed\n', {
      status: 405,
      headers: {
        Allow: 'GET, HEAD',
        'Content-Type': 'text/plain; charset=utf-8',
      },
    });
  }

  const requested = url.searchParams.get('v');
  let resolvedVersion;
  if (requested !== null) {
    const parsed = parseVersion(requested);
    if (!parsed) {
      return new Response(`Invalid Spore version: ${requested}\n`, {
        status: 400,
        headers: {
          'Content-Type': 'text/plain; charset=utf-8',
          'X-Content-Type-Options': 'nosniff',
        },
      });
    }
    resolvedVersion = parsed.version;
  } else {
    resolvedVersion = await resolveLatestVersion({
      fetchImpl,
      includePrerelease: url.searchParams.get('pre') === '1',
      fallback,
    });
  }

  const script = renderInstallerScript(resolvedVersion);
  return new Response(request.method === 'HEAD' ? null : script, {
    status: 200,
    headers: {
      'Content-Type': 'text/x-shellscript; charset=utf-8',
      'Cache-Control': `public, max-age=${CACHE_TTL_SECONDS}`,
      'X-Content-Type-Options': 'nosniff',
      'X-Spore-Version': resolvedVersion,
    },
  });
}
