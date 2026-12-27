# Philosophy

A website for exploring the world's philosophies. Plain HTML, CSS and JavaScript, made for GitHub Pages.

## See it on your computer
With [Node.js](https://nodejs.org) installed, run `npm run serve` and open http://localhost:8080/philosophy/

## Change the text
1. Edit `content/philosophies.json` (cards and pages) or `content/questions.json` (question of the day).
2. Run `npm run build`.

## Add a philosophy
1. Add an entry to `content/philosophies.json`. Its `explore` line places it in the Explore filters, whose choices are listed in `tools/build.mjs`.
2. Run `npm run stills -- its-id` to make its image. This needs Playwright.
3. Run `npm run build`.

A new philosophy gets a stand-in shape until you write its object in `docs/js/objects/`. The top of `docs/js/objects.js` explains how.

## Folders
- `content/`: all the text
- `templates/`: the page layout
- `tools/`: build scripts
- `docs/`: the finished site

Three.js, Spectral and Golos Text are included with their licenses. `docs/vendor/three.min.js` is a smaller bundle of Three.js 0.187.0.
