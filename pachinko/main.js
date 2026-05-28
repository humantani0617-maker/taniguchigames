// Matter.js aliases
const Engine = Matter.Engine,
      Render = Matter.Render,
      Runner = Matter.Runner,
      Bodies = Matter.Bodies,
      Composite = Matter.Composite,
      Events = Matter.Events,
      Vector = Matter.Vector,
      Constraint = Matter.Constraint;

// Game State
let engine, render, runner;
let ballCount = 1000;
let isShooting = false;
let shootInterval = null;
let isSpinning = false;

// DOM Elements
const canvasContainer = document.getElementById('canvas-container');
const ballCountEl = document.getElementById('ball-count');
const powerSlider = document.getElementById('power-slider');
const shootBtn = document.getElementById('shoot-btn');
const slotLeft = document.getElementById('slot-left');
const slotCenter = document.getElementById('slot-center');
const slotRight = document.getElementById('slot-right');
const lcdMessage = document.getElementById('lcd-message');

const WIDTH = 600;
const HEIGHT = 800; // 物理描画領域の高さ

function initPhysics() {
    engine = Engine.create();
    engine.world.gravity.y = 1.2;
    engine.timing.timeScale = 0.8; // 【NEW】球の速度を全体的に遅くし、重厚感を持たせる

    render = Render.create({
        element: canvasContainer,
        engine: engine,
        options: {
            width: WIDTH,
            height: HEIGHT,
            wireframes: false,
            background: 'transparent'
        }
    });

    createBoard();

    Render.run(render);
    runner = Runner.create();
    Runner.run(runner, engine);

    Events.on(engine, 'collisionStart', handleCollisions);
}

function createWindmill(x, y) {
    const group = Matter.Body.nextGroup(true);
    
    // 風車の中心軸（固定）
    const center = Bodies.circle(x, y, 5, { 
        isStatic: true,
        collisionFilter: { group: group },
        render: { fillStyle: '#444' } 
    });
    
    // 風車の羽（回転体）
    const blades = Bodies.rectangle(x, y, 60, 10, { 
        collisionFilter: { group: group },
        render: { fillStyle: '#ffaa00' }
    });
    
    // 回転軸の制約
    const constraint = Constraint.create({
        bodyA: center,
        bodyB: blades,
        stiffness: 1,
        length: 0
    });
    
    return [center, blades, constraint];
}

