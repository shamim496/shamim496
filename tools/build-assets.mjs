// Builds every SVG in ../assets for the GitHub profile README.
// Run: node tools/build-assets.mjs
//
// Every animation is written so the picture is complete without it: entrance
// effects only use `backwards` fill, so a viewer that ignores CSS animation
// (or has "reduce motion" on) simply sees the finished card.
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const out = join(root, 'assets');
mkdirSync(out, { recursive: true });

// App icons (PNGs in tools/app-icons) are embedded as data URIs: an SVG shown
// with <img> cannot load other files. Under each icon sits a gradient tile with
// the app's initials, so a browser that refuses the embedded image still shows a designed icon.
// Photographic icons are stored as JPEG (flattened on the card colour) to keep the SVGs small.
const appIcon = (file) => {
  const jpg = join(here, 'app-icons', file + '.jpg');
  return existsSync(jpg)
    ? 'data:image/jpeg;base64,' + readFileSync(jpg).toString('base64')
    : 'data:image/png;base64,' + readFileSync(join(here, 'app-icons', file + '.png')).toString('base64');
};

// ---------- design tokens ----------
const SANS = `'Segoe UI', -apple-system, BlinkMacSystemFont, 'Helvetica Neue', Arial, sans-serif`;
const MONO = `ui-monospace, 'SF Mono', 'Cascadia Code', Consolas, 'Liberation Mono', Menlo, monospace`;
const BN = `'Nirmala UI', 'Kohinoor Bangla', 'Bangla Sangam MN', 'Noto Sans Bengali', 'Hind Siliguri', sans-serif`;
const C = {
  bg: '#0B0E14',
  window: '#0D1119',
  border: '#1E2533',
  text: '#E6EDF3',
  sub: '#A2AAB8',
  muted: '#6B7385',
  faint: '#3A4252',
};

// ---------- motion ----------
const MOTION = `
  .rise { animation: rise .9s cubic-bezier(.16,1,.3,1) backwards; }
  @keyframes rise { from { opacity: 0; transform: translateY(14px); } }
  .fade { animation: fade 1.2s ease backwards; }
  @keyframes fade { from { opacity: 0; } }
  .breathe { animation: breathe 7s ease-in-out infinite; }
  @keyframes breathe { 0%, 100% { opacity: .55; } 50% { opacity: 1; } }
  .float { animation: float 6s ease-in-out infinite; }
  @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
  .ping { transform-box: fill-box; transform-origin: center; animation: ping 2.2s cubic-bezier(0,0,.2,1) infinite; }
  @keyframes ping { 0% { transform: scale(1); opacity: .8; } 75%, 100% { transform: scale(3); opacity: 0; } }
  .pulse { transform-box: fill-box; transform-origin: center; animation: pulse 2.8s ease-in-out infinite; }
  @keyframes pulse { 0%, 100% { transform: scale(1); opacity: .7; } 50% { transform: scale(1.45); opacity: 1; } }
  .nudge { animation: nudge 3.6s ease-in-out infinite; }
  @keyframes nudge { 0%, 70%, 100% { transform: translate(0, 0); } 82% { transform: translate(2.5px, -2.5px); } }
  .draw { transform-box: fill-box; transform-origin: left center; animation: draw 1.6s cubic-bezier(.16,1,.3,1) backwards; }
  @keyframes draw { from { transform: scaleX(0); } }
  .blink { animation: blink 1.1s steps(1) infinite; }
  @keyframes blink { 50% { opacity: 0; } }
  .twinkle { animation: twinkle 4s ease-in-out infinite; }
  @keyframes twinkle { 0%, 100% { opacity: 0; } 50% { opacity: .9; } }
  .flow { stroke-dasharray: 4 7; animation: flow 1.4s linear infinite; }
  @keyframes flow { to { stroke-dashoffset: -22; } }
  @media (prefers-reduced-motion: reduce) { * { animation: none !important; } }`;

// ---------- helpers ----------
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const d = (s) => `style="animation-delay:${s.toFixed(2)}s"`;
const r2 = (n) => Math.round(n * 100) / 100;
// **word** -> brighter text
const rich = (s) =>
  s.split(/(\*\*[^*]+\*\*)/).filter(Boolean)
    .map((p) => (p.startsWith('**') ? `<tspan fill="${C.text}">${esc(p.slice(2, -2))}</tspan>` : esc(p)))
    .join('');

const svg = (w, h, label, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(label)}">
<title>${esc(label)}</title>
<style>
  .sans { font-family: ${SANS}; }
  .mono { font-family: ${MONO}; }
  .bn { font-family: ${BN}; }${MOTION}
</style>
${body}
</svg>
`;

const save = (name, content) => {
  writeFileSync(join(out, name), content);
  console.log('wrote assets/' + name.padEnd(36) + Math.round(content.length / 1024) + ' KB');
};

const ICONS = {
  blocks: '<rect x="3" y="3" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="3" width="7.5" height="7.5" rx="2"/><rect x="3" y="13.5" width="7.5" height="7.5" rx="2"/><rect x="13.5" y="13.5" width="7.5" height="7.5" rx="2" fill="#fff"/>',
  phone: '<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10.5 18h3"/>',
  sparkle: '<path d="M12 3l1.9 6.1L20 11l-6.1 1.9L12 19l-1.9-6.1L4 11l6.1-1.9z"/><path d="M19 2.5v4M17 4.5h4"/>',
  layers: '<path d="M12 2.5l9 5-9 5-9-5z"/><path d="M3 12l9 5 9-5"/><path d="M3 16.5l9 5 9-5"/>',
  chart: '<path d="M3 21h18"/><rect x="5" y="11" width="3.5" height="7" rx="1"/><rect x="10.25" y="5" width="3.5" height="13" rx="1"/><rect x="15.5" y="8" width="3.5" height="10" rx="1"/>',
  layout: '<rect x="3" y="3" width="18" height="18" rx="3"/><path d="M3 9h18M9 9v12"/>',
  chat: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/><path d="M8 9h8M8 13h5"/>',
  send: '<path d="M22 2L11 13"/><path d="M22 2l-7 20-4-9-9-4z"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  github: '<path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.4 5.4 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4"/><path d="M9 18c-4.51 2-5-2-7-2"/>',
  arrow: '<path d="M7 17L17 7M8 7h9v9"/>',
  server: '<rect x="3" y="3" width="18" height="7.5" rx="2"/><rect x="3" y="13.5" width="18" height="7.5" rx="2"/><path d="M7 6.75h.01M7 17.25h.01M11 6.75h6M11 17.25h6"/>',
};

const icon = (name, x, y, size = 24, color = '#fff', sw = 2) =>
  `<g transform="translate(${x} ${y}) scale(${r2(size / 24)})" fill="none" stroke="${color}" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</g>`;

// gradient tile with a white icon, a breathing glow under it, and a slow float
const tile = (id, x, y, s, [c1, c2], iconName, floatDelay = 0) => {
  const r = Math.round(s * 0.27);
  const isz = Math.round(s * 0.5);
  return `<defs>
  <linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient>
  <filter id="${id}b" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${r2(s * 0.22)}"/></filter>
