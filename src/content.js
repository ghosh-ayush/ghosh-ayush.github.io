// Notes and case studies, written as Markdown in content/. Each file becomes a
// page: the file name is its address, the block between the --- lines its details.
import { marked } from 'marked';

const read = (files, base) =>
  Object.entries(files).map(([file, raw]) => {
    const [, head, body] = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    const meta = Object.fromEntries(head.split('\n').map((l) => [l.slice(0, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()]));
    const slug = file.split('/').pop().replace(/\.md$/, '');
    // Wide tables scroll inside their own box, so a phone never scrolls the page sideways.
    const html = marked
      .parse(body)
      .replace(/<table>/g, '<div class="table-scroll" tabindex="0" role="region" aria-label="Table"><table>')
      .replace(/<\/table>/g, '</table></div>');
    return { ...meta, slug, url: `/${base}/${slug}/`, body: body.trim(), html, minutes: Math.max(1, Math.round(body.split(/\s+/).length / 220)) };
  });

export const notes = read(import.meta.glob('../content/notes/*.md', { query: '?raw', import: 'default', eager: true }), 'notes').sort((a, b) =>
  b.date.localeCompare(a.date)
);

export const work = read(import.meta.glob('../content/work/*.md', { query: '?raw', import: 'default', eager: true }), 'work')
  .sort((a, b) => a.order - b.order)
  .map((w) => ({
    ...w,
    stats: w.stats.split(';;').map((s) => s.split('|').map((x) => x.trim())),
    tags: w.tags.split(',').map((t) => t.trim()),
  }));

export const longDate = (iso) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });
