/* Speed Runner - 2D Platformer Game */

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// Game constants
const GAME_WIDTH = 960;
const GAME_HEIGHT = 540;
const GRAVITY = 0.6;
const FRICTION = 0.88;
const ACCELERATION = 0.8;
const MAX_SPEED = 12;
const JUMP_FORCE = -14;
const JUMP_HOLD_BOOST = 0.4;

// Set canvas size
canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;

// Game state
let gameRunning = false;
let gamePaused = false;
let startTime = 0;
let elapsedTime = 0;
let score = 0;
let rings = 0;
let cameraX = 0;
let levelComplete = false;

// Input state
const keys = {
  left: false,
  right: false,
  up: false,
  jumpPressed: false
};

// Player object
const player = {
  x: 100,
  y: 300,
  width: 32,
  height: 32,
  vx: 0,
  vy: 0,
  onGround: false,
  facingRight: true,
  invincible: false,
  invincibleTime: 0,
  spinDash: false,
  spinDashCharge: 0,
  trail: []
};

// Level data
let platforms = [];
let rings_list = [];
let enemies = [];
let hazards = [];
let goal = null;
let particles = [];

// Level generation
function generateLevel() {
  platforms = [];
  rings_list = [];
  enemies = [];
  hazards = [];
  particles = [];
  
  // Ground sections
  const groundY = GAME_HEIGHT - 60;
  
  // Starting platform
  platforms.push({ x: -100, y: groundY, width: 600, height: 60, type: 'ground' });
  
  // Gap with floating platforms
  platforms.push({ x: 550, y: groundY - 80, width: 120, height: 20, type: 'platform' });
  platforms.push({ x: 750, y: groundY - 160, width: 120, height: 20, type: 'platform' });
  
  // Ground continues
  platforms.push({ x: 950, y: groundY, width: 400, height: 60, type: 'ground' });
  
  // Elevated section with slope-like steps
  platforms.push({ x: 1400, y: groundY - 40, width: 100, height: 20, type: 'platform' });
  platforms.push({ x: 1550, y: groundY - 80, width: 100, height: 20, type: 'platform' });
  platforms.push({ x: 1700, y: groundY - 120, width: 100, height: 20, type: 'platform' });
  platforms.push({ x: 1850, y: groundY - 80, width: 200, height: 20, type: 'platform' });
  
  // Loop section (upper path)
  platforms.push({ x: 2100, y: groundY - 200, width: 400, height: 20, type: 'platform' });
  platforms.push({ x: 2500, y: groundY, width: 600, height: 60, type: 'ground' });
  
  // Hazard section with moving enemies
  platforms.push({ x: 3200, y: groundY, width: 500, height: 60, type: 'ground' });
  
  // Tall platform section
  platforms.push({ x: 3800, y: groundY - 150, width: 150, height: 20, type: 'platform' });
  platforms.push({ x: 4050, y: groundY - 250, width: 150, height: 20, type: 'platform' });
  platforms.push({ x: 4300, y: groundY - 150, width: 150, height: 20, type: 'platform' });
  
  // Final stretch
  platforms.push({ x: 4550, y: groundY, width: 800, height: 60, type: 'ground' });
  
  // Goal platform
  platforms.push({ x: 5450, y: groundY, width: 300, height: 60, type: 'ground' });
  
  // Place rings
  const ringPositions = [
    // Starting area
    { x: 200, y: groundY - 60 },
    { x: 250, y: groundY - 80 },
    { x: 300, y: groundY - 60 },
    
    // Jump arc
    { x: 580, y: groundY - 140 },
    { x: 620, y: groundY - 160 },
    { x: 660, y: groundY - 140 },
    
    { x: 780, y: groundY - 220 },
    { x: 820, y: groundY - 240 },
    { x: 860, y: groundY - 220 },
    
    // Ground path
    { x: 1100, y: groundY - 60 },
    { x: 1150, y: groundY - 80 },
    { x: 1200, y: groundY - 60 },
    { x: 1250, y: groundY - 80 },
    { x: 1300, y: groundY - 60 },
    
    // Elevated steps
    { x: 1430, y: groundY - 100 },
    { x: 1580, y: groundY - 140 },
    { x: 1730, y: groundY - 180 },
    
    // Upper loop
    { x: 2200, y: groundY - 260 },
    { x: 2250, y: groundY - 280 },
    { x: 2300, y: groundY - 260 },
    { x: 2350, y: groundY - 240 },
    { x: 2400, y: groundY - 260 },
    
    // Lower path rings
    { x: 2600, y: groundY - 60 },
    { x: 2650, y: groundY - 80 },
    { x: 2700, y: groundY - 100 },
    { x: 2750, y: groundY - 80 },
    { x: 2800, y: groundY - 60 },
    { x: 2850, y: groundY - 80 },
    { x: 2900, y: groundY - 100 },
    { x: 2950, y: groundY - 80 },
    { x: 3000, y: groundY - 60 },
    
    // High platforms
    { x: 3875, y: groundY - 200 },
    { x: 4125, y: groundY - 300 },
    { x: 4375, y: groundY - 200 },
    
    // Final stretch line
    { x: 4700, y: groundY - 60 },
    { x: 4750, y: groundY - 80 },
    { x: 4800, y: groundY - 100 },
    { x: 4850, y: groundY - 120 },
    { x: 4900, y: groundY - 100 },
    { x: 4950, y: groundY - 80 },
    { x: 5000, y: groundY - 60 },
    { x: 5050, y: groundY - 80 },
    { x: 5100, y: groundY - 100 },
    { x: 5150, y: groundY - 120 },
    { x: 5200, y: groundY - 100 },
    { x: 5250, y: groundY - 80 },
    { x: 5300, y: groundY - 60 },
  ];
  
  ringPositions.forEach(pos => {
    rings_list.push({
      x: pos.x,
      y: pos.y,
      width: 20,
      height: 20,
      collected: false,
      bobOffset: Math.random() * Math.PI * 2
    });
  });
  
  // Place enemies
  enemies = [
    { x: 1200, y: groundY - 32, width: 28, height: 28, vx: 2, minX: 1100, maxX: 1350, type: 'walker' },
    { x: 2700, y: groundY - 32, width: 28, height: 28, vx: -2.5, minX: 2600, maxX: 2950, type: 'walker' },
    { x: 3400, y: groundY - 32, width: 28, height: 28, vx: 3, minX: 3300, maxX: 3600, type: 'walker' },
    { x: 3500, y: groundY - 32, width: 28, height: 28, vx: -2, minX: 3300, maxX: 3600, type: 'walker' },
    { x: 4800, y: groundY - 32, width: 28, height: 28, vx: 4, minX: 4700, maxX: 5200, type: 'walker' },
  ];
  
  // Place hazards (spikes)
  hazards = [
    { x: 3350, y: groundY - 20, width: 40, height: 20 },
    { x: 3400, y: groundY - 20, width: 40, height: 20 },
    { x: 3450, y: groundY - 20, width: 40, height: 20 },
    { x: 4900, y: groundY - 20, width: 40, height: 20 },
    { x: 5000, y: groundY - 20, width: 40, height: 20 },
    { x: 5100, y: groundY - 20, width: 40, height: 20 },
  ];
  
  // Goal
  goal = { x: 5550, y: groundY - 100, width: 60, height: 100 };
}