</defs>
<g class="float" ${d(floatDelay)}>
  <rect class="breathe" ${d(floatDelay)} x="${x + 4}" y="${y + 8}" width="${s - 8}" height="${s - 8}" rx="${r}" fill="${c1}" opacity="0.6" filter="url(#${id}b)"/>
  <rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${r}" fill="url(#${id})"/>
  <rect x="${x + 0.5}" y="${y + 0.5}" width="${s - 1}" height="${s - 1}" rx="${r - 0.5}" fill="none" stroke="#fff" stroke-opacity="0.28"/>
  ${icon(iconName, x + (s - isz) / 2, y + (s - isz) / 2, isz, '#fff', 2)}
</g>`;
};

// a real app icon: fallback tile + initials, the image, a light sweep, a glow and a slow float
const appIconImg = (id, file, x, y, s, accent, initials, floatDelay = 0) => {
  const r = Math.round(s * 0.23);
  const fs = initials.length > 1 ? s * 0.34 : s * 0.46;
  return `<defs>
  <clipPath id="${id}c"><rect x="${x}" y="${y}" width="${s}" height="${s}" rx="${r}"/></clipPath>
  <filter id="${id}b" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="${r2(s * 0.2)}"/></filter>
  <linearGradient id="${id}f" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${accent}"/><stop offset="1" stop-color="#1E2533"/></linearGradient>
  <linearGradient id="${id}s" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
</defs>
<g class="float" ${d(floatDelay)}>
  <rect class="breathe" ${d(floatDelay)} x="${x + 6}" y="${y + 10}" width="${s - 12}" height="${s - 12}" rx="${r}" fill="${accent}" opacity="0.65" filter="url(#${id}b)"/>
  <g clip-path="url(#${id}c)">
    <rect x="${x}" y="${y}" width="${s}" height="${s}" fill="url(#${id}f)"/>
    <text class="sans" x="${x + s / 2}" y="${r2(y + s / 2 + fs * 0.36)}" font-size="${r2(fs)}" font-weight="700" fill="#fff" text-anchor="middle">${esc(initials)}</text>
    <image href="${appIcon(file)}" x="${x}" y="${y}" width="${s}" height="${s}" preserveAspectRatio="xMidYMid slice"/>
    <rect x="${x - s}" y="${y - s / 2}" width="${r2(s * 0.42)}" height="${s * 2}" fill="url(#${id}s)" transform="rotate(22 ${x + s / 2} ${y + s / 2})">
      <animate attributeName="x" values="${x - s};${x - s};${x + s * 1.6}" keyTimes="0;0.62;1" dur="5.5s" begin="${r2(1.2 + floatDelay * -0.3)}s" repeatCount="indefinite"/>
    </rect>
  </g>
  <rect x="${x + 0.5}" y="${y + 0.5}" width="${s - 1}" height="${s - 1}" rx="${r}" fill="none" stroke="#fff" stroke-opacity="0.18"/>
</g>`;
};

// dark rounded panel: drifting, breathing glows, a fading grid, and a light that runs along the top edge
const panel = (w, h, { glows = [], grid = true, r = 18, edgeDelay = 0 } = {}) => {
  const ew = Math.round(w * 0.32);
  return `<defs>
  <clipPath id="clip"><rect width="${w}" height="${h}" rx="${r}"/></clipPath>
  <pattern id="grid" width="28" height="28" patternUnits="userSpaceOnUse"><path d="M28 0H0V28" fill="none" stroke="#fff" stroke-opacity="0.05"/></pattern>
  <radialGradient id="gridFade" cx="0.5" cy="0" r="1"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset="0.75" stop-color="#fff" stop-opacity="0"/></radialGradient>
  <mask id="gridMask"><rect width="${w}" height="${h}" fill="url(#gridFade)"/></mask>
  ${glows.map((g, i) => `<radialGradient id="glow${i}"><stop offset="0" stop-color="${g.c}" stop-opacity="${g.o}"/><stop offset="1" stop-color="${g.c}" stop-opacity="0"/></radialGradient>`).join('\n  ')}
  <linearGradient id="edge" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
</defs>
<g clip-path="url(#clip)">
  <rect width="${w}" height="${h}" fill="${C.bg}"/>
  ${glows.map((g, i) => `<circle class="breathe" ${d(-i * 2.3)} cx="${g.x}" cy="${g.y}" r="${g.r}" fill="url(#glow${i})"><animate attributeName="cx" values="${g.x};${g.x + (i % 2 ? -1 : 1) * Math.round(w * 0.06)};${g.x}" dur="${14 + i * 3}s" repeatCount="indefinite"/></circle>`).join('\n  ')}
  ${grid ? `<rect width="${w}" height="${h}" fill="url(#grid)" mask="url(#gridMask)"/>` : ''}
  <rect x="0" y="0" width="${w}" height="1" fill="#fff" fill-opacity="0.06"/>
  <rect x="${-ew}" y="0" width="${ew}" height="1.2" fill="url(#edge)"><animate attributeName="x" values="${-ew};${w}" dur="${r2(Math.max(4, w / 160))}s" begin="${r2(edgeDelay)}s" repeatCount="indefinite"/></rect>
</g>
<rect x="0.5" y="0.5" width="${w - 1}" height="${h - 1}" rx="${r - 0.5}" fill="none" stroke="${C.border}"/>`;
};

// mono chip, width fixed with textLength so it looks the same on every OS
const chip = (x, y, label, { h = 28, fs = 12.5, cw = 7.1, dot = null, dotDelay = 0, color = '#C9D1D9' } = {}) => {
  const tl = r2(label.length * cw);
  const padL = dot ? 26 : 12;
  const w = r2(padL + tl + 12);
  const ty = r2(y + h / 2 + fs * 0.36);
  return {
    w,
    s: `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r2(h * 0.3)}" fill="#FFFFFF" fill-opacity="0.04" stroke="#FFFFFF" stroke-opacity="0.1"/>` +
      (dot ? `<circle class="pulse" ${d(dotDelay)} cx="${x + 14}" cy="${y + h / 2}" r="4" fill="${dot}"/>` : '') +
      `<text class="mono" x="${x + padL}" y="${ty}" font-size="${fs}" fill="${color}" textLength="${tl}" lengthAdjust="spacing">${esc(label)}</text>`,
  };
};
const chipRow = (x, y, labels, delay, opts) => {
  let cx = x;
  return labels.map((label, k) => {
    const c = chip(cx, y, label, opts);
    cx = r2(cx + c.w + 8);
    return `<g class="rise" ${d(delay + k * 0.06)}>${c.s}</g>`;
  }).join('\n');
};

