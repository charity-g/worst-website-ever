
const { Engine, Bodies, Body, World, Mouse, MouseConstraint } = Matter;

const engine = Engine.create();
const world = engine.world;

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
const pEl = document.getElementById("block");

const pBody = Bodies.rectangle(200, 50, 150, 60, {
  restitution: 0.3,
  friction: 0.4
});

World.add(world, pBody);

// Mouse cursor physics object (invisible body, DOM follows)
const cursorBody = Bodies.circle(100, 100, 16, { isStatic: true });
World.add(world, cursorBody);

// Mouse control
const mouse = Mouse.create(document.body);
const mouseConstraint = MouseConstraint.create(engine, {
  mouse,
  constraint: { stiffness: 0.2 }
});
World.add(world, mouseConstraint);

// Sync loop
function update() {
  Engine.update(engine);

  // --- sync paragraph ---
  const rect = pEl.getBoundingClientRect();

  Body.setPosition(pBody, {
    x: pBody.position.x,
    y: pBody.position.y
  });

  pEl.style.transform =
    `translate(${pBody.position.x - rect.width/2}px,
               ${pBody.position.y - rect.height/2}px)
     rotate(${pBody.angle}rad)`;

  // --- resize physics body based on text ---
  const newRect = pEl.getBoundingClientRect();
  pBody.bounds.max.x = pBody.position.x + newRect.width/2;
  pBody.bounds.max.y = pBody.position.y + newRect.height/2;
  pBody.bounds.min.x = pBody.position.x - newRect.width/2;
  pBody.bounds.min.y = pBody.position.y - newRect.height/2;

  // approximate resizing (simple version)
  Body.scale(pBody, newRect.width / (pBody.bounds.max.x - pBody.bounds.min.x || 1),
                    newRect.height / (pBody.bounds.max.y - pBody.bounds.min.y || 1));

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