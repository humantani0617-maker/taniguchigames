const COLS = 10;
const ROWS = 20;
const BLOCK_SIZE = 24; // 240px / 10

// Colors matching CSS variables
const COLORS = [
    null,
    '#00f0f0', // I - Cyan
    '#0000f0', // J - Blue
    '#f0a000', // L - Orange
    '#f0f000', // O - Yellow
    '#00f000', // S - Green
    '#a000f0', // T - Purple
    '#f00000', // Z - Red
    '#888888'  // Garbage - Gray
];

const SHAPES = [
    [],
    [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]], // I
    [[2, 0, 0], [2, 2, 2], [0, 0, 0]], // J
    [[0, 0, 3], [3, 3, 3], [0, 0, 0]], // L
    [[4, 4], [4, 4]], // O
    [[0, 5, 5], [5, 5, 0], [0, 0, 0]], // S
    [[0, 6, 0], [6, 6, 6], [0, 0, 0]], // T
    [[7, 7, 0], [0, 7, 7], [0, 0, 0]]  // Z
];

function drawBlock(context, x, y, colorId, isGhost = false, blockSize = BLOCK_SIZE) {
    if (colorId === 0 || !colorId) return;
    
    const color = COLORS[colorId];
    const px = x * blockSize;
    const py = y * blockSize;
    
    if (isGhost) {
        context.fillStyle = 'rgba(255, 255, 255, 0.1)';
        context.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        context.lineWidth = 1;
        context.fillRect(px, py, blockSize, blockSize);
        context.strokeRect(px, py, blockSize, blockSize);
    } else {
        context.fillStyle = color;
        context.shadowBlur = 5;
        context.shadowColor = color;
        context.fillRect(px + 1, py + 1, blockSize - 2, blockSize - 2);
        context.shadowBlur = 0;
        context.fillStyle = 'rgba(255, 255, 255, 0.3)';
        context.fillRect(px + 2, py + 2, blockSize - 4, blockSize / 3);
        
        if (colorId === 8) { // Garbage detail
            context.fillStyle = 'rgba(0,0,0,0.3)';
            context.fillRect(px + blockSize/4, py + blockSize/4, blockSize/2, blockSize/2);
        }
    }
}

// Utility: deep copy matrix
function copyMatrix(m) {
    return m.map(row => [...row]);
}

class TetrisGame {
    constructor(prefix, isAI = false) {
        this.prefix = prefix;
        this.isAI = isAI;
        
        this.canvas = document.getElementById(`${prefix}-canvas`);
        this.ctx = this.canvas.getContext('2d');
        this.nextCtx = document.getElementById(`${prefix}-next`).getContext('2d');
        this.holdCtx = document.getElementById(`${prefix}-hold`).getContext('2d');
        this.scoreEl = document.getElementById(`${prefix}-score`);
        this.linesEl = document.getElementById(`${prefix}-lines`);
        this.garbageEl = document.getElementById(`${prefix}-garbage`);
        this.gameOverEl = document.getElementById(`${prefix}-game-over`);
        this.winEl = document.getElementById(`${prefix}-win`);
        
        this.reset();
    }
    
    reset() {
        this.board = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
        this.score = 0;
        this.lines = 0;
        this.piece = null;
        this.nextPiece = this.createPiece();
        this.holdPiece = null;
        this.canHold = true;
        this.isGameOver = false;
        
        this.dropCounter = 0;
        this.dropInterval = 1000;
        
        this.garbageQueue = 0;
        
        // AI specific
        this.aiTarget = null; // {x, rotations}
        this.aiMoveDelay = 0;
        this.aiSpeed = 100; // MS between AI moves
        
        this.gameOverEl.classList.add('hidden');
        this.winEl.classList.add('hidden');
        this.updateScore();
        this.spawnPiece();
    }
    
    createPiece() {
        const typeId = Math.floor(Math.random() * 7) + 1;
        return {
            type: typeId,
            shape: copyMatrix(SHAPES[typeId]),
            x: Math.floor(COLS / 2) - Math.floor(SHAPES[typeId][0].length / 2),
            y: 0
        };
    }
    
    spawnPiece() {
        this.piece = this.nextPiece;
        this.nextPiece = this.createPiece();
        this.canHold = true;
        
        this.drawMiniPiece(this.nextCtx, this.nextPiece);
        
        if (this.collide(this.piece.x, this.piece.y, this.piece.shape)) {
            this.isGameOver = true;
            this.gameOverEl.classList.remove('hidden');
            if(gameManager) gameManager.checkWinCondition(this);
            return;
        }
        
        if (this.isAI) {
            this.calculateAIMove();
        }
    }
    
