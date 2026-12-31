// Every page of the site. Purely presentational: no hooks, no handlers. It is rendered
// to static HTML at build time (scripts/prerender.mjs) and the production site
// ships no React at all. Interactivity and motion live in src/behaviors.js.
import React from 'react';
import data from '../portfolio-data.json';
import { notes, work, longDate } from './content.js';

const { personal, social, belt, current, highlights, experience, projects, skills, education, testimonials, results, perspectives, faq, why, coreSkills } = data;

/* ---------- icons ---------- */

const FILL = {
  linkedin: 'M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45z',
  github: 'M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.38.2 2.4.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2z',
  'graduation-cap': 'M12 3 1 9l11 6 9-4.91V17h2V9L12 3zm-7 9.18V16c0 1.66 3.13 3 7 3s7-1.34 7-3v-3.82l-7 3.82-7-3.82z',
};

const STROKE = {
  code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
  cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
  users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  'chart-line': '<path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/>',
  trending: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  cpu: '<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><path d="M15 2v2M15 20v2M2 15h2M2 9h2M20 15h2M20 9h2M9 2v2M9 20v2"/>',
  target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
  calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  pin: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-10 6L2 7"/>',
  left: '<path d="M19 12H5"/><path d="m12 19-7-7 7-7"/>',
  right: '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>',
  external: '<path d="M7 17 17 7"/><path d="M8 7h9v9"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
};

function Icon({ name, size = 20 }) {
  if (FILL[name]) {
    return (
      <svg className="icon" viewBox="0 0 24 24" width={size} height={size} aria-hidden="true">
        <path fill="currentColor" d={FILL[name]} />
      </svg>
    );
  }
  return (
    <svg
      className="icon"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      dangerouslySetInnerHTML={{ __html: STROKE[name] || '' }}
    />
  );
}

const html = (s) => ({ __html: s });
const ext = { target: '_blank', rel: 'noopener noreferrer' };

/* ---------- header ---------- */

function Header({ path }) {
  const links = [
    ['/work/', 'Work'],
    ['/notes/', 'Notes'],
    ['/#about', 'About'],
    ['/#experience', 'Experience'],
    ['/background/', 'Background'],
  ];
  return (
    <header className="site-header">
      <div className="wrap header-row">
        <a className="brand" href={path === '/' ? '#top' : '/'}>
          <span className="brand-mark" aria-hidden="true">
            AG
          </span>
          {personal.name}
        </a>
        <nav className="nav" aria-label="Main">
          {links.map(([href, label]) => (
            <a key={href} href={href} aria-current={path === href ? 'page' : undefined}>
              {label}
            </a>
          ))}
        </nav>
        <div className="header-actions">
          <button className="theme-toggle" type="button" data-theme-toggle aria-label="Dark theme" aria-pressed="false">
            <Icon name="moon" size={18} />
          </button>
          <a className="btn btn-primary btn-small" href={personal.calendly} {...ext} data-track="book_call_header">
            Book a call
          </a>
        </div>
      </div>
    </header>
  );
}

/* ---------- hero ---------- */

function Headline() {
  const { headline, headlineMark } = personal;
  const i = headlineMark ? headline.indexOf(headlineMark) : -1;
  if (i < 0) return headline;
  return (
    <>
      {headline.slice(0, i)}
      <span className="mark">{headlineMark}</span>
      {headline.slice(i + headlineMark.length)}
    </>
  );
}

