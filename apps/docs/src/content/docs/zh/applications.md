---
title: 开发应用
description: 创建 Unix 项目，运行脚本，管理依赖和工具，在多个工作树之间复用原生构建。
sidebar:
  order: 2
---

## 创建 Unix 项目

[安装 Spore](/zh/getting-started/) 后，先运行 `spore --version`。本指南用 `0.0.1-alpha.6` 搭配 `basic-cli` `0.0.1-alpha.4`。如果编译器更新，请使用对应的模板和示例，不要复制旧平台的版本号。第一次获取依赖需要 Git 和网络。

```bash
spore new hello-app
spore fetch hello-app
spore check hello-app
spore test hello-app
spore run hello-app
```

最后一条命令输出 `Hello, Spore!`。把 `hello-app/src/main.sp` 里的 `"Hello, Spore!\n"` 换成 `""`，再运行 `spore test hello-app`。程序仍能通过类型检查，但 `test_greeting` 会失败。

`check`、`test` 和 `run` 默认使用当前项目。检查和测试都不需要宿主。`test` 运行应用或指定文件里签名为 `fn test_*() -> Bool` 的纯函数，不调用 `main`。找不到测试、签名不符或测试返回 `false` 都会使命令失败。

恢复问候语，再比较几种执行方式：

```bash
spore test --native hello-app
spore run --interpret hello-app
spore build hello-app
./target/hello-app
```

- `test` 默认使用解释器。加上 `--native` 会把整套测试编译成一个原生程序。每个测试使用独立的运行时，不绑定平台。总耗时包含编译时间。
- `run` 默认运行原生代码。缓存关闭或不可用时改用临时可执行文件。构建失败不会自动切换到解释器。
- `build` 检查入口、证明和宿主接口，不执行应用。除非用 `-o` 指定路径，否则产物放在当前工作目录的 `target/<名称>`。再次构建可以替换能识别的 Spore 产物，不会覆盖无关文件。

