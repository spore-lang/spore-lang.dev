---
title: 开发平台
description: 运行控制台平台，审计外部函数，把用 Spore 编写的提供者绑定到标准输出。
sidebar:
  order: 3
---

应用在 `spore.toml` 里选择平台。平台规定应用能调用哪些操作，以及宿主怎样启动应用。启动器选择提供者来实现这些操作，并决定授予哪些权限。

## 运行控制台示例

[安装 Spore](/zh/getting-started/) 后，打开对应发行版的示例。如果已经按[开发应用](/zh/applications/)里的步骤下载过仓库，在仓库根目录跳过前两条命令即可。控制台和 `write-cli` 示例都使用本地路径，无需从索引获取依赖。

```bash
git clone --depth 1 --branch v0.0.1-alpha.6 https://github.com/spore-lang/spore.git spore-examples
cd spore-examples
spore check examples/platform
spore audit examples/platform
spore run examples/platform/spore.toml -- hello
```

程序输出 `hello`，末尾不换行。把 `hello` 换成 `--help`，程序就原样输出 `--help`。不传参数或传入多个参数时，退出码为 2。

跟着[控制台项目](https://github.com/spore-lang/spore/tree/v0.0.1-alpha.6/examples/platform)里的一次调用，看看三方各做了什么：

1. **应用**在 `spore.toml` 里从直接依赖中选定一个平台，指定入口。[主函数](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/platform/src/main.sp)所在模块导入 `cli`。主函数接收的参数列表以包名开头，后面才是用户参数，返回值是 `cli.Exit`。
2. **平台**公开 `cli`，但把宿主模块 `native` 留在内部。纯函数 [connect](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/platform/console/src/bridge.sp) 接收 `main`，返回带有 `run: () ~> Int` 字段的记录。只有调用 `run` 时，才会读取参数、执行应用并转换退出码。
3. **宿主**实现底层操作并调用 `run`。这里启动器把 `argv` 和 `stdout_write` 绑定到内置的 `spore-console-v1` 提供者。私有模块里的签名省略了 `extern`，审计报告会把它们标为隐式外部函数，并为运行时可达的写操作列出 `stdout.write` 权限。

应用不能通过 `cli` 导入 `native`，复制同名模块也得不到访问权。专用于某个平台的库需要直接依赖并选择同一个平台，应用还要把这个库列在 `[project].platform-packages` 中。如果只需要一个回调，直接传入这个函数即可。

## 绑定用 Spore 编写的提供者

在 [write-cli](https://github.com/spore-lang/spore/tree/v0.0.1-alpha.6/examples/write-cli) 里，应用调用 `cli.write`。平台的私有模块 `native.sp` 只声明操作，不提供函数体：

```spore
pub extern fn write(text: Str) ~> Bool;
```

从仓库根目录运行以下命令，对比选择提供者前后的审计结果：

```bash
cd examples/write-cli
spore check app
spore audit app
spore check app --host host.toml
spore audit app --host host.toml --json
```

第一次审计报告有一个操作尚未绑定。应用能通过类型检查，但不能运行。选择提供者后，JSON 报告里的 `unresolved` 变成 `0`。从 `write-cli::native.write` 可以追踪到 `provider.provide.write`，再到 `stdout.write_some`，需要的能力是 `stdout.write`。

`spore audit PATH` 可以检查单文件、脚本或项目，不执行应用或提供者。声明总数包括没用到的公设和外部函数。`logical` 追踪类型检查中的依赖，包括会被擦除的证明。`runtime` 追踪入口在运行时可能用到的操作。依赖路径不能预测某次运行实际会调用什么，也不能证明宿主行为正确。

### 对照平台清单和宿主配置

[平台清单](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/write-cli/platform/spore.toml)指定契约模块、适配函数、宿主模块和目标协议：

```toml
[platform]
contract-module = "bridge"
adapter-function = "connect"
host-module = "native"
exposes = ["cli"]
target = "write-cli-v1"
```

启动器选择 [host.toml](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/write-cli/host.toml)，应用不能自行指定。相对路径从这个文件所在的目录解析。运行前，先审阅配置和 [provider.sp](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/write-cli/provider.sp)：

```toml
[provider]
platform = { path = "platform" }
target = "write-cli-v1"
source = "provider.sp"
factory = "provide"

[provider.inputs.out]
write_some = "stdout.write_some"
```

平台来源和目标协议必须匹配。Spore 从检查过的宿主操作签名生成 `ports.Provider` 类型。纯函数 `provide` 返回这个类型的记录。每个字段都要匹配，即使应用从不调用它。提供者源码可以导入 `ports` 和标准库，不能导入应用、平台或私有宿主模块。

这种配置支持一个提供者文件、一个 `run: () ~> Int` 导出函数和一个标准输出回调，不能申请文件、进程或终端输入权限。提供者把文本编码成 UTF-8，分次写完全部字节。如果中途写入失败，前面写出的字节可能已经可见。

```bash
spore run app --host host.toml --interpret
spore run app --host host.toml
spore build app --host host.toml --output hello
./hello
cd ../..
```

三次运行都输出 `Hi, 孢子!` 并换行。可执行文件已经包含提供者，启动时不读取 `host.toml`。

试着只把 `examples/write-cli/platform/src/native.sp` 里 `write` 的返回类型从 `Bool` 改为 `Int`。重新运行 `spore check examples/write-cli/app`。公开接口 `cli.write` 仍然承诺返回 `Bool`，即使不绑定宿主也能发现类型不符。试完后改回 `Bool`。

## 只授予应用需要的 I/O 权限

`spore new` 选用的 Unix 平台 `basic-cli` 采用另一套接口，默认提供参数、控制台输出和可取消的延时。要让 [UTF-8 检查器](https://github.com/spore-lang/spore/tree/v0.0.1-alpha.6/examples/utf8check)读取一个文件，在仓库根目录运行：

```bash
spore fetch --locked examples/utf8check
spore run --allow-argv-read examples/utf8check -- README.md
```

- `--allow-argv-read` 允许读取参数中列出的路径，用 `-` 表示标准输入。系统照常解析符号链接，访问范围不限于某个目录。
- `--allow-output-file` 允许调用方在应用参数前加 `--output-file PATH --`，在[运行成功后保存标准输出](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/platform/README.md#save-stdout-on-success)到新文件。
- `--allow-terminal` 允许从 `/dev/tty` 读取用户提交的一行文本，不读取重定向的标准输入。
- 使用 `--allow-argv-exec '1,:::'` 时，启动器跳过 [Sprout](https://github.com/spore-lang/spore/tree/v0.0.1-alpha.6/examples/sprout) 的超时参数，按 `:::` 拆分其余参数。每条命令必须使用绝对路径，只能按给定参数执行一次。子进程不在沙箱中，只能为可信参数授权。

权限适用于整个实例。构建好的程序每次启动时，都会把选定的规则应用到本次实参。清单不能授权或加载原生插件。另一个选项 `--allow-file-read` 用于[读取目录的独立文件示例](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/README.md#read-directory-metadata)，不用于平台项目。

## 实现其他宿主协议

其他目标可以用 [Rust 嵌入接口](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/platform/README.md#supply-an-event-driven-host)。加载检查过的项目，核对平台来源，再绑定带类型的回调和导出函数。每个实例有独立的状态，同一时间只能执行一次导出调用。

- [事件循环](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/crates/sporec-driver/examples/platform_events.rs)用唤醒令牌和类型匹配的应答恢复挂起的调用。宿主最终必须给出应答，包括确认取消已完成。
- [缓冲区和时钟服务](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/platform/README.md#combine-a-buffer-service-and-a-clock)复用槽位。宿主每次都检查句柄的代次，即使槽位重新投入使用，旧句柄仍会得到 `StaleHandle`。
- [Unix 批处理宿主](https://github.com/spore-lang/spore/blob/v0.0.1-alpha.6/examples/batch/README.md)把子进程和 CPU 计算组合在一起，等被取消的工作线程退出后再报告完成。

关于 `extern fn`、`HostHandle` 与 `~>` 运行时边界的内核规则，请参阅 [HostHandle 与 extern fn](/zh/runtime-primitives/host-handle-and-extern/) 与 [~> 内核原语概览](/zh/runtime-primitives/)；关于 Spore Platform 与 Roc 平台及宿主 C ABI 的异同，请参阅 [架构对比：Spore、Roc 与其他语言](/zh/runtime-primitives/design-comparisons/)。
