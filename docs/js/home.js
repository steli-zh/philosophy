const root = document.documentElement;
const stage = document.getElementById('stage');
const cards = [...stage.children];
const count = cards.length;
const turners = cards.map(c => c.querySelector('.turner'));
const status = document.getElementById('status');
const playButton = document.getElementById('play');
const calm = matchMedia('(prefers-reduced-motion: reduce)');

const DWELL = 7000; // how long each card rests at the front, in milliseconds

let position = 0;     // which card is at the front; fractions while turning
let target = 0;
let speed = 0;        // cards per second
let frame = 0;
let flipped = false;
let playing = !calm.matches;
let dragging = false;
let onScreen = true;
let restedAt = performance.now();

const wrap = n => ((n % count) + count) % count;
const front = () => wrap(Math.round(target));

/* ---------- placing the cards ---------- */

let layout;
function measure() {
  const width = stage.clientWidth;
  const card = cards[0].offsetWidth;
  const phone = width <= 700;
  layout = {
    reach: phone ? 1 : width < 1000 ? 2 : 3, // cards visible on each side
    spread: (phone ? 34 : 28) * Math.PI / 180,
    radius: phone ? (width * 0.5 + 24) / Math.sin(34 * Math.PI / 180) : Math.min(width * 0.47, 760),
    depth: phone ? 1.5 : 0.95,
    step: phone ? card * 0.9 : card * 0.95, // drag distance for one card
  };
}

function place() {
  const { reach, spread, radius, depth } = layout;
  cards.forEach((card, i) => {
    let d = wrap(i - position);
    if (d > count / 2) d -= count;
    const far = Math.abs(d);
    if (far > reach + 0.6) {
      card.style.visibility = 'hidden';
      return;
    }
    const angle = d * spread;
    const scale = 1 / (1 + (1 - Math.cos(angle)) * depth);
    const flip = flipped && i === front() && !calm.matches ? 180 : 0;
    card.style.visibility = 'visible';
    card.style.zIndex = 100 - Math.round(far * 10);
    card.style.opacity = Math.min(1, (reach + 0.6 - far) / 0.5);
    card.style.setProperty('--light', (1 - 0.62 * Math.min(1, far / 2.6) ** 0.8).toFixed(3));
    card.style.transform = `translateX(${(Math.sin(angle) * radius).toFixed(2)}px) scale(${scale.toFixed(4)})`;
    turners[i].style.transform = `rotateY(${(angle * 180 / Math.PI * 0.8 + flip).toFixed(2)}deg)`;
  });
}

// Only the card at the front can be reached by keyboard and screen reader.
function settle() {
  const now = front();
  const hadFocus = stage.contains(document.activeElement);
  cards.forEach((card, i) => {
    const current = i === now;
    card.classList.toggle('current', current);
    card.classList.toggle('flipped', current && flipped);
    card.setAttribute('aria-hidden', String(!current));
    card.querySelector('.front').inert = !current || flipped;
    card.querySelector('.back').inert = !current || !flipped;
  });
  // The card that had the keyboard focus has moved away, so the focus follows to the new front card.
  if (hadFocus && !cards[now].contains(document.activeElement)) cards[now].querySelector('.front .flip').focus({ preventScroll: true });
  restedAt = performance.now();
  live.request();
}

// Moves like a soft spring: it starts gently, keeps the speed of a swipe, and comes to rest without bouncing.
let last = 0;
function animate(time) {
  const dt = Math.max(0, Math.min(0.05, (time - last) / 1000));
  last = time;
  if (dragging) position = target;
  else {
    const pull = playing ? 4 : 6.5;
    const gap = position - target, push = (speed + pull * gap) * dt, fade = Math.exp(-pull * dt);
    position = target + (gap + push) * fade;
    speed = (speed - pull * push) * fade;
  }
  if (!dragging && Math.abs(target - position) < 0.0015 && Math.abs(speed) < 0.02) {
    position = target = wrap(target);
    speed = 0;
    frame = 0;
    place();
    settle();
    return;
  }
  place();
  frame = requestAnimationFrame(animate);
}

