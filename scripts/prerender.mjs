// Renders the React tree to static HTML at build time and injects it into
// dist/index.html. Also generates, from portfolio-data.json:
//   - JSON-LD structured data (Person, ProfilePage, WebSite, FAQPage)
//   - font preload tags for the hashed font files
//   - /llms.txt, a plain-Markdown profile for AI assistants and answer engines
//   - /sitemap.xml with today's lastmod
// The production page ships no React; see src/main.jsx.
import { build } from 'vite';
import subsetFont from 'subset-font';
import { createHash } from 'node:crypto';
import { readFile, writeFile, readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = process.cwd();
const SSR_OUT = path.join(ROOT, '.ssr-tmp');
const DIST = path.join(ROOT, 'dist');
const DIST_HTML = path.join(DIST, 'index.html');

const data = JSON.parse(await readFile(path.join(ROOT, 'portfolio-data.json'), 'utf8'));
const p = data.personal;
const SITE = p.siteUrl;
const today = new Date().toISOString().slice(0, 10);
const strip = (s) => s.replace(/<[^>]+>/g, '');

console.log('[prerender] building SSR bundle...');
await build({
  logLevel: 'warn',
  build: { ssr: path.join(ROOT, 'src', 'entry-server.jsx'), outDir: SSR_OUT, emptyOutDir: true, minify: false },
});
const { render } = await import(pathToFileURL(path.join(SSR_OUT, 'entry-server.js')).href);
const appHtml = render();

// ---- structured data -------------------------------------------------------
const current = data.experience[0];
const person = {
  '@type': 'Person',
  '@id': `${SITE}#person`,
  name: p.name,
  url: SITE,
  image: new URL(p.image, SITE).href,
  jobTitle: p.title,
  description: p.description,
  email: `mailto:${p.email}`,
  address: { '@type': 'PostalAddress', addressLocality: 'Dallas', addressRegion: 'TX', addressCountry: 'US' },
  worksFor: { '@type': 'Organization', name: current.company, url: current.url },
  hasOccupation: {
    '@type': 'Occupation',
    name: 'Product Manager',
    occupationalCategory: '11-2021.00',
    skills: data.skills.nontechnical.flatMap((g) => g.items.map((i) => i.name)).join(', '),
  },
  alumniOf: data.education.degrees.map((d) => ({ '@type': 'CollegeOrUniversity', name: d.institution, url: d.url })),
  hasCredential: [
    ...data.education.degrees.map((d) => ({
      '@type': 'EducationalOccupationalCredential',
      credentialCategory: 'degree',
      name: d.degree,
      recognizedBy: { '@type': 'CollegeOrUniversity', name: d.institution },
    })),
    ...data.education.certifications.map((c) => ({
      '@type': 'EducationalOccupationalCredential',
      credentialCategory: 'certificate',
      name: c.title,
      recognizedBy: { '@type': 'Organization', name: c.issuer },
    })),
  ],
  knowsAbout: [
    'AI product management', 'Product strategy', 'Generative AI', 'Large language models',
    'Retrieval-augmented generation', 'Computer vision', 'Clinical AI', 'Healthcare AI',
    'Regulated healthcare', 'Medical devices', 'MLOps',
    'Machine learning', 'Data science', 'Product analytics', 'Python', 'AWS', 'Databricks',
  ],
  sameAs: data.social.map((s) => s.url),
};
const graph = {
  '@context': 'https://schema.org',
  '@graph': [
    { '@type': 'WebSite', '@id': `${SITE}#website`, url: SITE, name: p.name, inLanguage: 'en-US', publisher: { '@id': person['@id'] } },
    {
      '@type': 'ProfilePage',
      '@id': `${SITE}#profile`,
      url: SITE,
      name: `${p.name} | ${p.title}`,
      isPartOf: { '@id': `${SITE}#website` },
      dateModified: today,
      mainEntity: { '@id': person['@id'] },
    },
    person,
    {
      '@type': 'FAQPage',
      '@id': `${SITE}#faq`,
      mainEntity: data.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    },
  ],
};
const ld = `<script type="application/ld+json">${JSON.stringify(graph).replace(/</g, '\\u003c')}</script>`;

// ---- fonts: keep only the characters the page uses ---------------------------
// The two variable fonts are the largest thing a first visit downloads. Subset
// each to the characters that actually appear in the rendered page, plus all of
// printable ASCII and common punctuation so small copy edits never fall back to
// a system font. A new character in portfolio-data.json is picked up here on
// the next build. Subset files are named by content hash.
const assetsDir = path.join(DIST, 'assets');
const ENTITIES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#x27;': "'", '&#39;': "'" };
const visibleText = appHtml.replace(/<[^>]+>/g, ' ').replace(/&(amp|lt|gt|quot|#x27|#39);/g, (m) => ENTITIES[m]);
const ALWAYS =
  Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('') +
  '\u00a0\u00a9\u00ae\u00b7\u00d7\u00e9\u00c9\u2013\u2014\u2018\u2019\u201c\u201d\u2022\u2026\u2192\u2212\u2122';
const glyphs = [...new Set(visibleText + ALWAYS)].join('');
const fontRenames = new Map();
let fontBytesBefore = 0;
let fontBytesAfter = 0;
for (const file of (await readdir(assetsDir)).filter((f) => f.endsWith('.woff2'))) {
  const original = await readFile(path.join(assetsDir, file));
  const subset = await subsetFont(original, glyphs, { targetFormat: 'woff2' });
  const hash = createHash('sha256').update(subset).digest('hex').slice(0, 8);
  const name = `${file.replace(/-latin-wght-normal-[\w-]+\.woff2$/, '')}-${hash}.woff2`;
  await rm(path.join(assetsDir, file));
  await writeFile(path.join(assetsDir, name), subset);
  fontRenames.set(file, name);
  fontBytesBefore += original.length;
  fontBytesAfter += subset.length;
}
const fonts = [...fontRenames.values()];
const preloads = fonts
  .map((f) => `<link rel="preload" as="font" type="font/woff2" href="/assets/${f}" crossorigin />`)
  .join('\n    ');

// ---- inject ----------------------------------------------------------------
let html = await readFile(DIST_HTML, 'utf8');
for (const marker of ['<div id="root"></div>', '<!--head-inject-->']) {
  if (!html.includes(marker)) throw new Error(`[prerender] marker not found in dist/index.html: ${marker}`);
}
html = html.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
html = html.replace('<!--head-inject-->', `${preloads}\n    ${ld}`);
// ---- inline the stylesheet and script ----------------------------------------
// Both are small, and this is a one-page site, so a separate cached file buys
// nothing. Inlining removes the render-blocking CSS request: the first response
// is enough to paint the page.
const cssTag = html.match(/<link rel="stylesheet"[^>]*href="\/assets\/([^"]+\.css)"[^>]*>/);
if (cssTag) {
  const css = await readFile(path.join(assetsDir, cssTag[1]), 'utf8');
  html = html.replace(cssTag[0], () => `<style>${css.trim()}</style>`);
  await rm(path.join(assetsDir, cssTag[1]));
}
const jsTag = html.match(/<script type="module"[^>]*src="\/assets\/([^"]+\.js)"[^>]*><\/script>/);
if (jsTag) {
  const js = await readFile(path.join(assetsDir, jsTag[1]), 'utf8');
  html = html.replace(jsTag[0], () => `<script type="module">${js.trim().replace(/<\/script/gi, '<\\/script')}</script>`);
  await rm(path.join(assetsDir, jsTag[1]));
}
// The inlined stylesheet still names the original font files.
for (const [from, to] of fontRenames) html = html.split(from).join(to);
await writeFile(DIST_HTML, html);

// ---- llms.txt --------------------------------------------------------------
const llms = `# ${p.name}

> ${p.description}

${p.name} is an ${p.title} based in ${p.location}. ${p.summary} ${p.now}

- Website: ${SITE}
- Email: ${p.email}
- Book a call: ${p.calendly}
${data.social.map((s) => `- ${s.name}: ${s.url}`).join('\n')}
- Resume (PDF): ${new URL(p.resume, SITE).href}

## Results

Current role, ${current.company}:
${data.current.stats.map((r) => `- ${r.value} ${r.label}: ${r.what}`).join('\n')}

Earlier roles:
${data.results.map((r) => `- ${r.value} ${r.label}: ${r.what} (${r.where})`).join('\n')}

## Experience

${data.experience
  .map((e) => `### ${e.position}, ${e.company} (${e.startDate} to ${e.endDate}, ${e.location})\n\n${e.description.map((d) => `- ${strip(d)}`).join('\n')}`)
  .join('\n\n')}

## Projects and publications

${data.projects.map((x) => `- ${x.title}: ${x.description} Built with ${x.tags.join(', ')}.${x.link ? ` ${x.link}` : ''}`).join('\n')}

## Education

${data.education.degrees.map((d) => `- ${d.degree}, ${d.institution} (${d.startDate} to ${d.endDate})`).join('\n')}

## Certifications

${data.education.certifications.map((c) => `- ${c.title}, ${c.issuer} (${c.date})`).join('\n')}

## Skills

${[...data.skills.nontechnical, ...data.skills.technical].map((g) => `- ${g.category}: ${g.items.map((i) => i.name).join(', ')}`).join('\n')}

## Recommendations

${data.testimonials.map((t) => `- "${t.quote}" ${t.name}, ${t.title}, ${t.company}`).join('\n')}

## FAQ

${data.faq.map((f) => `### ${f.q}\n\n${f.a}`).join('\n\n')}
`;
await writeFile(path.join(DIST, 'llms.txt'), llms);

await writeFile(
  path.join(DIST, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${SITE}</loc>
    <lastmod>${today}</lastmod>
  </url>
</urlset>
`
);

await rm(SSR_OUT, { recursive: true, force: true });
console.log(`[prerender] injected ${(Buffer.byteLength(appHtml) / 1024).toFixed(1)} kB of static markup, JSON-LD and ${fonts.length} font preloads`);
console.log(`[prerender] subset ${fonts.length} fonts to ${glyphs.length} characters: ${(fontBytesBefore / 1024).toFixed(1)} kB -> ${(fontBytesAfter / 1024).toFixed(1)} kB`);
console.log('[prerender] wrote llms.txt and sitemap.xml');