function createBoard() {
    const wallOptions = { isStatic: true, render: { fillStyle: '#c89b3c' } }; // ゴールド
    const glassOptions = { isStatic: true, render: { fillStyle: '#0a1428', opacity: 0.5 } };
    
    // 直線の壁（左右の下部）
    Composite.add(engine.world, [
        Bodies.rectangle(15, 550, 30, 500, wallOptions), // 左壁
        Bodies.rectangle(WIDTH - 15, 550, 30, 500, wallOptions), // 右壁
    ]);

    // アーチ状の天井を作成 (中心 x:300, y:300, 半径: 285)
    const archBodies = [];
    const centerX = WIDTH / 2;
    const centerY = 300;
    const radius = 285;
    const numSegments = 24; 
    
    for (let i = 0; i <= numSegments; i++) {
        // -180度から0度 (上半分)
        const angle = -Math.PI + (Math.PI * i / numSegments);
        const x = centerX + Math.cos(angle) * radius;
        const y = centerY + Math.sin(angle) * radius;
        const tangent = angle + Math.PI / 2;
        
        archBodies.push(Bodies.rectangle(x, y, 80, 20, { 
            isStatic: true, 
            angle: tangent, 
            render: { fillStyle: '#c89b3c' } 
        }));
    }
    Composite.add(engine.world, archBodies);

    // 打ち出しレール（左側を登っていくガイド）
    const railOptions = { isStatic: true, render: { fillStyle: '#1e3a5f' }, friction: 0 };
    Composite.add(engine.world, [
        Bodies.rectangle(45, 600, 8, 400, railOptions), // 左レール
    ]);

    // 【NEW】中央の巨大液晶・役物ゾーン（完全ブロック）
    // chamfer（面取り）を使って上部を完全な半円ドーム状にし、球がスタックしない滑らかな曲線にする
    const centerBlock = Bodies.rectangle(330, 420, 300, 480, {
        isStatic: true,
        chamfer: { radius: [150, 150, 10, 10] }, // 上部を半円（半径150）に
        render: { fillStyle: '#111', strokeStyle: '#0ac8b9', lineWidth: 2 }
    });

    // ぶっこみ（左打ち・右打ちの分岐点）
    // 角を落として滑らかな当たり判定にする
    const bukkomi = Bodies.polygon(180, 80, 3, 25, { 
        isStatic: true, 
        angle: Math.PI / 4,
        chamfer: { radius: 8 },
        render: { fillStyle: '#0ac8b9' }
    });
    
    // 【NEW】右レーンの滑らかな曲線レールと液晶を完全に一体化させる
    // 隙間埋めブロックが曲線の外にはみ出してガタガタになるのを完全に防ぐ修正
    const rightCurveRail = [];
    for (let i = 0; i <= 80; i++) { // より滑らかにするため密度をアップ
        let t = i / 80;
        // P0(330, 180), P1(600, 250), P2(520, 660) の2次ベジェ曲線
        // 液晶ブロックの頂上から右チャッカーへ向かう美しいカーブ
        let x = Math.pow(1-t, 2) * 330 + 2 * (1-t) * t * 600 + Math.pow(t, 2) * 520;
        let y = Math.pow(1-t, 2) * 180 + 2 * (1-t) * t * 250 + Math.pow(t, 2) * 660;
        
        // 液晶の右端の境界線（シアン枠）
        rightCurveRail.push(Bodies.circle(x, y, 6, { 
            isStatic: true, 
            render: { fillStyle: '#0ac8b9' } 
        }));
        
        // 黒いブロックの右端がシアン枠の「内側（左側）」に確実に収まるよう計算
        // シアンの円の半径が6なので、x - 5 を右端とする
        let w = Math.max(1, (x - 5) - 330);
        let center = 330 + w / 2;
        
        rightCurveRail.push(Bodies.rectangle(center, y, w, 15, { 
            isStatic: true, 
            render: { fillStyle: '#111' } 
        }));
    }

    Composite.add(engine.world, [centerBlock, bukkomi, ...rightCurveRail]);

    // 【NEW】左レーン専用の釘配置
    const pins = [];
    const pinOptions = { isStatic: true, render: { fillStyle: '#f0e6d2' }, restitution: 0.6, friction: 0 };
    const keepoutZones = [
        { x: 120, y: 350, r: 40 },  // はね釘1
        { x: 90, y: 500, r: 40 },   // はね釘2
        { x: 140, y: 250, r: 50 },  // 風車1
        { x: 130, y: 450, r: 50 },  // 風車2
    ];

    for (let y = 180; y < 650; y += 40) {
        let offset = (y % 80 === 0) ? 20 : 0;
        // 左レーンのみ（x: 80 ~ 160）
        for (let x = 80 + offset; x <= 160; x += 40) {
            let keepout = false;
            for (let zone of keepoutZones) {
                const dist = Math.sqrt(Math.pow(x - zone.x, 2) + Math.pow(y - zone.y, 2));
                if (dist < zone.r) {
                    keepout = true;
                    break;
                }
            }
            if (keepout) continue;
            pins.push(Bodies.circle(x, y, 3, pinOptions));
        }
    }
    Composite.add(engine.world, pins);

    // 左レーンの跳ね釘（バンパー）
    const bumperOptions = { isStatic: true, render: { fillStyle: '#ff00aa' }, restitution: 1.5, friction: 0 };
    Composite.add(engine.world, [
        Bodies.circle(120, 350, 10, bumperOptions),
        Bodies.circle(90, 500, 10, bumperOptions)
    ]);

    // 左レーンの風車（スピナー）
    Composite.add(engine.world, createWindmill(140, 250));
    Composite.add(engine.world, createWindmill(130, 450));

    // 【NEW】左打ち用チャッカー（ヘソ）- 左レーンの下部
    const leftChucker = Bodies.rectangle(100, 700, 40, 20, { 
        isStatic: true, 
        isSensor: true,
        label: 'left_chucker',
        render: { fillStyle: '#0ac8b9' } // シアン
    });
    
    // 【NEW】右打ち用チャッカー（アタッカー）- 右レーンの終着点
    const rightChucker = Bodies.rectangle(530, 680, 50, 20, { 
        isStatic: true, 
        isSensor: true,
        label: 'right_chucker',
        render: { fillStyle: '#c89b3c' } // ゴールド
    });

    const guideOptions = { isStatic: true, restitution: 0.5, render: { fillStyle: '#c89b3c' } };
    Composite.add(engine.world, [
        leftChucker,
        Bodies.circle(70, 680, 4, guideOptions), // 左ヘソガイド左
        Bodies.circle(130, 680, 4, guideOptions), // 左ヘソガイド右
        rightChucker,
        Bodies.rectangle(495, 660, 5, 50, { isStatic: true, angle: Math.PI / 8, chamfer: { radius: 2 }, render: { fillStyle: '#c89b3c' } }), // 右アタッカーガイド
        Bodies.rectangle(565, 660, 5, 50, { isStatic: true, angle: -Math.PI / 8, chamfer: { radius: 2 }, render: { fillStyle: '#c89b3c' } }),
    ]);

    // アウト穴センサー（画面下部全体）
    const outSensor = Bodies.rectangle(WIDTH / 2, HEIGHT + 50, WIDTH * 2, 60, {
        isStatic: true,
        isSensor: true,
        label: 'out'
    });
    Composite.add(engine.world, outSensor);
}

