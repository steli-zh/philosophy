// Builds the home page and one page per philosophy from content/ and templates/: `npm run build`
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const url = p => new URL(`../${p}`, import.meta.url);
const json = async p => JSON.parse(await readFile(url(p), 'utf8'));
// Straight quotes become curly ones, then HTML characters are made safe.
const curl = s => s.replace(/(^|[\s(])"/g, '$1“').replace(/"/g, '”').replace(/'/g, '’');
const esc = s => curl(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

// Where the site is published. Link previews, the sitemap and the 404 page need full addresses.
const site = 'https://steli-zh.github.io/philosophy/';

const philosophies = await json('content/philosophies.json');
const questions = await json('content/questions.json');
const byId = new Map(philosophies.map(p => [p.id, p]));

// Stop early with a clear message instead of publishing a gap.
const fields = [
  'id', 'name', 'region', 'era', 'explore', 'summary', 'happiness', 'happinessMore', 'meaning', 'meaningMore', 'hardship', 'hardshipMore',
  'divine', 'practice', 'myth', 'fact', 'origin', 'thinkers', 'psychology', 'related', 'sources',
];
const kinds = {
  influence: 'This is a real historical link.',
  similar: 'This is a similar idea, not a direct link.',
};
for (const p of philosophies) {
  for (const f of fields) if (!p[f]) throw new Error(`"${p.name || p.id}" is missing "${f}"`);
  if (!existsSync(url(`docs/img/objects/${p.id}.webp`))) throw new Error(`No still image for "${p.id}". Run: npm run stills -- ${p.id}`);
  if (!kinds[p.psychology.kind]) throw new Error(`"${p.name}" needs a psychology kind: ${Object.keys(kinds).join(' or ')}`);
  for (const id of p.related) if (!byId.has(id)) throw new Error(`Unknown related philosophy "${id}" in "${p.name}"`);
}
for (const q of questions) {
  for (const id of Object.keys(q.answers)) if (!byId.has(id)) throw new Error(`Unknown philosophy "${id}" in "${q.question}"`);
  for (const p of philosophies) if (!q.answers[p.id]) throw new Error(`"${p.name}" has no answer to "${q.question}"`);
}

// Every object has two pictures: a plain shape (cleaner version) and its own object (fuller version).
// The style sheet shows one of them, and the browser only downloads the one it shows.
// The choices in the Explore filters. Each philosophy lists its own under "explore" in the content file.
const filters = {
  region: ['Region', {
    europe: 'Europe', mena: 'Middle East and North Africa', africa: 'Africa south of the Sahara',
    'south-asia': 'South Asia', 'east-asia': 'East Asia', americas: 'The Americas',
  }],
  began: ['When it began', {
    ancient: 'Before 500 CE', middle: '500 to 1500', early: '1500 to 1800', modern: 'After 1800', oral: 'Oral tradition, no start date',
  }],
  theme: ['Theme', {
    calm: 'A calm mind', character: 'Good character', community: 'Community', care: 'Love and care',
    freedom: 'Freedom', knowledge: 'Knowledge and reason', nature: 'Living with nature',
  }],
  divine: ['View of the divine', {
    one: 'One God or first cause', many: 'Many gods or deities', reality: 'A sacred order or reality',
    nocreator: 'No creator god', open: 'Views differ or left open',
  }],
};
const chosen = (p, key) => [p.explore[key]].flat();
for (const p of philosophies) {
  for (const [key, [, options]] of Object.entries(filters)) {
    for (const v of chosen(p, key)) if (!options[v]) throw new Error(`"${p.name}" needs a known "${key}" under explore, not "${v}"`);
  }
}

const shapes = 7;
const picture = (id, lazy = true) => {
  const n = philosophies.findIndex(p => p.id === id) % shapes + 1;
  const img = (kind, src, wait) => `<img class="${kind}" src="img/${src}.webp" alt="" width="720" height="720"${wait ? ' loading="lazy"' : ''} draggable="false">`;
  return img('fuller', `objects/${id}`, lazy) + img('cleaner', `plain/${n}`, true);
};

const card = (p, i) => `      <li class="card" data-id="${p.id}" data-name="${esc(p.name)}">
        <div class="turner">
          <div class="face front">
            <div class="niche"></div>
            <div class="art">${picture(p.id, i > 0)}</div>
            <div class="label">
              <h2>${esc(p.name)}</h2>
              <p>${esc(p.region)}</p>
              <p>${esc(p.era)}</p>
            </div>
            <button type="button" class="flip" aria-label="${esc(p.name)}: turn the card over"></button>
          </div>
          <div class="face back">
            <h3>${esc(p.name)}</h3>
            <p>${esc(p.summary)}</p>
            <dl>
              <dt>Happiness</dt><dd>${esc(p.happiness)}</dd>
              <dt>Meaning</dt><dd>${esc(p.meaning)}</dd>
              <dt>When life hurts</dt><dd>${esc(p.hardship)}</dd>
            </dl>
            <a class="more" href="${p.id}.html" draggable="false">Read more<span class="visually-hidden"> about ${esc(p.name)}</span></a>
            <button type="button" class="flip" aria-label="${esc(p.name)}: turn the card back"></button>
          </div>
        </div>
      </li>`;

// What shows when a link to a page is shared.
const social = (page, title, description) => [
  ['og:type', 'website'], ['og:title', title], ['og:description', description],
  ['og:url', site + page], ['og:image', `${site}img/share.jpg`], ['og:image:width', '1200'], ['og:image:height', '630'],
].map(([k, v]) => `<meta property="${k}" content="${v}">`).concat('<meta name="twitter:card" content="summary_large_image">').join('\n');

// The page itself holds the first question. The others are small files, and the script loads only today's.
const speakers = ['stoicism', 'zen', 'nahua-philosophy']; // who answers until the visitor chooses
const choices = chosen => philosophies.map(p => `<option value="${p.id}"${p.id === chosen ? ' selected' : ''}>${esc(p.name)}</option>`).join('');
const answer = (id, i) => `      <div class="answer">
        <div class="mini">${picture(id)}</div>
        <h3><a href="${id}.html">${esc(byId.get(id).name)}</a></h3>
        <p>${esc(questions[0].answers[id])}</p>
        <label class="swap"><span aria-hidden="true">Ask another</span><select aria-label="Who gives answer ${i + 1}" autocomplete="off">${choices(id)}</select></label>
      </div>`;

await mkdir(url('docs/questions'), { recursive: true });
for (const [i, q] of questions.entries()) {
  const answers = Object.fromEntries(philosophies.map(p => [p.id, curl(q.answers[p.id])]));
  await writeFile(url(`docs/questions/${i + 1}.json`), JSON.stringify({ question: curl(q.question), answers }));
}

const parts = {
  social: social('', 'World philosophies, explained simply', `Explore ${philosophies.length} of the world’s philosophies and how each answers the big questions.`),
  count: philosophies.length,
  cards: philosophies.map(card).join('\n'),
  questions: questions.length,
  question: esc(questions[0].question),
  answers: speakers.map(answer).join('\n'),
};
const fill = (template, values) => template.replace(/{{(\w+)}}/g, (_, k) => {
  if (values[k] === undefined) throw new Error(`The template asks for "${k}", which doesn't exist`);
  return values[k];
});
await writeFile(url('docs/index.html'), fill(await readFile(url('templates/home.html'), 'utf8'), parts));

const arrow = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const left = arrow('M14.5 5.5 8 12l6.5 6.5');
const right = arrow('M9.5 5.5 16 12l-6.5 6.5');

/* ---------- explore: a grid with search and filters ---------- */

const select = ([key, [label, options]]) => `    <label>${label}<select name="${key}" autocomplete="off"><option value="">Any</option>${Object.entries(options).map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select></label>`;
const tile = (p, i) => {
  const data = Object.keys(filters).map(key => `data-${key}="${chosen(p, key).join(' ')}"`).join(' ');
  // Words the search also finds, beyond the ones on the tile. "also" in the content file holds other common names, such as Taoism.
  const words = [p.also || '', p.summary, p.happiness, p.meaning, p.hardship, p.divine, ...p.thinkers.map(t => t.name), ...chosen(p, 'theme').map(v => filters.theme[1][v])].join(' ');
  return `    <li ${data} data-search="${esc(words)}">
      <a href="${p.id}.html"><span class="shelf">${picture(p.id, i > 3)}</span><h2>${esc(p.name)}</h2><p>${esc(p.region)}<br>${esc(p.era)}</p></a>
    </li>`;
};
await writeFile(url('docs/explore.html'), fill(await readFile(url('templates/explore.html'), 'utf8'), {
  social: social('explore.html', `Explore ${philosophies.length} world philosophies`, 'Search them, or filter by region, time, theme and view of the divine.'),
  count: philosophies.length,
  back: left,
  filters: Object.entries(filters).map(select).join('\n'),
  tiles: philosophies.map(tile).join('\n'),
}));

/* ---------- one page per philosophy ---------- */

const pageTemplate = await readFile(url('templates/philosophy.html'), 'utf8');
for (const [i, p] of philosophies.entries()) {
  const before = philosophies.at(i - 1), after = philosophies[(i + 1) % philosophies.length];
  const text = Object.fromEntries(Object.entries(p).filter(([, v]) => typeof v === 'string').map(([k, v]) => [k, esc(v)]));
  await writeFile(url(`docs/${p.id}.html`), fill(pageTemplate, {
    ...text,
    divine: text.divine.replace(/^(.+?\.) (.+)$/, '$1</p>\n      <p>$2'), // the first sentence is the short answer
    myth: text.myth.replace(/\.$/, ''),
    social: social(`${p.id}.html`, `${text.name}, explained simply`, text.summary),
    title: `${text.name}, explained simply`,
    description: `${text.summary} See what it says about happiness, meaning and hard times.`,
    back: left,
    picture: picture(p.id),
    thinkers: p.thinkers.map(t => `        <li><strong>${esc(t.name)}</strong> <span>(${esc(t.dates)})</span> ${esc(t.note)}.</li>`).join('\n'),
    psychology: esc(p.psychology.text),
    kind: kinds[p.psychology.kind],
    sources: p.sources.map(s => `          <li><a href="${esc(s.url)}">${esc(s.title)}</a></li>`).join('\n'),
    related: p.related.map(id => `      <li><a href="${id}.html">${picture(id)}${esc(byId.get(id).name)}</a></li>`).join('\n'),
    previous: `<a href="${before.id}.html" rel="prev">${left}<span><span class="visually-hidden">Previous: </span>${esc(before.name)}</span></a>`,
    next: `<a href="${after.id}.html" rel="next"><span><span class="visually-hidden">Next: </span>${esc(after.name)}</span>${right}</a>`,
  }));
}
/* ---------- about, page not found, sitemap ---------- */

const sources = philosophies.map(p => `  <details>
    <summary>${esc(p.name)}</summary>
    <ul>
${p.sources.map(s => `      <li><a href="${esc(s.url)}">${esc(s.title)}</a></li>`).join('\n')}
    </ul>
  </details>`).join('\n');
await writeFile(url('docs/about.html'), fill(await readFile(url('templates/about.html'), 'utf8'), {
  social: social('about.html', 'About, sources and privacy', 'How the facts were checked, and what this site does with your data.'),
  count: philosophies.length,
  back: left,
  sources,
}));
await writeFile(url('docs/404.html'), fill(await readFile(url('templates/404.html'), 'utf8'), {
  base: new URL(site).pathname,
  count: philosophies.length,
}));
const pages = ['', 'explore.html', 'about.html', ...philosophies.map(p => `${p.id}.html`)];
await writeFile(url('docs/sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(p => `  <url><loc>${site}${p}</loc></url>`).join('\n')}
</urlset>
`);

console.log(`Built About, the 404 page, the sitemap, the home page, Explore, ${philosophies.length} philosophy pages and ${questions.length} questions.`);
