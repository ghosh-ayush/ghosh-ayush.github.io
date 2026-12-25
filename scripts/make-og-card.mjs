// Generates the 1200x630 Open Graph card used for link previews on LinkedIn,
// Slack, X, iMessage etc. Social scrapers do not render SVG, so this must be a
// raster image. Re-run with `node scripts/make-og-card.mjs` after editing the
// headline or the colours.
//
// Colours are read from the tokens in src/styles.css and the text is set in the
// site's own typefaces, so the card always matches the page and comes out the
// same on any machine.
import sharp from 'sharp';
import subsetFont from 'subset-font';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';

const W = 1200;
const H = 630;

const data = JSON.parse(await readFile('portfolio-data.json', 'utf8'));
const { name, heroTitle, title, headline, headlineMark, siteUrl } = data.personal;
const host = new URL(siteUrl).host;

// --- colours: the light-theme tokens from the stylesheet ---
const css = await readFile('src/styles.css', 'utf8');
const rootAt = css.indexOf(':root {');
const rootBlock = css.slice(rootAt, css.indexOf('\n}', rootAt));
const token = (n) => {
  const m = rootBlock.match(new RegExp(`--${n}:\\s*([^;]+);`));
  if (!m) throw new Error(`--${n} is not defined in the :root block of src/styles.css`);
  return m[1].trim();
};
const C = { bg: token('hero-bg'), ink: token('hero-ink'), muted: token('hero-muted'), mark: token('hero-mark'), glow: token('hero-glow') };

// --- fonts: fixed-weight TTFs cut from the variable fonts the site ships ---
const tmp = await mkdtemp(path.join(tmpdir(), 'og-card-'));
// The family name stored in a font file (name ID 1), which is what the text
// renderer has to be asked for.
const familyOf = (ttf) => {
  const tables = ttf.readUInt16BE(4);
  for (let i = 0; i < tables; i++) {
    const rec = 12 + i * 16;
    if (ttf.toString('latin1', rec, rec + 4) !== 'name') continue;
    const at = ttf.readUInt32BE(rec + 8);
    const strings = at + ttf.readUInt16BE(at + 4);
    for (let n = 0; n < ttf.readUInt16BE(at + 2); n++) {
      const r = at + 6 + n * 12;
      if (ttf.readUInt16BE(r) !== 3 || ttf.readUInt16BE(r + 6) !== 1) continue; // Windows platform, family name
      const raw = ttf.subarray(strings + ttf.readUInt16BE(r + 10), strings + ttf.readUInt16BE(r + 10) + ttf.readUInt16BE(r + 8));
      return Buffer.from(raw).swap16().toString('utf16le');
    }
  }
  throw new Error('font file has no family name');
};
const fontFile = async (pkg, file, weight) => {
  const woff2 = await readFile(`node_modules/@fontsource-variable/${pkg}/files/${file}`);
  const ttf = await subsetFont(woff2, null, { targetFormat: 'sfnt', keepAllGlyphs: true, variationAxes: { wght: weight } });
  const file_ = path.join(tmp, `${pkg}-${weight}.ttf`);
  await writeFile(file_, ttf);
  return { file: file_, family: familyOf(ttf) };
};
const display = await fontFile('bricolage-grotesque', 'bricolage-grotesque-latin-wght-normal.woff2', 700);
const text = await fontFile('instrument-sans', 'instrument-sans-latin-wght-normal.woff2', 600);

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
// One block of text as a transparent image. `px` is the font size in pixels.
// The family goes in the markup so its name is taken literally.
const block = (markup, font, px, spacing = 0) =>
  sharp({
    text: {
      text: `<span font_family="${esc(font.family)}" size="${px * 1024}">${markup}</span>`,
      fontfile: font.file, dpi: 72, rgba: true, spacing,
    },
  }).png().toBuffer();

// Wrap the headline to roughly 22 characters a line, colouring the marked phrase.
const markAt = headlineMark ? headline.indexOf(headlineMark) : -1;
const markEnd = markAt + (headlineMark ? headlineMark.length : 0);
const lines = [];
let at = 0;
for (const word of headline.split(' ')) {
  const start = headline.indexOf(word, at);
  at = start + word.length;
  const marked = markAt >= 0 && start >= markAt && at <= markEnd;
  const last = lines[lines.length - 1];
  const length = last ? last.reduce((n, w) => n + w.word.length + 1, 0) + word.length : Infinity;
  if (last && length <= 22) last.push({ word, marked });
  else lines.push([{ word, marked }]);
}
const headlineMarkup = lines
  .map((line) => line.map((w) => `<span foreground="${w.marked ? C.mark : C.ink}">${esc(w.word)}</span>`).join(' '))
  .join('\n');

const [eyebrow, head, link] = await Promise.all([
  block(`<span foreground="${C.muted}">${esc(`${name}, ${heroTitle || title}`)}</span>`, text, 30),
  block(`<span letter_spacing="-2200">${headlineMarkup}</span>`, display, 70, -4),
  block(`<span foreground="${C.mark}">${esc(host)}</span>`, text, 26),
]);
const headMeta = await sharp(head).metadata();

// Circular portrait with a hairline ring.
const AVATAR = 236;
const mask = Buffer.from(`<svg width="${AVATAR}" height="${AVATAR}"><circle cx="${AVATAR / 2}" cy="${AVATAR / 2}" r="${AVATAR / 2}" fill="#fff"/></svg>`);
const avatar = await sharp('public/assets/images/headshot.webp')
  .resize(AVATAR, AVATAR, { fit: 'cover' })
  .composite([{ input: mask, blend: 'dest-in' }])
  .png()
  .toBuffer();

const background = Buffer.from(`
<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="glow" cx="88%" cy="4%" r="62%">
      <stop offset="0" stop-color="${C.glow}"/>
      <stop offset="1" stop-color="${C.glow}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="${C.bg}"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <circle cx="232" cy="315" r="${AVATAR / 2 + 10}" fill="none" stroke="${C.mark}" stroke-width="2" opacity="0.8"/>
  <rect x="424" y="${H - 96}" width="56" height="2" fill="${C.mark}"/>
</svg>
`);

const TEXT_X = 424;
const headTop = Math.round((H - headMeta.height) / 2) - 6;
const out = 'public/assets/images/og-card.png';
const png = await sharp(background)
  .composite([
    { input: avatar, left: 232 - AVATAR / 2, top: 315 - AVATAR / 2 },
    { input: eyebrow, left: TEXT_X, top: headTop - 62 },
    { input: head, left: TEXT_X, top: headTop },
    { input: link, left: TEXT_X, top: H - 78 },
  ])
  .png({ compressionLevel: 9 })
  .toBuffer();

await writeFile(out, png);
console.log(`wrote ${out} (${W}x${H}, ${(png.length / 1024).toFixed(1)} kB)`);

// iOS home-screen icon (PNG; iOS ignores SVG here).
await sharp('public/favicon.svg', { density: 400 }).resize(180, 180).png().toFile('public/assets/images/apple-touch-icon.png');
await rm(tmp, { recursive: true, force: true });
