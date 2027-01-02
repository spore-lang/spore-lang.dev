import { handleInstallerRequest } from './installer.mjs';
import { collectPlayground } from './playground.mjs';

export default {
  async fetch(request, env) {
    const event = await collectPlayground(request, env.PLAYGROUND_EVENTS);
    if (event) return event;
    const installer = await handleInstallerRequest(request);
    if (installer) {
      return installer;
    }
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
