# Changelog

## Step 10: check of the whole site

**What changed**
- Keyboard: after turning the ring with the arrow keys from a card, the focus was lost and the keys stopped working. The focus now follows to the new front card.
- Small screens (320 px wide): text ran past the edge of six cards, two pages were slightly too wide, and the longest names were cut off. All of it fits now.
- Phones: Aristotelianism and other long names no longer split in two under "You might also like".
- Small tablets: the names Phenomenology and Aristotelianism ran out of their column.
- Explore: other common names now work in the search, such as Taoism, Judaism, Hinduism and Lokayata. They are in the optional `also` line of each philosophy.
- Utilitarianism: "votes for women and animals" could be read as votes for animals. Ubuntu: it is now clear that "hunhu" is the Shona word.
- Daily answers: two philosophies gave the same sentence on fear (Ethics of care and Ubuntu) and on beauty (Charvaka and Epicureanism). Ethics of care and Charvaka have new ones.

**Why:** a check of everything before sharing the site.

**How to test**
1. Run `npm run serve` and open http://localhost:8080/philosophy/
2. Press Tab until a card is selected, then press the right arrow several times. The ring keeps turning.
3. On Explore, search for "taoism".
4. In a 320 px wide window, flip Islamic philosophy and open Phenomenology.

## Step 9: eight more philosophies

**What changed**
- Eight new philosophies, for 32 in total: Mohism, Charvaka, Kantian ethics, Pessimism, Nihilism, Absurdism, Phenomenology and Ethics of care. Each has a card, a page, Explore labels and answers to all 30 daily questions.
- A 3D object for each, with still images:
  - Mohism: a town wall with an open gate, because Mohists helped to defend towns under attack.
  - Charvaka: ripe mangoes, one cut open. Joy is worth having even with a stone inside.
  - Kantian ethics: a plumb line, which hangs straight for everyone.
  - Pessimism: two porcupines looking for the right distance on a cold day, a story told by Schopenhauer.
  - Nihilism: an empty picture frame that you can still look through.
  - Absurdism: a rock partway up a hill, with flowers beside the path.
  - Phenomenology: a cup of coffee. You only see one side, yet you meet a whole cup.
  - Ethics of care: a watering can and a young plant.
- The number of philosophies on the home page description and the link preview picture now says 32.
- Utilitarianism now lists Kantian ethics as related, and Existentialism lists Absurdism. Both replace Pragmatism.

**Why:** the site had no page for the darker philosophies, and some important ones were missing.

**Wording**
- Pessimism, Nihilism and Absurdism are worded with care, because some readers may be struggling. Pessimism and Nihilism say plainly when to talk to someone or see a doctor, and Absurdism invites readers to ask for a hand.
- Charvaka's own books are lost, and most reports come from its opponents. The page says so.

**How to test**
1. Run `npm run serve` and open http://localhost:8080/philosophy/
2. Turn the ring to each new card, wait for the object to move, and flip the card.
3. Open the eight pages. Read Pessimism, Nihilism and Absurdism most closely.
4. Under the question of the day, choose the new philosophies.
5. In Explore, check that it says 32 philosophies and search for "care".

## Check of the page facts

**What changed**
- All 24 pages were read again. Dates, names and claims that looked uncertain were compared with sources, mainly the Stanford and Internet Encyclopedias of Philosophy.
- 13 details were corrected on 11 pages:
  - **Zen**: Dogen died in 1253, not 1254.
  - **Daoism**: the Daodejing settled into its form by the 3rd century BCE, not the 4th.
  - **Sufism**: Ibn Arabi never used the term "unity of being". Later followers did.
  - **Buddhist philosophy**: the 1979 mindfulness course was not eight weeks long at first. An early study describes ten.
  - **Empiricism** (2): Berkeley was Irish, so the region is now "Britain and Ireland".
  - **Utilitarianism**: Mill's better pleasures are those of the mind, feelings and imagination. He did not list friendship and art.
  - **Epicureanism** (2): the Garden's date now matches the date on the card, and Philodemus was not the one who brought the school to Italy.
  - **Scholasticism**: it ran to about 1700, not 1600.
  - **Islamic philosophy**: Ibn Sina was born around 970, the date the Stanford encyclopedia gives. Many books say 980.
  - **Yoga**: Vyasa's dates are given as uncertain.
  - **Ubuntu**: no source could be found for Mogobe Ramose's birth year, so it was removed.
- Explore: Platonism is also under "A sacred order or reality", and Nahua philosophy is also under "Good character".
- Daily answers: Aquinas recommended a bath, not a warm one.
- About no longer suggests that a review by readers from the living traditions is coming.