// Particle system
function createParticles(x, y, color, count = 5) {
  for (let i = 0; i < count; i++) {
    particles.push({
      x: x,
      y: y,
      vx: (Math.random() - 0.5) * 8,
      vy: (Math.random() - 0.5) * 8,
      life: 30,
      maxLife: 30,
      color: color,
      size: Math.random() * 6 + 2
    });
  }
}

// Input handling
document.addEventListener('keydown', (e) => {
  switch(e.code) {
    case 'ArrowLeft':
    case 'KeyA':
      keys.left = true;
      e.preventDefault();
      break;
    case 'ArrowRight':
    case 'KeyD':
      keys.right = true;
      e.preventDefault();
      break;
    case 'ArrowUp':
    case 'KeyW':
    case 'Space':
      if (!keys.jumpPressed && player.onGround && gameRunning) {
        player.vy = JUMP_FORCE;
        player.onGround = false;
        createParticles(player.x + player.width/2, player.y + player.height, '#87CEEB', 8);
      }
      keys.up = true;
      keys.jumpPressed = true;
      e.preventDefault();
      break;
  }
});

document.addEventListener('keyup', (e) => {
  switch(e.code) {
    case 'ArrowLeft':
    case 'KeyA':
      keys.left = false;
      break;
    case 'ArrowRight':
    case 'KeyD':
      keys.right = false;
      break;
    case 'ArrowUp':
    case 'KeyW':
    case 'Space':
      keys.up = false;
      keys.jumpPressed = false;
      // Cut jump short if released early
      if (player.vy < -4) {
        player.vy *= 0.5;
      }
      break;
  }
});

