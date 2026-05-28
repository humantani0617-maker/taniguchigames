const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const stageElement = document.getElementById('stage');
const overlay = document.getElementById('overlay');
const overlayTitle = document.getElementById('overlay-title');

// Game State
let gameState = 'playing'; // 'playing', 'gameover', 'win'
let score = 0;
let stage = 1;
let animationId;

// Input
const keys = {
    ArrowLeft: false,
    ArrowRight: false,
    Space: false
};

document.addEventListener('keydown', (e) => {
    if (e.code === 'ArrowLeft') keys.ArrowLeft = true;
    if (e.code === 'ArrowRight') keys.ArrowRight = true;
    if (e.code === 'Space') {
        keys.Space = true;
        if (gameState === 'playing' && player.cooldown <= 0) {
            player.shoot();
        } else if (gameState !== 'playing') {
            resetGame();
        }
    }
});

document.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowLeft') keys.ArrowLeft = false;
    if (e.code === 'ArrowRight') keys.ArrowRight = false;
    if (e.code === 'Space') keys.Space = false;
});

// Player
const player = {
    x: canvas.width / 2 - 25,
    y: canvas.height - 50,
    width: 50,
    height: 30,
    speed: 5,
    color: '#33ff33',
    cooldown: 0,
    maxCooldown: 20, // Frames between shots
    shield: false,

    draw() {
        if (this.shield) {
            ctx.strokeStyle = '#ff33ff';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(this.x + this.width / 2, this.y + this.height / 2, 30, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.fillStyle = this.color;
        // Base
        ctx.fillRect(this.x, this.y + 10, this.width, this.height - 10);
        // Turret
        ctx.fillRect(this.x + 20, this.y, 10, 10);
    },

    update() {
        if (keys.ArrowLeft && this.x > 0) {
            this.x -= this.speed;
        }
        if (keys.ArrowRight && this.x < canvas.width - this.width) {
            this.x += this.speed;
        }
        if (this.cooldown > 0) {
            this.cooldown--;
        }
    },

    shoot() {
        projectiles.push(new Projectile(this.x + this.width / 2 - 2, this.y, -7, '#33ff33'));
        this.cooldown = this.maxCooldown;
    }
};

// Projectiles
class Projectile {
    constructor(x, y, velocity, color) {
        this.x = x;
        this.y = y;
        this.width = 4;
        this.height = 15;
        this.velocity = velocity;
        this.color = color;
        this.markedForDeletion = false;
    }

    draw() {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
    }

    update() {
        this.y += this.velocity;
        if (this.y < 0 || this.y > canvas.height) {
            this.markedForDeletion = true;
        }
    }
}

let projectiles = [];
let invaderProjectiles = [];
let items = [];

// Items
class Item {
    constructor(x, y, type) {
        this.x = x;
        this.y = y;
        this.width = 15;
        this.height = 15;
        this.type = type; // 'score' or 'rapid'
        this.velocity = 3;
        this.markedForDeletion = false;
    }

    draw() {
        let color = '#ffff33'; // score
        let text = 'S';
        if (this.type === 'rapid') {
            color = '#33ffff';
            text = 'R';
        } else if (this.type === 'shield') {
            color = '#ff33ff';
            text = 'G';
        }

        ctx.fillStyle = color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        ctx.fillStyle = '#000';
        ctx.font = '10px "Press Start 2P"';
        ctx.fillText(text, this.x + 3, this.y + 12);
    }

    update() {
        this.y += this.velocity;
        if (this.y > canvas.height) {
            this.markedForDeletion = true;
        }
    }
}

// Invaders
class Invader {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 40;
        this.height = 30;
        this.color = '#fff';
        this.markedForDeletion = false;
    }

    draw() {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.width, this.height);
        
        // Simple alien face details
        ctx.fillStyle = '#000';
        ctx.fillRect(this.x + 8, this.y + 8, 8, 8); // Left eye
        ctx.fillRect(this.x + 24, this.y + 8, 8, 8); // Right eye
    }

    shoot() {
        invaderProjectiles.push(new Projectile(this.x + this.width / 2 - 2, this.y + this.height, 5, '#ff3333'));
    }
}

let invaders = [];
let invaderDirection = 1; // 1 for right, -1 for left
let invaderSpeed = 1;
let invaderDropDistance = 30;

function initInvaders() {
    invaders = [];
    const rows = 5;
    const cols = 10;
    const padding = 15;
    const startX = 50;
    const startY = 50;

    for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
            let x = startX + c * (40 + padding);
            let y = startY + r * (30 + padding);
            invaders.push(new Invader(x, y));
        }
    }
}

