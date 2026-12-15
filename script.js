 const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const livesEl = document.getElementById('lives');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');
const overlayDesc = document.getElementById('overlay-desc');
const startBtn = document.getElementById('start-btn');

let animationId;
let score = 0;
let lives = 3;
let gameRunning = false;
let frameCount = 0;

// Canvas o'lchamini moslash
function resizeCanvas() {
  canvas.width = canvas.parentElement.clientWidth;
  canvas.height = canvas.parentElement.clientHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// O'yinchi (Kosmik kema)
const player = {
  width: 44,
  height: 48,
  x: canvas.width / 2 - 22,
  y: canvas.height - 110,
  speed: 7,
  dx: 0
};

let bullets = [];
let enemies = [];
let stars = [];

// Orqa fon yulduzlari
for (let i = 0; i < 40; i++) {
  stars.push({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    size: Math.random() * 2 + 1,
    speed: Math.random() * 1.5 + 0.5
  });
}

// Klaviatura boshqaruvi (Noutbuk)
document.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft' || e.key === 'a') player.dx = -player.speed;
  if (e.key === 'ArrowRight' || e.key === 'd') player.dx = player.speed;
});

document.addEventListener('keyup', (e) => {
  if (
    e.key === 'ArrowLeft' || e.key === 'a' ||
    e.key === 'ArrowRight' || e.key === 'd'
  ) {
    player.dx = 0;
  }
});

// Telefon tugmalari boshqaruvi
const btnLeft = document.getElementById('btn-left');
const btnRight = document.getElementById('btn-right');

btnLeft.addEventListener('touchstart', (e) => { e.preventDefault(); player.dx = -player.speed; });
btnLeft.addEventListener('touchend', () => { player.dx = 0; });

btnRight.addEventListener('touchstart', (e) => { e.preventDefault(); player.dx = player.speed; });
btnRight.addEventListener('touchend', () => { player.dx = 0; });

// Ekranga barmoqni surish orqali boshqarish (Touch drag)
canvas.addEventListener('touchmove', (e) => {
  if (!gameRunning) return;
  const rect = canvas.getBoundingClientRect();
  const touchX = e.touches[0].clientX - rect.left;
  player.x = touchX - player.width / 2;
});

// O'q otish (Avtomatik)
function shoot() {
  bullets.push({
    x: player.x + player.width / 2 - 3,
    y: player.y,
    width: 6,
    height: 16,
    speed: 9
  });
}

// Dushman / Asteroid yaratish
function spawnEnemy() {
  const size = Math.random() * 22 + 26;
  enemies.push({
    x: Math.random() * (canvas.width - size),
    y: -size,
    width: size,
    height: size,
    speed: Math.random() * 2.5 + 2.5 + (score * 0.02)
  });
}

// Kemani chizish
function drawPlayer() {
  ctx.save();
  ctx.fillStyle = '#00f3ff';
  ctx.shadowColor = '#00f3ff';
  ctx.shadowBlur = 12;

  ctx.beginPath();
  ctx.moveTo(player.x + player.width / 2, player.y);
  ctx.lineTo(player.x + player.width, player.y + player.height);
  ctx.lineTo(player.x + player.width / 2, player.y + player.height - 12);
  ctx.lineTo(player.x, player.y + player.height);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// O'yin holatini yangilash
function update() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Yulduzlar harakati
  ctx.fillStyle = '#ffffff';
  stars.forEach(star => {
    star.y += star.speed;
    if (star.y > canvas.height) star.y = 0;
    ctx.fillRect(star.x, star.y, star.size, star.size);
  });

  // O'yinchi harakati
  player.x += player.dx;
  if (player.x < 0) player.x = 0;
  if (player.x + player.width > canvas.width) player.x = canvas.width - player.width;
  drawPlayer();

  // Har 16 kadrda avtomatik o'q otish
  if (frameCount % 16 === 0) shoot();

  // O'qlar harakati
  ctx.fillStyle = '#ffeb3b';
  bullets.forEach((b, index) => {
    b.y -= b.speed;
    ctx.fillRect(b.x, b.y, b.width, b.height);
    if (b.y < 0) bullets.splice(index, 1);
  });

  // Dushmanlar paydo bo'lishi
  if (frameCount % 45 === 0) spawnEnemy();

  // Dushmanlar harakati va to'qnashuvlar
  enemies.forEach((enemy, eIndex) => {
    enemy.y += enemy.speed;

    // Asteroid chizish
    ctx.save();
    ctx.fillStyle = '#ff3b5c';
    ctx.shadowColor = '#ff3b5c';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, enemy.width / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // O'q tegishini tekshirish
    bullets.forEach((b, bIndex) => {
      if (
        b.x < enemy.x + enemy.width &&
        b.x + b.width > enemy.x &&
        b.y < enemy.y + enemy.height &&
        b.y + b.height > enemy.y
      ) {
        enemies.splice(eIndex, 1);
        bullets.splice(bIndex, 1);
        score += 10;
        scoreEl.textContent = score;
      }
    });

    // Kemaga urilishini tekshirish
    if (
      player.x < enemy.x + enemy.width &&
      player.x + player.width > enemy.x &&
      player.y < enemy.y + enemy.height &&
      player.y + player.height > enemy.y
    ) {
      enemies.splice(eIndex, 1);
      loseLife();
    }

    // Pastga o'tib ketsa
    if (enemy.y > canvas.height) {
      enemies.splice(eIndex, 1);
    }
  });

  frameCount++;
  if (gameRunning) {
    animationId = requestAnimationFrame(update);
  }
}

function loseLife() {
  lives--;
  livesEl.textContent = '❤️'.repeat(Math.max(0, lives));
  if (lives <= 0) {
    endGame();
  }
}

function endGame() {
  gameRunning = false;
  cancelAnimationFrame(animationId);
  overlayTitle.textContent = 'O‘YIN TUGADI!';
  overlayDesc.textContent = `Sizning natijangiz: ${score} ball`;
  startBtn.textContent = 'QAYTA O‘YNASH';
  overlay.style.display = 'flex';
}

startBtn.addEventListener('click', () => {
  resizeCanvas();
  score = 0;
  lives = 3;
  bullets = [];
  enemies = [];
  frameCount = 0;
  player.x = canvas.width / 2 - player.width / 2;
  player.y = canvas.height - 110;
  scoreEl.textContent = score;
  livesEl.textContent = '❤️❤️❤️';
  overlay.style.display = 'none';
  gameRunning = true;
  update();
});