**Why:** earlier checks covered the main claims, but not every date and small detail.

**How to test**
1. Run `npm run serve` and open http://localhost:8080/philosophy/zen.html, then a few of the other pages above.
2. On Explore, choose "A sacred order or reality" and check that Platonism is there.

## Check of the daily answers

**What changed**
- All 720 question-of-the-day answers were read again, living traditions first. Answers that name a thinker, retell a story or sound like a known saying were compared with sources where one could be opened.
- 15 answers were corrected:
  - **Daoism** (5): on other people's opinions, regret, worry, loss and nature. The regret answer used an image from the Greek thinker Heraclitus, the worry answer used a story from the Confucian book Mencius, and the opinions answer followed a loose modern translation of the Daodejing.
  - **Sufism** (2): on disagreeing, and on looking after yourself. "Good manners are half the path" is now "the whole path", as the early Sufi Abu Hafs said.
  - **Jewish philosophy** (2): on speaking up and beauty. The Bible describes prophets as called by God, and some hesitated, so "didn't wait to be asked" was wrong.
  - **Yoga** (1): on love. Classical yoga speaks of many separate selves, not one shared self.
  - **Jain philosophy** (1): on beauty. It suggested that Jains don't pick flowers, but some offer them in worship.
  - **Buddhist philosophy** (1): on beauty. The falling blossom is a Japanese image, not a general Buddhist one.
  - **Islamic philosophy** (1): on fear. The old answer was closer to the Stoic Seneca.
  - **Scholasticism** (1): on disagreeing. The old answer was a modern debating rule.
  - **Aristotelianism** (1): on who you are. "What you repeatedly do" is a modern writer's summary, not Aristotle.

**Why:** the answers were first written from general knowledge, and wrong claims about living traditions could mislead or offend.

**How to test**
1. Run `npm run serve`, open http://localhost:8080/philosophy/ and scroll to the question of the day.
2. Read the corrected answers in `content/questions.json`. Every other answer is unchanged.

## Step 6: finish

**What changed**
- An About page with the sources for every philosophy, what happens to visitors' data, and credits. Every page links to it from the bottom.
- A "page isn't here" page for wrong addresses.
- A picture and short text for when a link to the site is shared.
- A sitemap, which can be submitted to search engines.

**Why:** to finish the first version.

**How to test**
1. Run `npm run serve` and open http://localhost:8080/philosophy/about.html
2. Open a few source lists and links.
3. Open http://localhost:8080/philosophy/nothing and check that you can get back.
4. After merging, send the site's address to yourself in a chat app and check the picture.

## Step 5: Explore

**What changed**
- A new Explore page with all 24 philosophies in a grid.
- Search, and filters for region, when it began, theme and view of the divine. A philosophy can have more than one theme, region or view.
- "Clear filters" appears as soon as anything is chosen. The back button returns to the same results.
- Links to Explore from the home page and from every philosophy page.

**Why:** to find a philosophy without turning through the ring.

**How to test**
1. Run `npm run serve` and open http://localhost:8080/philosophy/explore.html
2. Try each filter, then two together.
3. Search for "friends", then for "zzzz", and choose "Clear filters".
4. Open a result and go back. Your search should still be there.

## Step 4: question of the day

**What changed**
- 30 questions instead of 7, and all 24 philosophies answer every one of them.
- Under each answer, "Ask another" opens a list of the philosophies. The choice is remembered only in the visitor's own browser.
- Each question is its own small file in `docs/questions/`, and the page loads only today's. Without JavaScript, or if the file can't be loaded, the first question stays on the page.
- `npm run build` stops with a message if a philosophy has no answer to a question.

**Why:** a new question every day, answered by the philosophies you care about, is the reason to come back.

**How to test**
1. Run `npm run serve`, open http://localhost:8080/philosophy/ and scroll below the ring.
2. Choose "Ask another" under an answer and pick a philosophy. The picture, name and answer change.
3. Reload the page. Your choice is still there.
4. Change your device's date to tomorrow and reload to see another question.

## Step 3, batch 3: the last seven objects

**What changed**
- Finished 3D objects, with new still images. All 24 philosophies now have their own.
  - Scholasticism: a stone arch that holds because its stones press against each other.
  - Rationalism: a compass drawing the first proof in Euclid's Elements.
  - Empiricism: a microscope with a leaf to look at.
  - Utilitarianism: an abacus where every bead is the same size.
  - Existentialism: a signpost with nothing written on it.
  - Pragmatism: a box of well-used tools.
  - Ubuntu: a woven basket, where each strand is held by the others.
