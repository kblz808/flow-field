let agents = [];
let gui;

const colors = [
  [
    [134, 48, 70],
    [85, 48, 82],
    [59, 57, 96],
    [70, 53, 89]
  ],
  [
    [43, 97, 100],
    [34, 98, 96],
    [23, 98, 91],
    [12, 99, 86],
    [0, 100, 82],
    [354, 96, 42]
  ]
]

let settings = {
  gridCount: 10,
  res: 0.001,
  boxSize: 300,
  showBox: true,
  speed: 0.005,
  timeOffset: 0,
  damping: 0.8,
  edges: true,
  reset: function() { initGrid(); }
}

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);

  colorMode(HSB);
  noFill();

  gui = new dat.GUI();
  gui.add(settings, 'gridCount', 2, 30).step(1).onFinishChange(initGrid);
  gui.add(settings, 'res', 0.005, 0.012);
  gui.add(settings, 'boxSize', 10, 800).onFinishChange(initGrid);
  gui.add(settings, 'showBox');
  gui.add(settings, 'damping', 0.4, 1);
  // gui.add(settings, 'edges');
  gui.add(settings, 'reset');

  initGrid();
}

function draw() {  
  background(0, 0, 0);

  orbitControl();

  if (settings.showBox) {
    stroke(0, 0, 100);
    noFill();
    strokeWeight(0.3);
    box(settings.boxSize);
  }

  settings.timeOffset += (deltaTime * 0.05) * settings.speed;

  for (const agent of agents) {
    moveAgent(agent);
    if (settings.edges) checkEdge(agent);

    stroke(agent.color);
    strokeWeight(3);
    point(agent.position.x, agent.position.y, agent.position.z);
  }
}

function initGrid() {
  agents = [];
  let count = settings.gridCount;
  let step = count > 1 ? settings.boxSize / (count - 1) : 0;
  let start = count > 1 ? -settings.boxSize / 2 : 0;

  for (let i = 0; i < count; i++) {
    for (let j = 0; j < count; j++) {
      for (let k = 0; k < count; k++) {
        let x = start + i * step;
        let y = start + j * step;
        let z = start + k * step;
        agents.push(createAgent(x, y, z));
      }
    }
  }
}

function createAgent(x, y, z) {
  let agent = {
    position: createVector(x, y, z),
    velocity: createVector(0, 0, 0),
    maxSpeed: 1,
    color: random(colors[1]),
  };

  return agent;
}

function moveAgent(agent) {
  let force = flowFieldForce(agent);

  agent.velocity.add(force);
  agent.velocity.mult(settings.damping);
  agent.velocity.limit(agent.maxSpeed);
  agent.position.add(agent.velocity);
}

function flowFieldForce(agent) {
  let x = agent.position.x;
  let y = agent.position.y;
  let z = agent.position.z;

  let v = createVector();
  v.x = map(noise(x * settings.res, y * settings.res, z * settings.res + settings.timeOffset), 0, 1, -1, 1);
  v.y = map(noise(x * settings.res + 1000, y * settings.res + 1000, z * settings.res + 1000 + settings.timeOffset), 0, 1, -1, 1);
  v.z = map(noise(x * settings.res + 2000, y * settings.res + 2000, z * settings.res + 2000 + settings.timeOffset), 0, 1, -1, 1);

  return v;
}

function checkEdge(agent) {
  let half = settings.boxSize / 2;

  if (agent.position.x > half) agent.position.x = -half;
  if (agent.position.x < -half) agent.position.x = half;
  if (agent.position.y > half) agent.position.y = -half;
  if (agent.position.y < -half) agent.position.y = half;
  if (agent.position.z > half) agent.position.z = -half;
  if (agent.position.z < -half) agent.position.z = half;
}
