import './style.css';

import { startHandTracking } from './vision/handTracking.js';

import { Hologram } from './effects/hologram.js';


document.querySelector('#app').innerHTML = `

<main class="aether-screen">

    <canvas id="ambientCanvas" aria-hidden="true"></canvas>

    <video id="webcam" autoplay playsinline muted></video>

    <canvas id="handCanvas"></canvas>

    <div class="screen-overlay"></div>

    <header class="topbar">

        <div class="brand">
            <span class="brand-glyph">◈</span>
            <span>CRYSTALLINE</span>
            <span class="brand-subtitle">CHRISTMAS EDITION</span>
        </div>

        <div class="topbar-right">
            <div class="system-status">
                <span class="status-dot" id="statusDot"></span>
                <span id="cameraStatus">CAMERA OFFLINE</span>
            </div>

            <button id="stopCameraBtn" class="exit-btn" type="button">
                STOP CAMERA
            </button>
        </div>

    </header>


    <section class="center-content" id="welcomeScreen">

        <div class="season-badge">✦ MERRY CHRISTMAS · INTERACTIVE EXPERIENCE</div>

        <div class="symbol-stage">
            <div class="symbol-ring ring-outer"></div>
            <div class="symbol-ring ring-inner"></div>
            <svg class="christmas-tree" viewBox="0 0 180 210" aria-label="Glowing Christmas Tree">
                <defs>
                    <linearGradient id="pineGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                        <stop offset="0%" stop-color="#34d399" />
                        <stop offset="55%" stop-color="#0f6b4e" />
                        <stop offset="100%" stop-color="#073b2c" />
                    </linearGradient>
                    <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stop-color="#ffe7b0" />
                        <stop offset="100%" stop-color="#e5a94c" />
                    </linearGradient>
                    <filter id="glow" x="-40%" y="-40%" width="180%" height="180%">
                        <feGaussianBlur stdDeviation="4" result="blur" />
                        <feMerge>
                            <feMergeNode in="blur" />
                            <feMergeNode in="SourceGraphic" />
                        </feMerge>
                    </filter>
                </defs>
                <!-- Star topper -->
                <polygon class="tree-star" filter="url(#glow)" fill="url(#goldGrad)" points="90,8 95,23 111,23 98,32 103,47 90,38 77,47 82,32 69,23 85,23" />
                <!-- Tree tiers -->
                <polygon fill="url(#pineGrad)" stroke="rgba(244,201,119,0.55)" stroke-width="1.2" points="90,42 52,96 128,96" />
                <polygon fill="url(#pineGrad)" stroke="rgba(244,201,119,0.55)" stroke-width="1.2" points="90,74 36,136 144,136" />
                <polygon fill="url(#pineGrad)" stroke="rgba(244,201,119,0.55)" stroke-width="1.2" points="90,108 20,176 160,176" />
                <!-- Trunk -->
                <rect x="78" y="176" width="24" height="22" rx="4" fill="#6b3d2e" stroke="rgba(244,201,119,0.4)" stroke-width="1" />
                <!-- Garland -->
                <path d="M62,88 Q90,104 118,88" fill="none" stroke="url(#goldGrad)" stroke-width="2" stroke-linecap="round" opacity="0.9" />
                <path d="M46,126 Q90,148 134,126" fill="none" stroke="url(#goldGrad)" stroke-width="2" stroke-linecap="round" opacity="0.9" />
                <path d="M32,164 Q90,188 148,164" fill="none" stroke="url(#goldGrad)" stroke-width="2.2" stroke-linecap="round" opacity="0.9" />
                <!-- Twinkling ornaments -->
                <circle class="ornament o1" cx="76" cy="82" r="4.5" fill="#e0485e" />
                <circle class="ornament o2" cx="104" cy="79" r="4" fill="#f4c977" />
                <circle class="ornament o3" cx="62" cy="118" r="4.8" fill="#f4c977" />
                <circle class="ornament o4" cx="92" cy="122" r="5" fill="#e0485e" />
                <circle class="ornament o5" cx="122" cy="118" r="4.5" fill="#fff3d6" />
                <circle class="ornament o6" cx="46" cy="158" r="5.2" fill="#e0485e" />
                <circle class="ornament o7" cx="76" cy="160" r="4.5" fill="#fff3d6" />
                <circle class="ornament o8" cx="108" cy="162" r="5" fill="#f4c977" />
                <circle class="ornament o9" cx="136" cy="156" r="4.5" fill="#e0485e" />
            </svg>
        </div>

        <h1>CRYSTALLINE <span>CHRISTMAS</span></h1>

        <p>Refract winter magic into snowfall, holographic crystals, and glowing wishes — powered by your hands.</p>

        <button id="cameraBtn" class="start-btn" type="button">
            ACTIVATE EXPERIENCE <span>→</span>
        </button>

        <div class="gesture-preview" aria-label="Supported hand gestures">
            <div class="gesture-card">
                <span class="g-icon">🤏</span>
                <strong>PINCH</strong>
                <small>Snowfall</small>
            </div>
            <div class="gesture-card">
                <span class="g-icon">✋</span>
                <strong>OPEN PALM</strong>
                <small>Crystal Star</small>
            </div>
            <div class="gesture-card">
                <span class="g-icon">✊</span>
                <strong>FIST</strong>
                <small>Shatter Burst</small>
            </div>
            <div class="gesture-card">
                <span class="g-icon">☝️</span>
                <strong>INDEX</strong>
                <small>Merry Christmas</small>
            </div>
        </div>

    </section>


    <div class="tracking-hud">

        <div class="hud-label">TRACKING SYSTEM</div>

        <div class="hud-value" id="tracking">WAITING</div>

        <div class="hud-divider"></div>

        <div class="hud-label">CURRENT GESTURE</div>

        <div class="hud-value" id="gesture">NONE</div>

    </div>


    <div class="bottom-info">

        <div class="live-indicator">
            <span></span> LIVE FEED
        </div>

        <h2 id="effectTitle">CRYSTALLINE CHRISTMAS</h2>

        <p id="effectDescription">Activate your camera to begin.</p>

    </div>


    <div class="gesture-dock" id="gestureDock">
        <div class="dock-pill" data-gesture="PINCH">🤏 PINCH</div>
        <div class="dock-pill" data-gesture="OPEN_PALM">✋ PALM</div>
        <div class="dock-pill" data-gesture="FIST">✊ FIST</div>
        <div class="dock-pill" data-gesture="INDEX">☝️ WISH</div>
    </div>


    <div class="performance-hud">

        <span>RENDER PERFORMANCE</span>

        <strong id="fps">-- FPS</strong>

    </div>


    <div class="gesture-pop-layer" aria-live="polite">
        <div class="pop-ring" id="popRing"></div>
        <div class="gesture-pop" id="gesturePop"></div>
    </div>

    <div id="errorMessage"></div>

    <footer>CRYSTALLINE © 2026 <span>HOLIDAY COMPUTER VISION</span></footer>

</main>

`;


