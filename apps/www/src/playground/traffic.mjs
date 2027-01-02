// The browser and the collector share a closed vocabulary. Never forward URL values.
export const sources = ['v2ex', 'bilibili', 'xiaohongshu', 'wechat', 'zhihu', 'douyin', 'github', 'direct', 'other'];
export const media = ['paid', 'organic', 'partner', 'unknown'];
export const campaigns = ['shipping_v1', 'intro', 'none', 'other'];
export const events = [
  'open', 'ready', 'edit', 'run', 'verified', 'guided', 'custom', 'follow', 'return_7d',
  'download', 'install', 'engine_error',
];
export const endpoint = '/api/playground-event';
export const isProduction = (origin) => origin === 'https://spore-lang.dev' || origin === 'https://www.spore-lang.dev';
// Cohorts use calendar days in China, including when the device time zone changes.
export const dayAt = (now) => Math.floor((now + 8 * 3600000) / 86400000);

const domains = {
  'v2ex.com': 'v2ex', 'bilibili.com': 'bilibili', 'b23.tv': 'bilibili',
  'xiaohongshu.com': 'xiaohongshu', 'xhslink.com': 'xiaohongshu',
  'weixin.qq.com': 'wechat', 'zhihu.com': 'zhihu', 'douyin.com': 'douyin', 'github.com': 'github',
};

export function attribution(params, referrer) {
  const get = (name) => params.get('utm_' + name)?.trim().toLowerCase();
  let source = get('source');
  if (source === 'xhs') source = 'xiaohongshu';
  if (source === 'bili') source = 'bilibili';
  if (source === 'weixin') source = 'wechat';
  if (!source && referrer) {
    try {
      const host = new URL(referrer).hostname;
      const matches = domain => host === domain || host.endsWith('.' + domain);
      if (!matches('spore-lang.dev')) {
        source = Object.entries(domains).find(([domain]) => matches(domain))?.[1] ?? 'other';
      }
    } catch { /* Missing/invalid referrers are unattributed. */ }
  }
  const medium = get('medium');
  const campaign = get('campaign');
  return {
    source: !source ? 'direct' : sources.includes(source) ? source : 'other',
    medium: media.includes(medium) ? medium : 'unknown',
    campaign: !campaign ? 'none' : campaigns.includes(campaign) ? campaign : 'other',
  };
}

export function validSource(value) {
  return sources.includes(value?.source) && media.includes(value.medium) && campaigns.includes(value.campaign);
}

export function validEvent(value, today) {
  return validSource(value) && events.includes(value.event) && Object.keys(value).length === 5
    && Number.isInteger(value.day) && value.day <= today && value.day >= today - 7
    && (value.event !== 'return_7d' || value.day < today);
}
