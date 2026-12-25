// Generates the 1200x630 Open Graph card used for link previews on LinkedIn,
// Slack, X, iMessage etc. Social scrapers do not render SVG, so this must be a
// raster image. Re-run with `node scripts/make-og-card.mjs` after editing copy.
import sharp from 'sharp';
import { readFile, writeFile } from 'node:fs/promises';

const W = 1200;
const H = 630;

const data = JSON.parse(await readFile('portfolio-data.json', 'utf8'));
const { name, title, headline } = data.personal;

// Wrap the headline to roughly 22 characters a line.
const lines = headline.split(' ').reduce((acc, w) => {
  const last = acc[acc.length - 1];
  if (last && (last + ' ' + w).length <= 22) acc[acc.length - 1] = last + ' ' + w;
  else acc.push(w);
  return acc;
}, []);

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Circular avatar, composited over the gradient below.
const AVATAR = 240;
const avatarMask = Buffer.from(
  `<svg width="${AVATAR}" height="${AVATAR}"><circle cx="${AVATAR / 2}" cy="${AVATAR / 2}" r="${AVATAR / 2}" fill="#fff"/></svg>`
);
const avatar = await sharp('public/assets/images/headshot.webp')
  .resize(AVATAR, AVATAR, { fit: 'cover' })
  .composite([{ input: avatarMask, blend: 'dest-in' }])
  .png()
  .toBuffer();

const background = Buffer.from(`
<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <rect width="${W}" height="${H}" fill="#eef0f3"/>
  <rect x="0" y="${H - 18}" width="${W}" height="18" fill="#1d3fd8"/>
  <circle cx="250" cy="305" r="128" fill="#ffffff"/>

  <text x="440" y="200" font-family="Helvetica Neue, Helvetica, Arial, sans-serif"
        font-size="30" font-weight="600" fill="#4a5676">${esc(name)}, ${esc(title)}</text>

  <rect x="436" y="318" width="330" height="26" fill="#ffd23f"/>
  <text font-family="Helvetica Neue, Helvetica, Arial, sans-serif" font-size="62" font-weight="700" fill="#0e1a3a" letter-spacing="-2">
    ${lines.map((l, i) => `<tspan x="440" y="${275 + i * 70}">${esc(l)}</tspan>`).join('')}
  </text>

  <text x="440" y="${330 + lines.length * 70}" font-family="Helvetica Neue, Helvetica, Arial, sans-serif"
        font-size="26" font-weight="500" fill="#1d3fd8">ghosh-ayush.github.io</text>
</svg>
`);

const out = 'public/assets/images/og-card.png';
const png = await sharp(background)
  .composite([{ input: avatar, left: 130, top: 185 }])
  .png({ compressionLevel: 9 })
  .toBuffer();

await writeFile(out, png);
console.log(`wrote ${out} (${W}x${H}, ${(png.length / 1024).toFixed(1)} kB)`);

// iOS home-screen icon (PNG; iOS ignores SVG here).
await sharp('public/favicon.svg', { density: 400 }).resize(180, 180).png().toFile('public/assets/images/apple-touch-icon.png');