const STATUS = {
  live: { label: 'ON GOOGLE PLAY', dot: '#22C55E', color: '#86EFAC' },
  dev: { label: 'IN DEVELOPMENT', dot: '#F59E0B', color: '#FCD34D' },
  soon: { label: 'COMING SOON', dot: '#38BDF8', color: '#7DD3FC' },
};
const statusPill = (rightX, y, st, delay) => {
  const s = STATUS[st];
  const tl = r2(s.label.length * 6.9);
  const w = r2(26 + tl + 12);
  const x = r2(rightX - w);
  return `<g class="rise" ${d(delay)}>
  <rect x="${x}" y="${y}" width="${w}" height="26" rx="13" fill="${s.dot}" fill-opacity="0.1" stroke="${s.dot}" stroke-opacity="0.35"/>
  <circle class="ping" cx="${x + 14}" cy="${y + 13}" r="3.5" fill="${s.dot}"/>
  <circle cx="${x + 14}" cy="${y + 13}" r="3.5" fill="${s.dot}"/>
  <text class="mono" x="${x + 25}" y="${y + 17.2}" font-size="11" fill="${s.color}" textLength="${tl}" lengthAdjust="spacing">${s.label}</text>
</g>`;
};

// =====================================================================
// HERO
// =====================================================================
{
  const W = 1000, H = 372;
  const code = [
    [['kw', 'const '], ['v', 'shamim'], ['p', ' = {']],
    [['p', '  '], ['k', 'role'], ['p', ': '], ['s', '"Software Engineer"'], ['p', ',']],
    [['p', '  '], ['k', 'company'], ['p', ': '], ['s', '"BDTHEMES"'], ['p', ',']],
    [['p', '  '], ['k', 'stack'], ['p', ': ['], ['s', '"WordPress"'], ['p', ', '], ['s', '"React"'], ['p', ', '], ['s', '"AI"'], ['p', '],']],
    [['p', '  '], ['k', 'shipped'], ['p', ': '], ['s', '"11 apps on Google Play"'], ['p', ',']],
    [['p', '  '], ['k', 'from'], ['p', ': '], ['s', '"Bangladesh"'], ['p', ',']],
    [['p', '};']],
  ];
  const col = { kw: '#C084FC', v: '#E6EDF3', p: '#8B93A3', k: '#7DD3FC', s: '#86EFAC' };
  const wx = 562, wy = 52, ww = 390, wh = 268;
  const typeStart = 0.9, typeGap = 0.42;
  const lineY = (i) => wy + 62 + i * 25;
  const codeLines = code.map((toks, i) =>
    `<text class="mono" x="${wx + 30}" y="${lineY(i)}" font-size="12" fill="${C.faint}" text-anchor="end">${i + 1}</text>` +
    `<text class="mono" x="${wx + 46}" y="${lineY(i)}" font-size="14" xml:space="preserve" style="white-space:pre">${toks.map(([t, s]) => `<tspan fill="${col[t]}">${esc(s)}</tspan>`).join('')}</text>`).join('\n');
  // typing: a cover in the window colour slides right off each line, in steps
  const covers = code.map((toks, i) => {
    const chars = toks.reduce((n, [, s]) => n + s.length, 0);
    return `<rect class="type" style="animation-delay:${r2(typeStart + i * typeGap)}s;animation-timing-function:steps(${Math.max(4, chars)},end)" x="${wx + 40}" y="${lineY(i) - 17}" width="${ww - 44}" height="23" fill="${C.window}"/>`;
  }).join('\n');
  const typedAt = r2(typeStart + code.length * typeGap + 0.2);
  const cursorY = lineY(code.length);

  const meta = [
    { x: 56, k: 'BASED IN', v: 'Bogura, Bangladesh' },
    { x: 232, k: 'FOCUS', v: 'WordPress · React · AI' },
    { x: 412, k: 'ON GOOGLE PLAY', v: '11 live apps' },
  ];
  const stars = [[520, 38], [478, 112], [548, 244], [968, 26], [984, 352], [28, 352], [318, 30], [700, 352], [460, 342]];

  const body = `${panel(W, H, { glows: [
    { x: 110, y: -70, r: 430, c: '#3B82F6', o: 0.32 },
    { x: 930, y: 440, r: 420, c: '#8B5CF6', o: 0.28 },
    { x: 640, y: 30, r: 230, c: '#EC4899', o: 0.10 },
  ] })}
<defs>
  <linearGradient id="name" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#FFFFFF"/><stop offset="0.55" stop-color="#DBEAFE"/><stop offset="1" stop-color="#C4B5FD"/></linearGradient>
  <linearGradient id="shine" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="180" y2="0">
    <stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="0.5" stop-color="#fff" stop-opacity="0.85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    <animateTransform attributeName="gradientTransform" type="translate" values="-240 0;-240 0;640 0" keyTimes="0;0.6;1" dur="7s" begin="1.5s" repeatCount="indefinite"/>
  </linearGradient>
  <filter id="shadow" x="-20%" y="-20%" width="140%" height="150%"><feGaussianBlur stdDeviation="16"/></filter>
  <clipPath id="codeClip"><rect x="${wx + 1}" y="${wy + 39}" width="${ww - 2}" height="${wh - 40}"/></clipPath>
</defs>
<style>
  .type { transform: translateX(${ww}px); animation: type .5s backwards; }
  @keyframes type { from { transform: translateX(0); } to { transform: translateX(${ww}px); } }
</style>

${stars.map(([x, y], i) => `<circle class="twinkle" ${d(i * 0.55)} cx="${x}" cy="${y}" r="${i % 3 ? 1.1 : 1.6}" fill="#fff"/>`).join('\n')}

<!-- role pill -->
<g class="rise" ${d(0.05)}>
  <rect x="56" y="50" width="286" height="30" rx="15" fill="#FFFFFF" fill-opacity="0.04" stroke="#FFFFFF" stroke-opacity="0.12"/>
  <circle class="ping" cx="75" cy="65" r="4" fill="#22C55E"/>
  <circle cx="75" cy="65" r="4" fill="#22C55E"/>
  <text class="mono" x="90" y="69.5" font-size="11.5" fill="#C9D1D9" textLength="236" lengthAdjust="spacing">SOFTWARE ENGINEER · BDTHEMES</text>
</g>

<!-- name + tagline -->
<g class="rise" ${d(0.15)}>
  <text class="sans" x="54" y="148" font-size="62" font-weight="700" letter-spacing="-1.5" fill="url(#name)">Shamim Hasan</text>
  <text class="sans" x="54" y="148" font-size="62" font-weight="700" letter-spacing="-1.5" fill="url(#shine)">Shamim Hasan</text>
</g>
<g class="rise" ${d(0.3)}>
  <text class="sans" x="56" y="194" font-size="19.5" fill="${C.sub}">I build <tspan fill="${C.text}">WordPress products</tspan>, <tspan fill="${C.text}">React</tspan> and <tspan fill="${C.text}">React Native</tspan></text>
  <text class="sans" x="56" y="224" font-size="19.5" fill="${C.sub}">apps, and <tspan fill="${C.text}">local AI models that speak Bangla</tspan>.</text>
</g>

<rect class="draw" ${d(0.5)} x="56" y="258" width="470" height="1" fill="#FFFFFF" fill-opacity="0.1"/>
${meta.map((m, i) => `<g class="rise" ${d(0.6 + i * 0.1)}><text class="mono" x="${m.x}" y="290" font-size="10.5" letter-spacing="1.4" fill="${C.muted}">${m.k}</text>
<text class="sans" x="${m.x}" y="314" font-size="14.5" fill="${C.text}">${esc(m.v)}</text></g>`).join('\n')}

<!-- code window -->
<g class="rise" ${d(0.35)}>
<g class="float" ${d(-1)}>
<rect x="${wx + 4}" y="${wy + 14}" width="${ww}" height="${wh}" rx="14" fill="#000" opacity="0.55" filter="url(#shadow)"/>
<rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" rx="14" fill="${C.window}" stroke="#262E3D"/>
<rect x="${wx + 1}" y="${wy + 1}" width="${ww - 2}" height="37" rx="13" fill="#FFFFFF" fill-opacity="0.025"/>
<rect x="${wx}" y="${wy + 38}" width="${ww}" height="1" fill="#262E3D"/>
<circle cx="${wx + 20}" cy="${wy + 19}" r="5.5" fill="#FF5F57"/>
<circle cx="${wx + 38}" cy="${wy + 19}" r="5.5" fill="#FEBC2E"/>
<circle cx="${wx + 56}" cy="${wy + 19}" r="5.5" fill="#28C840"/>
<text class="mono" x="${wx + ww / 2}" y="${wy + 23.5}" font-size="12" fill="${C.muted}" text-anchor="middle">about.ts</text>
${codeLines}
<g clip-path="url(#codeClip)">
${covers}
</g>
<text class="mono" x="${wx + 30}" y="${cursorY}" font-size="12" fill="${C.faint}" text-anchor="end">${code.length + 1}</text>
<g class="fade" ${d(typedAt)}><rect class="blink" x="${wx + 46}" y="${cursorY - 13}" width="8" height="17" rx="1.5" fill="#A78BFA"/></g>
</g>
</g>`;
  save('hero.svg', svg(W, H, 'Shamim Hasan, Software Engineer at BDTHEMES. I build WordPress products, React and React Native apps, and local AI models that speak Bangla. 11 apps live on Google Play.', body));
}

