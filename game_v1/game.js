// game.js - KAPLAY layer for episode_1.
// The player's mouse is a KAPLAY object. Every platform element on the page
// (p, h1, h2, buttons, ...) is mirrored into an invisible KAPLAY hitbox each frame.
// Matter.js (episode_1.js) keeps moving the DOM elements; this file only reads their rects.

// ---------- tuning ----------
const MAX_HP = 3;
const IFRAME_SECONDS = 1.2;   // invulnerability after a hit
const START_GRACE = 1.5;      // invulnerability at start / after retry
const MAX_SPEED = 1600;       // px/s the mouse sprite may travel toward the real cursor
const SCALE = 1.6;            // size of the cursor sprite
const DEBUG_HITBOXES = false; // true = draw cyan outlines around every platform
const PLATFORM_SELECTOR = "[data-platform], p, h1, h2, h3, button, img, .button-tag-physics";

// ---------- KAPLAY setup (transparent, click-through canvas over the page) ----------
const k = kaplay({
  canvas: document.getElementById("game"),
  width: window.innerWidth,
  height: window.innerHeight,
  background: [0, 0, 0, 0],
  global: false, // keep KAPLAY's names out of the global scope (Matter uses Body, Mouse, ...)
  debug: false,
  pixelDensity: Math.min(window.devicePixelRatio || 1, 2),
});

// Game units can drift from CSS pixels if the window is resized after load.
const scaleX = () => k.width() / window.innerWidth;
const scaleY = () => k.height() / window.innerHeight;

// ---------- player state ----------
// hp lives in KAPLAY's health() component; everything else is here.
const state = {
  awake: false,   // true after the first mouse move
  dead: false,
  invuln: START_GRACE,
  paused: false,  // settings menu open
  deaths: 0,      // times the mouse has been destroyed (persisted)
  target: { x: 0, y: 0 }, // real mouse, CSS px
};

window.addEventListener("mousemove", (e) => {
  // The canvas is click-through, so KAPLAY never sees the mouse. Track it ourselves.
  state.target.x = e.clientX;
  state.target.y = e.clientY;
  if (!state.awake) {
    state.awake = true;
    player.pos = k.vec2(e.clientX * scaleX(), e.clientY * scaleY());
  }
});

// Cursor arrow outline (tip at 0,0), scaled
const ARROW = [
  [0, 0], [0, 17], [4.5, 13], [7.5, 20], [10.5, 18.8], [7.7, 12], [12.5, 12],
].map(([x, y]) => k.vec2(x * SCALE, y * SCALE));

// Cracks appear cumulatively as damage level goes up (coordinates before SCALE)
const CRACKS = [
  [[[2, 2], [4, 7], [3, 11]]],
  [[[4, 7], [9, 11.5]], [[5, 14], [7, 17]]],
  [[[3, 11], [5, 14], [6, 19]], [[8, 12], [9, 16]]],
];

const player = k.add([
  k.pos(-200, -200),
  k.area({ shape: new k.Rect(k.vec2(0, 0), 12 * SCALE, 20 * SCALE) }),
  k.health(MAX_HP),
  k.z(1000),
  "player",
  { draw: drawPlayer },
]);

// ---------- saved game state ----------
// Stored in localStorage so progress survives leaving for the home page and coming back.
const SAVE_KEY = "worstWebsite.episode1";
const HOME_URL = "index.html";

function loadSave() {
  try {
    const raw = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
    const deaths = Number(raw && raw.deaths);
    const hp = Number(raw && raw.hp);
    return {
      deaths: Number.isFinite(deaths) && deaths >= 0 ? Math.floor(deaths) : 0,
      hp: Number.isFinite(hp) && hp >= 1 ? Math.min(Math.floor(hp), MAX_HP) : MAX_HP,
    };
  } catch (e) {
    return { deaths: 0, hp: MAX_HP }; // storage blocked or corrupt: start fresh
  }
}