function Hero() {
  return (
    <section className="hero" id="top">
      <div className="hero-panel">
        <div className="hero-glow" aria-hidden="true"></div>
        <div className="wrap hero-grid">
          <div className="hero-copy">
            <h1>
              <span className="hero-id">
                {personal.name}, {personal.heroTitle || personal.title}
              </span>
              <span className="hero-line">
                <Headline />
              </span>
            </h1>
            <p className="hero-summary">{personal.summary}</p>
            <div className="hero-cta">
              <a className="btn btn-mark" href={personal.calendly} {...ext} data-track="book_call_hero">
                <Icon name="calendar" size={18} />
                Book a 30-minute call
              </a>
              <a className="btn btn-ghost" href={`mailto:${personal.email}`} data-track="email_hero">
                <Icon name="mail" size={18} />
                Email me
              </a>
              {personal.resume && (
                <a className="btn btn-ghost" href={personal.resume} data-track="resume_download">
                  <Icon name="download" size={18} />
                  Résumé (PDF)
                </a>
              )}
            </div>
            <ul className="hero-social">
              {social.map((s) => (
                <li key={s.name}>
                  <a href={s.url} {...ext} data-track={`social_${s.icon}`}>
                    <Icon name={s.icon} />
                    {s.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="hero-side">
            <div className="portrait">
              <img
                src={personal.image}
                alt={`${personal.name}, smiling with arms crossed`}
                width="400"
                height="400"
                fetchpriority="high"
                decoding="async"
              />
              <p className="float-chip">
                <strong>6+ years</strong> in product, data and engineering
              </p>
            </div>
            <p className="now-card">
              <span className="now-dot" aria-hidden="true"></span>
              <span>
                <strong>Now</strong> {personal.now} Based in {personal.location}.
              </span>
            </p>
          </div>
        </div>
      </div>
      <div className="wrap belt">
        <p id="belt-h">Worked and studied at</p>
        <ul aria-labelledby="belt-h">
          {belt.map((b) => (
            <li key={b.name}>
              <img src={b.logo} alt="" width="36" height="36" decoding="async" />
              {b.name}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- results ---------- */

const RING_C = 2 * Math.PI * 34;

function Viz({ viz }) {
  if (viz.type === 'ring') {
    return (
      <svg className="viz viz-ring" viewBox="0 0 80 80" width="80" height="80" aria-hidden="true">
        <circle className="ring-track" cx="40" cy="40" r="34" />
        <circle
          className="ring-value"
          cx="40"
          cy="40"
          r="34"
          strokeDasharray={RING_C.toFixed(1)}
          strokeDashoffset={(RING_C * (1 - viz.value / 100)).toFixed(1)}
          style={{ '--c': RING_C.toFixed(1) }}
        />
      </svg>
    );
  }
  if (viz.type === 'bars') {
    const max = Math.max(viz.before, viz.after);
    return (
      <div className="viz viz-bars" aria-hidden="true">
        <span>Before</span>
        <i className="bar bar-before" style={{ '--w': `${(viz.before / max) * 100}%` }}></i>
        <span>After</span>
        <i className="bar bar-after" style={{ '--w': `${(viz.after / max) * 100}%` }}></i>
      </div>
    );
  }
  return (
    <div className="viz viz-dots" aria-hidden="true">
      {Array.from({ length: viz.count }, (_, i) => (
        <i key={i} style={{ '--i': i }}></i>
      ))}
      <i className="dot-plus">+</i>
    </div>
  );
}

function Results() {
  return (
    <section className="section" id="results" aria-labelledby="results-h">
      <div className="wrap">
        <div className="section-head">
          <h2 id="results-h">What changed because of the work</h2>
          <p>Outcomes from products I owned or built, starting with my current role.</p>
        </div>
        <article className="now-results" data-reveal>
          <header>
            <img src={current.logo} alt="" width="48" height="48" loading="lazy" decoding="async" />
            <div>
              <h3>{current.title}</h3>
              <p>{current.note}</p>
            </div>
          </header>
          <dl>
            {current.stats.map((st) => (
              <div key={st.label}>
                <dt>
                  <span className="now-num" data-count={st.count ? st.count.n : undefined} data-suffix={st.count ? st.count.suffix : undefined}>
                    {st.value}
                  </span>
                  <span className="now-label">{st.label}</span>
                </dt>
                <dd>{st.what}</dd>
              </div>
            ))}
          </dl>
        </article>
        <div className="metrics">
          {results.map((r) => (
            <article className="card metric" key={r.value + r.label} data-reveal>
              <h3>
                <span className="metric-num" data-count={r.count.n} data-suffix={r.count.suffix}>
                  {r.value}
                </span>
                <span className="metric-label">{r.label}</span>
              </h3>
              <div className="metric-viz">
                <Viz viz={r.viz} />
                <p className="viz-caption">{r.viz.caption}</p>
              </div>
              <p className="metric-what">{r.what}</p>
              <p className="metric-where">
                <img src={r.logo} alt="" width="28" height="28" loading="lazy" decoding="async" />
                {r.where}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- about ---------- */

function About() {
  return (
    <section className="section section-tint" id="about" aria-labelledby="about-h">
      <div className="wrap">
        <div className="why">
          <h2 id="about-h">{why.title}</h2>
          <div className="why-text">
            {why.paragraphs.map((t) => (
              <p key={t.slice(0, 24)}>{t}</p>
            ))}
          </div>
        </div>
        <div className="highlights">
          {highlights.map((h) => (
            <article className="card highlight" key={h.title} data-reveal>
              <span className="icon-tile">
                <Icon name={h.icon} size={24} />
              </span>
              <h3>{h.title}</h3>
              <p>{h.description}</p>
            </article>
          ))}
        </div>
        <ul className="tags core-skills" aria-label="Main skills">
          {coreSkills.map((k) => (
            <li key={k}>{k}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- case studies and notes: cards used on several pages ---------- */

function CaseCards({ level: H = 'h3' }) {
  return (
    <div className="cases">
      {work.map((w) => (
        <article className="card case" key={w.slug} data-reveal>
          <p className="case-org">
            <img src={w.logo} alt="" width="36" height="36" loading="lazy" decoding="async" />
            {w.org}
          </p>
          <H>
            <a href={w.url}>{w.title}</a>
          </H>
          <p className="case-summary">{w.summary}</p>
          <span className="text-link" aria-hidden="true">
            Read the case study
            <Icon name="right" size={16} />
          </span>
        </article>
      ))}
    </div>
  );
}

function NoteList({ items, level: H = 'h3' }) {
  return (
    <ul className="note-list">
      {items.map((n) => (
        <li key={n.slug}>
          <p className="note-meta">
            <time dateTime={n.date}>{longDate(n.date)}</time>, {n.minutes} min read
          </p>
          <div>
            <H>
              <a href={n.url}>{n.title}</a>
            </H>
            <p>{n.summary}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

function SelectedWork() {
  return (
    <section className="section" id="work" aria-labelledby="work-h">
      <div className="wrap">
        <div className="section-head">
          <h2 id="work-h">Selected work</h2>
          <p>
            Three products, what I changed and what came of it. <a href="/work/">See all work and projects</a>
          </p>
        </div>
        <CaseCards />
      </div>
    </section>
  );
}

function LatestNotes() {
  return (
    <section className="section section-tint" id="notes" aria-labelledby="notes-h">
      <div className="wrap">
        <div className="section-head">
          <h2 id="notes-h">Latest notes</h2>
          <p>
            What I'm working out about AI products. <a href="/notes/">See all notes</a>
          </p>
        </div>
        <NoteList items={notes.slice(0, 3)} />
      </div>
    </section>
  );
}

/* ---------- experience: career map + timeline ---------- */

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const NOW = new Date();
const monthIndex = (s) => {
  if (/present/i.test(s)) return NOW.getFullYear() * 12 + NOW.getMonth();
  const [m, y] = s.split(' ');
  return Number(y) * 12 + MONTHS.indexOf(m.slice(0, 3).toLowerCase());
};
const MAP_START = 2021 * 12;
const MAP_END = (NOW.getFullYear() + 1) * 12;
const MAP_SPAN = MAP_END - MAP_START;
const YEARS = Array.from({ length: MAP_SPAN / 12 }, (_, i) => 2021 + i);

function segments(items, kindOf) {
  const out = items
    .map((it) => ({ it, a: monthIndex(it.startDate), b: monthIndex(it.endDate) + 1, kind: kindOf(it) }))
    .sort((x, y) => x.a - y.a);
  out.forEach((s, i) => {
    if (out[i + 1]) s.b = Math.min(s.b, out[i + 1].a);
  });
  return out;
}

function CareerMap() {
  const work = segments(
    experience.filter((e) => e.track),
    (e) => e.track
  );
  const study = education.degrees.filter((d) => d.mapName).map((d) => segments([d], () => 'study'));
  const rows = [{ label: 'Work', segs: work }, ...study.reverse().map((segs, i) => ({ label: i === 0 ? 'Study' : '', segs }))];
  const summary = `Career timeline from 2021 to today. Work: ${work
    .map((s) => `${s.it.company}, ${s.it.startDate} to ${s.it.endDate}`)
    .join('; ')}. Graduate study alongside work from 2022 to 2025.`;
  return (
    <figure className="card career" data-reveal>
      <figcaption>
        <strong>The path from engineering to product</strong>
        <ul className="career-legend">
          <li className="k-engineering">Engineering and data</li>
          <li className="k-product">Product</li>
          <li className="k-study">Graduate study</li>
        </ul>
      </figcaption>
      <div className="career-scroll">
        <div className="career-chart" role="img" aria-label={summary} style={{ '--years': YEARS.length }}>
          <div className="career-years" aria-hidden="true">
            {YEARS.map((y) => (
              <span key={y}>{y}</span>
            ))}
          </div>
          {rows.map((row, i) => (
            <div className="career-row" key={i} aria-hidden="true">
              <span className="career-rowlabel">{row.label}</span>
              <div className="career-track">
                {row.segs.map((s) => (
                  <span
                    key={s.it.id}
                    className={`career-seg seg-${s.kind}`}
                    title={`${s.it.position || s.it.degree}, ${s.it.company || s.it.institution} (${s.it.startDate} to ${s.it.endDate})`}
                    style={{ left: `${((s.a - MAP_START) / MAP_SPAN) * 100}%`, width: `${((s.b - s.a) / MAP_SPAN) * 100}%` }}
                  >
                    {s.it.mapName}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </figure>
  );
}

const TRACK_LABEL = { product: 'Product', engineering: 'Engineering and data' };

function Role({ job }) {
  return (
    <article className="role" data-reveal>
      <span className="role-node">
        <img src={job.logo} alt="" width="48" height="48" loading="lazy" decoding="async" />
      </span>
      <div className="card role-card">
        <div className="role-head">
          <div>
            <h3>{job.position}</h3>
            <p className="role-company">
              <a href={job.url} {...ext}>
                {job.company}
              </a>
            </p>
          </div>
          {job.track && <span className={`pill pill-${job.track}`}>{TRACK_LABEL[job.track]}</span>}
        </div>
        {job.note && <p className="role-note">{job.note}</p>}
        <p className="role-meta">
          <span>
            <Icon name="calendar" size={16} />
            <time>{job.startDate}</time> to <time>{job.endDate}</time>
          </span>
          <span>
            <Icon name="pin" size={16} />
            {job.location}
          </span>
        </p>
        <ul>
          {job.description.map((line, i) => (
            <li key={i} dangerouslySetInnerHTML={html(line)} />
          ))}
        </ul>
        {job.tags && (
          <ul className="tags role-tags" aria-label="Focus areas">
            {job.tags.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        )}
      </div>
    </article>
  );
}

function ExperienceSummary() {
  return (
    <section className="section" id="experience" aria-labelledby="experience-h">
      <div className="wrap">
        <div className="section-head">
          <h2 id="experience-h">Experience</h2>
          <p>
            Engineer first, then product. <a href="/background/">See my full background</a>
          </p>
        </div>
        <CareerMap />
        <ul className="roles">
          {experience
            .filter((e) => e.featured)
            .map((e) => (
              <li key={e.id}>
                <img className="logo" src={e.logo} alt="" width="48" height="48" loading="lazy" decoding="async" />
                <div>
                  <h3>
                    {e.position}, {e.company.split(' \u2014 ')[0]}
                  </h3>
                  <p>{e.summary}</p>
                </div>
                <p className="note-meta">
                  {e.startDate} to {e.endDate}
                </p>
              </li>
            ))}
        </ul>
      </div>
    </section>
  );
}

function Experience() {
  const main = experience.filter((e) => e.featured);
  const rest = experience.filter((e) => !e.featured);
  return (
    <section className="section" id="experience" aria-labelledby="experience-h">
      <div className="wrap">
        <div className="section-head">
          <h2 id="experience-h">Experience</h2>
          <p>Engineer first, then product. Every role since 2021 has been AI or analytics in a regulated industry.</p>
        </div>
        <div className="timeline">
          {main.map((job) => (
            <Role key={job.id} job={job} />
          ))}
        </div>
        <details className="more">
          <summary>
            <span>Earlier roles and internships ({rest.length})</span>
          </summary>
          <div className="timeline timeline-compact">
            {rest.map((job) => (
              <Role key={job.id} job={job} />
            ))}
          </div>
        </details>
      </div>
    </section>
  );
}

/* ---------- projects ---------- */

function PhonesArt() {
  const phone = (x, lift, hot) => (
    <g transform={`translate(${x} ${lift})`}>
      <rect className={hot ? 'art-device art-device-hot' : 'art-device'} width="92" height="168" rx="14" />
      <rect className="art-line" x="14" y="18" width="40" height="8" rx="4" />
      <rect className="art-block" x="14" y="36" width="64" height="46" rx="8" />
      <rect className="art-line" x="14" y="92" width="64" height="6" rx="3" />
      <rect className="art-line" x="14" y="104" width="48" height="6" rx="3" />
      <rect className={hot ? 'art-cta' : 'art-line'} x="14" y="132" width="64" height="20" rx="10" />
    </g>
  );
  return (
    <svg className="art" viewBox="0 0 400 225" role="img" aria-label="Three mobile app wireframe screens">
      {phone(48, 40, false)}
      {phone(154, 22, true)}
      {phone(260, 40, false)}
    </svg>
  );
}

function PipelineArt() {
  const node = (x, label, sub, hot) => (
    <g transform={`translate(${x} 78)`}>
      <rect className={hot ? 'art-node art-node-hot' : 'art-node'} width="84" height="68" rx="12" />
      <text className={hot ? 'art-text art-text-hot' : 'art-text'} x="42" y="32" textAnchor="middle">
        {label}
      </text>
      <text className={hot ? 'art-sub art-text-hot' : 'art-sub'} x="42" y="49" textAnchor="middle">
        {sub}
      </text>
    </g>
  );
  const arrow = (x) => <path className="art-arrow" d={`M${x} 112h10m-4-4 4 4-4 4`} />;
  return (
    <svg className="art" viewBox="0 0 400 225" role="img" aria-label="Pipeline: job description, FAISS retrieval, GPT-4, tailored résumé">
      {node(14, 'Job post', 'input', false)}
      {arrow(101)}
      {node(114, 'FAISS', 'retrieve', false)}
      {arrow(201)}
      {node(214, 'GPT-4', 'generate', true)}
      {arrow(301)}
      {node(314, 'Résumé', 'output', false)}
    </svg>
  );
}

const ART = { phones: PhonesArt, pipeline: PipelineArt };

function Projects() {
  return (
    <section className="section" id="projects" aria-labelledby="projects-h">
      <div className="wrap">
        <div className="section-head">
          <h2 id="projects-h">Projects and publications</h2>
          <p>Things I built with my own hands, which is why I can estimate what I ask engineers for.</p>
        </div>
        <div className="projects">
          {projects.map((p) => {
            const Art = ART[p.art];
            return (
              <article className="card project" key={p.id} data-reveal>
                <div className="project-visual">
                  {p.image ? (
                    <img src={p.image} alt={`Screenshot of ${p.title}`} loading="lazy" decoding="async" width="531" height="300" />
                  ) : (
                    Art && <Art />
                  )}
                </div>
                <div className="project-text">
                  <h3>{p.title}</h3>
                  <p>{p.description}</p>
                  <ul className="tags" aria-label="Built with">
                    {p.tags.map((t) => (
                      <li key={t}>{t}</li>
                    ))}
                  </ul>
                  {p.link && (
                    <a className="text-link" href={p.link} {...ext} data-track={`project_${p.id}`}>
                      {p.id === 'loyalty' ? 'Read the paper' : 'Watch the demo'}
                      <Icon name="external" size={16} />
                    </a>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ---------- recommendations ---------- */

const initials = (name) =>
  name
    .split(' ')
    .filter((w) => /^[A-Za-z]/.test(w) && !w.endsWith('.'))
    .map((w) => w[0])
    .filter((_, i, a) => i === 0 || i === a.length - 1)
    .join('');

function Quote({ t, i }) {
  return (
    <figure className="card quote">
      <span className="quote-mark" aria-hidden="true">
        “
      </span>
      <blockquote>
        <p>{t.quote}</p>
      </blockquote>
      <figcaption>
        <span className={`avatar avatar-${i % 3}`} aria-hidden="true">
          {initials(t.name)}
        </span>
        <span>
          <strong>{t.name}</strong>
          <span>
            {t.title}, {t.company}
          </span>
        </span>
      </figcaption>
    </figure>
  );
}

function FeaturedRecommendations() {
  return (
    <section className="section" id="recommendations" aria-labelledby="rec-h">
      <div className="wrap">
        <div className="section-head">
          <h2 id="rec-h">What colleagues say</h2>
          <p>
            Three of {testimonials.length} recommendations. <a href="/background/#recommendations">Read them all</a>
          </p>
        </div>
        <div className="quotes">
          {testimonials
            .filter((t) => t.featured)
            .map((t) => (
              <Quote key={t.id} t={t} i={t.id} />
            ))}
        </div>
      </div>
    </section>
  );
}

function Recommendations() {
  return (
    <section className="section" id="recommendations" aria-labelledby="rec-h">
      <div className="wrap">
        <div className="section-head">
          <h2 id="rec-h">What colleagues say</h2>
          <p>
            {testimonials.length} recommendations from managers, engineers and teammates, all public on{' '}
            <a href={social[0].url} {...ext}>
              LinkedIn
            </a>
            .
          </p>
        </div>
      </div>
      <div className="carousel" data-carousel>
        <div className="carousel-track" tabIndex="0" role="region" aria-label="Recommendations, scroll sideways for more">
          {testimonials.map((t, i) => (
            <Quote key={t.id} t={t} i={i} />
          ))}
        </div>
        <div className="wrap carousel-nav">
          <button type="button" data-prev aria-label="Previous recommendations">
            <Icon name="left" />
          </button>
          <button type="button" data-next aria-label="Next recommendations">
            <Icon name="right" />
          </button>
        </div>
      </div>
    </section>
  );
}

/* ---------- skills ---------- */

function SkillGroup({ group }) {
  return (
    <div className="card skill-group" data-reveal>
      <h4>
        <span className="icon-tile icon-tile-small">
          <Icon name={group.icon} size={18} />
        </span>
        {group.category}
      </h4>
      <ul className="tags">
        {group.items.map((i) => (
          <li key={i.name}>{i.name}</li>
        ))}
      </ul>
    </div>
  );
}

function Skills() {
  return (
    <section className="section section-tint" id="skills" aria-labelledby="skills-h">
      <div className="wrap">
        <div className="section-head">
          <h2 id="skills-h">Skills</h2>
          <p>Product judgment on one side, the stack I can still work in on the other.</p>
        </div>
        <div className="skills">
          <div>
            <h3>Product leadership</h3>
            {skills.nontechnical.map((g) => (
              <SkillGroup key={g.category} group={g} />
            ))}
          </div>
          <div>
            <h3>Technical foundation</h3>
            {skills.technical.map((g) => (
              <SkillGroup key={g.category} group={g} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- education ---------- */

function Education() {
  return (
    <section className="section" id="education" aria-labelledby="edu-h">
      <div className="wrap">
        <div className="section-head">
          <h2 id="edu-h">Education and certifications</h2>
          <p>Two master's degrees, largely earned alongside work, plus {education.certifications.length} certifications.</p>
        </div>
        <div className="degrees">
          {education.degrees.map((d) => (
            <article className="card degree" key={d.id} data-reveal>
              <img className="logo logo-large" src={d.logo} alt="" width="64" height="64" loading="lazy" decoding="async" />
              <h3>{d.degree}</h3>
              <p className="role-company">
                <a href={d.url} {...ext}>
                  {d.institution}
                </a>
              </p>
              <p className="role-meta">
                <span>
                  <Icon name="calendar" size={16} />
                  {d.startDate} to {d.endDate}
                </span>
                <span>
                  <Icon name="pin" size={16} />
                  {d.location}
                </span>
              </p>
              <ul className="tags">
                {d.courses.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </article>
          ))}
        </div>
        <ul className="certs">
          {education.certifications.map((c) => {
            const inner = (
              <>
                <img className="logo" src={c.logo} alt="" width="48" height="48" loading="lazy" decoding="async" />
                <span>
                  <strong>{c.title}</strong>
                  <span className="cert-meta">
                    {c.issuer}, {c.date}
                  </span>
                </span>
                {c.url && <Icon name="external" size={16} />}
              </>
            );
            return (
              <li key={c.id} data-reveal>
                {c.url ? (
                  <a className="card cert" href={c.url} {...ext}>
                    {inner}
                  </a>
                ) : (
                  <div className="card cert">{inner}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ---------- faq, contact, footer ---------- */

function Faq() {
  return (
    <section className="section section-tint" id="faq" aria-labelledby="faq-h">
      <div className="wrap faq-grid">
        <div className="section-head">
          <h2 id="faq-h">Quick answers</h2>
          <p>The questions recruiters ask first.</p>
        </div>
        <dl className="faq">
          {faq.map((f) => (
            <div className="card" key={f.q}>
              <dt>{f.q}</dt>
              <dd>{f.a}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

function Contact() {
  return (
    <section className="contact" id="contact" aria-labelledby="contact-h">
      <div className="contact-rings" aria-hidden="true"></div>
      <div className="wrap">
        <h2 id="contact-h">Have an AI product that needs someone who can ship it?</h2>
        <p>Thirty minutes is enough to find out.</p>
        <div className="hero-cta">
          <a className="btn btn-mark" href={personal.calendly} {...ext} data-track="book_call_footer">
            <Icon name="calendar" size={18} />
            Book a 30-minute call
          </a>
          <a className="btn btn-ghost" href={`mailto:${personal.email}`} data-track="email_footer">
            <Icon name="mail" size={18} />
            {personal.email}
          </a>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="wrap footer-row">
        <p>
          © {NOW.getFullYear()} {personal.name}. {personal.location}.
        </p>
        <ul className="hero-social">
          {social.map((s) => (
            <li key={s.name}>
              <a href={s.url} {...ext}>
                <Icon name={s.icon} />
                {s.name}
              </a>
            </li>
          ))}
          {personal.resume && (
            <li>
              <a href={personal.resume}>
                <Icon name="download" />
                Résumé
              </a>
            </li>
          )}
        </ul>
      </div>
    </footer>
  );
}

/* ---------- pages ---------- */

function PageHead({ title, intro, back, children }) {
  return (
    <div className="page-head">
      <div className="hero-panel">
        <div className="hero-glow" aria-hidden="true"></div>
        <div className="wrap">
          {back && (
            <a className="back" href={back[0]}>
              <Icon name="left" size={16} />
              {back[1]}
            </a>
          )}
          <h1>{title}</h1>
          {intro && <p className="hero-summary">{intro}</p>}
          {children}
        </div>
      </div>
    </div>
  );
}

function Home() {
  return (
    <>
      <Hero />
      <Results />
      <About />
      <SelectedWork />
      <LatestNotes />
      <ExperienceSummary />
      <FeaturedRecommendations />
    </>
  );
}

function WorkIndex() {
  return (
    <>
      <PageHead title="Work" intro="Products I led or built, followed by projects and a publication." />
      <section className="section" id="case-studies" aria-label="Case studies">
        <div className="wrap">
          <CaseCards level="h2" />
        </div>
      </section>
      <Projects />
    </>
  );
}

function CaseStudy({ item }) {
  const others = work.filter((w) => w !== item);
  return (
    <>
      <PageHead title={item.title} back={['/work/', 'All work']}>
        <p className="page-meta">
          {item.role}, {item.org}. {item.period}.
        </p>
        <dl className="case-stats">
          {item.stats.map(([n, label]) => (
            <div key={label}>
              <dt>{n}</dt>
              <dd>{label}</dd>
            </div>
          ))}
        </dl>
      </PageHead>
      <article className="section wrap prose-wrap">
        <div className="prose" dangerouslySetInnerHTML={html(item.html)} />
        <ul className="tags" aria-label="Focus areas">
          {item.tags.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        <nav className="more-links" aria-label="More work">
          <h2>More work</h2>
          <ul>
            {others.map((o) => (
              <li key={o.slug}>
                <a href={o.url}>{o.title}</a>
              </li>
            ))}
          </ul>
        </nav>
      </article>
    </>
  );
}

function NotesIndex() {
  return (
    <>
      <PageHead title="Notes" intro="What I'm working out about building AI products in places where mistakes are expensive." />
      <section className="section" id="all-notes" aria-label="All notes">
        <div className="wrap">
          <NoteList items={notes} level="h2" />
          <h2 className="sub-h">Also on my mind</h2>
          <div className="perspectives">
            {perspectives.map((p) => (
              <article className="card perspective" key={p.title} data-reveal>
                <span className="icon-tile">
                  <Icon name={p.icon} size={24} />
                </span>
                <h3>{p.title}</h3>
                <p>{p.body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}

function Note({ item }) {
  return (
    <>
      <PageHead title={item.title} intro={item.summary} back={['/notes/', 'All notes']}>
        <p className="page-meta">
          {personal.name}, <time dateTime={item.date}>{longDate(item.date)}</time>. {item.minutes} min read.
        </p>
      </PageHead>
      <article className="section wrap prose-wrap">
        <div className="prose" dangerouslySetInnerHTML={html(item.html)} />
        <p className="reply">
          Tell me what you think on{' '}
          <a href={social[0].url} {...ext} data-track="note_reply_linkedin">
            LinkedIn
          </a>{' '}
          or by <a href={`mailto:${personal.email}`}>email</a>.
        </p>
      </article>
    </>
  );
}

function Background() {
  return (
    <>
      <PageHead title="Background" intro={personal.about} />
      <Experience />
      <Skills />
      <Education />
      <Recommendations />
      <Faq />
    </>
  );
}

// Every URL on the site. scripts/prerender.mjs writes one HTML file for each.
export const pages = [
  { path: '/', view: <Home /> },
  {
    path: '/work/',
    title: 'Work',
    description: 'Case studies and projects by Ayush Ghosh: clinical AI, investment research and implant telemetry.',
    view: <WorkIndex />,
  },
  ...work.map((w) => ({ path: w.url, title: w.title, description: w.summary, item: w, view: <CaseStudy item={w} /> })),
  {
    path: '/notes/',
    title: 'Notes',
    description: 'Notes by Ayush Ghosh on building AI products in healthcare, medical devices and finance.',
    view: <NotesIndex />,
  },
  ...notes.map((n) => ({ path: n.url, title: n.title, description: n.summary, item: n, view: <Note item={n} /> })),
  {
    path: '/background/',
    title: 'Background',
    description: 'Full experience, skills, education, certifications and recommendations for Ayush Ghosh, AI Product Manager.',
    view: <Background />,
  },
];

export default function PortfolioApp({ path = '/' }) {
  const page = pages.find((p) => p.path === path) || pages[0];
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <Header path={page.path} />
      <main id="main">
        {page.view}
        <Contact />
      </main>
      <Footer />
    </>
  );
}