// =====================================================================
// WHAT I DO
// =====================================================================
{
  const W = 1000, H = 512, cw = 468, ch = 224;
  const cards = [
    {
      t: 'WordPress product engineering', tags: 'PHP · GUTENBERG · ELEMENTOR · WOOCOMMERCE', icon: 'blocks', c: ['#2563EB', '#38BDF8'], tagC: '#7DD3FC',
      lines: ['Day job at **BDTHEMES**: features and fixes for', '**ZoloBlocks** and **Ultimate Store Kit**, plus custom', 'Gutenberg blocks and Elementor widgets.'],
    },
    {
      t: 'Mobile apps and games', tags: 'REACT NATIVE · EXPO · WEBSOCKET · POSTGRESQL', icon: 'phone', c: ['#EC4899', '#F97316'], tagC: '#F9A8D4',
      lines: ['**11 apps live on Google Play** with React Native', 'and Expo: AI photo editors, a POS, rent and loan', 'tools, a doctor app and **multiplayer games**.'],
    },
    {
      t: 'Local AI models', tags: 'PYTHON · UNSLOTH · QLORA · GGUF · OLLAMA · RAG', icon: 'sparkle', c: ['#8B5CF6', '#6366F1'], tagC: '#C4B5FD',
      lines: ['I build and **fine-tune local AI models**: prepare the', 'data, train with **QLoRA**, export to **GGUF** and run', 'them on my own GPU. **Bangla first**, no cloud API.'],
    },
    {
      t: 'Strong fundamentals', tags: 'C · JAVA · SPRING BOOT · SOCKETS', icon: 'layers', c: ['#10B981', '#14B8A6'], tagC: '#6EE7B7',
      lines: ['Console systems in **C** with file handling, a **Java**', 'Swing chat app over sockets, and **Spring Boot**', 'REST APIs with a React front end.'],
    },
  ];
  const parts = cards.map((cd, i) => {
    const x = 24 + (i % 2) * (cw + 16);
    const y = 24 + Math.floor(i / 2) * (ch + 16);
    const t0 = 0.1 + i * 0.12;
    return `<g class="rise" ${d(t0)}>
<defs>
  <clipPath id="cc${i}"><rect x="${x}" y="${y}" width="${cw}" height="${ch}" rx="14"/></clipPath>
  <radialGradient id="cg${i}"><stop offset="0" stop-color="${cd.c[0]}" stop-opacity="0.22"/><stop offset="1" stop-color="${cd.c[0]}" stop-opacity="0"/></radialGradient>
</defs>
<g clip-path="url(#cc${i})">
  <rect x="${x}" y="${y}" width="${cw}" height="${ch}" fill="#FFFFFF" fill-opacity="0.022"/>
  <circle class="breathe" ${d(-i * 1.7)} cx="${x + 30}" cy="${y + 20}" r="190" fill="url(#cg${i})"/>
</g>
<rect x="${x + 0.5}" y="${y + 0.5}" width="${cw - 1}" height="${ch - 1}" rx="13.5" fill="none" stroke="#FFFFFF" stroke-opacity="0.08"/>
${tile('t' + i, x + 24, y + 24, 44, cd.c, cd.icon, -i * 1.4)}
<text class="mono" x="${x + cw - 24}" y="${y + 40}" font-size="12" fill="${C.faint}" text-anchor="end">0${i + 1}</text>
<text class="sans" x="${x + 24}" y="${y + 100}" font-size="21" font-weight="600" fill="${C.text}">${esc(cd.t)}</text>
<text class="mono" x="${x + 24}" y="${y + 124}" font-size="11" letter-spacing="1.1" fill="${cd.tagC}">${esc(cd.tags)}</text>
${cd.lines.map((l, j) => `<text class="sans" x="${x + 24}" y="${y + 157 + j * 23}" font-size="15.5" fill="${C.sub}">${rich(l)}</text>`).join('\n')}
</g>`;
  }).join('\n');
  save('what-i-do.svg', svg(W, H, 'What I do: WordPress product engineering at BDTHEMES, mobile apps and games with 11 apps on Google Play, building and fine-tuning local AI models for Bangla, and strong fundamentals in C and Java.',
    panel(W, H, { glows: [{ x: 0, y: 0, r: 460, c: '#3B82F6', o: 0.14 }, { x: 1000, y: 512, r: 460, c: '#8B5CF6', o: 0.14 }], grid: true }) + '\n' + parts));
}

// =====================================================================
// APPS AND GAMES: one 3-column grid of cards with the real store icons
// =====================================================================
// Listed in grid order, three to a row.
const apps = [
  {
    file: 'eaipe', name: 'Eaipe', sub: 'Easy AI Photo Edit', initials: 'E', status: 'live', accent: '#C026D3',
    lines: ['**One photo, 3000+ ideas**: pick', 'an AI template, add a photo', 'and generate. **10K+ downloads**.'],
    chips: ['React Native', 'Expo', 'REST API'],
  },
  {
    file: 'medhabi', name: 'Medhabi', bn: 'মেধাবী', sub: 'Question bank', initials: 'M', status: 'live', accent: '#10B981',
    lines: ['Teachers build papers, export', '**PDF and OMR**, scan OMR sheets.', 'Students sit **online tests**.'],
    chips: ['React Native', 'Expo', 'MathJax'],
  },
  {
    file: 'sohozkaj-studio', name: 'SohozKaj Studio', sub: 'AI photo studio', initials: 'SS', status: 'live', accent: '#F97316',
    lines: ['**Passport and visa photos** in', 'the exact size, AI templates', 'and **bulk edits**, print-ready.'],
    chips: ['AI', 'Bulk edit', 'Print-ready'],
  },
  {
    file: 'beponi', name: 'Beponi', sub: 'Smart mobile POS', initials: 'B', status: 'live', accent: '#3B82F6',
    lines: ['POS and admin app for a SaaS', 'ERP: sell, **scan barcodes**,', 'print receipts, **move stock**.'],
    chips: ['React Native', 'TanStack Query'],
  },
  {
    file: 'sohozkaj', name: 'SohozKaj', bn: 'সহজ কাজ', sub: 'Photo and AI toolkit', initials: 'SK', status: 'live', accent: '#F59E0B',
    lines: ['**Photo editing**, documents,', 'design, print and **AI tools**,', 'with **1K+ downloads**.'],
    chips: ['React', 'Capacitor', 'Contributor'],
  },
  {
    file: 'one-health', name: 'One Health', sub: 'Doctor and patient app', initials: 'OH', status: 'live', accent: '#14B8A6',
    lines: ['A **live serial queue** for the', "doctor's chamber, prescriptions", 'and a **GPS health directory**.'],
    chips: ['React Native', 'Expo', 'Zustand'],
  },
  {
    file: 'rm-calculator', name: 'RM Calculator', sub: 'Credit tools for bankers', initials: 'RM', status: 'live', accent: '#34D399',
    lines: ['A credit workbench for bank', 'RMs: **DSCR, DBR and EMI**,', 'field visits, **early warnings**.'],
    chips: ['Fintech', 'SME credit'],
  },
  {
    file: 'ashroy', name: 'Ashroy', bn: 'আশ্রয়', sub: 'Rent management', initials: 'A', status: 'live', accent: '#6366F1',
    lines: ['Rent, flats and tenants in one', 'place: **bKash/Nagad** payments,', 'repairs and a **gate visitor log**.'],
    chips: ['Multi-role', 'Bangla · English'],
  },
  {
    file: 'snapzilo', name: 'SnapZilo', sub: 'Screenshot manager', initials: 'SZ', status: 'live', accent: '#2563EB',
    lines: ['Reads and sorts screenshots', '**fully on the phone**, finds Wi-Fi', 'codes and orders. **Bangla search**.'],
    chips: ['On-device OCR', 'No internet'],
  },
];

