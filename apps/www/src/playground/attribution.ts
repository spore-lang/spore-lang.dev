import { attribution, isProduction, validSource } from './traffic.mjs';

const page = new URL(location.href);
const landing = attribution(page.searchParams, document.referrer);
const key = 'spore-playground-source';
export const trackingAllowed = isProduction(page.origin) && navigator.doNotTrack !== '1'
  && !(navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl;

// Keep a sanitized campaign across navigation from the home page or a language switch.
// A new tagged visit wins. No request, cookie, raw referrer, or arbitrary UTM value.
export function campaign() {
  if (!trackingAllowed) return landing;
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) ?? 'null');
    if (landing.source === 'direct' && validSource(saved) && saved.expires > Date.now()) {
      const { source, medium, campaign } = saved;
      return { source, medium, campaign };
    }
    if (landing.source !== 'direct') {
      sessionStorage.setItem(key, JSON.stringify({ ...landing, expires: Date.now() + 30 * 60_000 }));
    }
  } catch { /* Storage is optional, including in embedded browsers. */ }
  return landing;
}
