# Philosophy

A website for exploring the world's philosophies. Plain HTML, CSS and JavaScript, made for GitHub Pages.

## See it on your computer
With [Node.js](https://nodejs.org) installed, run `npm run serve` and open http://localhost:8080/philosophy/

## Publishing
GitHub Pages publishes the `docs/` folder of the `main` branch at https://steli-zh.github.io/philosophy/, so merging into `main` updates the live site. If the address changes, change `site` at the top of `tools/build.mjs`, then run `npm run build`.

## Change the text
1. Edit `content/philosophies.json` (cards and pages) or `content/questions.json` (question of the day).
2. Run `npm run build`.

## Add a philosophy
1. Add an entry to `content/philosophies.json`. Its `explore` line places it in the Explore filters, whose choices are listed in `tools/build.mjs`. An optional `also` line holds other names people may search for, such as Taoism.
2. Run `npm run stills -- its-id` to make its image. This needs Playwright.
3. Run `npm run build`.

A new philosophy gets a stand-in shape until you write its object in `docs/js/objects/`. The top of `docs/js/objects.js` explains how.

## Folders
- `content/`: all the text
- `templates/`: the page layout
- `tools/`: build scripts
- `docs/`: the finished site

Three.js, Spectral and Golos Text are included with their licenses. `docs/vendor/three.min.js` is a smaller bundle of Three.js 0.187.0.