function moveTo(next) {
  if (next === target && !frame) return;
  setFlipped(false);
  target = next;
  live.hide();
  run();
}

function run() {
  if (frame) return;
  last = performance.now();
  frame = requestAnimationFrame(animate);
}

/* ---------- flipping ---------- */

function setFlipped(value) {
  if (flipped === value) return;
  const i = front();
  const hadFocus = cards[i].contains(document.activeElement);
  flipped = value;
  if (value) live.pause();
  const turner = turners[i];
  turner.classList.add('flipping');
  setTimeout(() => turner.classList.remove('flipping'), 850);
  place();
  settle();
  if (hadFocus) cards[i].querySelector(value ? '.back .flip' : '.front .flip').focus({ preventScroll: true });
  if (value) {
    const back = cards[i].querySelector('.back');
    status.textContent = [...back.children].filter(e => e.matches('p, dl')).map(e => e.innerText).join(' ');
  }
}

/* ---------- controls ---------- */

function setPlaying(value) {
  playing = value;
  restedAt = performance.now();
  playButton.classList.toggle('paused', !value);
  playButton.setAttribute('aria-label', value ? 'Pause the ring' : 'Turn the ring');
}

// Anything the visitor does by hand stops the automatic turning.
function turn(steps) {
  setPlaying(false);
  moveTo(Math.round(target) + steps);
  status.textContent = `${cards[front()].dataset.name}, ${front() + 1} of ${count}`;
}

document.getElementById('prev').addEventListener('click', () => turn(-1));
document.getElementById('next').addEventListener('click', () => turn(1));
playButton.addEventListener('click', () => {
  setPlaying(!playing);
  if (playing) moveTo(Math.round(target) + 1);
});

document.querySelector('.ring').addEventListener('keydown', e => {
  if (e.key === 'ArrowLeft') turn(-1);
  else if (e.key === 'ArrowRight') turn(1);
  else if (e.key === 'Escape') setFlipped(false);
  else return;
  e.preventDefault();
});

setInterval(() => {
  const busy = frame || dragging || flipped || document.hidden || !onScreen || stage.contains(document.activeElement);
  if (busy) restedAt = performance.now();
  else if (playing && performance.now() - restedAt > DWELL) moveTo(Math.round(target) + 1);
}, 500);

/* ---------- dragging and tapping ---------- */

let start = null;
let moved = false;

stage.addEventListener('pointerdown', e => {
  if (e.button) return;
  moved = false;
  start = { id: e.pointerId, x: e.clientX, from: position, lastX: e.clientX, lastTime: e.timeStamp, speed: 0 };
});

addEventListener('pointermove', e => {
  if (!start || e.pointerId !== start.id) return;
  const dx = e.clientX - start.x;
  if (!moved) {
    if (Math.abs(dx) < 8) return;
    moved = dragging = true;
    stage.classList.add('dragging');
    setPlaying(false);
    start.x = e.clientX;
    start.from = position;
    moveTo(position);
    live.hide();
    run();
    return;
  }
  const dt = e.timeStamp - start.lastTime;
  if (dt > 0) start.speed = 0.6 * start.speed + 0.4 * (e.clientX - start.lastX) / dt;
  start.lastX = e.clientX;
  start.lastTime = e.timeStamp;
  target = start.from - dx / layout.step;
});

function release(e) {
  if (!start || e.pointerId !== start.id) return;
  if (moved) {
    const dx = start.lastX - start.x;
    const idle = e.timeStamp - start.lastTime > 90;
    const throwBy = idle ? 0 : Math.max(-1.5, Math.min(1.5, start.speed * 0.9));
    dragging = false;
    stage.classList.remove('dragging');
    target = Math.round(start.from - dx / layout.step - throwBy);
    speed = idle ? 0 : Math.max(-6, Math.min(6, -start.speed * 1000 / layout.step));
    status.textContent = `${cards[front()].dataset.name}, ${front() + 1} of ${count}`;
  }
  start = null;
}
addEventListener('pointerup', release);
addEventListener('pointercancel', release);

