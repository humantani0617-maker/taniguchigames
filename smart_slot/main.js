document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const maxBetBtn = document.getElementById('maxBetBtn');
    const leverBtn = document.getElementById('leverBtn');
    const stopButtons = [
        document.getElementById('stop1'),
        document.getElementById('stop2'),
        document.getElementById('stop3')
    ];
    
    const creditDisplay = document.getElementById('creditDisplay');
    const payDisplay = document.getElementById('payDisplay');
    const screenContent = document.querySelector('.screen-content');
    
    const stateDisplay = document.getElementById('stateDisplay');
    const gameCountDisplay = document.getElementById('gameCountDisplay');
    const naviDisplay = document.getElementById('naviDisplay');
    
    // Symbols Definition
    // 0: Red 7, 1: Blue 7, 2: Bell(Mikael), 3: Replay, 4: Watermelon, 5: Cherry, 6: BAR
    const SYMBOL_TYPES = {
        0: { class: 'sym-red7', html: '7' },
        1: { class: 'sym-blue7', html: '7' },
        2: { class: 'sym-bell', html: '' },
        3: { class: 'sym-replay', html: '' },
        4: { class: 'sym-watermelon', html: '' },
        5: { class: 'sym-cherry', html: '' },
        6: { class: 'sym-bar', html: 'BAR' }
    };

    // Reel Strips (21 symbols)
    const REEL_STRIPS = [
        [3, 2, 4, 3, 2, 6, 3, 2, 5, 3, 2, 0, 3, 2, 4, 3, 2, 6, 3, 2, 1],
        [2, 3, 5, 2, 3, 4, 2, 3, 6, 2, 3, 1, 2, 3, 5, 2, 3, 4, 2, 3, 0],
        [3, 2, 4, 3, 2, 6, 3, 2, 5, 3, 2, 0, 3, 2, 4, 3, 2, 6, 3, 2, 1]
    ];

    const SYMBOL_HEIGHT = 100;
    const REEL_HEIGHT = REEL_STRIPS[0].length * SYMBOL_HEIGHT;

    // System States
    const STATES = {
        NORMAL: 'NORMAL',
        CZ: 'DRAGON FIGHT',
        AT: 'TEAM FIGHT'
    };

    const FLAGS = {
        MISS: 'MISS',
        REPLAY: 'REPLAY',
        BELL: 'BELL',
        RARE: 'RARE',
        BONUS: 'BONUS'
    };

    // State Variables
    let credits = 100;
    let bet = 0;
    let isSpinning = false;
    let reelsSpinning = [false, false, false];
    let reelPositions = [0, 0, 0];
    let reelSpeeds = [0, 0, 0];
    let animationFrames = [];
    
    let currentState = STATES.NORMAL;
    let totalGames = 0;
    let czGames = 0;
    let atGames = 0;
    let totalWin = 0; // AT中の獲得枚数

    let currentFlag = FLAGS.MISS;
    let currentNaviOrder = []; // [0, 1, 2] means Left -> Center -> Right
    let stopOrder = []; // User's actual stop order
    
    // Initialize Reels
    function initReels() {
        REEL_STRIPS.forEach((strip, reelIndex) => {
            const stripContainer = document.getElementById(`strip${reelIndex + 1}`);
            stripContainer.innerHTML = '';
            for (let i = 0; i < 3; i++) {
                strip.forEach(symbolCode => {
                    const symDef = SYMBOL_TYPES[symbolCode];
                    const div = document.createElement('div');
                    div.className = `symbol ${symDef.class}`;
                    div.innerHTML = symDef.html;
                    stripContainer.appendChild(div);
                });
            }
            reelPositions[reelIndex] = REEL_HEIGHT; 
            stripContainer.style.transform = `translateY(-${reelPositions[reelIndex]}px)`;
        });
        updateSystemUI();
    }
    
    // Update displays
    function updateDisplay() {
        creditDisplay.textContent = credits.toString().padStart(2, '0');
    }

    function updateSystemUI() {
        stateDisplay.textContent = currentState;
        stateDisplay.className = 'info-box state-box';
        
        if (currentState === STATES.CZ) {
            stateDisplay.classList.add('state-cz');
            gameCountDisplay.textContent = czGames;
        } else if (currentState === STATES.AT) {
            stateDisplay.classList.add('state-at');
            gameCountDisplay.textContent = atGames;
        } else {
            gameCountDisplay.textContent = totalGames;
        }
    }

    function drawInternalFlag() {
        const rand = Math.random();
        
        if (currentState === STATES.AT) {
            // High probability of ordered bell in AT
            if (rand < 0.7) {
                currentFlag = FLAGS.BELL;
                // Generate random order [0, 1, 2] shuffled
                currentNaviOrder = [0, 1, 2].sort(() => Math.random() - 0.5);
            } else if (rand < 0.8) {
                currentFlag = FLAGS.REPLAY;
            } else if (rand < 0.95) {
                currentFlag = FLAGS.RARE;
            } else {
                currentFlag = FLAGS.BONUS;
            }
        } else {
            // Normal / CZ probabilities
            if (rand < 0.1) {
                currentFlag = FLAGS.BELL;
                currentNaviOrder = [0, 1, 2].sort(() => Math.random() - 0.5);
            } else if (rand < 0.25) {
                currentFlag = FLAGS.REPLAY;
            } else if (rand < 0.35) {
                currentFlag = FLAGS.RARE; // Chance eye/potion
            } else if (rand < 0.37) {
                currentFlag = FLAGS.BONUS;
            } else {
                currentFlag = FLAGS.MISS;
            }
        }
    }

    function updateNaviDisplay(step = 0) {
        naviDisplay.innerHTML = '';
        if (currentState !== STATES.AT || currentFlag !== FLAGS.BELL) return;

        // Display 3 large numbers. Highlight the current target.
        // currentNaviOrder is something like [1, 0, 2]
        // step is 0, 1, or 2 (which button in the order the user is on)
        
        const displayOrder = []; // Values to show in Left, Center, Right slots
        currentNaviOrder.forEach((reelIdx, orderIdx) => {
            displayOrder[reelIdx] = orderIdx + 1; // 1-based order
        });

        displayOrder.forEach((num, reelIdx) => {
            const div = document.createElement('div');
            div.className = 'navi-num';
            div.textContent = num;
            
            // Check if this reel is the one the user should stop next
            if (currentNaviOrder[step] === reelIdx) {
                div.classList.add('active');
            }
            // Hide if already stopped
            if (!reelsSpinning[reelIdx]) {
                div.style.visibility = 'hidden';
            }
            
            naviDisplay.appendChild(div);
        });
    }
    
    // Insert Medal / MAX BET
    maxBetBtn.addEventListener('click', () => {
        if (isSpinning) return;
        
        if (credits >= 3) {
            credits -= 3;
            bet = 3;
            updateDisplay();
            payDisplay.textContent = '0';
            
            screenContent.innerHTML = `
                <h1 style="color: #fff; text-shadow: 0 0 20px #fff;">READY</h1>
                <p class="subtitle" style="color: var(--neon-blue);">PULL LEVER TO SPIN</p>
            `;
            
            maxBetBtn.style.transform = 'translateY(3px)';
            maxBetBtn.style.boxShadow = '0 0 0 #111';
            setTimeout(() => {
                maxBetBtn.style.transform = '';
                maxBetBtn.style.boxShadow = '';
            }, 100);
        }
    });
    
    // Spin Lever
    leverBtn.addEventListener('click', () => {
        if (isSpinning || bet === 0) return;
        
        isSpinning = true;
        reelsSpinning = [true, true, true];
        stopOrder = [];
        stopButtons.forEach(btn => btn.disabled = false);
        
        // Game Logic update
        if (currentState === STATES.NORMAL) totalGames++;
        else if (currentState === STATES.CZ) czGames--;
        else if (currentState === STATES.AT) atGames--;
        
        drawInternalFlag();
        updateSystemUI();
        updateNaviDisplay(0);
        
        screenContent.innerHTML = `
            <h1 style="color: var(--neon-blue); text-shadow: 0 0 20px var(--neon-blue);">FIGHTING...</h1>
            <p class="subtitle" style="animation: none;">PUSH STOP BUTTONS</p>
        `;
        
        REEL_STRIPS.forEach((_, i) => {
            reelSpeeds[i] = 40 + Math.random() * 5;
            animateReel(i);
        });
    });
    
    function animateReel(reelIndex) {
        if (!reelsSpinning[reelIndex]) return;
        reelPositions[reelIndex] -= reelSpeeds[reelIndex];
        if (reelPositions[reelIndex] <= 0) reelPositions[reelIndex] += REEL_HEIGHT;
        const stripContainer = document.getElementById(`strip${reelIndex + 1}`);
        stripContainer.style.transform = `translateY(-${reelPositions[reelIndex]}px)`;
        animationFrames[reelIndex] = requestAnimationFrame(() => animateReel(reelIndex));
    }

    function getStopPosition(reelIndex) {
        const strip = REEL_STRIPS[reelIndex];
        const currentPos = reelPositions[reelIndex];
        const currentIndex = Math.round(currentPos / SYMBOL_HEIGHT);
        
        let targetSymbol = -1;
        let forceWin = false;

        if (currentFlag === FLAGS.BELL) {
            // Check if current stop is in correct order
            const isCorrectOrder = stopOrder[stopOrder.length - 1] === currentNaviOrder[stopOrder.length - 1];
            if (isCorrectOrder) {
                targetSymbol = 2; // Bell
                forceWin = true;
            }
        } else if (currentFlag === FLAGS.REPLAY) {
            targetSymbol = 3;
            forceWin = true;
        } else if (currentFlag === FLAGS.RARE) {
            // Pick a rare symbol present in this strip
            targetSymbol = strip.find(s => s === 4 || s === 5 || s === 6);
            forceWin = true;
        } else if (currentFlag === FLAGS.BONUS) {
            targetSymbol = strip.find(s => s === 0 || s === 1);
            forceWin = true;
        }

        if (forceWin && targetSymbol !== -1) {
            // Search ahead (up to 5 symbols) for the target
            for (let i = 0; i < 5; i++) {
                const searchIdx = (currentIndex + i + 1) % strip.length; // +1 to ensure it's "stopping"
                if (strip[searchIdx] === targetSymbol) {
                    // We found it. We want this symbol to be on a payline.
                    // Let's target it for the middle row (midIndex = offsetIndex + 1)
                    // midIndex = searchIdx -> offsetIndex = searchIdx - 1
                    return ((searchIdx - 1 + strip.length) % strip.length) * SYMBOL_HEIGHT;
                }
            }
        }

        // Default or avoid
        let nearestPos = Math.round(currentPos / SYMBOL_HEIGHT) * SYMBOL_HEIGHT;
        // Avoidance: if we are NOT supposed to win but nearest stop results in win, nudge it
        // (Simplified: just snap to nearest for now, true avoidance requires line checking during stop)
        return nearestPos;
    }
    
    // Stop Buttons
    stopButtons.forEach((btn, index) => {
        btn.addEventListener('click', () => {
            if (!reelsSpinning[index]) return;
            
            stopOrder.push(index);
            reelsSpinning[index] = false;
            btn.disabled = true;
            cancelAnimationFrame(animationFrames[index]);
            
            reelPositions[index] = getStopPosition(index);
            
            const stripContainer = document.getElementById(`strip${index + 1}`);
            stripContainer.style.transform = `translateY(-${reelPositions[index]}px)`;
            
            updateNaviDisplay(stopOrder.length);
            
            if (!reelsSpinning.includes(true)) handleAllStopped();
        });
    });
    
    function handleAllStopped() {
        isSpinning = false;
        bet = 0;
        naviDisplay.innerHTML = ''; // Clear navi
        
        // Win Evaluation Logic
        let stoppedMatrix = [
            [-1, -1, -1],
            [-1, -1, -1],
            [-1, -1, -1]
        ];
        
        for (let i = 0; i < 3; i++) {
            let offsetIndex = Math.round(reelPositions[i] / SYMBOL_HEIGHT);
            let strip = REEL_STRIPS[i];
            stoppedMatrix[0][i] = strip[offsetIndex % strip.length];
            stoppedMatrix[1][i] = strip[(offsetIndex + 1) % strip.length];
            stoppedMatrix[2][i] = strip[(offsetIndex + 2) % strip.length];
        }
        
        const lines = [
            [stoppedMatrix[1][0], stoppedMatrix[1][1], stoppedMatrix[1][2]], // Center
            [stoppedMatrix[0][0], stoppedMatrix[0][1], stoppedMatrix[0][2]], // Top
            [stoppedMatrix[2][0], stoppedMatrix[2][1], stoppedMatrix[2][2]], // Bottom
            [stoppedMatrix[0][0], stoppedMatrix[1][1], stoppedMatrix[2][2]], // Diagonal Down
            [stoppedMatrix[2][0], stoppedMatrix[1][1], stoppedMatrix[0][2]]  // Diagonal Up
        ];
        
        let payout = 0;
        let isReplay = false;
        let isRare = false;
        let isBonus = false;
        
        lines.forEach(line => {
            if (line[0] === line[1] && line[1] === line[2]) {
                let symbol = line[0];
                if (symbol === 3) isReplay = true; // Replay
                else if (symbol === 2) payout += 15; // Bell
                else if (symbol === 5 || symbol === 4 || symbol === 6) { payout += 5; isRare = true; } // Rare or BAR
                else if (symbol === 0 || symbol === 1) isBonus = true; // 7s
            }
        });
        
        // Update Credits
        if (payout > 0) {
            credits += payout;
            payDisplay.textContent = payout.toString();
            if (currentState === STATES.AT) totalWin += payout;
        }
        if (isReplay) {
            // Give 3 credits back for next bet
            credits += 3;
            payDisplay.textContent = '3';
        }
        updateDisplay();
        
        // State Machine Logic
        let msgTitle = payout > 0 ? `<span style="color:var(--accent-color)">+${payout} WIN</span>` : (isReplay ? 'REPLAY' : 'INSERT MEDAL');
        let msgSub = payout > 0 || isReplay ? 'GOOD JOB' : 'PRESS MAX BET TO START';
        
        if (currentState === STATES.NORMAL) {
            // Trigger CZ on rare drop or every 30G (debug)
            if (isRare || (totalGames > 0 && totalGames % 30 === 0)) {
                currentState = STATES.CZ;
                czGames = 10;
                msgTitle = '<span style="color:var(--accent-color)">DRAGON FIGHT</span>';
                msgSub = 'WARNING: OBJECTIVE SPAWNED';
            }
        } else if (currentState === STATES.CZ) {
            if (isRare || payout > 0) {
                // Success
                currentState = STATES.AT;
                atGames = 30; // 30G AT Start
                totalWin = 0;
                msgTitle = '<span style="color:var(--neon-red)">TEAM FIGHT AT</span>';
                msgSub = 'RUSH STARTED!';
            } else if (czGames <= 0) {
                // Failed
                currentState = STATES.NORMAL;
                msgTitle = 'DEFEAT';
                msgSub = 'OBJECTIVE LOST...';
            } else {
                msgTitle = 'FIGHTING...';
                msgSub = `HP LEFT: ${czGames}`;
            }
        } else if (currentState === STATES.AT) {
            if (isBonus) {
                atGames += 50;
                msgTitle = '<span style="color:var(--neon-red)">PENTAKILL!</span>';
                msgSub = '+50G EXTRA';
            } else if (isRare) {
                atGames += 10;
                msgTitle = '<span style="color:var(--accent-color)">KILL!</span>';
                msgSub = '+10G EXTRA';
            } else if (atGames <= 0) {
                // AT End
                currentState = STATES.NORMAL;
                msgTitle = 'VICTORY';
                msgSub = `TOTAL EARNED: ${totalWin}`;
            } else {
                msgTitle = payout > 0 ? `+${payout} WIN` : 'TEAM FIGHT AT';
                msgSub = `TOTAL EARNED: ${totalWin}`;
            }
        }
        
        screenContent.innerHTML = `
            <h1>${msgTitle}</h1>
            <p class="subtitle">${msgSub}</p>
        `;
        
        updateSystemUI();
        stopButtons.forEach(btn => btn.disabled = true);
    }
    
    // Initialization
    initReels();
});
