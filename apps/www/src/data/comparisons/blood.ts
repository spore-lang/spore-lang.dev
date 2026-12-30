import { type Comparison, sporeTag, text } from './model';
import { languageRepo } from '../release.mjs';

export const blood: Comparison = {
  slug: 'blood',
  language: 'Blood',
  version: 'anomalyco/blood 0.0.25',
  portrait: 'pip',
  evidence: 'paired',
  topic: text('Host services', '宿主服务'),
  shared: text(
    'Both make a program’s dependency on a host service such as console output explicit.',
    '两者都让程序显式声明对宿主服务的依赖，例如终端输出。'),
  difference: text(
    'The dependency appears at different levels. Blood lists required services on each function. In Spore the application selects a platform, which exposes modules and connects the entry point to the host.',
    'Blood 在函数签名中列出所需服务。Spore 在应用层选择平台，由平台公开模块并把应用入口接到宿主。'),
  examples: [
    {
      question: text('Who gives a program access to the console?', '谁把终端接到应用上？'),
      setup: text(
        'The Blood project here is anomalyco/blood. Its greeter prints a fixed string. The Spore console example echoes a command-line argument. Both write “hello”, but the question is where the dependency becomes visible and who supplies it.',
        '这里讨论的是 anomalyco/blood。Blood 程序输出固定字符串，Spore 程序回显命令行参数。两者这次都写出“hello”。我们关心输出依赖在哪里可见，由谁提供。'),
      pair: [
        {
          language: 'Blood', file: 'greeter/main.blood',
          explanation: text(
            'The helper and its caller declare `Stdio` in `needs`. The separate `fails` clause describes an I/O failure. A reader can identify the required service at the function boundary.',
            '辅助函数和调用者都在 `needs` 中声明 `Stdio`。另一个子句 `fails` 描述可能发生的输入输出错误。读函数签名就能看见这里需要哪项服务。'),
        },
        {
          language: 'Spore', file: 'console/console/spore.toml', excerpt: [6, 11],
          explanation: text(
            'The app selects `console` in its own manifest and imports `cli`. The platform manifest above exposes that module. In `bridge.sp`, `connect` supplies a runnable entry point for the host. The platform obtains arguments and maps exit values to process codes.',
            '应用在自己的清单中选择 `console`，并导入 `cli`。上面是平台清单，它向应用公开这个模块。`bridge.sp` 中的 `connect` 把应用入口包装成宿主可以调用的函数。平台读取参数，并把退出结果转换为进程退出码。'),
        },
      ],
    },
  ],
  observations: [
    {
      title: text('Remove a service declaration', '删掉一处服务声明'),
      body: text(
        'Remove `needs` from the Blood helper only. Keeping the declaration on `main` is insufficient, and the checker reports `service_wiring`. A separate test supplies `Clock.Fixed` with `provide` and verifies that the clock reads zero.',
        '只删除 Blood 辅助函数上的 `needs`，保留 `main` 上的声明，检查器仍会报告 `service_wiring`。另一个独立测试通过 `provide` 提供 `Clock.Fixed`，确认时钟读数为零。'),
    },
    {
      title: text('Import a private host module', '直接导入宿主模块'),
      body: text(
        'Add `import native` to the Spore application. Only `cli` is exposed to the application by this platform, so the import fails with `invalid_import`. The platform can use the host module internally.',
        '在 Spore 应用里加上 `import native`。此平台只向应用公开 `cli`，检查器报告 `invalid_import`。平台内部仍可以调用宿主模块。'),
    },
  ],
  limit: text(
    'A function’s service requirements and a package’s import boundary operate at different levels. Neither negative example tests operating-system isolation. The clock test concerns Blood alone.',
    '函数需要的服务与应用包可导入的模块属于不同层次。两组负例都没有验证操作系统级的隔离。时钟替换测试只覆盖 Blood。'),
  choosePeer: text('To track service requirements per function and provide different implementations in tests.', '希望逐个函数追踪服务依赖，并在测试中替换服务实现。'),
  chooseSpore: text('To design an application against a platform-owned API and let the platform define how the host starts it.', '希望围绕平台公开的接口组织应用，让平台决定宿主以什么方式启动它。'),
  checks: [
    ['(cd greeter && blood check && blood run)', 'pass', 'hello'],
    ['spore run console/spore.toml -- hello', 'pass', 'hello'],
    ['(cd noNeeds && blood check)', 'reject', 'service_wiring'],
    ['(cd clockcase && blood test --engine vm)', 'pass', 'passed=1'],
    ['spore check --json private/spore.toml', 'reject', 'invalid_import'],
  ],
  references: [
    [text('Blood · Services, layers and errors', 'Blood · 服务、层与错误'), 'https://github.com/anomalyco/blood/blob/v0.0.25/docs/guide/effects.md'],
    [text('Spore · Console platform and application', 'Spore · 终端平台与应用'), languageRepo + '/tree/' + sporeTag + '/examples/platform'],
  ],
};
