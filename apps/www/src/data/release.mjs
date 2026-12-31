export const site = 'https://spore-lang.dev';
export const languageRepo = 'https://github.com/spore-lang/spore';

// Pin the fallback version, Python package, examples and agent instructions to the same preview.
export const version = '0.0.1-alpha.5';
export const packageVersion = '0.0.1a5';
export const release = languageRepo + '/releases/tag/v' + version;
const assets = languageRepo + '/releases/download/v' + version + '/';
export const installer = site + '/install.sh';
export const releaseInstaller = assets + 'install.sh';
export const uv = 'uv tool install --python 3.13 spore-lang==' + packageVersion;
export const shell = 'curl -fsSL ' + installer + ' | sh';
export const pinnedShell = "curl -fsSL '" + installer + '?v=' + version + "' | sh";
export const archives = [
  ['macOS · Apple Silicon', 'aarch64-apple-darwin'],
  ['Linux · x86_64', 'x86_64-unknown-linux-musl'],
  ['Linux · ARM64', 'aarch64-unknown-linux-musl'],
].map(([name, target]) => ({ name, href: assets + 'spore-' + version + '-' + target + '.tar.gz' }));

const raw = 'https://raw.githubusercontent.com/spore-lang/spore/v' + version;
const skill = raw + '/skills/spore/';
export const example = raw + '/examples/grow.sp';

/** @param {import('./homepage-content').HomepageLocale} locale */
export function agentPrompt(locale) {
  return locale === 'zh-CN'
    ? `请帮我安装 Spore ${version} 和官方 spore skill，并实际运行第一个例子。使用新的项目目录，不覆盖已有文件或工具，不使用 sudo。

1. 确认系统是 Apple Silicon Mac 或 Linux x86_64 / ARM64。先检查 spore --version，有同版就复用。否则优先查看官方安装入口 ${installer}（可用 ?v=${version} 或 SPORE_VERSION=${version} 锁定版本，实际会拉取对应 Release 并校验 SHA-256），再用 sh 安装；也可以备用 ${uv}。已有其他版本时，给安装脚本指定独立的 SPORE_INSTALL_DIR，或给 uv 指定 UV_TOOL_DIR 和 UV_TOOL_BIN_DIR。确认本次使用的二进制路径和版本。
2. 将官方 skill 安装到项目的 .agents/skills/spore/（或当前 Agent 的项目级技能目录）。从 ${skill} 分别下载 SKILL.md、references/architecture.md、references/cli-and-packages.md、references/errors.md、references/proving.md、references/stdlib.md，保留目录结构。读取 SKILL.md 并按其中的说明工作。
3. 从 ${example} 下载 grow.sp，检查内容后在文件所在目录执行 spore check grow.sp，再执行 spore run grow.sp。报告版本、技能路径和实际输出，解释为什么输出是 42，以及证明对哪些输入成立。若平台不支持或步骤失败，告诉我原因和下一步，保留原有证明。`
    : `Set up Spore ${version} and the official spore skill, then run my first example. Work in a new project directory. Do not overwrite existing files or tools or use sudo.

1. Check for Apple Silicon macOS or Linux x86_64 / ARM64. Check spore --version and reuse a matching installation. Otherwise prefer the official installer at ${installer} (pass ?v=${version} or SPORE_VERSION=${version} to pin the release; it fetches the release installer and verifies SHA-256): review it before running with sh, or fall back to ${uv}. If another version exists, set SPORE_INSTALL_DIR for the script or UV_TOOL_DIR and UV_TOOL_BIN_DIR for uv. Verify the executable path and version.
2. Install the official skill in .agents/skills/spore/ or your agent’s project-level skills directory. Download SKILL.md, references/architecture.md, references/cli-and-packages.md, references/errors.md, references/proving.md and references/stdlib.md relative to ${skill} and keep the directory structure. Read SKILL.md and follow it.
3. Download grow.sp from ${example} and inspect it. In its directory, run spore check grow.sp and then spore run grow.sp. Report the version, skill path and actual output. Explain why the result is 42 and which inputs the proof covers. If unsupported or blocked, explain why and suggest a next step. Keep the proof intact.`;
}
