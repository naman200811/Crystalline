import * as THREE from 'three';
import { ChristmasWriting } from './christmasWriting.js';

export class Hologram {

    constructor() {

        this.scene = new THREE.Scene();

        this.camera = new THREE.OrthographicCamera(
            -window.innerWidth / 2,
            window.innerWidth / 2,
            window.innerHeight / 2,
            -window.innerHeight / 2,
            1,
            2000
        );

        this.camera.position.z = 500;

        this.renderer = new THREE.WebGLRenderer({
            alpha: true,
            antialias: true
        });

        this.renderer.setPixelRatio(
            Math.min(window.devicePixelRatio || 1, 2)
        );

        this.renderer.setSize(
            window.innerWidth,
            window.innerHeight
        );

        Object.assign(this.renderer.domElement.style, {
            position: 'fixed',
            inset: '0',
            width: '100%',
            height: '100%',
            zIndex: '10',
            pointerEvents: 'none'
        });

        document.body.appendChild(this.renderer.domElement);

        this.particles = [];
        this.shockwaves = [];
        this.snowflakes = [];
        this.activeSnowflakes = [];
        this.snowflake = null;
        this.message = null;
        this.christmasWriting = new ChristmasWriting();

        this.snowfallActive = false;
        this.snowPoints = null;
        this.snowData = null;
        this.handDepthScale = 1.0;
        this.snowTexture = this.createSnowflakeSpriteTexture();
        this.softSnowTexture = this.createSoftSnowPuffTexture();
        this.sparkleTexture = this.createSparkleSpriteTexture();

        this.clock = new THREE.Clock();

        window.addEventListener('resize', () => this.resize());

        this.animate();
    }

    // SOFT ROUND REALISTIC SNOWFLAKE PUFF (FOR NATURAL DEPTH)

    createSoftSnowPuffTexture() {
        const size = 64;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const c = size / 2;

        const grad = ctx.createRadialGradient(c, c, 2, c, c, c);
        grad.addColorStop(0, 'rgba(255, 255, 255, 1.0)');
        grad.addColorStop(0.38, 'rgba(240, 249, 255, 0.92)');
        grad.addColorStop(0.66, 'rgba(186, 224, 255, 0.42)');
        grad.addColorStop(0.84, 'rgba(18, 42, 72, 0.14)');
        grad.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, size, size);