const games = [
  {
    file: 'chokka-ludo', name: 'Chokka Ludo', bn: 'ছক্কা লুডু', initials: 'CL', status: 'live', accent: '#EF4444',
    lines: ['Ludo for 2 to 4 players with', 'bots, pass-and-play, **online**', '**rooms** and a **3D shader dice**.'],
    chips: ['Online', 'expo-gl'],
  },
  {
    file: 'carrom-board', name: 'Carrom Board', bn: 'ক্যারাম বোর্ড', initials: 'CB', status: 'live', accent: '#D97706',
    lines: ['Classic, freestyle and disc', 'pool vs the computer or', '**online**, plus **12 trick shots**.'],
    chips: ['Online', 'Reanimated'],
  },
  {
    file: 'sholo-guti', name: 'Sholo Guti', bn: 'ষোলো গুটি', initials: 'SG', status: 'soon', accent: '#B45309',
    lines: ['The traditional 16-guti game', 'on a **3D wooden board**: vs AI,', 'two players or **online**.'],
    chips: ['Online', 'Three.js'],
  },
];

// i is the card's place in the whole grid, so the entrance runs as a wave across the rows
const gridCard = (c, i, prefix) => {
  const W = 328, H = 320;
  const t0 = r2((i % 3) * 0.1 + Math.floor(i / 3) * 0.12);
  const subLine = [
    c.bn ? `<tspan class="bn" fill="${c.sub ? C.text : C.sub}">${esc(c.bn)}</tspan>` : '',
    c.bn && c.sub ? `<tspan fill="${C.faint}">  ·  </tspan>` : '',
    c.sub ? esc(c.sub) : '',
  ].join('');
  const body = `${panel(W, H, { glows: [{ x: 60, y: 50, r: 230, c: c.accent, o: 0.28 }, { x: W, y: H, r: 200, c: c.accent, o: 0.09 }], grid: false, r: 16, edgeDelay: (i % 4) * 0.8 })}
<g class="rise" ${d(t0)}>${appIconImg('ic', c.file, 24, 24, 76, c.accent, c.initials, -i * 0.9)}</g>
${statusPill(W - 22, 24, c.status, t0 + 0.1)}
<g class="rise" ${d(t0 + 0.08)}><text class="sans" x="24" y="134" font-size="22" font-weight="650" fill="${C.text}">${esc(c.name)}</text></g>
<g class="rise" ${d(t0 + 0.14)}><text class="sans" x="24" y="160" font-size="15" fill="${C.muted}">${subLine}</text></g>
${c.lines.map((l, j) => `<g class="rise" ${d(t0 + 0.2 + j * 0.06)}><text class="sans" x="24" y="${194 + j * 22}" font-size="15.5" fill="${C.sub}">${rich(l)}</text></g>`).join('\n')}
${chipRow(24, 264, c.chips, t0 + 0.4)}`;
  const label = `${c.name}${c.bn ? ' (' + c.bn + ')' : ''}${c.sub ? ', ' + c.sub : ''}: ${c.lines.join(' ').replace(/\*\*/g, '')}`;
  save(`${prefix}-${c.file}.svg`, svg(W, H, label, body));
};
apps.forEach((a, i) => gridCard(a, i, 'app'));
games.forEach((g, i) => gridCard(g, apps.length + i, 'game'));

// the server behind the games, with live traffic between the games and the server
{
  const W = 1000, H = 160;
  const sx = 902, sy = 54, ss = 52; // server tile
  const scx = sx, scy = sy + ss / 2;
  const nodes = games.map((g, i) => ({ ...g, x: 646 + (i === 1 ? -18 : 0), y: 16 + i * 44, s: 34 }));
  const paths = nodes.map((n, i) => `M${n.x + n.s + 6} ${n.y + n.s / 2} C ${n.x + 150} ${n.y + n.s / 2}, ${scx - 110} ${scy}, ${scx - 8} ${scy}`);
  const body = `${panel(W, H, { glows: [{ x: 60, y: 60, r: 280, c: '#F59E0B', o: 0.14 }, { x: 930, y: 160, r: 320, c: '#8B5CF6', o: 0.16 }], grid: true, r: 16, edgeDelay: 2 })}
<g class="rise" ${d(1.1)}>${tile('srv', 32, 32, 48, ['#F59E0B', '#EF4444'], 'server', -0.5)}</g>
<g class="rise" ${d(1.18)}><text class="sans" x="100" y="54" font-size="20" font-weight="600" fill="${C.text}">One game server behind all of them</text></g>
<g class="rise" ${d(1.24)}><text class="sans" x="100" y="82" font-size="15.5" fill="${C.sub}">${rich('Online matches over **WebSocket**, accounts in **PostgreSQL**,')}</text></g>
<g class="rise" ${d(1.3)}><text class="sans" x="100" y="105" font-size="15.5" fill="${C.sub}">${rich('and **one sign-in** shared by every game.')}</text></g>
${chipRow(100, 118, ['Node.js', 'WebSocket', 'PostgreSQL'], 1.4, { h: 26, fs: 12, cw: 6.9 })}

<!-- live traffic -->
<defs>${paths.map((p, i) => `<path id="wire${i}" d="${p}"/>`).join('')}</defs>
<g class="fade" ${d(1.3)}>
${paths.map((p, i) => `<path d="${p}" fill="none" stroke="#FFFFFF" stroke-opacity="0.08" stroke-width="1.5"/>
<path class="flow" ${d(-i * 0.4)} d="${p}" fill="none" stroke="${nodes[i].accent}" stroke-opacity="0.45" stroke-width="1.5"/>
<circle r="3.2" fill="#FDE68A"><animateMotion dur="2.6s" begin="${r2(i * 0.7)}s" repeatCount="indefinite" rotate="auto"><mpath href="#wire${i}"/></animateMotion></circle>
<circle r="2.6" fill="#C4B5FD"><animateMotion dur="2.6s" begin="${r2(1.3 + i * 0.7)}s" repeatCount="indefinite" keyPoints="1;0" keyTimes="0;1" calcMode="linear"><mpath href="#wire${i}"/></animateMotion></circle>`).join('\n')}
${nodes.map((n, i) => appIconImg('n' + i, 'mini-' + n.file, n.x, n.y, n.s, n.accent, n.initials, -i * 0.9)).join('\n')}
<circle class="ping" cx="${sx + ss / 2}" cy="${sy + ss / 2}" r="${ss / 2}" fill="none" stroke="#F59E0B" stroke-opacity="0.5"/>
${tile('srv2', sx, sy, ss, ['#F59E0B', '#EF4444'], 'server', -2)}
<text class="mono" x="${sx + ss / 2}" y="${sy + ss + 22}" font-size="10" letter-spacing="1.5" fill="${C.muted}" text-anchor="middle">SERVER</text>
</g>`;
  save('games-server.svg', svg(W, H, 'One game server behind all of them: online matches over WebSocket, accounts in PostgreSQL and one sign-in shared by every game. Node.js.', body));
}