// Physics and collision
function updatePlayer() {
  // Apply acceleration
  if (keys.left) {
    player.vx -= ACCELERATION;
    player.facingRight = false;
  }
  if (keys.right) {
    player.vx += ACCELERATION;
    player.facingRight = true;
  }
  
  // Apply friction
  player.vx *= FRICTION;
  
  // Clamp max speed
  player.vx = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, player.vx));
  
  // Stop completely if very slow
  if (Math.abs(player.vx) < 0.1) player.vx = 0;
  
  // Apply gravity
  player.vy += GRAVITY;
  
  // Variable jump height
  if (keys.up && player.vy < 0) {
    player.vy -= JUMP_HOLD_BOOST;
  }
  
  // Update position
  player.x += player.vx;
  player.y += player.vy;
  
  // Trail effect for high speeds
  if (Math.abs(player.vx) > 8) {
    player.trail.push({ x: player.x, y: player.y, alpha: 0.6 });
    if (player.trail.length > 5) player.trail.shift();
  } else {
    player.trail = [];
  }
  
  // Update trail alpha
  player.trail.forEach(t => t.alpha *= 0.8);
  player.trail = player.trail.filter(t => t.alpha > 0.1);
  
  // Platform collisions
  player.onGround = false;
  
  for (const plat of platforms) {
    // Check if player is within horizontal bounds
    if (player.x + player.width > plat.x && player.x < plat.x + plat.width) {
      // Landing on top
      if (player.y + player.height >= plat.y && 
          player.y + player.height <= plat.y + plat.height + 10 &&
          player.vy >= 0) {
        player.y = plat.y - player.height;
        player.vy = 0;
        player.onGround = true;
      }
      // Hitting from below
      else if (player.y <= plat.y + plat.height && 
               player.y >= plat.y &&
               player.vy < 0) {
        player.y = plat.y + plat.height;
        player.vy = 0;
      }
    }
    
    // Side collisions
    if (player.y + player.height > plat.y && player.y < plat.y + plat.height) {
      // Left side
      if (player.x + player.width >= plat.x && 
          player.x + player.width <= plat.x + 10 &&
          player.vx > 0) {
        player.x = plat.x - player.width;
        player.vx = 0;
      }
      // Right side
      else if (player.x <= plat.x + plat.width && 
               player.x >= plat.x + plat.width - 10 &&
               player.vx < 0) {
        player.x = plat.x + plat.width;
        player.vx = 0;
      }
    }
  }
  
  // Fall off world
  if (player.y > GAME_HEIGHT + 100) {
    gameOver(false);
  }
  
  // Update invincibility
  if (player.invincible) {
    player.invincibleTime--;
    if (player.invincibleTime <= 0) {
      player.invincible = false;
    }
  }
}