/* Ambient crystalline snowfall for landing screen (pre-rendered sprites = 60fps smooth) */

const ambientCanvas = document.querySelector('#ambientCanvas');
const ambientCtx = ambientCanvas.getContext('2d');
const flakes = [];
const flakeColors = ['#fff9ef', '#ffe4a3', '#d6f5ff', '#f4c977'];

function buildSnowSprite(color) {
    const size = 64;
    const c = size / 2;
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');

    // Soft glow
    const halo = ctx.createRadialGradient(c, c, 2, c, c, c);
    halo.addColorStop(0, 'rgba(255,255,255,0.6)');
    halo.addColorStop(0.5, 'rgba(255,255,255,0.16)');
    halo.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, size, size);

    // Real 6-point snowflake
    ctx.save();
    ctx.translate(c, c);
    ctx.strokeStyle = color;
    ctx.lineCap = 'round';

    for (let i = 0; i < 6; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -24);
        ctx.stroke();

        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(0, -10);
        ctx.lineTo(-6, -16);
        ctx.moveTo(0, -10);
        ctx.lineTo(6, -16);
        ctx.moveTo(0, -18);
        ctx.lineTo(-5.5, -23);
        ctx.moveTo(0, -18);
        ctx.lineTo(5.5, -23);
        ctx.stroke();
        ctx.restore();
    }

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return canvas;
}

