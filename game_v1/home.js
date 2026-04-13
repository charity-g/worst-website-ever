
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