function updateEnemies() {
  enemies.forEach(enemy => {
    enemy.x += enemy.vx;
    
    // Patrol bounds
    if (enemy.x <= enemy.minX || enemy.x >= enemy.maxX) {
      enemy.vx *= -1;
    }
    
    // Collision with player
    if (!player.invincible &&
        player.x < enemy.x + enemy.width &&
        player.x + player.width > enemy.x &&
        player.y < enemy.y + enemy.height &&
        player.y + player.height > enemy.y) {
      
      // Check if stomping from above
      if (player.vy > 0 && player.y + player.height - player.vy <= enemy.y + 10) {
        // Bounce off enemy
        player.vy = JUMP_FORCE * 0.7;
        enemy.x = -1000; // Remove enemy
        score += 100;
        createParticles(enemy.x + enemy.width/2, enemy.y + enemy.height/2, '#ff6b6b', 10);
      } else {
        takeDamage();
      }
    }
  });
  
  // Remove defeated enemies
  enemies = enemies.filter(e => e.x > -500);
}

function updateHazards() {
  for (const hazard of hazards) {
    if (!player.invincible &&
        player.x < hazard.x + hazard.width &&
        player.x + player.width > hazard.x &&
        player.y < hazard.y + hazard.height &&
        player.y + player.height > hazard.y) {
      takeDamage();
    }
  }
}

function updateRings() {
  rings_list.forEach(ring => {
    if (!ring.collected) {
      // Bob animation
      ring.bobOffset += 0.1;
      
      // Collision
      const ringY = ring.y + Math.sin(ring.bobOffset) * 3;
      if (player.x < ring.x + ring.width &&
          player.x + player.width > ring.x &&
          player.y < ringY + ring.height &&
          player.y + player.height > ringY) {
        ring.collected = true;
        rings++;
        score += 10;
        createParticles(ring.x + ring.width/2, ringY + ring.height/2, '#ffd700', 6);
      }
    }
  });
}

function updateGoal() {
  if (goal &&
      player.x < goal.x + goal.width &&
      player.x + player.width > goal.x &&
      player.y < goal.y + goal.height &&
      player.y + player.height > goal.y) {
    gameOver(true);
  }
}

function updateParticles() {
  particles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.2; // gravity
    p.life--;
  });
  particles = particles.filter(p => p.life > 0);
}

function takeDamage() {
  if (rings > 0) {
    // Scatter rings
    const ringsToScatter = Math.min(rings, 20);
    for (let i = 0; i < ringsToScatter; i++) {
      createParticles(
        player.x + player.width/2,
        player.y + player.height/2,
        '#ffd700',
        1
      );
      // Some particles become scattered rings
      if (i < 10) {
        const angle = (Math.PI * 2 * i) / 10;
        const speed = 5;
        particles[particles.length - 1].vx = Math.cos(angle) * speed;
        particles[particles.length - 1].vy = Math.sin(angle) * speed - 2;
        particles[particles.length - 1].isRing = true;
      }
    }
    rings = 0;
    player.invincible = true;
    player.invincibleTime = 120;
    player.vy = -8;
    player.vx = player.facingRight ? -5 : 5;
  } else {
    gameOver(false);
  }
}

function updateCamera() {
  // Camera follows player with some lead
  const targetX = player.x - GAME_WIDTH * 0.3;
  cameraX += (targetX - cameraX) * 0.1;
  
  // Clamp camera
  cameraX = Math.max(0, cameraX);
}