function saveGame() {
  try {
    localStorage.setItem(
      SAVE_KEY,
      JSON.stringify({
        deaths: state.deaths,
        hp: state.dead ? MAX_HP : player.hp(), // a dead mouse comes back at full health
        savedAt: Date.now(),
      })
    );
  } catch (e) {
    // storage unavailable: the game still works, it just won't remember
  }
}

// ---------- completed episodes (shared by all episodes) ----------
const PROGRESS_KEY = "worstWebsite.completed";

window.completedEpisodes = () => {
  try {
    return JSON.parse(localStorage.getItem(PROGRESS_KEY)) || [];
  } catch (e) {
    return [];
  }
};

window.completeEpisode = (id) => {
  const done = window.completedEpisodes();
  if (done.includes(id)) return;
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify([...done, id]));
  } catch (e) {
    // storage unavailable: completion isn't remembered
  }
};

const saved = loadSave();
state.deaths = saved.deaths;
player.setHP(saved.hp);

function damageLevel() {
  // 0 = intact ... 3 = about to shatter
  return Math.min(3, Math.max(0, Math.ceil((1 - player.hp() / MAX_HP) * 3)));
}

function drawPlayer() {
  if (!state.awake || state.dead || state.paused) return;
  // blink while invulnerable
  if (state.invuln > 0 && Math.floor(state.invuln * 14) % 2 === 0) return;

  const level = damageLevel();
  const tint = 255 - level * 45;
  k.drawPolygon({
    pts: ARROW,
    color: k.rgb(255, tint, tint),
    outline: { color: k.rgb(10, 10, 10), width: 1.5 },
  });
  for (let i = 0; i < level; i++) {
    for (const crack of CRACKS[i]) {
      for (let j = 0; j < crack.length - 1; j++) {
        k.drawLine({
          p1: k.vec2(crack[j][0] * SCALE, crack[j][1] * SCALE),
          p2: k.vec2(crack[j + 1][0] * SCALE, crack[j + 1][1] * SCALE),
          width: 1.5,
          color: k.rgb(30, 30, 30),
        });
      }
    }
  }
}

// ---------- shards ----------
function burst(count, speed) {
  const cx = player.pos.x + 6 * SCALE;
  const cy = player.pos.y + 10 * SCALE;
  for (let i = 0; i < count; i++) {
    const a = k.rand(0, Math.PI * 2);
    k.add([
      k.pos(cx, cy),
      k.rect(k.rand(3, 7), k.rand(3, 7)),
      k.anchor("center"),
      k.rotate(k.rand(0, 360)),
      k.color(255, 255, 255),
      k.opacity(1),
      k.move(k.vec2(Math.cos(a), Math.sin(a)), k.rand(speed * 0.5, speed)),
      k.lifespan(0.7, { fade: 0.3 }),
      k.z(1001),
    ]);
  }
}

// ---------- hearts HUD (DOM) ----------
const hud = document.getElementById("hud");
const overlay = document.getElementById("game-over");
const retryBtn = document.getElementById("retry");

const deathsEl = document.getElementById("deaths");
const settingsBtn = document.getElementById("settings-btn");
const settingsPanel = document.getElementById("settings-panel");
const resumeBtn = document.getElementById("settings-resume");
const exitBtn = document.getElementById("settings-exit");

function renderDeaths() {
  deathsEl.textContent = `Cursor deaths: ${state.deaths}`;
}

function renderHearts(justLostIndex = -1) {
  hud.innerHTML = "";
  for (let i = 0; i < MAX_HP; i++) {
    const heart = document.createElement("span");
    heart.className = "heart";
    heart.textContent = "\u2665";
    if (i >= player.hp()) heart.classList.add("lost");
    if (i === justLostIndex) heart.classList.add("just-lost");
    hud.appendChild(heart);
  }
}

// ---------- damage ----------
// A paragraph the user is carrying (or let go of a moment ago) is harmless:
// the cursor is always on top of whatever you're holding.
const RELEASE_GRACE_MS = 700;
function isCarried(platform) {
  const held = window.heldItem; // set by episode_1.js
  if (!held || !platform.el) return false;
  if (platform.el === held.el) return true;
  return platform.el === held.lastEl && performance.now() - held.releasedAt < RELEASE_GRACE_MS;
}