const snowSprites = flakeColors.map(buildSnowSprite);
let lastAmbientTime = performance.now();

function resizeAmbient() {
    ambientCanvas.width = window.innerWidth;
    ambientCanvas.height = window.innerHeight;
}

function initFlakes() {
    flakes.length = 0;
    const count = Math.min(60, Math.floor((window.innerWidth * window.innerHeight) / 18000));
    for (let i = 0; i < count; i++) {
        const size = Math.random() * 20 + 11; // Bigger, clearly visible snowflakes
        flakes.push({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            size,
            speedY: Math.random() * 48 + 24,
            speedX: (Math.random() - 0.5) * 18,
            rot: Math.random() * Math.PI * 2,
            rotSpeed: (Math.random() - 0.5) * 0.9,
            alpha: Math.random() * 0.45 + 0.45,
            sprite: snowSprites[i % snowSprites.length],
            phase: Math.random() * Math.PI * 2
        });
    }
}

resizeAmbient();
initFlakes();
window.addEventListener('resize', () => {
    resizeAmbient();
    initFlakes();
});

function animateAmbient(time) {
    const dt = Math.min((time - lastAmbientTime) / 1000, 0.05);
    lastAmbientTime = time;

    ambientCtx.clearRect(0, 0, ambientCanvas.width, ambientCanvas.height);

    for (const f of flakes) {
        f.y += f.speedY * dt;
        f.x += (f.speedX + Math.sin(time * 0.001 + f.phase) * 16) * dt;
        f.rot += f.rotSpeed * dt;

        if (f.y > ambientCanvas.height + f.size) {
            f.y = -f.size;
            f.x = Math.random() * ambientCanvas.width;
        }
        if (f.x > ambientCanvas.width + f.size) f.x = -f.size;
        if (f.x < -f.size) f.x = ambientCanvas.width + f.size;

        ambientCtx.save();
        ambientCtx.globalAlpha = f.alpha;
        ambientCtx.translate(f.x, f.y);
        ambientCtx.rotate(f.rot);
        ambientCtx.drawImage(f.sprite, -f.size / 2, -f.size / 2, f.size, f.size);
        ambientCtx.restore();
    }

    requestAnimationFrame(animateAmbient);
}

requestAnimationFrame(animateAmbient);


const video = document.querySelector('#webcam');
const cameraBtn = document.querySelector('#cameraBtn');
const stopCameraBtn = document.querySelector('#stopCameraBtn');
const dockPills = Array.from(document.querySelectorAll('.dock-pill'));

let cameraStream = null;
let hologram = null;
let trackingStarted = false;


const descriptions = {

    PINCH: [
        'SNOWFALL SUMMONED',
        'A crystalline blizzard fills the air.'
    ],

    OPEN_PALM: [
        'CRYSTAL GENERATION',
        'Growing a holographic snowflake.'
    ],

    FIST: [
        'PARTICLE SHATTER',
        'Prism energy released into the night.'
    ],

    INDEX: [
        'HOLIDAY WISH',
        'Revealing Merry Christmas in lights.'
    ],

    HAND_DETECTED: [
        'ENERGY DETECTED',
        'Your hand is interacting with Crystalline.'
    ],

    NONE: [
        'SEARCHING...',
        'Show your hand to begin.'
    ]

};


const gesturePopEl = document.querySelector('#gesturePop');
const popRingEl = document.querySelector('#popRing');
let lastPoppedGesture = 'NONE';
let popTimeout = null;

