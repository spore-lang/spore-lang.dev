import { handleInstallerRequest } from './installer.mjs';

export default {
  async fetch(request, env) {
    const installer = await handleInstallerRequest(request);
    if (installer) {
      return installer;
    }
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