// How much HP an element takes. 0 = harmless.
function damageFor(el) {
  const value = window.damageRule?.(el) ?? el.dataset.damage ?? 1;
  const amount = Number(value);
  return Number.isFinite(amount) && amount > 0 ? amount : 0;
}

player.onCollideUpdate("platform", (platform) => {
  if (!state.awake || state.dead || state.paused || state.invuln > 0) return;
  if (isCarried(platform)) return;
  const amount = damageFor(platform.el);
  if (amount === 0) return;
  player.hurt(amount);
});

player.onHurt(() => {
  state.invuln = IFRAME_SECONDS;
  renderHearts(Math.max(player.hp(), 0));
  k.shake(3);
  burst(8, 260);
  saveGame();
});

player.onDeath(() => {
  state.dead = true;
  state.deaths += 1;
  renderDeaths();
  burst(28, 480); // the mouse shatters
  document.documentElement.classList.add("game-over"); // brings the normal cursor back
  overlay.hidden = false;
  window.dispatchEvent(new CustomEvent("mousedeath", { detail: { deaths: state.deaths } }));
  saveGame();
});

retryBtn.addEventListener("click", () => {
  player.setHP(MAX_HP);
  state.dead = false;
  state.invuln = START_GRACE;
  player.pos = k.vec2(state.target.x * scaleX(), state.target.y * scaleY());
  overlay.hidden = true;
  document.documentElement.classList.remove("game-over");
  renderHearts();
  saveGame();
});

// ---------- settings menu ----------
function setPaused(paused) {
  state.paused = paused;
  settingsPanel.hidden = !paused;
  settingsBtn.setAttribute("aria-expanded", String(paused));
  // show the normal cursor while the menu is open
  document.documentElement.classList.toggle("menu-open", paused);
}

settingsBtn.addEventListener("click", () => setPaused(!state.paused));
resumeBtn.addEventListener("click", () => setPaused(false));
exitBtn.addEventListener("click", () => {
  saveGame();
  window.location.href = HOME_URL;
});
window.addEventListener("pagehide", saveGame); // also covers closing the tab or the back button

// ---------- DOM element -> KAPLAY hitbox mirroring ----------
/** @type {Map<Element, any>} */
const platforms = new Map();

function syncPlatforms() {
  const sx = scaleX();
  const sy = scaleY();
  const live = new Set();

  document.querySelectorAll(PLATFORM_SELECTOR).forEach((el) => {
    if (el.closest("[data-no-platform]")) return;
    const r = el.getBoundingClientRect();
    if (r.width < 1 || r.height < 1) return;
    live.add(el);

    let obj = platforms.get(el);
    if (!obj) {
      obj = k.add([
        k.pos(0, 0),
        k.rect(r.width * sx, r.height * sy),
        k.area(),
        k.opacity(0), // the real element is the visual
        "platform",
        {
          el, // lets collision code know which DOM element this hitbox belongs to
          draw() {
            if (!DEBUG_HITBOXES) return;
            k.drawRect({
              width: obj.width,
              height: obj.height,
              fill: false,
              outline: { color: k.rgb(0, 255, 255), width: 2 },
            });
          },
        },
      ]);
      platforms.set(el, obj);
    }
    obj.pos = k.vec2(r.left * sx, r.top * sy);
    obj.width = r.width * sx;
    obj.height = r.height * sy;
  });

  for (const [el, obj] of platforms) {
    if (!live.has(el)) {
      obj.destroy();
      platforms.delete(el);
    }
  }
}

// ---------- main loop ----------
k.onUpdate(() => {
  syncPlatforms();
  if (state.invuln > 0) state.invuln = Math.max(0, state.invuln - k.dt());
  if (state.awake && !state.dead) {
    // chase the real mouse with a speed cap so fast flicks can't tunnel through thin elements
    player.moveTo(k.vec2(state.target.x * scaleX(), state.target.y * scaleY()), MAX_SPEED);
  }
});

renderHearts();
renderDeaths();