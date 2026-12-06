import { themes } from './model.js';
export const esc = (value = '') => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths = {
  home:'m3 11 9-8 9 8M5 10v11h5v-7h4v7h5V10',
  speaker: 'M3 9h4l5-4v14l-5-4H3V9Zm13-2a7 7 0 0 1 0 10m3-13a11 11 0 0 1 0 16',
  book:'M3 4c4-1 7 0 9 2 2-2 5-3 9-2v15c-4-1-7 0-9 2-2-2-5-3-9-2V4Zm9 2v15',
  chevron:'m9 5 7 7-7 7', back:'m14 6-6 6 6 6', plus:'M12 5v14M5 12h14',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  pages:'M8 3h11a2 2 0 0 1 2 2v12M5 7h10a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Z',
  check:'m5 12 4 4L19 6', cloud:'M7 17H6a4 4 0 1 1 1-8 6 6 0 0 1 11-1 4.5 4.5 0 0 1 0 9h-2m-7-4 3 3 5-6',
  eye:'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4', print:'M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6z',
  undo:'M9 4 3 10l6 6M3 10h11a6 6 0 0 1 0 12', redo:'m15 4 6 6-6 6m6-6H10a6 6 0 0 0 0 12',
  more:'M5 12h.01M12 12h.01M19 12h.01', close:'m6 6 12 12M6 18 18 6',
  settings:'M4 7h16M4 17h16M8 4v6m8 4v6', pencil:'m4 16 12-12 4 4L8 20H4v-4ZM13 7l4 4',
  trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  duplicate:'M9 9h12v12H9zM15 5V3H3v12h2', drag:'M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01',
  image:'M3 3h18v18H3zM3 16l5-5 6 6 3-3 4 4M14 7h.01',
  type:'M4 5V3h16v2M12 3v18M8 21h8', sparkle:'m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5L12 3Z',
  arrowup:'m6 14 6-6 6 6', arrowdown:'m6 10 6 6 6-6', minus:'M5 12h14',
  help:'M9 8a3 3 0 0 1 6 1c0 2-3 2-3 5m0 3h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z',
  layout:'M3 3h18v18H3zM3 10h18M10 10v11', leaf:'M20 3C9 2 2 10 7 16s15 1 13-13ZM5 21l9-12',
  search:'m16 16 5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z', upload:'M12 16V3m-5 5 5-5 5 5M4 16v5h16v-5',
  circle:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z', heart:'M20 5c-3-3-7-1-8 1-1-2-5-4-8-1-5 5 3 12 8 16 5-4 13-11 8-16Z',
};
export const icon = (name, cls = '') => `<svg class="icon ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name] || paths.sparkle}"/></svg>`;
export const iconButton = (action, name, label, attrs = '') => `<button class="icon-button" data-action="${action}" aria-label="${label}" title="${label}" ${attrs}>${icon(name)}</button>`;

export function themeStyle(page){const theme=themes[page.theme]||themes.lavender;return `--page-light:${theme.light};--page-accent:${theme.accent};--page-soft:${theme.soft};--page-ink:${theme.ink}`;}