// Drawing functions
function drawBackground() {
  // Sky gradient
  const gradient = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
  gradient.addColorStop(0, '#1e3c72');
  gradient.addColorStop(0.5, '#87CEEB');
  gradient.addColorStop(0.6, '#90EE90');
  gradient.addColorStop(1, '#228B22');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  
  // Parallax clouds
  ctx.save();
  ctx.translate(-cameraX * 0.2, 0);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
  
  const cloudPositions = [
    { x: 200, y: 80, w: 120, h: 40 },
    { x: 600, y: 120, w: 100, h: 35 },
    { x: 1000, y: 60, w: 140, h: 45 },
    { x: 1500, y: 100, w: 110, h: 38 },
    { x: 2100, y: 70, w: 130, h: 42 },
    { x: 2800, y: 110, w: 105, h: 36 },
    { x: 3500, y: 85, w: 125, h: 40 },
    { x: 4200, y: 95, w: 115, h: 38 },
    { x: 4900, y: 75, w: 135, h: 44 },
    { x: 5600, y: 105, w: 100, h: 35 },
  ];
  
  cloudPositions.forEach(cloud => {
    drawCloud(cloud.x, cloud.y, cloud.w, cloud.h);
  });
  
  ctx.restore();
  
  // Parallax mountains
  ctx.save();
  ctx.translate(-cameraX * 0.4, 0);
  ctx.fillStyle = 'rgba(100, 149, 237, 0.3)';
  
  const mountains = [
    { x: 0, w: 300, h: 200 },
    { x: 400, w: 250, h: 180 },
    { x: 800, w: 350, h: 220 },
    { x: 1300, w: 280, h: 190 },
    { x: 1800, w: 320, h: 210 },
    { x: 2300, w: 270, h: 175 },
    { x: 2800, w: 300, h: 200 },
    { x: 3300, w: 290, h: 185 },
    { x: 3800, w: 340, h: 215 },
    { x: 4300, w: 260, h: 180 },
    { x: 4800, w: 310, h: 195 },
    { x: 5300, w: 280, h: 205 },
  ];
  
  mountains.forEach(m => {
    ctx.beginPath();
    ctx.moveTo(m.x, GAME_HEIGHT - 60);
    ctx.lineTo(m.x + m.w/2, GAME_HEIGHT - 60 - m.h);
    ctx.lineTo(m.x + m.w, GAME_HEIGHT - 60);
    ctx.closePath();
    ctx.fill();
  });
  
  ctx.restore();
}