// =====================================================================
// OPEN-SOURCE PROJECT CARDS
// =====================================================================
const projects = [
  {
    file: 'project-zoloblocks.svg', title: 'ZoloBlocks', repo: 'bdthemes/zoloblocks', icon: 'layers', c: ['#6366F1', '#EC4899'],
    lines: ['A **Gutenberg block designer** plugin by BDTHEMES.', 'My **50+ pull requests**: pricing table, review', 'carousel, video, tabs, lightbox, security, i18n.'],
    chips: ['Gutenberg', 'React', 'PHP', 'Contributor'],
  },
  {
    file: 'project-faq-model.svg', title: 'Local Bangla FAQ Bot', repo: 'shamim496/faq-model', icon: 'sparkle', c: ['#8B5CF6', '#6366F1'],
    lines: ['Answers customer questions in **Bangla, offline**.', 'Finds the closest FAQ with bge-m3 embeddings,', 'then a **local LLM** replies in a chosen voice.'],
    chips: ['Python', 'Ollama', 'RAG', 'bge-m3'],
  },
  {
    file: 'project-plugins-dashboard.svg', title: 'My Plugins Dashboard', repo: 'shamim496/swift-plugin-tracker', icon: 'chart', c: ['#3B82F6', '#06B6D4'],
    lines: ['A **WordPress admin dashboard** that tracks stats', 'for chosen plugins from WordPress.org, with an', '**active-install checker** and AJAX-powered views.'],
    chips: ['WordPress', 'PHP', 'JavaScript'],
  },
  {
    file: 'project-gutenberg-boilerplate.svg', title: 'Gutenberg Block Boilerplate', repo: 'shamim496/Bdthemes-block', icon: 'blocks', c: ['#10B981', '#0EA5E9'],
    lines: ['A starter for **custom Gutenberg blocks** built on', '@wordpress/scripts. Unlike create-block, it keeps', '**many blocks in one plugin**, neatly organised.'],
    chips: ['Gutenberg', 'React', '@wordpress/scripts'],
  },
  {
    file: 'project-elementor-widgets.svg', title: 'Elementor Widgets', repo: 'shamim496/Elementor-Widgets', icon: 'layout', c: ['#F43F5E', '#A21CAF'],
    lines: ['Custom **Elementor widgets**: dual heading, protected', 'content, time element and more. Plus small', '**WordPress plugins** like post-to-QR-code.'],
    chips: ['Elementor', 'PHP', 'WordPress'],
  },
  {
    file: 'project-java-chat.svg', title: 'Java Chat App', repo: 'shamim496/chatApp', icon: 'chat', c: ['#F59E0B', '#EF4444'],
    lines: ['**Real-time multi-user chat** with Java Swing and', 'sockets: image sharing, timestamps, join alerts.', 'Runs on **localhost, LAN or over the internet**.'],
    chips: ['Java', 'Swing', 'Sockets'],
  },
];

projects.forEach((p, i) => {
  const W = 492, H = 252;
  const t0 = i * 0.1;
  const body = `${panel(W, H, { glows: [{ x: W - 20, y: 10, r: 260, c: p.c[0], o: 0.26 }, { x: 40, y: H + 40, r: 200, c: p.c[1], o: 0.10 }], grid: false, r: 16, edgeDelay: i * 0.6 })}
<g class="rise" ${d(t0)}>${tile('tile', 28, 28, 46, p.c, p.icon, -i)}</g>
<g class="rise" ${d(t0 + 0.08)}><text class="sans" x="90" y="50" font-size="21" font-weight="650" fill="${C.text}">${esc(p.title)}</text>
<text class="mono" x="90" y="71" font-size="12.5" fill="${C.muted}">${esc(p.repo)}</text></g>
<g class="nudge" ${d(i * 0.4)}>${icon('arrow', W - 46, 30, 18, C.muted, 2)}</g>
${p.lines.map((l, j) => `<g class="rise" ${d(t0 + 0.16 + j * 0.06)}><text class="sans" x="28" y="${120 + j * 24}" font-size="16" fill="${C.sub}">${rich(l)}</text></g>`).join('\n')}
${chipRow(28, 196, p.chips, t0 + 0.36)}`;
  save(p.file, svg(W, H, `${p.title} (${p.repo}): ${p.lines.join(' ').replace(/\*\*/g, '')}`, body));
});

