let agents = [];
let gui;

const colors = [
  [134, 48, 70],
  [85, 48, 82],
  [59, 57, 96],
  [70, 53, 89]
]

let settings = {
  numParticles: 10,
  res: 0.03,
  lifespan: 200,
  boxSize: 500,
  showBox: true,
  speed: 0.005,
  timeOffset: 0,
  damping: 0.8,
  edges: false,
}

function setup() {
  createCanvas(windowWidth, windowHeight, WEBGL);

  colorMode(HSB);
  noFill();

  gui = new dat.GUI();
  gui.add(settings, 'numParticles', 1, 20);
  gui.add(settings, 'res', 0.005, 0.1);
  gui.add(settings, 'lifespan', 10, 400);
  gui.add(settings, 'boxSize', 10, 500);
  gui.add(settings, 'showBox');
  gui.add(settings, 'damping', 0.4, 1);
  gui.add(settings, 'edges');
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

  for (let i = 0; i < settings.numParticles; i++) agents.push(createAgent());

  for (const agent of agents) {
    moveAgent(agent);
    if (settings.edges) checkEdge(agent);

    stroke(agent.color);
    strokeWeight(3);
    point(agent.position.x, agent.position.y, agent.position.z);
  }

  cleanup()
}

function createAgent() {
  let agent = {
    position: createVector(
      random(-settings.boxSize / 2, settings.boxSize / 2),
      random(-settings.boxSize / 2, settings.boxSize / 2),
      random(-settings.boxSize / 2, settings.boxSize / 2),
    ),
    velocity: createVector(0, 0, 0),
    maxSpeed: 1,
    lifespan: settings.lifespan,
    color: random(colors),
  };

  return agent;
}

function moveAgent(agent) {
  let force = flowFieldForce(agent);

  agent.velocity.add(force);
  agent.velocity.mult(settings.damping);
  agent.velocity.limit(agent.maxSpeed);
  agent.position.add(agent.velocity);

  agent.lifespan--;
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

function cleanup() {
  for (let i = agents.length - 1; i >= 0; i--) {
    if (agents[i].lifespan <= 0) agents.splice(i, 1);
  }
}