stage.addEventListener('click', e => {
  if (moved && e.detail) { moved = false; e.preventDefault(); return; } // the end of a drag, not a tap
  if (e.target.closest('.more')) return;
  const card = e.target.closest('.card');
  if (!card) return;
  const i = cards.indexOf(card);
  let d = wrap(i - front());
  if (d > count / 2) d -= count;
  if (d) turn(d);
  else { setPlaying(false); setFlipped(!flipped); }
});

/* ---------- an address such as index.html#zen opens with that card at the front ---------- */

const linked = cards.findIndex(c => c.dataset.id === location.hash.slice(1));
if (linked > 0) position = target = linked;
if (linked >= 0) playing = false;

// So that the browser's back button returns to the card the visitor was reading.
stage.addEventListener('click', e => {
  if (e.target.closest('.more')) history.replaceState(null, '', `#${cards[front()].dataset.id}`);
});

/* ---------- question of the day, changing at the visitor's own midnight ---------- */

const daily = document.getElementById('daily');
const answers = [...daily.querySelectorAll('.answer')];
const selects = answers.map(a => a.querySelector('select'));
let speakers = selects.map(s => s.querySelector('[selected]').value);
let today = null, shownDay = 0;

// The visitor's choice of who answers is kept only in their own browser.
try {
  const saved = JSON.parse(localStorage.getItem('speakers'));
  const known = id => cards.some(c => c.dataset.id === id);
  if (Array.isArray(saved) && saved.length === answers.length && new Set(saved).size === saved.length && saved.every(known)) speakers = saved;
} catch { /* nothing saved, or storage is blocked */ }

function showAnswers() {
  answers.forEach((answer, i) => {
    const id = speakers[i], link = answer.querySelector('a');
    if (link.getAttribute('href') !== `${id}.html`) {
      const card = cards.find(c => c.dataset.id === id);
      const pictures = [...card.querySelectorAll('.art img')].map(img => img.cloneNode());
      pictures.forEach(img => { img.loading = 'lazy'; });
      answer.querySelector('.mini').replaceChildren(...pictures);
      link.href = `${id}.html`;
      link.textContent = card.dataset.name;
    }
    answer.querySelector('p').textContent = today.answers[id];
    selects[i].value = id;
    // Two places can't be given to the same philosophy.
    for (const option of selects[i].options) option.disabled = option.value !== id && speakers.includes(option.value);
  });
}

async function showQuestion() {
  const now = new Date();
  const day = Math.round(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()) / 864e5);
  if (day === shownDay) return;
  shownDay = day;
  try {
    const response = await fetch(`questions/${day % daily.dataset.questions + 1}.json`);
    if (!response.ok) throw new Error(response.status);
    const question = await response.json();
    if (day !== shownDay) return;
    today = question;
    daily.querySelector('h2').textContent = today.question;
    showAnswers();
    daily.classList.remove('offline');
  } catch {
    shownDay = 0; // tried again within a minute
    if (!today) daily.classList.add('offline'); // the question written in the page stays
  }
  daily.classList.add('ready');
}
showQuestion();
setInterval(showQuestion, 60000);
document.addEventListener('visibilitychange', showQuestion);

selects.forEach((select, i) => select.addEventListener('change', () => {
  speakers[i] = select.value;
  try { localStorage.setItem('speakers', JSON.stringify(speakers)); } catch { /* the choice lasts for this visit */ }
  showAnswers();
  status.textContent = `${select.selectedOptions[0].text}: ${today.answers[select.value]}`;
}));

/* ---------- live 3D on the front card; every other card shows a still ---------- */