        const texture = new THREE.CanvasTexture(canvas);
        texture.needsUpdate = true;
        return texture;
    }

    // HIGH-CONTRAST VIVID 6-POINT SNOWFLAKE TEXTURE (SHOWS CLEARLY ON ANY WEBCAM BG)

    createSnowflakeSpriteTexture() {
        const size = 128;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const c = size / 2;

        // Subtle deep shadow halo so flakes pop even over bright walls/lights
        const backHalo = ctx.createRadialGradient(c, c, 4, c, c, c);
        backHalo.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
        backHalo.addColorStop(0.35, 'rgba(0, 229, 255, 0.45)');
        backHalo.addColorStop(0.68, 'rgba(6, 20, 48, 0.22)');
        backHalo.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = backHalo;
        ctx.fillRect(0, 0, size, size);

        // Pass 1: crisp dark-cyan outline for contrast
        const drawArms = (strokeStyle, lineWidth, drawTips) => {
            ctx.save();
            ctx.translate(c, c);
            ctx.strokeStyle = strokeStyle;
            ctx.lineCap = 'round';
            ctx.lineWidth = lineWidth;

            for (let i = 0; i < 6; i++) {
                ctx.save();
                ctx.rotate((i * Math.PI) / 3);

                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.lineTo(0, -49);
                ctx.stroke();

                ctx.beginPath();
                ctx.moveTo(0, -17);
                ctx.lineTo(-12, -28);
                ctx.moveTo(0, -17);
                ctx.lineTo(12, -28);
                ctx.stroke();

                ctx.beginPath();
                ctx.moveTo(0, -33);
                ctx.lineTo(-14, -44);
                ctx.moveTo(0, -33);
                ctx.lineTo(14, -44);
                ctx.stroke();

                if (drawTips) {
                    ctx.fillStyle = '#ffffff';
                    ctx.beginPath();
                    ctx.arc(0, -51, 2.8, 0, Math.PI * 2);
                    ctx.fill();
                }

                ctx.restore();
            }

            if (drawTips) {
                ctx.fillStyle = '#ffffff';
                ctx.beginPath();
                ctx.arc(0, 0, 6.2, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        };

        drawArms('rgba(4, 24, 48, 0.85)', 6.8, false);
        drawArms('#ffffff', 3.4, true);

        const texture = new THREE.CanvasTexture(canvas);
        texture.needsUpdate = true;
        return texture;
    }

    createSparkleSpriteTexture() {
        const size = 96;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const c = size / 2;

        // Soft glowing core
        const g = ctx.createRadialGradient(c, c, 0, c, c, c);
        g.addColorStop(0, 'rgba(255,255,255,1)');
        g.addColorStop(0.28, 'rgba(255,255,255,0.8)');
        g.addColorStop(0.6, 'rgba(255,255,255,0.18)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, size, size);

        // Crisp 4-point star flare
        ctx.save();
        ctx.translate(c, c);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        for (let i = 0; i < 8; i++) {
            const angle = (i * Math.PI) / 4;
            const r = i % 2 === 0 ? c * 0.92 : c * 0.16;
            const px = Math.cos(angle) * r;
            const py = Math.sin(angle) * r;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();

        const texture = new THREE.CanvasTexture(canvas);
        texture.needsUpdate = true;
        return texture;
    }

    // CRYSTAL LINE

    createCrystalLine(points, radius, color, opacity = 1) {

        const curve = new THREE.CatmullRomCurve3(points);

        const geometry = new THREE.TubeGeometry(
            curve,
            20,
            radius,
            8,
            false
        );

        const material = new THREE.MeshBasicMaterial({
            color,
            transparent: true,
            opacity,
            blending: THREE.AdditiveBlending
        });

        return new THREE.Mesh(geometry, material);
    }

    // LARGE SNOWFLAKE DESIGN

    createSnowflakeShape() {

        const group = new THREE.Group();

        const length = 175;

        for (let i = 0; i < 6; i++) {

            const angle = i * Math.PI / 3;

            const dx = Math.cos(angle);
            const dy = Math.sin(angle);

            const start = new THREE.Vector3(0, 0, 0);

            const end = new THREE.Vector3(
                dx * length,
                dy * length,
                0
            );

            group.add(
                this.createCrystalLine(
                    [start, end], 7, 0xe0485e, 0.28
                )
            );

            group.add(
                this.createCrystalLine(
                    [start, end], 3.2, 0xf4c977, 1
                )
            );

            group.add(
                this.createCrystalLine(
                    [start, end], 1.1, 0xfff9ef, 1
                )
            );

            for (const side of [-1, 1]) {

                const bx = dx * length * 0.55;
                const by = dy * length * 0.55;

                const branchAngle =
                    angle + side * Math.PI / 3;

                const branchLength = 72;

                const p1 = new THREE.Vector3(bx, by, 0);

                const p2 = new THREE.Vector3(
                    bx + Math.cos(branchAngle) * branchLength,
                    by + Math.sin(branchAngle) * branchLength,
                    0
                );

                group.add(
                    this.createCrystalLine(
                        [p1, p2], 4.5, 0x34d399, 0.34
                    )
                );

                group.add(
                    this.createCrystalLine(
                        [p1, p2], 2.4, 0xffe4a3, 1
                    )
                );

            }

        }

        const core = new THREE.Mesh(
            new THREE.CircleGeometry(12, 32),
            new THREE.MeshBasicMaterial({
                color: 0xffffff
            })
        );

        group.add(core);

        const ring = new THREE.Mesh(
            new THREE.RingGeometry(15, 20, 48),
            new THREE.MeshBasicMaterial({
                color: 0xf4c977
            })
        );

        group.add(ring);

        return group;
    }

    // CREATE MAIN SNOWFLAKE (SUPPORTS MULTI-PALM)

    createSnowflake(x, y, slot = 0) {

        if (this.activeSnowflakes[slot]) return;

        const group = this.createSnowflakeShape();

        group.position.set(x, y, 50 + slot);
        group.scale.setScalar(0.01);

        group.userData.targetScale = slot === 0 ? 1 : 0.85;

        this.scene.add(group);

        this.activeSnowflakes[slot] = group;
        this.snowflake = this.activeSnowflakes.find(Boolean) || null;
    }

    // LIGHTWEIGHT FESTIVE STAR & REAL SNOW BURST PARTICLES (DEPTH-REACTIVE)

    createParticle(x, y, color = 0xffffff, depthScale = 1, spriteKind = 'sparkle', angle = null) {

        if (this.particles.length >= 450) return;

        const isSnow = spriteKind === 'crystalSnow' || spriteKind === 'softSnow';
        const map = spriteKind === 'crystalSnow'
            ? this.snowTexture
            : (spriteKind === 'softSnow' ? this.softSnowTexture : this.sparkleTexture);

        const material = new THREE.SpriteMaterial({
            map,
            color,
            transparent: true,
            opacity: 1,
            blending: isSnow ? THREE.NormalBlending : THREE.AdditiveBlending,
            depthWrite: false
        });

        const particle = new THREE.Sprite(material);
        const baseSize = spriteKind === 'crystalSnow'
            ? (Math.random() * 22 + 16)
            : (spriteKind === 'softSnow' ? (Math.random() * 12 + 7) : (Math.random() * 16 + 10));
        const size = baseSize * Math.max(0.55, depthScale);
        particle.scale.set(size, size, 1);

        particle.position.set(x, y, 82);

        const dir = angle !== null ? angle : Math.random() * Math.PI * 2;
        const speed = (isSnow ? (Math.random() * 8.5 + 3.5) : (Math.random() * 9.5 + 5)) * Math.max(0.6, depthScale);

        particle.userData.velocity = new THREE.Vector3(
            Math.cos(dir) * speed,
            Math.sin(dir) * speed,
            0
        );

        particle.userData.baseSize = size;
        particle.userData.life = isSnow ? (Math.random() * 0.55 + 1.25) : (Math.random() * 0.35 + 0.9);
        particle.userData.maxLife = particle.userData.life;
        particle.userData.gravity = isSnow ? 2.4 : 1.1;
        particle.userData.spin = spriteKind === 'crystalSnow' ? (Math.random() - 0.5) * 2.8 : (Math.random() - 0.5) * 3.5;
        particle.userData.twinklePhase = Math.random() * Math.PI * 2;

        this.scene.add(particle);

        this.particles.push(particle);
    }

    // EXPANDING CHRISTMAS SHOCKWAVE RING ON SHATTER

    createShockwave(x, y, depthScale = 1, color = 0xffd84d) {
        const ring = new THREE.Mesh(
            new THREE.RingGeometry(18, 28, 64),
            new THREE.MeshBasicMaterial({
                color,
                transparent: true,
                opacity: 0.95,
                side: THREE.DoubleSide,
                blending: THREE.AdditiveBlending,
                depthWrite: false
            })
        );
        ring.position.set(x, y, 78);
        ring.scale.setScalar(0.25 * depthScale);
        ring.userData.life = 0.55;
        ring.userData.maxLife = 0.55;
        ring.userData.maxScale = 9.5 * Math.max(0.55, depthScale);
        this.scene.add(ring);
        this.shockwaves.push(ring);
    }

    // DESTROY MAIN SNOWFLAKE(S) WITH FESTIVE EXPLOSION

    shatter(slot = null) {

        const targets = slot === null
            ? this.activeSnowflakes.map((flake, idx) => ({ flake, idx })).filter(item => item.flake)
            : (this.activeSnowflakes[slot] ? [{ flake: this.activeSnowflakes[slot], idx: slot }] : []);

        if (targets.length === 0) return;

        // Cohesive single-theme Christmas Crimson Red palette
        const redShades = [0xff2a55, 0xff4d6d, 0xff758f];

        targets.forEach(({ flake, idx }) => {
            const x = flake.position.x;
            const y = flake.position.y;
            const depthScale = Math.max(0.5, flake.scale.x || this.handDepthScale);

            // Smooth double Christmas Red shockwave rings
            this.createShockwave(x, y, depthScale, 0xff2a55);
            this.createShockwave(x, y, depthScale * 0.75, 0xff758f);

            // Soft crimson snow puffs bursting smoothly outward
            const softCount = Math.round(90 * Math.min(1.4, Math.max(0.65, depthScale)));
            for (let i = 0; i < softCount; i++) {
                const angle = Math.random() * Math.PI * 2;
                const radius = Math.random() * 24 * depthScale;
                const color = redShades[i % redShades.length];

                this.createParticle(
                    x + Math.cos(angle) * radius,
                    y + Math.sin(angle) * radius,
                    color,
                    depthScale,
                    'softSnow',
                    angle
                );
            }

            // Detailed 6-point crimson snowflakes
            const crystalCount = Math.round(55 * Math.min(1.4, Math.max(0.65, depthScale)));
            for (let i = 0; i < crystalCount; i++) {
                const angle = (i / crystalCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.2;
                const radius = Math.random() * 20 * depthScale;
                const color = redShades[i % redShades.length];

                this.createParticle(
                    x + Math.cos(angle) * radius,
                    y + Math.sin(angle) * radius,
                    color,
                    depthScale,
                    'crystalSnow',
                    angle
                );
            }

            // Matching crimson star sparkles
            for (let i = 0; i < 24; i++) {
                const angle = (i / 24) * Math.PI * 2;
                const color = redShades[i % redShades.length];
                this.createParticle(x, y, color, depthScale, 'sparkle', angle);
            }

            this.scene.remove(flake);

            flake.traverse(object => {

                if (object.geometry) object.geometry.dispose();

                if (object.material) object.material.dispose();

            });

            this.activeSnowflakes[idx] = null;
        });

        this.snowflake = this.activeSnowflakes.find(Boolean) || null;
    }

    // MERRY CHRISTMAS

    showChristmasMessage() {
        this.christmasWriting.trigger();
        this.message = true;
    }

    // REMOVE MESSAGE

    removeChristmasMessage() {
        if (!this.message) return;

        this.christmasWriting.hide();
        this.message = null;
    }

    // LIGHTWEIGHT SMALL SNOWFLAKE FOR SNOWFALL

    createFallingSnowflake() {

        const group = new THREE.Group();

        const vertices = [];

        for (let i = 0; i < 6; i++) {

            const angle = i * Math.PI / 3;

            const dx = Math.cos(angle);
            const dy = Math.sin(angle);

            const length = 12;

            // Main arm

            vertices.push(
                0, 0, 0,
                dx * length, dy * length, 0
            );

            // Small branches

            const bx = dx * length * 0.55;
            const by = dy * length * 0.55;

            for (const side of [-1, 1]) {

                const branchAngle =
                    angle + side * Math.PI / 3;

                vertices.push(
                    bx,
                    by,
                    0,
                    bx + Math.cos(branchAngle) * 5,
                    by + Math.sin(branchAngle) * 5,
                    0
                );

            }

        }

        const geometry = new THREE.BufferGeometry();

        geometry.setAttribute(
            'position',
            new THREE.Float32BufferAttribute(vertices, 3)
        );

        const material = new THREE.LineBasicMaterial({
            color: 0xc9fff7,
            transparent: true,
            opacity: Math.random() * 0.5 + 0.5
        });

        const flake = new THREE.LineSegments(
            geometry,
            material
        );

        const scale = Math.random() * 1.5 + 0.5;

        flake.scale.setScalar(scale);

        flake.position.set(
            (Math.random() - 0.5) * window.innerWidth,
            (Math.random() - 0.5) * window.innerHeight,
            30
        );

        flake.userData.speed = Math.random() * 2 + 0.7;

        flake.userData.drift = (Math.random() - 0.5) * 0.8;

        flake.userData.rotationSpeed =
            (Math.random() - 0.5) * 0.04;

        return flake;
    }

    // START FULL SCREEN SNOWFALL (REALISTIC DENSE WHITE SNOW, 2 BATCHED DRAW CALLS)

    startSnowfall() {

        if (this.snowfallActive) return;

        this.snowfallActive = true;

        const w = window.innerWidth;
        const h = window.innerHeight;
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

        const buildLayer = (count, texture, minSize, maxSize, minSpeed, maxSpeed, minAlpha, maxAlpha, z) => {
            const positions = new Float32Array(count * 3);
            const sizes = new Float32Array(count);
            const colors = new Float32Array(count * 3);
            const speeds = new Float32Array(count);
            const drifts = new Float32Array(count);
            const phases = new Float32Array(count);

            // Real winter snow palette: pure white + subtle frosty ice-blue
            const palette = [
                new THREE.Color('#ffffff'),
                new THREE.Color('#f4fbff'),
                new THREE.Color('#e3f4ff'),
                new THREE.Color('#eef7ff')
            ];

            for (let i = 0; i < count; i++) {
                positions[i * 3] = (Math.random() - 0.5) * w;
                positions[i * 3 + 1] = (Math.random() - 0.5) * h;
                positions[i * 3 + 2] = z;
                sizes[i] = Math.random() * (maxSize - minSize) + minSize;

                const c = palette[i % palette.length];
                colors[i * 3] = c.r;
                colors[i * 3 + 1] = c.g;
                colors[i * 3 + 2] = c.b;

                speeds[i] = Math.random() * (maxSpeed - minSpeed) + minSpeed;
                drifts[i] = (Math.random() - 0.5) * 0.9;
                phases[i] = Math.random() * Math.PI * 2;
            }

            const geometry = new THREE.BufferGeometry();
            geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            geometry.setAttribute('aSize', new THREE.BufferAttribute(sizes, 1));
            geometry.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

            const material = new THREE.ShaderMaterial({
                uniforms: {
                    uMap: { value: texture },
                    uScale: { value: this.handDepthScale },
                    uPixelRatio: { value: pixelRatio },
                    uMinAlpha: { value: minAlpha },
                    uMaxAlpha: { value: maxAlpha }
                },
                vertexShader: `
                    attribute float aSize;
                    attribute vec3 aColor;
                    uniform float uPixelRatio;
                    uniform float uScale;
                    uniform float uMinAlpha;
                    uniform float uMaxAlpha;
                    varying vec3 vColor;
                    varying float vAlpha;
                    void main() {
                        vColor = aColor;
                        float norm = clamp((aSize - 6.0) / 30.0, 0.0, 1.0);
                        vAlpha = mix(uMinAlpha, uMaxAlpha, norm);
                        vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
                        gl_PointSize = aSize * uScale * uPixelRatio;
                        gl_Position = projectionMatrix * mvPosition;
                    }
                `,
                fragmentShader: `
                    uniform sampler2D uMap;
                    varying vec3 vColor;
                    varying float vAlpha;
                    void main() {
                        vec4 tex = texture2D(uMap, gl_PointCoord);
                        if (tex.a < 0.05) discard;
                        gl_FragColor = vec4(tex.rgb * vColor, tex.a * vAlpha);
                    }
                `,
                transparent: true,
                depthWrite: false,
                blending: THREE.NormalBlending
            });

            const points = new THREE.Points(geometry, material);
            this.scene.add(points);
            return { points, count, speeds, drifts, phases };
        };

        // Layer 1: 300 soft realistic falling snow puffs (dense winter look!)
        const softLayer = buildLayer(300, this.softSnowTexture, 6, 18, 0.9, 2.2, 0.55, 0.95, 28);
        // Layer 2: 90 detailed 6-point crystal snowflakes in the foreground
        const crystalLayer = buildLayer(90, this.snowTexture, 18, 38, 1.3, 2.7, 0.72, 1.0, 34);

        this.snowLayers = [softLayer, crystalLayer];
        this.snowPoints = crystalLayer.points;
    }

    // STOP SNOWFALL

    stopSnowfall() {

        if (!this.snowfallActive) return;

        this.snowfallActive = false;

        if (this.snowLayers) {
            this.snowLayers.forEach((layer) => {
                this.scene.remove(layer.points);
                layer.points.geometry.dispose();
                layer.points.material.dispose();
            });
            this.snowLayers = null;
        }
        this.snowPoints = null;
        this.snowData = null;
    }

    // GESTURE CONTROL (MULTI-HAND + DEPTH/DISTANCE REACTIVE)

    getHandDepthScale(landmarks) {
        const wrist = landmarks[0];
        const midMcp = landmarks[9];
        const dx = midMcp.x - wrist.x;
        const dy = midMcp.y - wrist.y;
        const palmSpan = Math.hypot(dx, dy);
        // Close to camera (~0.32+) = BIG (1.9x), far (~0.09) = SMALL (0.42x)
        const t = THREE.MathUtils.clamp((palmSpan - 0.08) / 0.24, 0, 1);
        return THREE.MathUtils.lerp(0.42, 1.9, t);
    }

    update(data) {

        if (!data || !data.detected) {

            this.stopSnowfall();

            return;
        }

        const hands = Array.isArray(data.hands) && data.hands.length > 0
            ? data.hands
            : (data.landmarks ? [{ gesture: data.gesture, landmarks: data.landmarks }] : []);

        // Primary depth scale drives the snowfall size dynamically
        let maxDepth = 0.45;
        hands.forEach((entry) => {
            const d = this.getHandDepthScale(entry.landmarks);
            if (d > maxDepth) maxDepth = d;
        });
        this.handDepthScale = maxDepth;

        const anyPinch = hands.some((h) => h.gesture === 'PINCH');
        const anyIndex = hands.some((h) => h.gesture === 'INDEX');

        if (anyPinch) {
            this.startSnowfall();
        } else {
            this.stopSnowfall();
        }

        hands.forEach((entry, idx) => {
            const palm = entry.landmarks[9];
            const x = (0.5 - palm.x) * window.innerWidth;
            const y = (palm.y - 0.5) * window.innerHeight;
            const depthScale = this.getHandDepthScale(entry.landmarks);

            if (entry.gesture === 'OPEN_PALM') {
                if (!this.activeSnowflakes[idx]) {
                    this.createSnowflake(x, y, idx);
                }
                const active = this.activeSnowflakes[idx];
                if (active) {
                    active.userData.targetScale = depthScale;
                    // Snappy, responsive follow
                    active.position.x = THREE.MathUtils.lerp(active.position.x, x, 0.35);
                    active.position.y = THREE.MathUtils.lerp(active.position.y, y, 0.35);
                }
            } else if (entry.gesture === 'FIST') {
                this.shatter(idx);
            }
        });

        if (anyIndex) {
            this.showChristmasMessage();
        }

    }

    // ANIMATION

    animate = () => {

        requestAnimationFrame(this.animate);

        const delta = Math.min(this.clock.getDelta(), 0.05);
        const now = this.clock.elapsedTime;
        const snappy = 1 - Math.exp(-delta * 16);

        // MAIN SNOWFLAKES (SNAPPY, DISTANCE-REACTIVE SCALE)

        this.activeSnowflakes.forEach((flake) => {
            if (!flake) return;

            const current = flake.scale.x;
            const target = flake.userData.targetScale;

            flake.scale.setScalar(
                THREE.MathUtils.lerp(current, target, snappy)
            );

            flake.rotation.z += delta * (0.35 + target * 0.25);
        });

        // FALLING SNOWFLAKES (REALISTIC 2-LAYER DENSE WHITE SNOW + HAND DISTANCE SCALE)

        if (this.snowfallActive && this.snowLayers) {
            const halfW = window.innerWidth / 2 + 60;
            const halfH = window.innerHeight / 2 + 60;
            const speedBoost = 0.72 + this.handDepthScale * 0.5;

            this.snowLayers.forEach((layer) => {
                const attr = layer.points.geometry.getAttribute('position');
                const arr = attr.array;
                const { count, speeds, drifts, phases } = layer;

                for (let i = 0; i < count; i++) {
                    const idx = i * 3;
                    arr[idx + 1] -= speeds[i] * speedBoost * delta * 82;
                    arr[idx] += (drifts[i] + Math.sin(now * 1.9 + phases[i]) * 0.75) * delta * 52;

                    if (arr[idx + 1] < -halfH) {
                        arr[idx + 1] = halfH;
                        arr[idx] = (Math.random() - 0.5) * window.innerWidth;
                    }
                    if (arr[idx] > halfW) arr[idx] = -halfW;
                    if (arr[idx] < -halfW) arr[idx] = halfW;
                }

                attr.needsUpdate = true;
                const u = layer.points.material.uniforms;
                u.uScale.value = THREE.MathUtils.lerp(u.uScale.value, this.handDepthScale, snappy);
            });
        }

        // SHOCKWAVE RINGS

        for (let i = this.shockwaves.length - 1; i >= 0; i--) {
            const ring = this.shockwaves[i];
            ring.userData.life -= delta;
            const progress = 1 - Math.max(0, ring.userData.life / ring.userData.maxLife);
            const eased = 1 - Math.pow(1 - progress, 3);
            ring.scale.setScalar(0.25 + eased * ring.userData.maxScale);
            ring.material.opacity = Math.max(0, (1 - progress) * 0.9);

            if (ring.userData.life <= 0) {
                this.scene.remove(ring);
                ring.geometry.dispose();
                ring.material.dispose();
                this.shockwaves.splice(i, 1);
            }
        }

        // PARTICLES (TWINKLE + GRAVITY DRIFT + SHRINK)

        for (let i = this.particles.length - 1; i >= 0; i--) {

            const p = this.particles[i];

            p.position.addScaledVector(
                p.userData.velocity,
                delta * 54
            );

            p.userData.velocity.y -= p.userData.gravity * delta * 1.8;
            p.userData.velocity.multiplyScalar(Math.exp(-delta * 2.6));

            p.userData.life -= delta;
            const ratio = Math.max(0, p.userData.life / p.userData.maxLife);
            const smoothFade = Math.pow(ratio, 1.25);
            const twinkle = 0.85 + Math.sin(now * 10 + p.userData.twinklePhase) * 0.15;

            p.material.opacity = smoothFade * twinkle;
            const scale = p.userData.baseSize * (0.45 + smoothFade * 0.7);
            p.scale.set(scale, scale, 1);
            p.material.rotation += p.userData.spin * delta;

            if (p.userData.life <= 0) {

                this.scene.remove(p);

                p.material.dispose();

                this.particles.splice(i, 1);
            }
        }

        this.renderer.render(
            this.scene,
            this.camera
        );
    };

    // RESPONSIVE

    resize() {

        this.camera.left = -window.innerWidth / 2;
        this.camera.right = window.innerWidth / 2;
        this.camera.top = window.innerHeight / 2;
        this.camera.bottom = -window.innerHeight / 2;

        this.camera.updateProjectionMatrix();

        this.renderer.setSize(
            window.innerWidth,
            window.innerHeight
        );

    }

}