function updateInvaders() {
    let hitEdge = false;
    
    // Move logic
    invaders.forEach(invader => {
        invader.x += invaderSpeed * invaderDirection;
        if (invader.x <= 0 || invader.x + invader.width >= canvas.width) {
            hitEdge = true;
        }
    });

    if (hitEdge) {
        invaderDirection *= -1;
        invaders.forEach(invader => {
            invader.y += invaderDropDistance;
            // Check if invaders reached player level
            if (invader.y + invader.height >= player.y) {
                gameState = 'gameover';
            }
        });
        invaderSpeed += 0.2; // Increase speed slightly when dropping
    }

    // Shooting logic
    if (Math.random() < 0.02 && invaders.length > 0) {
        // Pick a random invader
        const randomInvader = invaders[Math.floor(Math.random() * invaders.length)];
        randomInvader.shoot();
    }
}

// Collision Detection
function checkCollisions() {
    // Player projectiles hitting invaders
    projectiles.forEach(proj => {
        invaders.forEach(invader => {
            if (
                proj.x < invader.x + invader.width &&
                proj.x + proj.width > invader.x &&
                proj.y < invader.y + invader.height &&
                proj.y + proj.height > invader.y
            ) {
                proj.markedForDeletion = true;
                invader.markedForDeletion = true;
                score += 100;
                scoreElement.innerText = score;
                
                // Item drop chance (10%)
                if (Math.random() < 0.1) {
                    const r = Math.random();
                    let type = 'score';
                    if (r > 0.66) type = 'rapid';
                    else if (r > 0.33) type = 'shield';
                    items.push(new Item(invader.x + invader.width / 2, invader.y, type));
                }
            }
        });
    });

    // Invader projectiles hitting player
    invaderProjectiles.forEach(proj => {
        if (
            proj.x < player.x + player.width &&
            proj.x + proj.width > player.x &&
            proj.y < player.y + player.height &&
            proj.y + proj.height > player.y
        ) {
            if (player.shield) {
                player.shield = false;
                proj.markedForDeletion = true;
            } else {
                gameState = 'gameover';
            }
        }
    });

    // Items hitting player
    items.forEach(item => {
        if (
            item.x < player.x + player.width &&
            item.x + item.width > player.x &&
            item.y < player.y + player.height &&
            item.y + item.height > player.y
        ) {
            item.markedForDeletion = true;
            if (item.type === 'score') {
                score += 500; // Bonus score
                scoreElement.innerText = score;
            } else if (item.type === 'rapid') {
                player.maxCooldown = 8; // Faster shooting
                setTimeout(() => { player.maxCooldown = 20; }, 5000); // Reset after 5s
            } else if (item.type === 'shield') {
                player.shield = true;
            }
        }
    });
}

function cleanup() {
    projectiles = projectiles.filter(p => !p.markedForDeletion);
    invaders = invaders.filter(i => !i.markedForDeletion);
    invaderProjectiles = invaderProjectiles.filter(p => !p.markedForDeletion);
    items = items.filter(i => !i.markedForDeletion);
}

function resetGame() {
    if (gameState === 'gameover') {
        score = 0;
        stage = 1;
    } else if (gameState === 'win') {
        stage++;
    }
    scoreElement.innerText = score;
    stageElement.innerText = stage;
    player.x = canvas.width / 2 - 25;
    player.maxCooldown = 20;
    player.shield = false;
    projectiles = [];
    invaderProjectiles = [];
    items = [];
    invaderSpeed = 1 + (stage - 1) * 0.5;
    invaderDirection = 1;
    initInvaders();
    gameState = 'playing';
    overlay.classList.add('hidden');
    gameLoop();
}

function draw() {
    // Clear canvas
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (gameState === 'playing') {
        player.draw();
        projectiles.forEach(p => p.draw());
        invaderProjectiles.forEach(p => p.draw());
        invaders.forEach(i => i.draw());
        items.forEach(i => i.draw());
    }
}

function update() {
    if (gameState === 'playing') {
        player.update();
        projectiles.forEach(p => p.update());
        invaderProjectiles.forEach(p => p.update());
        items.forEach(i => i.update());
        updateInvaders();
        checkCollisions();
        cleanup();

        if (invaders.length === 0) {
            gameState = 'win';
        }
    }
}

function gameLoop() {
    if (gameState === 'playing') {
        update();
        draw();
        animationId = requestAnimationFrame(gameLoop);
    } else {
        cancelAnimationFrame(animationId);
        overlay.classList.remove('hidden');
        if (gameState === 'gameover') {
            overlayTitle.innerText = 'GAME OVER';
            overlayTitle.style.color = '#ff3333';
        } else if (gameState === 'win') {
            overlayTitle.innerText = 'YOU WIN!';
            overlayTitle.style.color = '#33ff33';
        }
    }
}

// Start game
initInvaders();
gameLoop();