    drawMiniPiece(ctx, p) {
        ctx.clearRect(0, 0, 90, 90);
        if (!p) return;
        const bs = 20; // smaller block size for mini
        const offsetX = (4 - p.shape[0].length) / 2;
        const offsetY = (4 - p.shape.length) / 2;
        
        p.shape.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value) drawBlock(ctx, offsetX + x, offsetY + y, p.type, false, bs);
            });
        });
    }
    
    draw() {
        this.ctx.fillStyle = 'rgba(10, 10, 20, 1)';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        this.ctx.lineWidth = 1;
        for (let i = 0; i <= COLS; i++) {
            this.ctx.beginPath(); this.ctx.moveTo(i * BLOCK_SIZE, 0); this.ctx.lineTo(i * BLOCK_SIZE, this.canvas.height); this.ctx.stroke();
        }
        for (let j = 0; j <= ROWS; j++) {
            this.ctx.beginPath(); this.ctx.moveTo(0, j * BLOCK_SIZE); this.ctx.lineTo(this.canvas.width, j * BLOCK_SIZE); this.ctx.stroke();
        }
        
        for (let r = 0; r < ROWS; r++) {
            for (let c = 0; c < COLS; c++) {
                if (this.board[r][c]) {
                    drawBlock(this.ctx, c, r, this.board[r][c]);
                }
            }
        }
        
        if (this.piece && !this.isGameOver) {
            let ghostY = this.piece.y;
            while (!this.collide(this.piece.x, ghostY + 1, this.piece.shape)) ghostY++;
            
            this.piece.shape.forEach((row, y) => {
                row.forEach((value, x) => {
                    if (value) {
                        drawBlock(this.ctx, this.piece.x + x, ghostY + y, this.piece.type, true);
                        drawBlock(this.ctx, this.piece.x + x, this.piece.y + y, this.piece.type);
                    }
                });
            });
        }
    }
    
    collide(x, y, shape, b = this.board) {
        for (let r = 0; r < shape.length; r++) {
            for (let c = 0; c < shape[r].length; c++) {
                if (shape[r][c]) {
                    let nx = x + c;
                    let ny = y + r;
                    if (nx < 0 || nx >= COLS || ny >= ROWS || (ny >= 0 && b[ny][nx])) return true;
                }
            }
        }
        return false;
    }
    
    merge() {
        this.piece.shape.forEach((row, y) => {
            row.forEach((value, x) => {
                if (value && this.piece.y + y >= 0) {
                    this.board[this.piece.y + y][this.piece.x + x] = this.piece.type;
                }
            });
        });
    }
    
    rotate(dir) {
        const shape = copyMatrix(this.piece.shape);
        for (let y = 0; y < shape.length; y++) {
            for (let x = 0; x < y; x++) {
                [shape[x][y], shape[y][x]] = [shape[y][x], shape[x][y]];
            }
        }
        if (dir > 0) shape.forEach(row => row.reverse());
        else shape.reverse();
        
        const pos = this.piece.x;
        let offset = 1;
        const origShape = this.piece.shape;
        this.piece.shape = shape;
        
        while (this.collide(this.piece.x, this.piece.y, this.piece.shape)) {
            this.piece.x += offset;
            offset = -(offset + (offset > 0 ? 1 : -1));
            if (offset > shape[0].length) {
                this.piece.shape = origShape;
                this.piece.x = pos;
                return false;
            }
        }
        return true;
    }
    
    move(dir) {
        if (!this.collide(this.piece.x + dir, this.piece.y, this.piece.shape)) {
            this.piece.x += dir;
            return true;
        }
        return false;
    }
    
    drop() {
        if (!this.collide(this.piece.x, this.piece.y + 1, this.piece.shape)) {
            this.piece.y++;
        } else {
            this.lock();
        }
        this.dropCounter = 0;
    }
    
    hardDrop() {
        while (!this.collide(this.piece.x, this.piece.y + 1, this.piece.shape)) {
            this.piece.y++;
            this.score += 2;
        }
        this.lock();
    }
    
    lock() {
        this.merge();
        this.clearLines();
        this.addGarbage();
        this.spawnPiece();
    }
    
    hold() {
        if (!this.canHold) return;
        if (this.holdPiece) {
            const temp = { type: this.piece.type, shape: copyMatrix(SHAPES[this.piece.type]) };
            this.piece = {
                type: this.holdPiece.type,
                shape: copyMatrix(this.holdPiece.shape),
                x: Math.floor(COLS / 2) - Math.floor(this.holdPiece.shape[0].length / 2),
                y: 0
            };
            this.holdPiece = temp;
        } else {
            this.holdPiece = { type: this.piece.type, shape: copyMatrix(SHAPES[this.piece.type]) };
            this.spawnPiece();
        }
        this.canHold = false;
        this.drawMiniPiece(this.holdCtx, this.holdPiece);
        if (this.isAI) this.calculateAIMove();
    }
    
    clearLines() {
        let cleared = 0;
        outer: for (let y = ROWS - 1; y >= 0; y--) {
            for (let x = 0; x < COLS; x++) {
                if (!this.board[y][x]) continue outer;
            }
            const row = this.board.splice(y, 1)[0].fill(0);
            this.board.unshift(row);
            y++;
            cleared++;
        }
        
        if (cleared > 0) {
            this.lines += cleared;
            this.score += [0, 100, 300, 500, 800][cleared];
            this.updateScore();
            
            // Visual effect
            this.canvas.parentElement.style.boxShadow = `0 0 50px ${COLORS[1]}`;
            setTimeout(() => {
                this.canvas.parentElement.style.boxShadow = '';
            }, 200);
            
            // Send garbage to opponent
            if (cleared > 1 && gameManager) {
                const garbage = cleared === 4 ? 4 : cleared - 1; // Tetris sends 4, else lines-1
                gameManager.sendGarbage(this, garbage);
            }
        }
    }
    
    addGarbage() {
        if (this.garbageQueue <= 0) return;
        
        for (let i = 0; i < this.garbageQueue; i++) {
            this.board.shift();
            const hole = Math.floor(Math.random() * COLS);
            const newRow = Array(COLS).fill(8);
            newRow[hole] = 0;
            this.board.push(newRow);
        }
        this.garbageQueue = 0;
    }
    
    updateScore() {
        this.scoreEl.innerText = this.score;
        this.linesEl.innerText = this.lines;
        if(this.garbageEl) this.garbageEl.innerText = this.garbageQueue;
    }
    
    // --- AI Logic ---
    calculateAIMove() {
        const level = parseInt(document.getElementById('ai-level').value);
        
        // Setup AI parameters based on level
        let weights;
        switch(level) {
            case 1: weights = { height: -1, holes: 0, bumpiness: 0, clear: 0 }; this.aiSpeed = 600; break;
            case 2: weights = { height: -1, holes: -1, bumpiness: 0, clear: 1 }; this.aiSpeed = 400; break;
            case 3: weights = { height: -0.51, holes: -0.35, bumpiness: -0.18, clear: 0.76 }; this.aiSpeed = 250; break;
            case 4: weights = { height: -0.51, holes: -0.35, bumpiness: -0.18, clear: 0.76 }; this.aiSpeed = 80; break;
            case 5: weights = { height: -0.51, holes: -0.35, bumpiness: -0.18, clear: 0.76 }; this.aiSpeed = 20; break;
        }
        
        let bestScore = -Infinity;
        let bestMove = null;
        
        // Try all rotations and x positions
        let simPiece = { shape: copyMatrix(this.piece.shape), x: 0, y: 0 };
        for (let rot = 0; rot < 4; rot++) {
            const width = simPiece.shape[0].length;
            for (let x = -2; x < COLS + 2; x++) {
                simPiece.x = x;
                simPiece.y = 0;
                
                if (this.collide(simPiece.x, simPiece.y, simPiece.shape)) continue;
                
                // Drop to bottom
                let ghostY = 0;
                while (!this.collide(simPiece.x, ghostY + 1, simPiece.shape)) ghostY++;
                
                // Simulate board
                const tempBoard = copyMatrix(this.board);
                simPiece.shape.forEach((row, r) => {
                    row.forEach((val, c) => {
                        if (val && ghostY + r >= 0) tempBoard[ghostY + r][simPiece.x + c] = this.piece.type;
                    });
                });
                
                const evalScore = this.evaluateBoard(tempBoard, weights);
                
                // Randomness for lower levels to make mistakes
                const fuzz = level < 3 ? (Math.random() * 2 - 1) : 0;
                
                if (evalScore + fuzz > bestScore) {
                    bestScore = evalScore + fuzz;
                    bestMove = { x: x, rotations: rot };
                }
            }
            // Rotate piece for next check
            const newShape = copyMatrix(simPiece.shape);
            for (let y = 0; y < newShape.length; y++) {
                for (let x = 0; x < y; x++) {
                    [newShape[x][y], newShape[y][x]] = [newShape[y][x], newShape[x][y]];
                }
            }
            newShape.forEach(row => row.reverse());
            simPiece.shape = newShape;
        }
        
        this.aiTarget = bestMove || { x: this.piece.x, rotations: 0 };
    }
    
    evaluateBoard(b, w) {
        let height = 0;
        let holes = 0;
        let bumpiness = 0;
        let cleared = 0;
        
        let heights = Array(COLS).fill(0);
        
        // Find cleared lines
        for(let r=0; r<ROWS; r++){
            let full = true;
            for(let c=0; c<COLS; c++){
                if(!b[r][c]) full = false;
            }
            if(full) cleared++;
        }
        
        // Calculate heights and holes
        for (let c = 0; c < COLS; c++) {
            let blockFound = false;
            for (let r = 0; r < ROWS; r++) {
                if (b[r][c] && !blockFound) {
                    heights[c] = ROWS - r;
                    height += heights[c];
                    blockFound = true;
                } else if (!b[r][c] && blockFound) {
                    holes++;
                }
            }
        }
        
        // Calculate bumpiness
        for (let c = 0; c < COLS - 1; c++) {
            bumpiness += Math.abs(heights[c] - heights[c + 1]);
        }
        
        return (height * w.height) + (holes * w.holes) + (bumpiness * w.bumpiness) + (cleared * w.clear);
    }
    
    updateAI(dt) {
        if (!this.aiTarget || this.isGameOver) return;
        
        this.aiMoveDelay += dt;
        if (this.aiMoveDelay > this.aiSpeed) {
            this.aiMoveDelay = 0;
            
            if (this.aiTarget.rotations > 0) {
                this.rotate(1);
                this.aiTarget.rotations--;
            } else if (this.piece.x < this.aiTarget.x) {
                this.move(1);
            } else if (this.piece.x > this.aiTarget.x) {
                this.move(-1);
            } else {
                this.hardDrop();
            }
        }
    }
    
    update(dt) {
        if (this.isGameOver) return;
        
        if (this.isAI) {
            this.updateAI(dt);
        } else {
            this.dropCounter += dt;
            if (this.dropCounter > this.dropInterval) {
                this.drop();
            }
        }
    }
}