const live = {
  studio: null, canvas: null, objects: new Map(), loop: 0, timer: 0, clock: 0, ratio: 1, times: [], off: calm.matches,

  async load() {
    if (this.off) return;
    try {
      const probe = document.createElement('canvas');
      if (!probe.getContext('webgl2')) throw new Error('no WebGL');
      this.kit = await import('./objects.js');
      this.canvas = document.createElement('canvas');
      this.studio = this.kit.createStudio(this.canvas);
      this.canvas.addEventListener('webglcontextlost', () => this.stop());
      this.ratio = Math.min(devicePixelRatio || 1, 2);
      this.request();
    } catch {
      this.off = true; // the still images simply stay
    }
  },

  request() {
    clearTimeout(this.timer);
    if (this.off || !this.studio) return;
    this.timer = setTimeout(() => this.show(), 150);
  },

  async show() {
    const busy = () => this.off || frame || dragging || flipped || !onScreen || document.hidden || this.loop;
    if (busy()) return;
    const i = front(), id = cards[i].dataset.id, plain = root.classList.contains('cleaner');
    const key = plain ? `plain ${id}` : id;
    if (!this.objects.has(key)) {
      const strong = (navigator.hardwareConcurrency || 4) > 2 && innerWidth > 700;
      const object = await this.kit.buildObject(id, i, strong, plain).catch(() => null);
      if (!object) return; // the still image stays
      this.objects.set(key, object);
      if (busy() || front() !== i || plain !== root.classList.contains('cleaner')) return; // the visitor moved on while it loaded
    }
    const art = cards[i].querySelector('.art');
    if (this.canvas.parentNode !== art) art.append(this.canvas);
    this.fit();
    this.studio.show(this.objects.get(key));
    let before = performance.now();
    this.times = [];
    const draw = now => {
      this.loop = requestAnimationFrame(draw);
      // Starts from the same pose as the still, so the change can't be seen.
      const ms = Math.max(0, now - before);
      this.clock += Math.min(ms, 50);
      this.studio.turn(Math.sin(this.clock / 3800) * 0.6);
      this.studio.draw();
      this.canvas.classList.add('on');
      this.watchSpeed(ms);
      before = now;
    };
    this.loop = requestAnimationFrame(draw);
  },

  fit() {
    const size = this.canvas.parentNode.offsetWidth;
    this.studio.size(size, size, this.ratio);
  },

  // Slow device: draw fewer pixels first, then go back to stills.
  watchSpeed(ms) {
    this.times.push(ms);
    if (this.times.length < 45) return;
    const typical = this.times.sort((a, b) => a - b)[22];
    this.times = [];
    if (typical < 34) return;
    if (this.ratio > 1) { this.ratio = 1; this.fit(); }
    else this.stop();
  },

  pause() {
    clearTimeout(this.timer);
    cancelAnimationFrame(this.loop);
    this.loop = 0;
  },
  hide() {
    this.pause();
    this.clock = 0;
    this.canvas?.classList.remove('on');
  },
  stop() {
    this.hide();
    this.off = true;
  },
};

/* ---------- cleaner or fuller objects ---------- */

for (const input of document.querySelectorAll('input[name="objects"]')) {
  input.checked = (input.value === 'cleaner') === root.classList.contains('cleaner');
  input.addEventListener('change', () => {
    root.classList.toggle('cleaner', input.value === 'cleaner');
    try { localStorage.setItem('objects', input.value); } catch { /* storage is blocked: the choice lasts for this visit */ }
    live.hide();
    live.request();
  });
}

/* ---------- start ---------- */

new IntersectionObserver(([entry]) => {
  onScreen = entry.isIntersecting;
  if (onScreen) live.request(); else live.pause();
}).observe(stage);
document.addEventListener('visibilitychange', () => (document.hidden ? live.pause() : live.request()));

addEventListener('resize', () => {
  measure();
  place();
  if (live.loop) live.fit();
});
calm.addEventListener('change', () => { setPlaying(!calm.matches); if (calm.matches) live.stop(); });

measure();
setPlaying(playing);
place();
settle();

const later = window.requestIdleCallback || (fn => setTimeout(fn, 200));
const start3D = () => later(() => live.load());
if (document.readyState === 'complete') start3D(); else addEventListener('load', start3D);
