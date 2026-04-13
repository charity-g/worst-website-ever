const { Engine, Bodies, World, Mouse, MouseConstraint } = Matter;

const engine = Engine.create();
const world = engine.world;

const BOUNDS_THICK = 60;

/** h1 is activated on first hover; see setupDeferredH1Physics */
const PHYSICS_SELECTOR =
  ".p-tag-physics, .button-tag-physics, .hx-tag-physics:not(h1)";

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

/** @typedef {{ el: HTMLElement, body: Matter.Body }} PhysicsPair */

/** @type {PhysicsPair[]} */
let physicsPairs = [];

/** @param {PhysicsPair} pair */
function syncElementToBody(pair) {
  const { el, body } = pair;
  const rect = el.getBoundingClientRect();
  const w = Math.max(rect.width, 1);
  const h = Math.max(rect.height, 1);
  el.style.transform = `translate(${body.position.x - w / 2}px, ${body.position.y - h / 2}px) rotate(${body.angle}rad)`;
}

/** @param {Element} el @returns {PhysicsPair | null} */
function createPhysicsPairFromElement(el) {
  if (!(el instanceof HTMLElement)) {
    return null;
  }
  const r = el.getBoundingClientRect();
  const width = Math.max(r.width, 1);
  const height = Math.max(r.height, 1);
  const cx = r.left + width / 2;
  const cy = r.top + height / 2;

  el.style.position = "absolute";
  el.style.left = "0";
  el.style.top = "0";
  el.style.width = `${width}px`;
  el.style.height = `${height}px`;
  el.style.boxSizing = "border-box";
  el.style.transformOrigin = "center center";

  const body = Bodies.rectangle(cx, cy, width, height, {
    restitution: 0.28,
    friction: 0.45,
    frictionAir: 0.02,
  });
  World.add(world, body);
  return { el, body };
}

function initPhysicsElements() {
  const elements = Array.from(document.querySelectorAll(PHYSICS_SELECTOR));
  /** @type {PhysicsPair[]} */
  const pairs = [];

  elements.forEach((el) => {
    const pair = createPhysicsPairFromElement(el);
    if (pair) {
      pairs.push(pair);
    }
  });

  return pairs;
}

/** @param {HTMLElement} h1 */
function activateH1Physics(h1) {
  h1.classList.remove("hx-tag-physics-deferred");
  const pair = createPhysicsPairFromElement(h1);
  if (pair) {
    pair.el.style.zIndex = "10";
    physicsPairs.push(pair);
  }
}

function setupDeferredH1Physics() {
  const h1 = document.querySelector("h1.hx-tag-physics");
  if (!h1) {
    return;
  }
  h1.addEventListener(
    "pointerenter",
    () => {
      activateH1Physics(h1);
    },
    { once: true }
  );
}

const mouse = Mouse.create(document.body);
const mouseConstraint = MouseConstraint.create(engine, {
  mouse,
  constraint: { stiffness: 0.22, damping: 0.08 },
});
World.add(world, mouseConstraint);

function tick() {
  Engine.update(engine);
  physicsPairs.forEach(syncElementToBody);
  requestAnimationFrame(tick);
}

function startPhysics() {
  physicsPairs = initPhysicsElements();
  setupDeferredH1Physics();
  tick();
}

// Two rAFs so layout (and fonts) settle before measuring flow positions
requestAnimationFrame(() => {
  requestAnimationFrame(() => {
    startPhysics();
  });
});

window.addEventListener("resize", () => {
  Object.values(bounds).forEach((b) => {
    World.remove(world, b);
  });
  bounds = createBounds();
  World.add(world, Object.values(bounds));
});