function handleCollisions(event) {
    const pairs = event.pairs;
    for (let i = 0; i < pairs.length; i++) {
        const bodyA = pairs[i].bodyA;
        const bodyB = pairs[i].bodyB;

        // 玉とチャッカー（左右）の判定
        if (bodyA.label === 'ball' || bodyB.label === 'ball') {
            const ball = bodyA.label === 'ball' ? bodyA : bodyB;
            const other = bodyA.label === 'ball' ? bodyB : bodyA;

            if (other.label === 'left_chucker') {
                Composite.remove(engine.world, ball);
                triggerSlot('LEFT');
            } else if (other.label === 'right_chucker') {
                Composite.remove(engine.world, ball);
                triggerSlot('RIGHT');
            } else if (other.label === 'out') {
                Composite.remove(engine.world, ball);
            }
        }
    }
}

function shootBall() {
    if (ballCount <= 0) {
        toggleShooting(false);
        return;
    }
    ballCount--;
    updateStats();

    // パワーの計算 (0 ~ 100)
    // 球のサイズアップに伴う質量の増加を考慮し、かつ左打ちしやすく調整
    const power = parseFloat(powerSlider.value);
    const forceY = -0.028 - (power * 0.00035); // MAX時のY方向の力を抑える（0.0006 -> 0.00035）
    const forceX = 0.002 + (power * 0.0001);   // MAX時のX方向の力も少し抑える

    const ball = Bodies.circle(25, 750, 8.5, {
        label: 'ball',
        restitution: 0.8,
        friction: 0.001,
        render: { fillStyle: '#f0e6d2' } // 明るいシルバー/ゴールド
    });

    Composite.add(engine.world, ball);
    Matter.Body.applyForce(ball, ball.position, { x: forceX, y: forceY });
}

function toggleShooting(forceState) {
    isShooting = forceState !== undefined ? forceState : !isShooting;
    if (isShooting) {
        shootBtn.textContent = 'STOP FIRE';
        shootBtn.classList.add('active');
        shootInterval = setInterval(shootBall, 800); // 打ち出し頻度を下げて球の多さを抑制 (0.4秒 -> 0.8秒)
    } else {
        shootBtn.textContent = 'START FIRE';
        shootBtn.classList.remove('active');
        clearInterval(shootInterval);
    }
}

function updateStats() {
    ballCountEl.textContent = ballCount;
}

// === 液晶（スロット）ロジック ===
function triggerSlot(route) {
    if (isSpinning) return; 
    
    isSpinning = true;
    lcdMessage.textContent = route === 'RIGHT' ? 'RIGHT MODE!!' : 'SCANNING...';
    lcdMessage.style.color = route === 'RIGHT' ? '#c89b3c' : '#0ac8b9';

    let spins = 0;
    const maxSpins = 40; 

    const spinInterval = setInterval(() => {
        spins++;
        slotLeft.textContent = Math.floor(Math.random() * 9) + 1;
        slotCenter.textContent = Math.floor(Math.random() * 9) + 1;
        slotRight.textContent = Math.floor(Math.random() * 9) + 1;

        if (spins >= maxSpins) {
            clearInterval(spinInterval);
            // 右打ちの場合は当たり確率を上げる（テスト用）
            judgeResult(route === 'RIGHT' ? 0.3 : 0.1);
        }
    }, 100);
}

function judgeResult(winRate) {
    const isWin = Math.random() < winRate;
    let n1, n2, n3;

    if (isWin) {
        // 大当たり
        const winNum = 7; // LoLなので大当たりはラッキーセブン固定でテスト
        n1 = winNum;
        n2 = winNum;
        n3 = winNum;
        lcdMessage.textContent = 'VICTORY!!';
        lcdMessage.style.color = '#c89b3c';
        lcdMessage.style.textShadow = '0 0 15px #c89b3c';
        ballCount += 1500;
        updateStats();
    } else {
        // ハズレ
        n1 = Math.floor(Math.random() * 9) + 1;
        n2 = Math.floor(Math.random() * 9) + 1;
        do { n3 = Math.floor(Math.random() * 9) + 1; } while (n1 === n2 && n1 === n3);

        lcdMessage.textContent = 'DEFEAT...';
        lcdMessage.style.color = '#555';
        lcdMessage.style.textShadow = 'none';
    }

    slotLeft.textContent = n1;
    slotCenter.textContent = n2;
    slotRight.textContent = n3;

    setTimeout(() => {
        isSpinning = false;
        if (!isSpinning) {
             lcdMessage.textContent = 'READY';
             lcdMessage.style.color = '#0ac8b9';
             lcdMessage.style.textShadow = '0 0 10px #0ac8b9';
        }
    }, 2000);
}

window.onload = () => {
    initPhysics();
    shootBtn.addEventListener('click', () => toggleShooting());
};