// Global Game Manager
const gameManager = {
    p1: null,
    p2: null,
    isPaused: false,
    lastTime: 0,
    animId: null,
    
    init() {
        this.p1 = new TetrisGame('p1', false);
        this.p2 = new TetrisGame('p2', true); // CPU
    },
    
    start() {
        this.p1.reset();
        this.p2.reset();
        this.isPaused = false;
        document.getElementById('global-pause').classList.add('hidden');
        document.getElementById('start-btn').innerText = 'RESTART';
        document.getElementById('resume-btn').classList.remove('hidden');
        
        cancelAnimationFrame(this.animId);
        this.lastTime = performance.now();
        this.loop(this.lastTime);
    },
    
    togglePause() {
        if (this.p1.isGameOver || this.p2.isGameOver) return;
        this.isPaused = !this.isPaused;
        const overlay = document.getElementById('global-pause');
        if (this.isPaused) {
            cancelAnimationFrame(this.animId);
            overlay.classList.remove('hidden');
        } else {
            overlay.classList.add('hidden');
            this.lastTime = performance.now();
            this.loop(this.lastTime);
        }
    },
    
    loop(time) {
        if (this.isPaused) return;
        const dt = time - this.lastTime;
        this.lastTime = time;
        
        this.p1.update(dt);
        this.p2.update(dt);
        
        this.p1.draw();
        this.p2.draw();
        
        if (!this.p1.isGameOver && !this.p2.isGameOver) {
            this.animId = requestAnimationFrame((t) => this.loop(t));
        }
    },
    
    sendGarbage(sender, lines) {
        const receiver = sender === this.p1 ? this.p2 : this.p1;
        receiver.garbageQueue += lines;
        receiver.updateScore();
    },
    
    checkWinCondition(loser) {
        const winner = loser === this.p1 ? this.p2 : this.p1;
        if (!winner.isGameOver) {
            winner.isGameOver = true;
            winner.winEl.classList.remove('hidden');
        }
    }
};