安装好的命令行工具自带运行时，不需要另装 Rust 或链接器。[原生构建](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/applications.md#build-machine-code)的头部、代码和常量合计不能超过 32 MiB，原生测试也受此限制。macOS 下用 `/usr/bin/codesign` 做临时签名，发行签名与公证需另行处理。

## 管理依赖和锁文件

模板把 [basic-cli](https://github.com/spore-lang/basic-cli) 列为直接依赖，并附带 `spore.lock`。`fetch` 按锁文件恢复源码，不查包索引。之后 `check`、`test`、`run` 和 `build` 都离线校验本地源码。

```bash
spore search cli --json
spore why basic-cli hello-app
spore sync --dry-run --json hello-app
spore sync --locked hello-app
```

`search` 列出版本和来源，不下载包源码。`why` 离线解释哪些约束选中了锁定版本。以下命令可以在项目里运行，也可以在末尾加上项目路径：

| 目的 | 命令 |
| --- | --- |
| 增减直接依赖 | `spore add NAME[@REQUIREMENT]` 或 `spore remove NAME`。其他包仍然需要的间接依赖会留在锁里。 |
| 手动改过 `spore.toml` 后同步 | `spore sync` 补齐源码，优先保留符合要求的锁定版本。清单和锁文件一起提交。 |
| 在 CI 里恢复已审核的依赖图 | `spore sync --locked` 或 `spore fetch --locked` 可以下载缺失的源码，但不改锁、不查索引。 |
| 升级到较新的兼容版本 | 先用 `spore update --dry-run` 预览，再用 `spore update` 应用。模板里的平台指定了精确版本，升级前要先修改版本要求，保留旧锁。 |

`sync` 和 `update` 都支持 `--dry-run --json`。预览可能读取索引，但不改项目文件，也不下载包源码。只改了版本要求时，即使选中的版本没变，也可能看到 `lock_changed: true`。

还没发布的代码可以用[本地路径或固定的 Git 提交](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/platform/README.md#package-sources)。

[可信发布](https://github.com/spore-lang/spore/blob/main/examples/platform/README.md#trusted-publication)要求注册表支持 GitHub Actions OIDC。alpha.6 的命令行工具尚未支持这一流程。发布时请使用从 Spore 的 `main` 分支构建的版本。

提交改动后，用 `spore publish --dry-run` 预览发布内容。推送匹配的版本标签，触发已登记的 GitHub Actions 工作流。工作流通过 OIDC 提交发布请求。用 `spore publish --status` 查询状态，确认注册表已将该版本收录到索引中。

## 运行脚本

在入门示例 `grow.sp` 所在的目录里运行 `spore run --script grow.sp`。普通单文件无需清单，构建出的程序也没有宿主能力。如果之前在 `grow` 里留了洞，可以用 `spore check --json grow.sp` 取得洞的 ID，替换 `spore check-fill grow.sp --hole ID --expr 'n + 1'` 里的 `ID`，不改文件就能检查候选表达式。

要接收参数或使用 I/O，可以参考 [argc.sp](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/scripts/argc.sp)。下文的示例都从对应发行版的仓库根目录运行：

```bash
git clone --depth 1 --branch v0.0.1-alpha.6 https://github.com/spore-lang/spore.git spore-examples
cd spore-examples
spore fetch --locked --script examples/scripts/argc.sp
spore check examples/scripts/argc.sp
spore test examples/scripts/argc.sp
spore run --script examples/scripts/argc.sp status --json  # 输出 2
spx examples/scripts/argc.sp --help                       # 输出 1
spore build examples/scripts/argc.sp -o target/argc
```

脚本在第一条导入或声明前，用注释写了一段 TOML：

```spore
#!/usr/bin/env -S spore run --script
# /// script
# requires-spore = ">=0.0.1-alpha.1"
# platform = "basic-cli"
#
# [dependencies]
# basic-cli = "=0.0.1-alpha.4"
# ///
```

命令行工具自动识别[脚本头](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/schemas/spore-script.schema.json)，也支持 `entry`（默认 `main`）和 `platform-packages`。和清单的 `[package]` 一样，`requires-spore` 只检查当前版本，不安装编译器。相对路径和同目录模块从脚本所在目录解析，不受外围项目影响。修改索引依赖后，运行 `spore sync --script FILE.sp`，把 `FILE.sp.lock` 和脚本一起提交。

显式加上 `--script` 可以让普通文件脱离外围项目运行，也可以把路径后的**全部参数**原样交给程序，包括 `--` 和 `--allow-*`。[宿主授权](/zh/platforms/)写在路径之前，脚本元数据不能授权。只有信任首行指定的命令和选项时，才直接运行 `./examples/scripts/argc.sp --help`。

## 不添加项目依赖，单独安装工具

先核对工具的依赖。索引中的 `semver@0.0.1-alpha.2` 使用旧平台，需搭配 Spore alpha.5。在 alpha.6 上，从上一步下载的源码目录运行[随发行版迁移的工具](https://github.com/spore-lang/spore/tree/v0.0.1-alpha.6/examples/semver)：

```bash
spore search semver --json
spore fetch --locked examples/semver
spx ./examples/semver compare 1.0.0 2.0.0  # less
spx ./examples/semver validate 1.0.0       # valid
```

对于已确认兼容的索引工具，先运行 `spore install NAME`，再用 `spx NAME` 启动。

- `install` 获取、校验并构建工具，不运行它，也不改项目或 `PATH`。再次安装可以升级离线默认版本。优先选最新的有效稳定版，没有稳定版时才选预发布版。`spore install NAME@VERSION` 只安装指定版本，不改默认版本。
- `spx NAME` 离线运行工具，不查找本地同名程序。`spx --fetch NAME` 会下载**并运行**工具。授权选项写在目标之前。`spx --help` 查看运行器帮助，`spx NAME --help` 则把选项传给 工具。版本和提交号写到标准错误，标准输出和退出码留给工具。
- `spore uninstall NAME` 离线卸载所有已安装版本，保留共享缓存。加 `@VERSION` 只卸载一个版本。移除默认版本后，需要重新用 `install` 设置默认版本。

还可以[组合运行四个应用](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/applications.md)，并行比较版本号、校验 UTF-8 和检查表达式求值结果。

## 配置本机缓存

在 Unix 上，Spore 默认在 `~/.cache/spore` 缓存无警告的检查结果和原生构建。要只缓存检查结果，在 `~/.config/spore/config.toml` 中写入：

```toml
[cache]
enabled = ["check"]
```

`["native"]` 只缓存构建，`["check", "native"]` 启用这两种缓存，`[]` 全部关闭。省略 `enabled` 会启用所有可用缓存。`spore` 和 `sporec` 每个进程读取一次用户配置。项目文件和包存储目录 `SPORE_HOME` 都不提供缓存设置。

在 `[cache]` 下，`report = true` 把命中情况写到标准错误，`read-only = true` 禁止写入和刷新访问时间，`salt = "ci"` 可以隔离缓存键。用 `dir` 指定工作树之外的可信绝对路径。两个缓存子目录都应仅本人可访问。Spore 会检查所有者和权限，但校验和无法防范不可信的写入者。

单次命令可以用 `SPORE_CACHE` 覆盖整个列表，名称用逗号分隔，也可单独用 `all` 或 `off`。`SPORE_CACHE_DIR` 只覆盖目录。

```bash
SPORE_CACHE=check,native spore cache stats
SPORE_CACHE=off spore check examples/exprc.sp
SPORE_CACHE=check SPORE_CACHE_DIR="$HOME/.cache/spore-ci" spore check examples/exprc.sp
spore cache gc --dry-run
```

### 在工作树之间共享构建

每次调用时，Spore 都重新确定输入。工具链、模块名和顺序、源码、入口、清单以及锁定依赖都一致时才能复用。即使只改了运行时会擦除的证明，也会使缓存失效。

- 原生 `run`、`build` 和 `x` 还要核对宿主接口和授权规则。`run` 直接启动校验通过的文件，`build` 输出独立副本。运行时权限和执行结果都不缓存。`test` 和 `run --interpret` 始终检查源码。
- `spore check`、`spore watch` 和 `sporec check` 能复用成功的检查结果，按当前格式输出。错误和警告都会重新生成。用 `spore check --verbose` 强制完整检查。

`spore cache stats` 输出 JSON。顶层用量字段对应原生构建，默认预算为 512 MiB，可用 `native-bytes` 调整。写入和 `spore cache gc` 优先回收旧条目，跳过正在运行的程序，因此可能暂时超出预算。独立的 `check` 缓存按首字节分组，每组最多保存 128 个指纹，总计最多 1 MiB。

## 离线查阅命令和标准库

`sp` 是 `spore` 的简写。用 `sp c`、`sp t`、`sp r` 和 `sp b` 检查、测试、运行和构建。`spx` 和 `sporex` 等同于 `spore x`，`spc` 启动 `sporec`。短命令和对应的程序要放在同一目录。

`spore doc -f json` 列出[随附的 API](/zh/reference/) 和弃用说明，加 `-l zh-Hans` 查看简体中文。`builtin` 自动加载。定宽整数和浮点数需要导入 `numeric`。用 `import os;` 处理字节路径和目录，用 `import task;` 组合任务和清理操作。标准库仍在实验阶段，请和编译器使用同一发行版。

## 从其他程序调用标量函数

用 `spore build` 构建原生应用时，应用通过[平台](/zh/platforms/)读写数据。如果其他程序只需调用一个纯函数，可以用下面的实验性 `sporec` 命令。它们只支持涉及 `Int`、`Bool` 和 `Unit` 的一阶纯计算。整数运算使用有符号 64 位整数，并检查溢出。

- [`sporec build --object`](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/applications.md#export-a-scalar-function-to-c) 直接把机器码写入原生目标文件。C 程序可以链接这个文件，按 C ABI 调用 `spore_main`。
- [`sporec build --wasm`](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/applications.md#export-a-scalar-function-to-webassembly) 将函数导出为 WebAssembly 模块。要按列传入多组参数，可以用 [`--wasm-batch`](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/applications.md#process-columns-of-inputs-in-webassembly)。

这些标量导出不提供平台 I/O。
