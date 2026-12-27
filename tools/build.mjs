// Builds docs/index.html from the content files and the template: `npm run build`
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';

const url = p => new URL(`../${p}`, import.meta.url);
const json = async p => JSON.parse(await readFile(url(p), 'utf8'));
const esc = s => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const philosophies = await json('content/philosophies.json');
const questions = await json('content/questions.json');
const byId = new Map(philosophies.map(p => [p.id, p]));

// Stop early with a clear message instead of publishing a gap.
const fields = ['id', 'name', 'region', 'era', 'summary', 'happiness', 'meaning', 'hardship'];
for (const p of philosophies) {
  for (const f of fields) if (!p[f]) throw new Error(`"${p.name || p.id}" is missing "${f}"`);
  if (!existsSync(url(`docs/img/objects/${p.id}.webp`))) throw new Error(`No still image for "${p.id}". Run: npm run stills -- ${p.id}`);
}
for (const q of questions) {
  for (const id of Object.keys(q.answers)) if (!byId.has(id)) throw new Error(`Unknown philosophy "${id}" in "${q.question}"`);
}

const card = (p, i) => `      <li class="card" id="${p.id}" data-name="${esc(p.name)}">
        <div class="turner">
          <div class="face front">
            <div class="niche"></div>
            <div class="art"><img src="img/objects/${p.id}.webp" alt="" width="720" height="720"${i > 3 ? ' loading="lazy"' : ''} draggable="false"></div>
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
            <button type="button" class="flip" aria-label="${esc(p.name)}: turn the card back"></button>
          </div>
        </div>
      </li>`;

const question = (q, i) => `    <article class="question"${i ? ' hidden' : ''}>
      <h2>${esc(q.question)}</h2>
      <div class="answers">
${Object.entries(q.answers).map(([id, text]) => `        <div>
          <img src="img/objects/${id}.webp" alt="" width="720" height="720" loading="lazy">
          <h3><a href="#${id}">${esc(byId.get(id).name)}</a></h3>
          <p>${esc(text)}</p>
        </div>`).join('\n')}
      </div>
    </article>`;

const parts = {
  count: philosophies.length,
  cards: philosophies.map(card).join('\n'),
  questions: questions.map(question).join('\n'),
};
const template = await readFile(url('templates/home.html'), 'utf8');
await writeFile(url('docs/index.html'), template.replace(/{{(\w+)}}/g, (_, k) => parts[k]));
console.log(`Built docs/index.html with ${philosophies.length} philosophies and ${questions.length} questions.`);
