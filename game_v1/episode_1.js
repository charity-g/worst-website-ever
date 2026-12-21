const { Engine, Bodies, Body, World, Mouse, MouseConstraint, Events } = Matter;

const engine = Engine.create();
const world = engine.world;

// No gravity: things float where they are instead of falling to the floor.
// (Set to 1 for normal gravity, or a small number like 0.2 for a moon-like pull.)
engine.gravity.y = 0;

const BOUNDS_THICK = 60;

/** @typedef {{ ground: Matter.Body, leftWall: Matter.Body, rightWall: Matter.Body, topWall: Matter.Body }} BoundsSet */

/** @returns {BoundsSet} */
function createBounds() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const t = BOUNDS_THICK;
  return {
    ground: Bodies.rectangle(w / 2, h + t / 2, w, t, { isStatic: true }),
    leftWall: Bodies.rectangle(-t / 2, h / 2, t, h + t * 4, { isStatic: true }),
    rightWall: Bodies.rectangle(w + t / 2, h / 2, t, h + t * 4, { isStatic: true }),
    topWall: Bodies.rectangle(w / 2, -t / 2, w + t * 4, t, { isStatic: true }),
  };
}

/** @type {BoundsSet} */
let bounds = createBounds();
World.add(world, Object.values(bounds));

// Paragraph physics body
const pEl = document.getElementById("gameobj1");
Object.assign(pEl.style, { left: "0", top: "0" });
let pW = pEl.offsetWidth;
let pH = pEl.offsetHeight;

const pBody = Bodies.rectangle(200, 100, pW, pH, {
  restitution: 0.3,
  friction: 0.4,
  frictionAir: 0.02,
});
pBody.domEl = pEl;
World.add(world, pBody);

// Mouse cursor physics object (invisible body, DOM follows)
// Own collision category so the mouse can't "pick up" the cursor body itself.
const cursorBody = Bodies.circle(100, 100, 16, {
  isStatic: true,
  isSensor: true, // detects contact but never pushes anything
  collisionFilter: { category: 0x0002, mask: 0xFFFFFFFF, group: 0 },
});
World.add(world, cursorBody);

// Mouse control
const mouse = Mouse.create(document.body);
const mouseConstraint = MouseConstraint.create(engine, {
  mouse,
  constraint: { stiffness: 0.2 },
  // may only grab category 1 (paragraphs), never the cursor body (category 2)
  collisionFilter: { category: 0x0001, mask: 0x0001, group: 0 },
});
World.add(world, mouseConstraint);

// What the user is carrying right now. game.js reads this so a paragraph you're
// holding (or just let go of) doesn't hurt the player.
window.heldItem = { el: null, lastEl: null, releasedAt: 0 };
Events.on(mouseConstraint, "startdrag", (e) => {
  window.heldItem.el = e.body.domEl || null;
});
Events.on(mouseConstraint, "enddrag", () => {
  const held = window.heldItem;
  held.lastEl = held.el;
  held.el = null;
  held.releasedAt = performance.now();
});

// Every <p class="userSelectable"> becomes a physics body the mouse can pick up and throw.
// ---------- episode 1 state ----------
const EPISODE_KEY = "worstWebsite.episode1.world";

function loadEpisode() {
  try {
    return { unlocked: [], ...JSON.parse(localStorage.getItem(EPISODE_KEY)) };
  } catch (e) {
    return { unlocked: [] };
  }
}
const episode = loadEpisode();

/** @type {{ el: HTMLElement, body: Matter.Body }[]} */
const selectablePairs = [];

function spawnSelectable(el) {
  if (selectablePairs.some((pair) => pair.el === el)) return; // already in the world
  el.hidden = false; // must be visible before measuring

  const r = el.getBoundingClientRect();
  const w = Math.max(Math.ceil(r.width), 1);
  const h = Math.max(Math.ceil(r.height), 1);
  Object.assign(el.style, {
    position: "absolute",
    left: "0",
    top: "0",
    width: `${w}px`,
    height: `${h}px`,
    boxSizing: "border-box",
    transformOrigin: "center center",
  });

  const x = window.innerWidth * (0.35 + 0.15 * (selectablePairs.length % 4));
  const body = Bodies.rectangle(x, 120, w, h, {
    restitution: 0.3,
    friction: 0.4,
    frictionAir: 0.02,
  });
  body.domEl = el;
  World.add(world, body);
  selectablePairs.push({ el, body });
}

window.unlockObject = (id) => {
  const el = document.getElementById(id);
  if (!el) return;
  if (!episode.unlocked.includes(id)) episode.unlocked.push(id);
  try {
    localStorage.setItem(EPISODE_KEY, JSON.stringify(episode));
  } catch (e) {
    // storage unavailable: unlocks last until the page is left
  }
  spawnSelectable(el);
};

// On load, spawn everything that isn't locked
document.querySelectorAll("p.userSelectable").forEach((el) => {
  if (el.hidden && !episode.unlocked.includes(el.id)) return;
  spawnSelectable(el);
});

// Force a body back inside the window, bouncing off the edge it crossed
function keepInside(body) {
  const { min, max } = Matter.Bounds.create(body.vertices); // accounts for rotation
  const dx = min.x < 0 ? -min.x : Math.min(window.innerWidth - max.x, 0);
  const dy = min.y < 0 ? -min.y : Math.min(window.innerHeight - max.y, 0);
  if (!dx && !dy) return;

  Body.setPosition(body, { x: body.position.x + dx, y: body.position.y + dy });
  Body.setVelocity(body, {
    x: dx ? -body.velocity.x * 0.5 : body.velocity.x, // 0.5 = bounciness
    y: dy ? -body.velocity.y * 0.5 : body.velocity.y,
  });
}