const popMessages = {
    PINCH: '❄ SNOWFALL SUMMONED',
    OPEN_PALM: '✦ CRYSTAL SNOWFLAKE',
    FIST: '💥 FESTIVE SHATTER',
    INDEX: '🎄 MERRY CHRISTMAS'
};

function triggerGesturePop(gesture) {
    if (gesture === lastPoppedGesture) return;
    lastPoppedGesture = gesture;

    const message = popMessages[gesture];
    if (!message) return;

    gesturePopEl.textContent = message;
    gesturePopEl.classList.remove('show');
    popRingEl.classList.remove('burst');
    // Force reflow so animation replays crisply every gesture change
    void gesturePopEl.offsetWidth;
    gesturePopEl.classList.add('show');
    popRingEl.classList.add('burst');

    clearTimeout(popTimeout);
    popTimeout = setTimeout(() => {
        gesturePopEl.classList.remove('show');
    }, 1500);
}

function setActiveDockPill(gesture) {
    dockPills.forEach((pill) => {
        pill.classList.toggle('active', pill.dataset.gesture === gesture);
    });
}


cameraBtn.addEventListener('click', async () => {

    if (trackingStarted) return;

    try {

        cameraBtn.disabled = true;
        cameraBtn.textContent = 'INITIALIZING...';
        document.querySelector('#errorMessage').textContent = '';

        cameraStream = await navigator.mediaDevices.getUserMedia({

            video: {
                width: { ideal: 1920 },
                height: { ideal: 1080 },
                facingMode: 'user'
            },

            audio: false

        });


        video.srcObject = cameraStream;

        await video.play();


        hologram = new Hologram();


        document.querySelector('#welcomeScreen')
            .classList.add('hidden');

        document.querySelector('.aether-screen')
            .classList.add('camera-active');


        document.querySelector('#cameraStatus')
            .textContent = 'CAMERA ONLINE';

        document.querySelector('#statusDot')
            .classList.add('active');


        await startHandTracking(

            video,

            document.querySelector('#handCanvas'),

            (data) => {

                hologram.update(data);


                const handCount = data.handCount || (data.detected ? 1 : 0);

                document.querySelector('#tracking')
                    .textContent = data.detected
                    ? `ACTIVE · ${handCount} ${handCount > 1 ? 'HANDS' : 'HAND'}`
                    : 'SEARCHING';

                const activeGestures = Array.isArray(data.hands) && data.hands.length > 0
                    ? [...new Set(data.hands.map((h) => h.gesture).filter((g) => g !== 'NONE'))]
                    : [];

                document.querySelector('#gesture')
                    .textContent = activeGestures.length > 0
                    ? activeGestures.join(' + ')
                    : data.gesture;

                dockPills.forEach((pill) => {
                    const g = pill.dataset.gesture;
                    pill.classList.toggle('active', activeGestures.includes(g) || g === data.gesture);
                });

                triggerGesturePop(data.gesture);


                document.querySelector('#fps')
                    .textContent = `${data.fps} FPS`;


                const description =
                    descriptions[data.gesture] || descriptions.NONE;


                document.querySelector('#effectTitle')
                    .textContent = description[0];

                document.querySelector('#effectDescription')
                    .textContent = description[1];

            }

        );


        trackingStarted = true;

        cameraBtn.textContent = 'CRYSTALLINE ACTIVE';

    }

    catch (error) {

        console.error(error);

        cameraBtn.disabled = false;

        cameraBtn.textContent = 'RETRY ACTIVATION';

        document.querySelector('#errorMessage')
            .textContent = error.message;

    }

});


stopCameraBtn.addEventListener('click', () => {
    if (cameraStream) {
        cameraStream.getTracks().forEach((track) => track.stop());
        cameraStream = null;
    }
    window.location.reload();
});


window.addEventListener('beforeunload', () => {

    if (cameraStream) {

        cameraStream.getTracks().forEach(track => track.stop());

    }

});