// =====================================================================
// TOOLBOX
// =====================================================================
{
  const W = 1000;
  const rows = [
    ['WORDPRESS', [['WordPress', '#3D9BE9'], ['Gutenberg', '#5B7CFA'], ['Elementor', '#E23E6B'], ['WooCommerce', '#B07AA5']]],
    ['FRONTEND', [['JavaScript', '#F7DF1E'], ['React', '#61DAFB'], ['HTML5', '#E34F26'], ['CSS3', '#4B8BF5'], ['Sass', '#CC6699'], ['Bootstrap', '#9B6FE0'], ['jQuery', '#3D9BE9']]],
    ['MOBILE', [['React Native', '#61DAFB'], ['Expo', '#E6EDF3'], ['Zustand', '#C9A27E'], ['TanStack Query', '#FF4154'], ['Reanimated', '#A78BFA']]],
    ['BACKEND', [['PHP', '#8892BF'], ['Node.js', '#5FA04E'], ['WebSocket', '#F59E0B'], ['PostgreSQL', '#6A9FD8'], ['MySQL', '#5B9BD5'], ['Java', '#ED8B00'], ['Spring Boot', '#6DB33F']]],
    ['AI / ML', [['Python', '#FFD43B'], ['PyTorch', '#EE4C2C'], ['Unsloth', '#4ADE80'], ['QLoRA', '#A78BFA'], ['GGUF', '#F472B6'], ['Ollama', '#E6EDF3'], ['RAG', '#A78BFA']]],
    ['TOOLS', [['Git', '#F05032'], ['GitHub', '#E6EDF3'], ['VS Code', '#23A9F2'], ['Vite', '#8B8FFF']]],
  ];
  const top = 26, rh = 50;
  const H = top + rows.length * rh + 22;
  let n = 0;
  const parts = rows.map(([label, items], i) => {
    const y = top + i * rh;
    let x = 200;
    const chips = items.map(([name, dot]) => {
      const c = chip(x, y + 10, name, { h: 30, fs: 13, cw: 7.4, dot, dotDelay: (n++) * 0.11 });
      x = r2(x + c.w + 10);
      return c.s;
    }).join('');
    return `<g class="rise" ${d(0.1 + i * 0.08)}>
<text class="mono" x="40" y="${y + 30}" font-size="11.5" letter-spacing="1.6" fill="${C.muted}">${esc(label)}</text>
${chips}
</g>
${i < rows.length - 1 ? `<rect class="draw" ${d(0.3 + i * 0.08)} x="40" y="${y + rh}" width="${W - 80}" height="1" fill="#FFFFFF" fill-opacity="0.05"/>` : ''}`;
  }).join('\n');
  save('toolbox.svg', svg(W, H, 'Toolbox: ' + rows.map(([l, it]) => `${l}: ${it.map((x) => x[0]).join(', ')}`).join('. '),
    panel(W, H, { glows: [{ x: 1000, y: 0, r: 420, c: '#8B5CF6', o: 0.14 }, { x: 0, y: H, r: 380, c: '#3B82F6', o: 0.12 }], grid: true }) + '\n' + parts));
}

// =====================================================================
// CONTACT BUTTONS
// =====================================================================
[
  { file: 'btn-telegram.svg', label: 'Telegram', sub: 't.me/Shamimhasan496', icon: 'send', c: ['#38BDF8', '#2563EB'] },
  { file: 'btn-bdthemes.svg', label: 'BDTHEMES', sub: 'bdthemes.com', icon: 'globe', c: ['#A78BFA', '#7C3AED'] },
  { file: 'btn-github.svg', label: 'All repositories', sub: 'github.com/shamim496', icon: 'github', c: ['#64748B', '#334155'] },
].forEach((b, i) => {
  const W = 320, H = 68;
  const body = `${panel(W, H, { glows: [{ x: 30, y: 34, r: 120, c: b.c[0], o: 0.18 }], grid: false, r: 16, edgeDelay: i * 0.9 })}
<g class="rise" ${d(i * 0.1)}>${tile('tile', 14, 14, 40, b.c, b.icon, -i * 1.5)}
<text class="sans" x="68" y="32" font-size="17" font-weight="600" fill="${C.text}">${esc(b.label)}</text>
<text class="mono" x="68" y="51" font-size="12" fill="${C.muted}">${esc(b.sub)}</text></g>
<g class="nudge" ${d(i * 0.5)}>${icon('arrow', W - 38, 25, 18, C.muted, 2)}</g>`;
  save(b.file, svg(W, H, `${b.label}: ${b.sub}`, body));
});

// =====================================================================
// FOOTER
// =====================================================================
{
  const W = 1000, H = 150;
  const body = `${panel(W, H, { glows: [{ x: 500, y: 230, r: 360, c: '#8B5CF6', o: 0.3 }, { x: 160, y: -60, r: 260, c: '#3B82F6', o: 0.16 }], grid: true })}
<g class="rise" ${d(0.1)}><text class="sans" x="500" y="72" font-size="22" font-style="italic" fill="${C.text}" text-anchor="middle">“Build something useful. Keep learning. Keep improving.”</text></g>
<g class="rise" ${d(0.25)}><text class="mono" x="500" y="106" font-size="11" letter-spacing="2" fill="${C.muted}" text-anchor="middle">SHAMIM HASAN  ·  SOFTWARE ENGINEER  ·  BANGLADESH</text></g>`;
  save('footer.svg', svg(W, H, '“Build something useful. Keep learning. Keep improving.” Shamim Hasan, Software Engineer, Bangladesh.', body));
}

// =====================================================================
// SECTION HEADERS (light + dark, picked by <picture> in the README)
// =====================================================================
const headers = [
  ['what-i-do', '01', 'What I do', ''],
  ['apps', '02', "Apps I'm building", '11 ON GOOGLE PLAY'],
  ['work', '03', 'Open-source work', 'PUBLIC REPOS'],
  ['toolbox', '04', 'Toolbox', ''],
  ['activity', '05', 'GitHub activity', ''],
  ['connect', '06', "Let's connect", ''],
];
const themes = {
  light: { num: '#7C3AED', title: '#1F2328', line: '#D0D7DE' },
  dark: { num: '#A78BFA', title: '#E6EDF3', line: '#3D444D' },
};
for (const [slug, num, title, caption] of headers) {
  for (const [mode, t] of Object.entries(themes)) {
    const W = 1000, H = 64;
    const lineX = 36 + Math.round(title.length * 13.6) + 26;
    const capW = caption ? r2(caption.length * 8.2) : 0;
    const lineEnd = caption ? W - capW - 22 : W;
    const body = `<defs><linearGradient id="ln" x1="0" x2="1"><stop offset="0" stop-color="${t.line}"/><stop offset="1" stop-color="${t.line}" stop-opacity="${caption ? 0.5 : 0}"/></linearGradient></defs>
<g class="rise"><text class="mono" x="2" y="40" font-size="13" font-weight="600" fill="${t.num}">${num}</text></g>
<g class="rise" ${d(0.08)}><text class="sans" x="36" y="42" font-size="26" font-weight="650" letter-spacing="-0.3" fill="${t.title}">${esc(title)}</text></g>
<rect class="draw" ${d(0.25)} x="${lineX}" y="33" width="${lineEnd - lineX}" height="1" fill="url(#ln)"/>
${caption ? `<g class="fade" ${d(0.6)}><circle class="pulse" cx="${r2(W - capW - 12)}" cy="34" r="3" fill="${t.num}"/><text class="mono" x="${W}" y="38" font-size="11.5" fill="${t.num}" text-anchor="end" textLength="${capW}" lengthAdjust="spacing">${esc(caption)}</text></g>` : ''}`;
    save(`h-${slug}-${mode}.svg`, svg(W, H, `${num} ${title}`, body));
  }
}