function drawCloud(x, y, w, h) {
  ctx.beginPath();
  ctx.ellipse(x + w/2, y + h/2, w/2, h/2, 0, 0, Math.PI * 2);
  ctx.ellipse(x + w/4, y + h/2, w/4, h/3, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 3*w/4, y + h/2, w/4, h/3, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawPlatforms() {
  ctx.save();
  ctx.translate(-cameraX, 0);
  
  platforms.forEach(plat => {
    // Platform body
    const gradient = ctx.createLinearGradient(plat.x, plat.y, plat.x, plat.y + plat.height);
    
    if (plat.type === 'ground') {
      gradient.addColorStop(0, '#4a6741');
      gradient.addColorStop(0.3, '#3d5c35');
      gradient.addColorStop(1, '#2d4428');
      
      ctx.fillStyle = gradient;
      ctx.fillRect(plat.x, plat.y, plat.width, plat.height);
      
      // Grass top
      ctx.fillStyle = '#5a8a4a';
      ctx.fillRect(plat.x, plat.y, plat.width, 8);
      
      // Grass highlight
      ctx.fillStyle = '#6ba85a';
      ctx.fillRect(plat.x, plat.y, plat.width, 3);
    } else {
      gradient.addColorStop(0, '#8b7355');
      gradient.addColorStop(0.5, '#6b5344');
      gradient.addColorStop(1, '#4a3728');
      
      ctx.fillStyle = gradient;
      ctx.fillRect(plat.x, plat.y, plat.width, plat.height);
      
      // Wood grain effect
      ctx.fillStyle = 'rgba(0,0,0,0.1)';
      ctx.fillRect(plat.x + 5, plat.y + 5, plat.width - 10, 2);
      ctx.fillRect(plat.x + 10, plat.y + 10, plat.width - 20, 2);
      
      // Top highlight
      ctx.fillStyle = 'rgba(255,255,255,0.2)';
      ctx.fillRect(plat.x, plat.y, plat.width, 2);
    }
    
    // Border
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 2;
    ctx.strokeRect(plat.x, plat.y, plat.width, plat.height);
  });
  
  ctx.restore();
}

function drawRings() {
  ctx.save();
  ctx.translate(-cameraX, 0);
  
  rings_list.forEach(ring => {
    if (!ring.collected) {
      const y = ring.y + Math.sin(ring.bobOffset) * 3;
      const cx = ring.x + ring.width/2;
      const cy = y + ring.height/2;
      const radius = ring.width/2 - 2;
      
      // Ring glow
      const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius + 5);
      glow.addColorStop(0, 'rgba(255, 215, 0, 0.8)');
      glow.addColorStop(1, 'rgba(255, 215, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 5, 0, Math.PI * 2);
      ctx.fill();
      
      // Ring body
      ctx.strokeStyle = '#ffd700';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(cx, cy, radius, radius * 0.6, ring.bobOffset * 0.5, 0, Math.PI * 2);
      ctx.stroke();
      
      // Inner shine
      ctx.strokeStyle = '#ffec8b';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(cx - 2, cy - 2, radius * 0.7, radius * 0.4, ring.bobOffset * 0.5, 0, Math.PI * 2);
      ctx.stroke();
    }
  });
  
  ctx.restore();
}

function drawEnemies() {
  ctx.save();
  ctx.translate(-cameraX, 0);
  
  enemies.forEach(enemy => {
    const cx = enemy.x + enemy.width/2;
    const cy = enemy.y + enemy.height/2;
    
    // Enemy body (red spiky ball)
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(cx, cy, enemy.width/2, 0, Math.PI * 2);
    ctx.fill();
    
    // Spikes
    ctx.fillStyle = '#991b1b';
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8 + Date.now() / 1000;
      const x1 = cx + Math.cos(angle) * (enemy.width/2 - 2);
      const y1 = cy + Math.sin(angle) * (enemy.width/2 - 2);
      const x2 = cx + Math.cos(angle) * (enemy.width/2 + 6);
      const y2 = cy + Math.sin(angle) * (enemy.width/2 + 6);
      
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.lineTo(cx + Math.cos(angle + 0.3) * (enemy.width/2 - 2), 
                 cy + Math.sin(angle + 0.3) * (enemy.width/2 - 2));
      ctx.fill();
    }
    
    // Eye
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(cx + (enemy.vx > 0 ? 4 : -4), cy - 2, 5, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = 'black';
    ctx.beginPath();
    ctx.arc(cx + (enemy.vx > 0 ? 5 : -5), cy - 2, 2, 0, Math.PI * 2);
    ctx.fill();
  });
  
  ctx.restore();
}

function drawHazards() {
  ctx.save();
  ctx.translate(-cameraX, 0);
  
  hazards.forEach(hazard => {
    // Spikes
    ctx.fillStyle = '#52525b';
    
    const spikeCount = Math.floor(hazard.width / 10);
    const spikeWidth = hazard.width / spikeCount;
    
    for (let i = 0; i < spikeCount; i++) {
      const x = hazard.x + i * spikeWidth;
      ctx.beginPath();
      ctx.moveTo(x, hazard.y + hazard.height);
      ctx.lineTo(x + spikeWidth/2, hazard.y);
      ctx.lineTo(x + spikeWidth, hazard.y + hazard.height);
      ctx.closePath();
      ctx.fill();
      
      // Spike highlight
      ctx.fillStyle = '#71717a';
      ctx.beginPath();
      ctx.moveTo(x + spikeWidth/2, hazard.y);
      ctx.lineTo(x + spikeWidth/2 + 2, hazard.y + 5);
      ctx.lineTo(x + spikeWidth/2 - 2, hazard.y + 5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#52525b';
    }
  });
  
  ctx.restore();
}

function drawGoal() {
  if (!goal) return;
  
  ctx.save();
  ctx.translate(-cameraX, 0);
  
  const x = goal.x;
  const y = goal.y;
  const w = goal.width;
  const h = goal.height;
  
  // Goal post
  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(x, y, w, h);
  
  // Stripes
  ctx.fillStyle = '#f59e0b';
  for (let i = 0; i < h; i += 20) {
    ctx.fillRect(x, y + i, w, 10);
  }
  
  // "GOAL" text
  ctx.fillStyle = '#1f2937';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.save();
  ctx.translate(x + w/2, y + h/2);
  ctx.rotate(-Math.PI/2);
  ctx.fillText('GOAL!', 0, 0);
  ctx.restore();
  
  // Glow effect
  const time = Date.now() / 500;
  const glowAlpha = 0.3 + Math.sin(time) * 0.2;
  ctx.fillStyle = `rgba(251, 191, 36, ${glowAlpha})`;
  ctx.fillRect(x - 10, y - 10, w + 20, h + 20);
  
  ctx.restore();
}

function drawPlayer() {
  ctx.save();
  ctx.translate(-cameraX, 0);
  
  // Draw trail
  player.trail.forEach(t => {
    ctx.fillStyle = `rgba(0, 212, 255, ${t.alpha * 0.5})`;
    ctx.fillRect(t.x, t.y, player.width, player.height);
  });
  
  const cx = player.x + player.width/2;
  const cy = player.y + player.height/2;
  
  // Invincibility flicker
  if (player.invincible && Math.floor(Date.now() / 50) % 2 === 0) {
    ctx.restore();
    return;
  }
  
  // Determine player state
  const isMoving = Math.abs(player.vx) > 0.5;
  const isFast = Math.abs(player.vx) > 6;
  const isAirborne = !player.onGround;
  
  // Ball form when fast or jumping
  if (isFast || isAirborne) {
    // Spinning ball
    const rotation = Date.now() / (isFast ? 30 : 60) * Math.sign(player.vx || 1);
    
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rotation);
    
    // Ball body
    const gradient = ctx.createRadialGradient(0, 0, 0, 0, 0, player.width/2);
    gradient.addColorStop(0, '#06b6d4');
    gradient.addColorStop(0.7, '#0891b2');
    gradient.addColorStop(1, '#0e7490');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.arc(0, 0, player.width/2, 0, Math.PI * 2);
    ctx.fill();
    
    // Spin lines
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 4; i++) {
      const angle = (Math.PI * 2 * i) / 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(angle) * player.width/2, Math.sin(angle) * player.width/2);
      ctx.stroke();
    }
    
    ctx.restore();
    
    // Speed lines when very fast
    if (isFast) {
      ctx.strokeStyle = 'rgba(255,255,255,0.3)';
      ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(cx - 30 - i * 10, cy - 10 + i * 10);
        ctx.lineTo(cx - 50 - i * 15, cy - 10 + i * 10);
        ctx.stroke();
      }
    }
  } else {
    // Standing/running form
    
    // Body
    const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, player.width/2);
    gradient.addColorStop(0, '#06b6d4');
    gradient.addColorStop(1, '#0891b2');
    ctx.fillStyle = gradient;
    ctx.beginPath();
    ctx.ellipse(cx, cy, player.width/2, player.height/2, 0, 0, Math.PI * 2);
    ctx.fill();
    
    // Spikes/quills
    ctx.fillStyle = '#0e7490';
    const facing = player.facingRight ? 1 : -1;
    
    // Back spikes
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(cx - facing * 10, cy - 8 + i * 8);
      ctx.lineTo(cx - facing * 20, cy - 12 + i * 8);
      ctx.lineTo(cx - facing * 10, cy - 4 + i * 8);
      ctx.fill();
    }
    
    // Eye
    const eyeX = cx + facing * 6;
    const eyeY = cy - 4;
    
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.ellipse(eyeX, eyeY, 8, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.fillStyle = 'black';
    ctx.beginPath();
    ctx.arc(eyeX + facing * 2, eyeY, 4, 0, Math.PI * 2);
    ctx.fill();
    
    // Shine
    ctx.fillStyle = 'white';
    ctx.beginPath();
    ctx.arc(eyeX + facing * 3, eyeY - 2, 2, 0, Math.PI * 2);
    ctx.fill();
    
    // Legs when moving
    if (isMoving) {
      const legOffset = Math.sin(Date.now() / 50) * 8;
      ctx.fillStyle = '#0891b2';
      
      // Front leg
      ctx.beginPath();
      ctx.ellipse(cx + facing * 6, cy + 14 + legOffset, 4, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      
      // Back leg
      ctx.beginPath();
      ctx.ellipse(cx - facing * 6, cy + 14 - legOffset, 4, 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  
  ctx.restore();
}

function drawParticles() {
  ctx.save();
  ctx.translate(-cameraX, 0);
  
  particles.forEach(p => {
    const alpha = p.life / p.maxLife;
    
    if (p.isRing) {
      // Scattered ring
      ctx.strokeStyle = `rgba(255, 215, 0, ${alpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.size, p.size * 0.6, p.life, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // Regular particle
      ctx.fillStyle = p.color.replace(')', `, ${alpha})`).replace('rgb', 'rgba').replace('#', '');
      if (p.color.startsWith('#')) {
        ctx.fillStyle = hexToRgba(p.color, alpha);
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * alpha, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  
  ctx.restore();
}

function hexToRgba(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// Game loop
function update() {
  if (!gameRunning || gamePaused) return;
  
  updatePlayer();
  updateEnemies();
  updateHazards();
  updateRings();
  updateGoal();
  updateParticles();
  updateCamera();
  
  // Update time
  elapsedTime = Math.floor((Date.now() - startTime) / 1000);
  
  // Update HUD
  updateHUD();
}

function draw() {
  ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
  
  drawBackground();
  drawGoal();
  drawPlatforms();
  drawRings();
  drawHazards();
  drawEnemies();
  drawParticles();
  drawPlayer();
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

// HUD updates
function updateHUD() {
  document.getElementById('ring-count').textContent = rings;
  document.getElementById('score-display').textContent = score;
  
  const minutes = Math.floor(elapsedTime / 60);
  const seconds = elapsedTime % 60;
  document.getElementById('time-display').textContent = 
    `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

// Game control functions
function startGame() {
  // Reset player
  player.x = 100;
  player.y = 300;
  player.vx = 0;
  player.vy = 0;
  player.invincible = false;
  player.trail = [];
  
  // Reset game state
  score = 0;
  rings = 0;
  cameraX = 0;
  gameRunning = true;
  gamePaused = false;
  levelComplete = false;
  startTime = Date.now();
  elapsedTime = 0;
  
  // Generate level
  generateLevel();
  
  // UI updates
  document.getElementById('start-screen').classList.add('hidden');
  document.getElementById('game-over-screen').classList.add('hidden');
  document.getElementById('hud').classList.remove('hidden');
}

function gameOver(won) {
  gameRunning = false;
  levelComplete = won;
  
  const title = document.getElementById('game-over-title');
  title.textContent = won ? 'LEVEL COMPLETE!' : 'GAME OVER';
  title.className = won ? 'win' : 'lose';
  
  document.getElementById('final-rings').textContent = rings;
  document.getElementById('final-score').textContent = score;
  
  const minutes = Math.floor(elapsedTime / 60);
  const seconds = elapsedTime % 60;
  document.getElementById('final-time').textContent = 
    `${minutes}:${seconds.toString().padStart(2, '0')}`;
  
  document.getElementById('hud').classList.add('hidden');
  document.getElementById('game-over-screen').classList.remove('hidden');
}

// Button event listeners
document.getElementById('start-btn').addEventListener('click', startGame);
document.getElementById('restart-btn').addEventListener('click', startGame);

// Start the game loop
gameLoop();