// Sync loop
function update() {
  Engine.update(engine);
  world.bodies.filter((b) => !b.isStatic).forEach(keepInside);

  // --- sync paragraph ---
    // --- sync paragraph (resizes the body as you type) ---
  const w = pEl.offsetWidth;
  const h = pEl.offsetHeight;
  if (w && h) { // both are 0 once it's broken
    if (w !== pW || h !== pH) {
      const angle = pBody.angle;
      Body.setAngle(pBody, 0);
      Body.scale(pBody, w / pW, h / pH);
      Body.setAngle(pBody, angle);
      pW = w;
      pH = h;
    }
    pEl.style.transform =
      `translate(${pBody.position.x - w / 2}px, ${pBody.position.y - h / 2}px) rotate(${pBody.angle}rad)`;
  }

  // --- sync user-selectable paragraphs ---
  selectablePairs.forEach(({ el, body }) => {
    el.style.transform =
      `translate(${body.position.x - el.offsetWidth / 2}px, ${body.position.y - el.offsetHeight / 2}px) rotate(${body.angle}rad)`;
  });

  // --- cursor DOM follows physics (optional; img is commented out in markup) ---
  const cursor = document.getElementById("cursor");
  if (cursor) {
    cursor.style.transform =
      `translate(${cursorBody.position.x - 16}px,
                 ${cursorBody.position.y - 16}px)`;
  }

  requestAnimationFrame(update);
}
update();

// mouse -> cursor body
document.addEventListener("mousemove", (e) => {
  Body.setPosition(cursorBody, { x: e.clientX, y: e.clientY });
});

// Rebuild viewport walls so the world stays inside the screen
window.addEventListener("resize", () => {
  Object.values(bounds).forEach((b) => {
    World.remove(world, b);
  });
  bounds = createBounds();
  World.add(world, Object.values(bounds));
});

window.addEventListener("mousedeath", () => {
  window.unlockObject("gameobj2");
});

// ---------- object vs object ----------
episode.broken ??= [];

function breakObject(body) {
  const el = body.domEl;
  el.hidden = true; // game.js then drops its hitbox too
  World.remove(world, body);
  if (mouseConstraint.body === body) { // let go if you're holding it
    mouseConstraint.body = null;
    mouseConstraint.constraint.bodyB = null;
  }
  if (!episode.broken.includes(el.id)) episode.broken.push(el.id);
  try {
    localStorage.setItem(EPISODE_KEY, JSON.stringify(episode));
  } catch (e) {}
}

function shatter(body) {
  const el = body.domEl;
  const w = el.offsetWidth;
  const h = el.offsetHeight;
  const box = document.createElement("div");
  box.dataset.noPlatform = ""; // the pieces must not hurt the cursor
  Object.assign(box.style, {
    position: "fixed",
    left: `${body.position.x - w / 2}px`,
    top: `${body.position.y - h / 2}px`,
    width: `${w}px`,
    height: `${h}px`,
    transform: `rotate(${body.angle}rad)`,
    pointerEvents: "none",
  });
  document.body.appendChild(box);

  const COLS = 4, ROWS = 2;
  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      const piece = el.cloneNode(true);
      piece.removeAttribute("id");
      piece.removeAttribute("contenteditable");
      Object.assign(piece.style, {
        position: "absolute", left: "0", top: "0", margin: "0",
        width: `${w}px`, height: `${h}px`, boxSizing: "border-box",
        transform: "none",
        clipPath: `inset(${(row * 100) / ROWS}% ${100 - ((col + 1) * 100) / COLS}% ${100 - ((row + 1) * 100) / ROWS}% ${(col * 100) / COLS}%)`,
      });
      box.appendChild(piece);

      const dx = (col - (COLS - 1) / 2) * 60 + (Math.random() - 0.5) * 40;
      const dy = (row - (ROWS - 1) / 2) * 90 + (Math.random() - 0.5) * 40;
      const spin = (Math.random() - 0.5) * 180;
      piece.animate(
        [
          { transform: "translate(0, 0) rotate(0deg)", opacity: 1 },
          { transform: `translate(${dx}px, ${dy}px) rotate(${spin}deg)`, opacity: 0 },
        ],
        { duration: 900, easing: "ease-out", fill: "forwards" }
      );
    }
  }
  setTimeout(() => box.remove(), 900);
}

// "when `hitter` strikes `target` at least this fast, do this"
const RULES = [
    {
    hitter: "gameobj2",
    target: "gameobj1",
    minSpeed: 4,
    effect: (target) => {
      shatter(target); // animate first, while it's still visible
      breakObject(target);
      window.completeEpisode("episode_1");
    },
  },
];

Events.on(mouseConstraint.body ? mouseConstraint : engine, "collisionStart", (event) => {
  event.pairs.forEach(({ bodyA, bodyB }) => {
    const speed = Math.hypot(
      bodyA.velocity.x - bodyB.velocity.x,
      bodyA.velocity.y - bodyB.velocity.y
    );
    // check both orders, since Matter doesn't say which one did the hitting
    [[bodyA, bodyB], [bodyB, bodyA]].forEach(([a, b]) => {
      RULES.forEach((rule) => {
        if (a.domEl?.id !== rule.hitter || b.domEl?.id !== rule.target) return;
        if (b.domEl.hidden || speed < rule.minSpeed) return;
        rule.effect(b, a);
      });
    });
  });
});

// stay broken after a reload
if (episode.broken.includes("gameobj1")) breakObject(pBody);