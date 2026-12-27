// Renders a still image of each object into docs/img/objects. Needs Playwright with Chromium.
// `npm run stills` makes all of them, `npm run stills -- zen` only one.
import { createRequire } from 'node:module';
import { readFile, writeFile } from 'node:fs/promises';
import { serve } from './serve.mjs';

const { chromium } = createRequire(import.meta.url)('playwright');
const url = p => new URL(p, import.meta.url);
const all = JSON.parse(await readFile(url('../content/philosophies.json'), 'utf8'));
const only = process.argv.slice(2);

const server = await serve(8099);
const browser = await chromium.launch();
const page = await browser.newPage();
page.on('console', m => ['error', 'warning'].includes(m.type()) && console.log(m.text()));
page.on('pageerror', e => console.log(String(e)));
await page.goto('http://localhost:8099/philosophy/js/objects.js');
await page.evaluate(async () => {
  const { createStudio, buildObject } = await import('/philosophy/js/objects.js');
  const canvas = document.createElement('canvas');
  const studio = createStudio(canvas, { shadow: 2048 });
  studio.size(720, 720, 1);
  window.still = async (id, index) => {
    studio.show(await buildObject(id, index, true));
    studio.draw();
    return canvas.toDataURL('image/webp', 0.88);
  };
});
for (const [i, { id }] of all.entries()) {
  if (only.length && !only.includes(id)) continue;
  const data = await page.evaluate(([a, b]) => window.still(a, b), [id, i]);
  await writeFile(url(`../docs/img/objects/${id}.webp`), Buffer.from(data.split(',')[1], 'base64'));
  console.log('made', id);
}
await browser.close();
server.close();
