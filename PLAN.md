# Plan

## Decisions
- No site name yet. The home page heading stands in for it.
- 7 cards visible on a computer, 5 on a tablet, 3 on a phone, with arrows for the rest.
- Every card answers the same three questions: happiness, meaning, and what to do when life hurts. This makes philosophies easy to compare.
- No quotes at launch. A question of the day replaces the daily quote as the reason to come back.
- Pages are short: about 2 minutes to read.
- Published from Bulgaria. About says nothing about who is behind the site.
- No outside readers for the living traditions. Facts are checked against encyclopedias, and About says so.
- Visitors can switch between plain shapes ("Cleaner version") and finished objects ("Fuller version"). Fuller is the default.

## Steps
1. **Home page sample** (done, approved): ring, flip, question of the day, 3 finished objects, 21 stand-ins.
2. **Philosophy pages** (done, approved): a generated page for each of the 24, with a "Read more" link on the cards. Each has a short overview, answers to the big questions, view of the divine, link to psychology, one thing to try today, a common misconception, related philosophies and sources.
3. **Objects** (done, approved): the other 21, in batches of 7.
   - Batch 1 (done, approved): Epicureanism, Cynicism, Platonism, Aristotelianism, Pyrrhonism, Confucianism, Daoism.
   - Batch 2 (done, approved): Buddhist philosophy, Advaita Vedanta, Yoga, Jain philosophy, Islamic philosophy, Sufism, Jewish philosophy. No sacred symbols.
   - Batch 3 (done, approved): Scholasticism, Rationalism, Empiricism, Utilitarianism, Existentialism, Pragmatism, Ubuntu.
4. **Question of the day** (done, approved): 30 questions, all answered by all 24 philosophies. Visitors choose which three answer. The choice stays in their own browser.
5. **Explore** (done, approved): grid with search and filters for region, when it began, theme and view of the divine.
6. **Finish** (done, approved): About with sources and privacy, 404 page, link preview image, sitemap and full test. GitHub Pages already publishes `main`, so this step is online.
7. **Check of the daily answers** (done, approved): all 720 read again, 15 corrected. The reasons are in `CHANGELOG.md`.
8. **Check of the page facts** (done, approved): dates, names and claims on the 24 pages, the Explore labels and the less certain daily answers. The corrections are in `CHANGELOG.md`.
9. **Eight more philosophies** (waiting for approval): Pessimism, Nihilism, Absurdism, Kantian ethics, Ethics of care, Phenomenology, Charvaka and Mohism, for 32 in total. Each has a card, a page, an object, Explore labels and 30 daily answers.
10. **Check of the whole site** (waiting for approval): every page, card, filter, daily question and answer. Seven problems fixed, listed in `CHANGELOG.md`. It builds on step 9.

## Open
- Site name.
- Testing on a real iPhone. Automatic tests use Chromium at iPhone sizes, and WebKit on Linux, the engine family behind Safari.
