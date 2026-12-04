export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export const finePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;
export const pad = (n: number) => String(n).padStart(2, '0');
export const esc = (s: string) =>
  s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

export const ARROW =
  '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true"><path d="M5 13 13 5M6 5h7v7"/></svg>';

/**
 * Optional effects can be switched off with ?fx=off, or limited with ?fx=glow,peek.
 * Useful when checking the site on a slow machine.
 */
const ALL_FX = ['glow', 'peek', 'magnet'] as const;
export type Fx = (typeof ALL_FX)[number];
const param = new URLSearchParams(location.search).get('fx');
const enabled = new Set<string>(param === 'off' ? [] : param ? param.split(',') : ALL_FX);
export const fx = (name: Fx) => enabled.has(name);
