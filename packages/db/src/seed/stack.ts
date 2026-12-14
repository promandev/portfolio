import type { LocalizedText, StackItem, StackLayer } from '../types';

type Technology = {
  name: string | LocalizedText;
  layer: StackLayer;
  // Found when a bullet carries one of these tags or names it in its English text.
  tags?: string[];
  mention?: RegExp;
};

const catalog: Technology[] = [
  { name: 'React', layer: 'interface', tags: ['react'] },
  { name: 'Next.js', layer: 'interface', tags: ['nextjs'] },
  { name: 'React Native', layer: 'interface', tags: ['react-native'] },
  { name: 'Mapbox GL', layer: 'interface', tags: ['mapbox'] },
  { name: 'deck.gl', layer: 'interface', tags: ['deckgl'] },
  { name: 'Turf.js', layer: 'interface', mention: /Turf\.js/ },
  { name: 'H3', layer: 'interface', mention: /\bH3\b/ },
  { name: 'Zustand', layer: 'interface', tags: ['zustand'] },
  { name: 'TanStack Query', layer: 'interface', tags: ['tanstack-query'] },
  { name: 'Redux', layer: 'interface', tags: ['redux'] },
  { name: 'MobX', layer: 'interface', tags: ['mobx'] },
  { name: 'Canvas', layer: 'interface', tags: ['canvas'] },
  { name: 'PWA', layer: 'interface', tags: ['pwa'] },
  { name: 'Microfrontends', layer: 'interface', tags: ['microfrontends'] },
  { name: 'React Flow', layer: 'interface', tags: ['react-flow'] },
  { name: 'Handsontable', layer: 'interface', tags: ['handsontable'] },
  { name: 'Plotly', layer: 'interface', tags: ['plotly'] },
  { name: 'Material UI', layer: 'interface', tags: ['mui'] },
  { name: 'Carbon Design System', layer: 'interface', tags: ['carbon'] },
  { name: 'React Navigation', layer: 'interface', tags: ['react-navigation'] },
  { name: 'i18next', layer: 'interface', tags: ['i18next'] },
  { name: 'Google Maps API', layer: 'interface', tags: ['google-maps'] },
  { name: 'Azure AD (MSAL)', layer: 'security', tags: ['msal'] },
  { name: 'ADFS', layer: 'security', tags: ['adfs'] },
  { name: 'Vite', layer: 'platform', tags: ['vite'] },
  { name: 'Rollup', layer: 'platform', tags: ['rollup'] },
  { name: 'Webpack', layer: 'platform', tags: ['webpack'] },
  { name: 'Node.js', layer: 'api', tags: ['nodejs'] },
  { name: 'Koa', layer: 'api', tags: ['koa'] },
  { name: 'JSON:API', layer: 'api', tags: ['json-api'] },
  { name: 'WebSockets', layer: 'api', tags: ['websockets'] },
  { name: 'MCP', layer: 'api', tags: ['mcp'] },
  { name: 'BullMQ', layer: 'background', tags: ['bullmq'] },
  { name: 'React PDF', layer: 'background', mention: /React PDF/ },
  { name: 'pdf-lib', layer: 'background', mention: /pdf-lib/ },
  { name: 'Web Push', layer: 'background', tags: ['push-notifications'] },
  { name: 'PostgreSQL', layer: 'data', tags: ['postgresql'] },
  { name: 'Drizzle ORM', layer: 'data', mention: /Drizzle/ },
  { name: 'Redis', layer: 'data', tags: ['redis'] },
  { name: 'WebAuthn', layer: 'security', tags: ['webauthn'] },
  { name: 'TOTP 2FA', layer: 'security', tags: ['2fa'] },
  { name: 'argon2id', layer: 'security', mention: /argon2id/ },
  { name: 'AES-256-GCM', layer: 'security', mention: /AES-256-GCM/ },
  { name: 'Drupal', layer: 'platform', tags: ['drupal'] },
  { name: 'Docker', layer: 'platform', tags: ['docker'] },
  { name: 'GitHub Actions', layer: 'platform', mention: /GitHub Actions/ },
  { name: 'Raspberry Pi', layer: 'platform', mention: /Raspberry Pi/ },
  { name: 'Home Assistant', layer: 'platform', tags: ['home-assistant'] },
  { name: 'WebRTC', layer: 'platform', tags: ['webrtc'] },
  { name: 'HLS', layer: 'platform', tags: ['hls'] },
  { name: 'SSH', layer: 'platform', tags: ['ssh'] },
  { name: 'App Store', layer: 'platform', tags: ['app-store'] },
  { name: 'Google Play', layer: 'platform', tags: ['google-play'] },
  { name: 'Vitest', layer: 'quality', tags: ['vitest'] },
  { name: 'Testing Library', layer: 'quality', mention: /Testing Library/ },
  { name: 'Jest', layer: 'quality', tags: ['jest'] },
  { name: 'Playwright', layer: 'quality', tags: ['playwright'] },
  { name: 'Storybook', layer: 'quality', tags: ['storybook'] },
  { name: { es: 'Monorepo pnpm', en: 'pnpm monorepo' }, layer: 'quality', tags: ['pnpm'] },
];

export const detectStack = (bullets: { text: string; tags: string[] }[]): StackItem[] =>
  catalog
    .filter(({ tags = [], mention }) =>
      bullets.some(
        (bullet) =>
          tags.some((tag) => bullet.tags.includes(tag)) || Boolean(mention?.test(bullet.text)),
      ),
    )
    .map(({ name, layer }) => ({
      name: typeof name === 'string' ? { es: name, en: name } : name,
      layer,
    }));