- `objects.js` no longer needs a list of finished objects.

**Why:** every philosophy should have an object that says something about it.

**How to test**
1. Run `npm run serve` and open http://localhost:8080/philosophy/
2. Turn the ring from Scholasticism to Ubuntu. Wait a second on each card, and the object starts to turn slowly.
3. Try "Cleaner version" and check that the plain shapes still appear.

## Step 3, batch 2: seven more objects

**What changed**
- Finished 3D objects, with new still images:
  - Buddhist philosophy: two sheaves of reeds that stand only by leaning together, an image from an early Buddhist text.
  - Advaita Vedanta: a coil of rope that looks like a snake at first glance.
  - Yoga: a clear jewel that takes on the colour of the silk below it, an image from the Yoga Sutras.
  - Jain philosophy: one stone with many different sides.
  - Islamic philosophy: an astrolabe, a brass model of the sky.
  - Sufism: a moth drawn to a candle, an image from Sufi poetry.
  - Jewish philosophy: a table with two chairs and open books, for learning in pairs.
- `kit.js` has two new helpers: `merge` and `block`.

**Why:** every philosophy should have an object that says something about it. These are everyday things and images from stories, not sacred objects or symbols.

**How to test**
1. Run `npm run serve` and open http://localhost:8080/philosophy/
2. Turn the ring from Buddhist philosophy to Jewish philosophy. Wait a second on each card, and the object starts to turn slowly.
3. Open the pages for these seven and check their pictures.

## Step 3, batch 1: changes after the iPhone test

**What changed**
- The ring now glides from card to card with a soft start and stop, and a swipe keeps its speed.
- On phones with Reduce Motion on, the ring used to swap cards with a quick fade. Now it also glides, but only when the visitor turns it. Nothing moves by itself, and cards fade instead of flipping.
- A switch at the top of the home page: "Cleaner version" shows plain shapes, "Fuller version" shows the finished objects. The choice also applies to the philosophy pages, and is remembered only in the visitor's own browser.

**Why:** the change between cards felt sudden on an iPhone, and both styles of object are worth keeping.

**How to test**
1. On a phone, use the arrows, then swipe slowly and quickly.
2. Use the switch, then open a philosophy page and check that it shows the same style.

## Step 3, batch 1: seven objects

**What changed**
- Finished 3D objects for Epicureanism, Cynicism, Platonism, Aristotelianism, Pyrrhonism, Confucianism and Daoism, with new still images.
- Each object now has its own file in `docs/js/objects/`, so a visitor only downloads the ones they look at.
- Textures are painted several times faster, and phones get a lighter version of each object.

**Why:** every philosophy should have an object that says something about it.

**How to test**
1. Run `npm run serve` and open http://localhost:8080/philosophy/
2. Turn the ring from Stoicism to Daoism. Wait a second on each card, and the object starts to turn slowly.
3. Open the pages for these seven and check their pictures.

## Step 2: philosophy pages

**What changed**
- A short page for each of the 24 philosophies, about 260 words of text each.
- A "Read more" link on the back of every card. The names under the question of the day also open the pages.
- "All philosophies" on a page returns to the ring with the same card at the front.
- Facts were checked against the Stanford and Internet Encyclopedias of Philosophy and other sources, listed on each page. Two cards were corrected: the date for Yoga, and happiness for Advaita Vedanta.
- Each psychology link says whether it is a real historical link or only a similar idea.

**Why:** visitors can understand a philosophy in 2 minutes, and Google can index each one.

**How to test**
1. Run `npm run serve` and open http://localhost:8080/philosophy/
2. Flip a card and choose "Read more".
3. On the page, open "Sources", then try the related philosophies and the links to the previous and next ones.
4. Choose "All philosophies" and check that the same card is at the front.

## Step 1: home page sample

**What changed**
- A ring of 24 cards that turns by itself, by dragging, with the arrow keys and with buttons. Clicking a card flips it.
- Finished 3D objects for Stoicism, Zen and Nahua philosophy. The other 21 have plain stand-in shapes.
- A question of the day with three answers, changing at the visitor's midnight.
- Still images when 3D isn't available, and fades when reduced motion is on.

**Why:** to judge the style before building the rest.

**How to test**
1. Run `npm run serve` and open http://localhost:8080/philosophy/
2. Turn the ring by dragging, with the arrow keys, and with the buttons.
3. Click the front card to flip it, then again to turn it back.
4. On an iPhone, swipe the ring and check that the page still scrolls up and down.
