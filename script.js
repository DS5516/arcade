const screens = document.querySelectorAll(".screen");
const links = document.querySelectorAll("[data-screen-link]");

function showScreen(id) {
  screens.forEach((screen) => {
    screen.classList.toggle("active", screen.id === id);
  });
  window.location.hash = id === "home" ? "" : id;
}

links.forEach((link) => {
  link.addEventListener("click", () => showScreen(link.dataset.screenLink));
});

const initialScreen = window.location.hash.replace("#", "");
if (initialScreen && document.getElementById(initialScreen)) {
  showScreen(initialScreen);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + width - radius, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
  ctx.lineTo(x + width, y + height - radius);
  ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  ctx.lineTo(x + radius, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.fill();
}

const pong = {
  canvas: document.getElementById("pong-canvas"),
  scoreEl: document.getElementById("pong-score"),
  missesEl: document.getElementById("pong-misses"),
  stateEl: document.getElementById("pong-state"),
  running: false,
  score: 0,
  misses: 0,
  paddleY: 160,
  shake: 0,
  trail: [],
  coin: { x: 380, y: 210, vx: 5.4, vy: 3.7, r: 13 }
};
pong.ctx = pong.canvas.getContext("2d");

function resetPong() {
  pong.running = false;
  pong.score = 0;
  pong.misses = 0;
  pong.paddleY = 160;
  pong.shake = 0;
  pong.trail = [];
  pong.coin = { x: 380, y: 210, vx: 5.4, vy: 3.7, r: 13 };
  pong.stateEl.textContent = "Ready";
  drawPong();
}

function drawPong() {
  const ctx = pong.ctx;
  ctx.clearRect(0, 0, pong.canvas.width, pong.canvas.height);
  const shakeX = pong.shake > 0 ? Math.sin(pong.shake) * 4 : 0;
  if (pong.shake > 0) pong.shake -= 1;
  ctx.save();
  ctx.translate(shakeX, 0);
  const bg = ctx.createLinearGradient(0, 0, pong.canvas.width, pong.canvas.height);
  bg.addColorStop(0, "#f8fbff");
  bg.addColorStop(1, "#e8fff7");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, pong.canvas.width, pong.canvas.height);
  ctx.fillStyle = "#e8eef5";
  for (let y = 24; y < pong.canvas.height; y += 42) {
    ctx.fillRect(0, y, pong.canvas.width, 1);
  }
  ctx.strokeStyle = "#d8dde3";
  ctx.setLineDash([8, 10]);
  ctx.beginPath();
  ctx.moveTo(pong.canvas.width / 2, 0);
  ctx.lineTo(pong.canvas.width / 2, pong.canvas.height);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = "#10233f";
  ctx.fillRect(18, 0, 6, pong.canvas.height);
  ctx.fillStyle = "#3978ff";
  roundedRect(ctx, 24, pong.paddleY, 22, 86, 8);
  ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
  ctx.fillRect(30, pong.paddleY + 8, 5, 70);
  ctx.fillStyle = "#ef5d55";
  roundedRect(ctx, pong.canvas.width - 46, pong.coin.y - 43, 22, 86, 8);
  ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
  ctx.fillRect(pong.canvas.width - 40, pong.coin.y - 35, 5, 70);
  pong.trail.forEach((dot, index) => {
    ctx.globalAlpha = (index + 1) / (pong.trail.length * 1.6);
    ctx.beginPath();
    ctx.fillStyle = "#f5b942";
    ctx.arc(dot.x, dot.y, Math.max(3, dot.r - index), 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.globalAlpha = 1;
  ctx.beginPath();
  const coinGlow = ctx.createRadialGradient(pong.coin.x - 5, pong.coin.y - 5, 2, pong.coin.x, pong.coin.y, 24);
  coinGlow.addColorStop(0, "#fff4bc");
  coinGlow.addColorStop(0.55, "#f5b942");
  coinGlow.addColorStop(1, "#c8860f");
  ctx.fillStyle = coinGlow;
  ctx.arc(pong.coin.x, pong.coin.y, pong.coin.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "#91640c";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = "rgba(145, 100, 12, 0.55)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(pong.coin.x, pong.coin.y, pong.coin.r - 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = "rgba(255, 255, 255, 0.75)";
  ctx.beginPath();
  ctx.arc(pong.coin.x - 5, pong.coin.y - 6, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#65717f";
  ctx.font = "16px Arial";
  ctx.fillText("You", 24, 28);
  ctx.fillText(`Speed ${Math.round(Math.abs(pong.coin.vx) * 10)}`, pong.canvas.width - 112, 28);
  ctx.restore();
  pong.scoreEl.textContent = pong.score;
  pong.missesEl.textContent = pong.misses;
}

function stepPong() {
  if (!pong.running) return;
  const c = pong.coin;
  pong.trail.unshift({ x: c.x, y: c.y, r: c.r });
  pong.trail = pong.trail.slice(0, 8);
  c.x += c.vx;
  c.y += c.vy;
  if (c.y < c.r || c.y > pong.canvas.height - c.r) c.vy *= -1;
  const aiY = clamp(c.y - 43, 0, pong.canvas.height - 86);
  if (c.x > pong.canvas.width - 60 && c.y > aiY && c.y < aiY + 86) {
    c.vx = -Math.abs(c.vx) - 0.25;
    c.vy += (Math.random() - 0.5) * 1.2;
  }
  if (c.x < 58 && c.y > pong.paddleY && c.y < pong.paddleY + 86) {
    c.vx = Math.abs(c.vx) + 0.35;
    c.vy += (c.y - (pong.paddleY + 43)) * 0.035;
    pong.score += 1;
    pong.stateEl.textContent = pong.score >= 15 ? "You win" : "Faster";
  }
  if (c.x < -20) {
    pong.misses += 1;
    pong.shake = 12;
    c.x = 380;
    c.y = 210;
    c.vx = 5.4 + pong.score * 0.12;
    c.vy = Math.random() > 0.5 ? 3.7 : -3.7;
    pong.stateEl.textContent = "Missed";
  }
  if (c.x > pong.canvas.width + 20) c.vx = -Math.abs(c.vx);
  if (pong.score >= 15 || pong.misses >= 2) {
    pong.running = false;
    pong.stateEl.textContent = pong.score >= 15 ? "You win" : "Game over";
  }
  drawPong();
  requestAnimationFrame(stepPong);
}

pong.canvas.addEventListener("mousemove", (event) => {
  const rect = pong.canvas.getBoundingClientRect();
  const y = (event.clientY - rect.top) * (pong.canvas.height / rect.height);
  pong.paddleY = clamp(y - 43, 0, pong.canvas.height - 86);
  drawPong();
});

document.getElementById("pong-start").addEventListener("click", () => {
  if (pong.running) return;
  if (pong.score >= 15 || pong.misses >= 2) resetPong();
  pong.running = true;
  pong.stateEl.textContent = "Playing";
  requestAnimationFrame(stepPong);
});
document.getElementById("pong-reset").addEventListener("click", resetPong);

const tag = {
  arena: document.getElementById("tag-arena"),
  target: document.getElementById("tag-target"),
  scoreEl: document.getElementById("tag-score"),
  timeEl: document.getElementById("tag-time"),
  stateEl: document.getElementById("tag-state"),
  running: false,
  score: 0,
  time: 25,
  timer: null,
  mover: null
};

function moveTagTarget() {
  const rect = tag.arena.getBoundingClientRect();
  const pad = 40;
  const x = Math.random() * Math.max(1, rect.width - pad * 2) + pad;
  const y = Math.random() * Math.max(1, rect.height - pad * 2) + pad;
  tag.target.style.left = `${x}px`;
  tag.target.style.top = `${y}px`;
  tag.target.classList.toggle("hard", tag.score >= 6);
}

function renderTag() {
  tag.scoreEl.textContent = tag.score;
  tag.timeEl.textContent = tag.time;
}

function finishTag(message) {
  tag.running = false;
  clearInterval(tag.timer);
  clearInterval(tag.mover);
  tag.timer = null;
  tag.mover = null;
  tag.stateEl.textContent = message;
}

function resetTag() {
  finishTag("Ready");
  tag.score = 0;
  tag.time = 25;
  tag.arena.querySelectorAll(".decoy-target").forEach((node) => node.remove());
  tag.target.classList.remove("hard");
  renderTag();
  moveTagTarget();
}

function placeDecoys() {
  tag.arena.querySelectorAll(".decoy-target").forEach((node) => node.remove());
  const count = tag.score < 4 ? 1 : tag.score < 8 ? 2 : 3;
  const rect = tag.arena.getBoundingClientRect();
  for (let i = 0; i < count; i += 1) {
    const decoy = document.createElement("button");
    decoy.type = "button";
    decoy.className = "decoy-target";
    decoy.setAttribute("aria-label", "Decoy target");
    decoy.innerHTML = "<span></span>";
    decoy.style.left = `${Math.random() * Math.max(1, rect.width - 80) + 40}px`;
    decoy.style.top = `${Math.random() * Math.max(1, rect.height - 80) + 40}px`;
    decoy.addEventListener("click", () => {
      if (!tag.running) return;
      tag.time = Math.max(0, tag.time - 2);
      tag.stateEl.textContent = "Decoy hit";
      renderTag();
      if (tag.time <= 0) finishTag("Game over");
    });
    tag.arena.appendChild(decoy);
  }
}

document.getElementById("tag-start").addEventListener("click", () => {
  if (tag.running) return;
  if (tag.score >= 12 || tag.time <= 0) resetTag();
  tag.running = true;
  tag.stateEl.textContent = "Playing";
  placeDecoys();
  tag.timer = setInterval(() => {
    tag.time -= 1;
    renderTag();
    if (tag.time <= 0) finishTag("Game over");
  }, 1000);
  tag.mover = setInterval(() => {
    if (tag.running) {
      moveTagTarget();
      placeDecoys();
    }
  }, 1300);
});

tag.target.addEventListener("click", () => {
  if (!tag.running) return;
  tag.score += 1;
  renderTag();
  if (tag.score >= 12) {
    finishTag("You win");
  } else {
    moveTagTarget();
    placeDecoys();
    tag.stateEl.textContent = tag.score >= 8 ? "Very fast" : "Good tag";
  }
});
document.getElementById("tag-reset").addEventListener("click", resetTag);

const dino = {
  canvas: document.getElementById("dino-canvas"),
  scoreEl: document.getElementById("dino-score"),
  jumpsEl: document.getElementById("dino-jumps"),
  stateEl: document.getElementById("dino-state"),
  running: false,
  score: 0,
  jumps: 0,
  dinoY: 0,
  velocity: 0,
  speed: 6.4,
  obstacles: []
};
dino.ctx = dino.canvas.getContext("2d");

function resetDino() {
  dino.running = false;
  dino.score = 0;
  dino.jumps = 0;
  dino.dinoY = 0;
  dino.velocity = 0;
  dino.speed = 6.4;
  dino.obstacles = [
    { x: 760, type: "cactus", scored: false },
    { x: 1080, type: "bird", scored: false }
  ];
  dino.stateEl.textContent = "Ready";
  drawDino();
}

function drawDino() {
  const ctx = dino.ctx;
  ctx.clearRect(0, 0, dino.canvas.width, dino.canvas.height);
  const sky = ctx.createLinearGradient(0, 0, 0, dino.canvas.height);
  sky.addColorStop(0, "#dff4ff");
  sky.addColorStop(1, "#fff7df");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, dino.canvas.width, dino.canvas.height);
  ctx.fillStyle = "#cce9ff";
  ctx.fillRect(0, 214, dino.canvas.width, 80);
  ctx.fillStyle = "#fff4bc";
  ctx.beginPath();
  ctx.arc(650, 72, 32, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(245, 185, 66, 0.45)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 10; i += 1) {
    const angle = (Math.PI * 2 * i) / 10;
    ctx.beginPath();
    ctx.moveTo(650 + Math.cos(angle) * 42, 72 + Math.sin(angle) * 42);
    ctx.lineTo(650 + Math.cos(angle) * 54, 72 + Math.sin(angle) * 54);
    ctx.stroke();
  }
  ctx.fillStyle = "rgba(255, 255, 255, 0.9)";
  [[92, 64, 32], [118, 58, 42], [151, 66, 28], [430, 98, 34], [462, 91, 44]].forEach((cloud) => {
    ctx.beginPath();
    ctx.arc(cloud[0], cloud[1], cloud[2], 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.fillStyle = "#2d7d63";
  ctx.fillRect(0, 294, dino.canvas.width, 10);
  ctx.fillStyle = "#78b66e";
  for (let x = 18; x < dino.canvas.width; x += 58) {
    ctx.fillRect(x, 304, 24, 4);
  }
  const baseY = 250 - dino.dinoY;
  ctx.fillStyle = "rgba(23, 32, 42, 0.18)";
  ctx.beginPath();
  ctx.ellipse(128, 306, 48, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#35c99c";
  roundedRect(ctx, 88, baseY, 66, 48, 10);
  roundedRect(ctx, 138, baseY - 24, 32, 30, 8);
  ctx.fillStyle = "#2bac81";
  ctx.fillRect(96, baseY + 12, 45, 6);
  ctx.fillRect(102, baseY + 26, 32, 5);
  ctx.fillStyle = "#1f8d68";
  ctx.fillRect(102, baseY + 44, 12, 22);
  ctx.fillRect(134, baseY + 44, 12, 22);
  ctx.fillStyle = "#22895f";
  ctx.fillRect(76, baseY + 24, 20, 9);
  ctx.fillStyle = "#17202a";
  ctx.fillRect(158, baseY - 14, 5, 5);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(156, baseY - 16, 2, 2);
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(154, baseY - 2, 4, 4);
  ctx.fillRect(162, baseY - 2, 4, 4);
  dino.obstacles.forEach((obstacle) => {
    if (obstacle.type === "bird") {
      ctx.fillStyle = "#8b5cf6";
      roundedRect(ctx, obstacle.x, 176, 44, 16, 8);
      ctx.fillStyle = "#6d40cf";
      ctx.fillRect(obstacle.x + 12, 162, 18, 12);
      ctx.fillRect(obstacle.x - 12, 182, 14, 8);
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(obstacle.x + 32, 179, 5, 5);
      ctx.fillStyle = "#17202a";
      ctx.fillRect(obstacle.x + 34, 181, 2, 2);
    } else {
      ctx.fillStyle = "#22895f";
      roundedRect(ctx, obstacle.x, 244, 24, 54, 7);
      roundedRect(ctx, obstacle.x - 10, 264, 10, 10, 4);
      roundedRect(ctx, obstacle.x + 24, 256, 10, 12, 4);
      ctx.fillStyle = "#35c99c";
      ctx.fillRect(obstacle.x + 7, 250, 4, 40);
      ctx.fillRect(obstacle.x - 7, 266, 4, 6);
      ctx.fillRect(obstacle.x + 27, 258, 4, 8);
    }
  });
  ctx.fillStyle = "#65717f";
  ctx.font = "16px Arial";
  ctx.fillText(`Space = jump | Speed ${dino.speed.toFixed(1)}`, 24, 32);
  dino.scoreEl.textContent = dino.score;
  dino.jumpsEl.textContent = dino.jumps;
}

function jumpDino() {
  if (!dino.running || dino.dinoY > 0) return;
  dino.velocity = 12;
  dino.jumps += 1;
  drawDino();
}

function stepDino() {
  if (!dino.running) return;
  dino.speed = 6.4 + dino.score * 0.12;
  dino.obstacles.forEach((obstacle) => {
    obstacle.x -= dino.speed + (obstacle.type === "bird" ? 1.6 : 0);
  });
  if (dino.dinoY > 0 || dino.velocity > 0) {
    dino.dinoY += dino.velocity;
    dino.velocity -= 0.65;
    if (dino.dinoY <= 0) {
      dino.dinoY = 0;
      dino.velocity = 0;
    }
  }
  dino.obstacles.forEach((obstacle) => {
    if (obstacle.x < -50) {
      obstacle.x = 820 + Math.random() * 300;
      obstacle.type = dino.score > 8 && Math.random() > 0.58 ? "bird" : "cactus";
      obstacle.scored = false;
    }
    if (!obstacle.scored && obstacle.x < 74) {
      obstacle.scored = true;
      dino.score += 1;
      dino.stateEl.textContent = dino.score >= 25 ? "You win" : "Clear";
    }
    const dinoLeft = 88;
    const dinoRight = 168;
    const obstacleLeft = obstacle.x;
    const obstacleRight = obstacle.x + (obstacle.type === "bird" ? 44 : 34);
    const overlapX = obstacleRight > dinoLeft && obstacleLeft < dinoRight;
    const hitCactus = obstacle.type === "cactus" && dino.dinoY < 52;
    const hitBird = obstacle.type === "bird" && dino.dinoY > 38;
    if (overlapX && (hitCactus || hitBird)) {
      dino.running = false;
      dino.stateEl.textContent = "Game over";
    }
  });
  if (dino.score >= 25) dino.running = false;
  drawDino();
  requestAnimationFrame(stepDino);
}

document.getElementById("dino-start").addEventListener("click", () => {
  if (dino.running) return;
  if (dino.score >= 25 || dino.stateEl.textContent === "Game over") resetDino();
  dino.running = true;
  dino.stateEl.textContent = "Playing";
  requestAnimationFrame(stepDino);
});
document.getElementById("dino-jump").addEventListener("click", jumpDino);
document.getElementById("dino-reset").addEventListener("click", resetDino);
window.addEventListener("keydown", (event) => {
  if (event.code === "Space" && document.getElementById("dinosaur-jump").classList.contains("active")) {
    event.preventDefault();
    jumpDino();
  }
});

resetPong();
resetTag();
resetDino();

const snake = {
  canvas: document.getElementById("snake-canvas"),
  scoreEl: document.getElementById("snake-score"),
  lengthEl: document.getElementById("snake-length"),
  stateEl: document.getElementById("snake-state"),
  grid: 20,
  running: false,
  timer: null,
  score: 0,
  body: [],
  food: { x: 14, y: 10 },
  dir: { x: 1, y: 0 },
  nextDir: { x: 1, y: 0 },
  speed: 150
};
snake.ctx = snake.canvas.getContext("2d");

function resetSnake() {
  clearInterval(snake.timer);
  snake.timer = null;
  snake.running = false;
  snake.score = 0;
  snake.speed = 150;
  snake.body = [
    { x: 8, y: 10 },
    { x: 7, y: 10 },
    { x: 6, y: 10 }
  ];
  snake.dir = { x: 1, y: 0 };
  snake.nextDir = { x: 1, y: 0 };
  placeSnakeFood();
  snake.stateEl.textContent = "Ready";
  drawSnake();
}

function placeSnakeFood() {
  let spot;
  do {
    spot = {
      x: Math.floor(Math.random() * snake.grid),
      y: Math.floor(Math.random() * snake.grid)
    };
  } while (snake.body.some((part) => part.x === spot.x && part.y === spot.y));
  snake.food = spot;
}

function drawSnakeCell(x, y, color, edge) {
  const ctx = snake.ctx;
  const size = snake.canvas.width / snake.grid;
  const px = x * size;
  const py = y * size;
  ctx.fillStyle = color;
  roundedRect(ctx, px + 2, py + 2, size - 4, size - 4, 7);
  ctx.strokeStyle = edge;
  ctx.lineWidth = 3;
  ctx.stroke();
}

function drawSnake() {
  const ctx = snake.ctx;
  const size = snake.canvas.width / snake.grid;
  ctx.clearRect(0, 0, snake.canvas.width, snake.canvas.height);
  ctx.fillStyle = "#effbe9";
  ctx.fillRect(0, 0, snake.canvas.width, snake.canvas.height);
  ctx.strokeStyle = "rgba(34, 137, 95, 0.16)";
  ctx.lineWidth = 1;
  for (let i = 0; i <= snake.grid; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * size, 0);
    ctx.lineTo(i * size, snake.canvas.height);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i * size);
    ctx.lineTo(snake.canvas.width, i * size);
    ctx.stroke();
  }

  ctx.fillStyle = "#ef5d55";
  ctx.beginPath();
  ctx.arc(snake.food.x * size + size / 2, snake.food.y * size + size / 2, size * 0.34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(snake.food.x * size + size * 0.38, snake.food.y * size + size * 0.36, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#22895f";
  roundedRect(ctx, snake.food.x * size + size * 0.52, snake.food.y * size + 2, 10, 5, 3);

  snake.body.forEach((part, index) => {
    drawSnakeCell(part.x, part.y, index === 0 ? "#25a875" : "#35c99c", "#1f8d68");
    if (index === 0) {
      ctx.fillStyle = "#17202a";
      const cx = part.x * size + size / 2;
      const cy = part.y * size + size / 2;
      const eyeOffsetX = snake.dir.x === 0 ? 7 : snake.dir.x * 8;
      const eyeOffsetY = snake.dir.y === 0 ? 7 : snake.dir.y * 8;
      ctx.beginPath();
      ctx.arc(cx + eyeOffsetX - (snake.dir.y !== 0 ? 6 : 0), cy + eyeOffsetY - (snake.dir.x !== 0 ? 6 : 0), 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx + eyeOffsetX + (snake.dir.y !== 0 ? 6 : 0), cy + eyeOffsetY + (snake.dir.x !== 0 ? 6 : 0), 3, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  snake.scoreEl.textContent = snake.score;
  snake.lengthEl.textContent = snake.body.length;
}

function finishSnake(message) {
  clearInterval(snake.timer);
  snake.timer = null;
  snake.running = false;
  snake.stateEl.textContent = message;
}

function stepSnake() {
  snake.dir = snake.nextDir;
  const head = snake.body[0];
  const next = { x: head.x + snake.dir.x, y: head.y + snake.dir.y };
  const hitWall = next.x < 0 || next.y < 0 || next.x >= snake.grid || next.y >= snake.grid;
  const hitSelf = snake.body.some((part) => part.x === next.x && part.y === next.y);
  if (hitWall || hitSelf) {
    finishSnake("Game over");
    drawSnake();
    return;
  }
  snake.body.unshift(next);
  if (next.x === snake.food.x && next.y === snake.food.y) {
    snake.score += 1;
    snake.stateEl.textContent = snake.score >= 20 ? "You win" : "Apple";
    if (snake.score >= 20) {
      drawSnake();
      finishSnake("You win");
      return;
    }
    placeSnakeFood();
    clearInterval(snake.timer);
    snake.speed = Math.max(75, snake.speed - 4);
    snake.timer = setInterval(stepSnake, snake.speed);
  } else {
    snake.body.pop();
  }
  drawSnake();
}

function startSnake() {
  if (snake.running) return;
  if (snake.score >= 20 || snake.stateEl.textContent === "Game over") resetSnake();
  snake.running = true;
  snake.stateEl.textContent = "Playing";
  snake.timer = setInterval(stepSnake, snake.speed);
}

function setSnakeDirection(x, y) {
  if (snake.dir.x + x === 0 && snake.dir.y + y === 0) return;
  snake.nextDir = { x, y };
}

document.getElementById("snake-start").addEventListener("click", startSnake);
document.getElementById("snake-reset").addEventListener("click", resetSnake);
window.addEventListener("keydown", (event) => {
  if (!document.getElementById("snake").classList.contains("active")) return;
  const key = event.key.toLowerCase();
  if (key === "arrowup" || key === "w") {
    event.preventDefault();
    setSnakeDirection(0, -1);
  } else if (key === "arrowdown" || key === "s") {
    event.preventDefault();
    setSnakeDirection(0, 1);
  } else if (key === "arrowleft" || key === "a") {
    event.preventDefault();
    setSnakeDirection(-1, 0);
  } else if (key === "arrowright" || key === "d") {
    event.preventDefault();
    setSnakeDirection(1, 0);
  }
});

resetSnake();
