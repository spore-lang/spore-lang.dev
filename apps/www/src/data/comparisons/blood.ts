import { type Comparison, type Reference, exampleRevision, semantics, text } from './model';
import { languageRepo } from '../release.mjs';

export const bloodServices: Reference = [text('Blood · Services, layers and errors', 'Blood · 服务、层与错误'), 'https://github.com/anomalyco/blood/blob/v0.0.25/docs/guide/effects.md'];

export const blood: Comparison = {
  slug: 'blood',
  language: 'Blood',
  portrait: 'pip',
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
        'A program needs a way to write to standard output. With anomalyco/blood, start at the function that requests the service. With Spore, start at the platform that defines what the application can import.',
        '应用需要向标准输出写入文本。在 anomalyco/blood 中，可以从请求服务的函数签名读起。在 Spore 中，可以从规定应用能导入哪些模块的平台清单读起。'),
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
  design: {
    title: text('Who supplies the implementation?', '谁提供接口背后的实现？'),
    body: text(
      'Blood separates a required service from the layer that provides it. A caller can use `provide` to supply a fixed clock for a test. In Spore the platform owns the host adapter. The application imports `cli`, while the platform uses its internal `native` module to reach the host.',
      'Blood 把服务需求和提供服务的实现层分开。比如测试代码可以用 `provide` 提供固定时钟。Spore 把宿主适配交给平台。应用导入公开的 `cli`，平台内部通过 `native` 调用宿主。'),
  },
  choosePeer: text('To track service requirements per function and provide different implementations in tests.', '希望逐个函数追踪服务依赖，并在测试中替换服务实现。'),
  chooseSpore: text('To design an application against a platform-owned API and let the platform define how the host starts it.', '希望围绕平台公开的接口组织应用，让平台决定宿主以什么方式启动它。'),
  references: [
    [text('Spore · Platform contracts', 'Spore · 平台契约'), semantics + '#s-platform'],
    bloodServices,
    [text('Spore · Console platform and application', 'Spore · 终端平台与应用'), languageRepo + '/tree/' + exampleRevision + '/examples/platform'],
  ],
};