// Initialization
gameManager.init();

document.getElementById('start-btn').addEventListener('click', (e) => {
    e.target.blur();
    gameManager.start();
});

document.getElementById('resume-btn').addEventListener('click', (e) => {
    e.target.blur();
    gameManager.togglePause();
});

// Player Controls
document.addEventListener('keydown', event => {
    if (gameManager.p1.isGameOver) return;
    
    const gameKeys = ['ArrowLeft', 'ArrowRight', 'ArrowDown', 'ArrowUp', 'Space', 'ShiftLeft', 'ShiftRight', 'KeyP'];
    if (gameKeys.includes(event.code)) {
        event.preventDefault();
    }
    
    // Allow unpausing with P key even when paused
    if (event.code === 'KeyP') {
        gameManager.togglePause();
        return;
    }
    
    if (gameManager.isPaused) return;
    
    switch (event.code) {
        case 'ArrowLeft': gameManager.p1.move(-1); break;
        case 'ArrowRight': gameManager.p1.move(1); break;
        case 'ArrowDown': gameManager.p1.drop(); gameManager.p1.score++; gameManager.p1.updateScore(); break;
        case 'ArrowUp': gameManager.p1.rotate(1); break;
        case 'Space': gameManager.p1.hardDrop(); break;
        case 'ShiftLeft':
        case 'ShiftRight': gameManager.p1.hold(); break;
    }
});
