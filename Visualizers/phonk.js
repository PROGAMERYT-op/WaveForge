/*
 * WaveForge — Hardtekk / Phonk Viral Edit Mode (mode 12) — v11.0 Overhaul
 * Fixes:
 *  - Skips DC bins (0..2) so 12-o'clock ring spike never pins permanently
 *  - Eliminates spurious screen shake during idle, quiet, or sustained-bass sections
 *  - Honors Shake Mode ('off' | 'gentle' | 'punchy' | 'extreme') and logoShakeIntensity cleanly
 *  - Locks kick-drum impact & zoom-blur echoes strictly to verified onset/drop peaks
 */
(function (registry) {
    'use strict';

    function drawProceduralBackdrop(ctx, w, h, cx, cy, theme, color, bass, isBeat, t) {
        if (theme === 'none') {
            const minimalGrad = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.04, cx, cy, Math.max(w, h) * 0.75);
            minimalGrad.addColorStop(0, color + (isBeat ? '38' : '22'));
            minimalGrad.addColorStop(0.55, '#050510');
            minimalGrad.addColorStop(1, '#020206');
            ctx.fillStyle = minimalGrad;
            ctx.fillRect(0, 0, w, h);
            return;
        }

        const bgGrad = ctx.createRadialGradient(cx, cy * 0.82, Math.min(w, h) * 0.05, cx, cy, Math.max(w, h) * 0.78);
        bgGrad.addColorStop(0, color + (isBeat ? '55' : '3d'));
        bgGrad.addColorStop(0.48, color + '18');
        bgGrad.addColorStop(1, '#020208');
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, w, h);

        const s = Math.min(w, h);

        if (theme === 'cyber') {
            const horY = cy + s * 0.12;
            ctx.save();
            ctx.strokeStyle = color;
            ctx.lineWidth = Math.max(1, s * 0.0025);
            for (let i = -12; i <= 12; i++) {
                ctx.globalAlpha = Math.max(0.08, 0.38 - Math.abs(i) * 0.025);
                ctx.beginPath();
                ctx.moveTo(cx + i * s * 0.02, horY);
                ctx.lineTo(cx + i * s * 0.18, h);
                ctx.stroke();
            }
            const scroll = ((t || 0) * (0.6 + bass * 1.2)) % 1;
            for (let j = 0; j < 10; j++) {
                const p = (j + scroll) / 10;
                const y = horY + Math.pow(p, 2.1) * (h - horY);
                ctx.globalAlpha = p * (0.35 + bass * 0.35);
                ctx.beginPath();
                ctx.moveTo(0, y);
                ctx.lineTo(w, y);
                ctx.stroke();
            }
            ctx.restore();
            return;
        }

        ctx.save();
        ctx.translate(cx, cy * 0.78);

        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.16 + bass * 0.18;
        ctx.lineWidth = Math.max(1.5, s * 0.004);
        ctx.beginPath();
        ctx.arc(0, -s * 0.12, s * 0.34, 0, Math.PI * 2);
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(0, -s * 0.12, s * 0.28, 0, Math.PI * 2);
        ctx.stroke();

        for (let i = 0; i < 8; i++) {
            const a = (i / 8) * Math.PI * 2 + (t || 0) * 0.08;
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * s * 0.26, -s * 0.12 + Math.sin(a) * s * 0.26);
            ctx.lineTo(Math.cos(a) * s * 0.36, -s * 0.12 + Math.sin(a) * s * 0.36);
            ctx.stroke();
        }

        if (theme !== 'drift') {
            ctx.strokeStyle = '#05050f';
            ctx.lineWidth = Math.max(4, s * 0.014);
            ctx.globalAlpha = 0.88;
            ctx.beginPath();
            ctx.moveTo(-s * 0.24, -s * 0.38);
            ctx.lineTo(-s * 0.20, s * 0.55);
            ctx.stroke();

            ctx.fillStyle = color;
            ctx.globalAlpha = 0.45 + bass * 0.4;
            ctx.beginPath();
            ctx.arc(-s * 0.24, -s * 0.38, s * 0.045, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.globalAlpha = 0.92;
        ctx.fillStyle = '#04030a';
        ctx.beginPath();
        ctx.moveTo(0, -s * 0.36);
        ctx.quadraticCurveTo(s * 0.11, -s * 0.32, s * 0.12, -s * 0.16);
        ctx.quadraticCurveTo(s * 0.28, -s * 0.08, s * 0.38, s * 0.52);
        ctx.lineTo(-s * 0.38, s * 0.52);
        ctx.quadraticCurveTo(-s * 0.28, -s * 0.08, -s * 0.12, -s * 0.16);
        ctx.quadraticCurveTo(-s * 0.11, -s * 0.32, 0, -s * 0.36);
        ctx.closePath();
        ctx.fill();

        ctx.strokeStyle = color;
        ctx.globalAlpha = 0.35 + bass * 0.35;
        ctx.lineWidth = Math.max(1.5, s * 0.004);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.shadowBlur = Math.round(14 * (s / 500));
        ctx.shadowColor = color;
        ctx.globalAlpha = 0.85 + bass * 0.15;
        ctx.beginPath();
        ctx.moveTo(-s * 0.042, -s * 0.22);
        ctx.lineTo(-s * 0.015, -s * 0.212);
        ctx.lineTo(-s * 0.032, -s * 0.205);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(s * 0.042, -s * 0.22);
        ctx.lineTo(s * 0.015, -s * 0.212);
        ctx.lineTo(s * 0.032, -s * 0.205);
        ctx.closePath();
        ctx.fill();

        ctx.shadowBlur = 0;
        ctx.globalAlpha = 1;
        ctx.restore();
    }

    function renderHeadphoneIntro(ctx, w, h, cx, cy, progress, waveColor, bass, resScale, allowShake) {
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, w, h);

        const s = Math.min(w, h);
        const pillW = s * 0.19;
        const pillH = s * 0.44;
        const pillX = cx - pillW / 2;
        const pillY = cy - pillH / 2;
        const radius = pillW * 0.36;

        const shake = allowShake ? Math.pow(progress, 3) * 5 * resScale : 0;
        const jx = Math.sin(progress * 95) * shake;
        const jy = Math.cos(progress * 83) * shake;

        ctx.save();
        ctx.translate(jx, jy);

        const bloom = ctx.createRadialGradient(cx, cy + pillH * (0.25 - progress * 0.4), pillW * 0.1, cx, cy, pillH * 0.95);
        bloom.addColorStop(0, waveColor + '66');
        bloom.addColorStop(0.45, '#3b82f633');
        bloom.addColorStop(1, 'transparent');
        ctx.fillStyle = bloom;
        ctx.fillRect(0, 0, w, h);

        ctx.save();
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(pillX, pillY, pillW, pillH, radius);
        else ctx.rect(pillX, pillY, pillW, pillH);
        ctx.fillStyle = '#0c1022';
        ctx.fill();
        ctx.clip();

        const fillRatio = Math.min(1, 0.18 + progress * 0.82);
        const fillH = pillH * fillRatio;
        const fillY = pillY + pillH - fillH;

        ctx.shadowBlur = Math.round(30 * resScale);
        ctx.shadowColor = '#60a5fa';
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(pillX, fillY, pillW, fillH);
        ctx.restore();

        ctx.save();
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(pillX, pillY, pillW, pillH, radius);
        else ctx.rect(pillX, pillY, pillW, pillH);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
        ctx.lineWidth = Math.max(1.5, 2 * resScale);
        ctx.stroke();
        ctx.restore();

        const spreadX = pillW * (0.85 + Math.pow(progress, 2.2) * 0.95);
        const budScale = s * 0.0011;

        const drawEarbud = (x, y, flipX) => {
            ctx.save();
            ctx.translate(x, y);
            ctx.scale(flipX ? -budScale : budScale, budScale);
            ctx.fillStyle = '#f8fafc';
            ctx.shadowBlur = Math.round(18 * resScale);
            ctx.shadowColor = '#60a5fa';

            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(-8, 0, 14, 58, 7);
            else ctx.rect(-8, 0, 14, 58);
            ctx.fill();

            ctx.beginPath();
            ctx.ellipse(10, -6, 24, 19, 0.15, 0, Math.PI * 2);
            ctx.fill();

            ctx.shadowBlur = 0;
            ctx.fillStyle = '#05070f';
            ctx.beginPath();
            ctx.ellipse(18, -6, 4, 8, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(-3, 18, 4, 14);
            ctx.restore();
        };

        const leftBudY = cy - pillH * 0.08 + Math.sin(progress * Math.PI * 2) * (s * 0.04);
        const rightBudY = cy + pillH * 0.06 - Math.sin(progress * Math.PI * 2) * (s * 0.04);
        drawEarbud(cx - spreadX, leftBudY, false);
        drawEarbud(cx + spreadX, rightBudY, true);

        ctx.fillStyle = '#e2e8f0';
        for (let i = 0; i < 28; i++) {
            const seed = (i * 97.3) % 1;
            const ang = i * 2.4 + progress * 3;
            const dist = pillW * (0.55 + seed * 1.15);
            const sx = cx + Math.cos(ang) * dist;
            const sy = cy + Math.sin(ang * 1.3) * (pillH * 0.58);
            const sz = (1.2 + (i % 3) * 1.3) * resScale;
            ctx.globalAlpha = 0.25 + (seed * 0.6) * progress;
            ctx.fillRect(sx, sy, sz, sz);
        }

        ctx.globalAlpha = 1;
        ctx.restore();
    }

    registry[12] = {
        name: 'Hardtekk Phonk',
        icon: '😈',
        desc: 'Liquid neon plasma ring, precision kick-drop shake, AirPods intro & custom logo disc.',
        newBadge: true,
        ownBackground: true,

        render(engine, ctx, w, h, cx, cy, data, isBeat) {
            const state = engine.state;
            const config = engine.config;
            const waveColor = config.waveColor || '#a855f7';
            const freqData = data.freq;
            const t = engine.nowSec();

            const effectiveMinDim = engine.getActiveMinDim ? engine.getActiveMinDim(w, h) : Math.min(w, h);
            const resScale = Math.max(0.55, effectiveMinDim / 480);
            const bloomMul = (typeof config.bloomIntensity === 'number' ? config.bloomIntensity : 60) / 60;
            const shakeMode = config.shakeMode || 'punchy';
            const shakeModeMul = shakeMode === 'off' ? 0 : (shakeMode === 'gentle' ? 0.45 : (shakeMode === 'extreme' ? 1.5 : 1.0));

            const introDur = typeof config.phonkIntroDuration === 'number' ? config.phonkIntroDuration : 0;
            const songTime = getTrackSongTime(engine, introDur);
            if (config.phonkIntroEnabled && introDur > 0 && songTime >= 0 && songTime < introDur) {
                let bassNow = 0;
                for (let i = 3; i < Math.min(18, freqData.length); i++) bassNow += freqData[i];
                bassNow = (bassNow / 15) / 255;
                renderHeadphoneIntro(ctx, w, h, cx, cy, songTime / introDur, waveColor, bassNow, resScale, shakeModeMul > 0);
                return;
            }

            // Compute sub-bass skipping DC bins (0..2)
            let bass = 0;
            const bassStart = 3;
            const bassEnd = Math.min(22, freqData.length);
            for (let i = bassStart; i < bassEnd; i++) bass += freqData[i];
            bass = bassEnd > bassStart ? (bass / (bassEnd - bassStart)) / 255 : 0;

            const isActivePlayback = state.isPlaying || state.exportTime !== null;
            const isIdle = !isActivePlayback;
            if (isIdle) {
                bass = 0.06 + Math.pow(Math.max(0, Math.sin(t * 2.4)), 4) * 0.08;
            }

            const dt = state.lastPhonkT ? Math.min(Math.abs(t - state.lastPhonkT), 0.1) : 0.016;
            state.lastPhonkT = t;

            // Precision kick-drum impact envelope: strictly driven by Predictive AI map or verified transient beat
            if (state.phonkKickEnv === undefined) state.phonkKickEnv = 0;
            if (isIdle) {
                state.phonkKickEnv *= Math.pow(0.5, dt / 0.06);
                if (state.phonkKickEnv < 0.005) state.phonkKickEnv = 0;
            } else if (state.hasPredictiveMap && config.predictiveEnabled !== false) {
                const predKick = Math.min(1.2, (state.predShake || 0) * 1.05 + (state.predFlash || 0) * 0.35);
                if (predKick > state.phonkKickEnv) {
                    state.phonkKickEnv = predKick;
                } else {
                    state.phonkKickEnv *= Math.pow(0.5, dt / 0.09);
                }
            } else if (isBeat && config.beatEnabled !== false) {
                // Only fire on true BeatDetector transient peaks — NEVER on sustained bass > 0.62
                state.phonkKickEnv = Math.min(1.0, Math.max(state.phonkKickEnv, 0.45 + bass * 0.65));
            } else {
                state.phonkKickEnv *= Math.pow(0.5, dt / 0.09);
            }
            const kickEnv = Math.min(1.2, state.phonkKickEnv);
            const buildupTension = (state.hasPredictiveMap && isActivePlayback && config.predictiveEnabled !== false) ? (state.predBuildup || 0) : 0;

            if (config.logoRotateRing && isActivePlayback) {
                state.logoAngle = (state.logoAngle || 0) + dt * (0.4 + bass * 1.4 + kickEnv * 1.0);
            } else if (!config.logoRotateRing) {
                state.logoAngle = 0;
            }
            const rotOffset = state.logoAngle || 0;

            // Camera shake & zoom punch: strictly 0 when idle, shakeMode === 'off', or shakeSetting === 0
            const shakeSetting = typeof config.logoShakeIntensity === 'number' ? config.logoShakeIntensity : 16;
            const activeShake = (isActivePlayback && shakeModeMul > 0 && shakeSetting > 0 && kickEnv > 0.08)
                ? shakeSetting * shakeModeMul * Math.pow(kickEnv, 1.55) * 1.15 * resScale
                : 0;
            const shakeX = activeShake > 0 ? Math.sin(t * 48) * activeShake : 0;
            const shakeY = activeShake > 0 ? Math.cos(t * 41) * activeShake * 0.72 : 0;
            const zoomPunch = isActivePlayback && shakeModeMul > 0
                ? 1.0 + kickEnv * 0.085 * Math.min(1.3, shakeModeMul) + buildupTension * 0.04
                : 1.0;

            ctx.fillStyle = '#020208';
            ctx.fillRect(0, 0, w, h);

            ctx.save();
            ctx.translate(cx + shakeX, cy + shakeY);
            ctx.scale(zoomPunch, zoomPunch);
            ctx.translate(-cx, -cy);

            // 1. Background Artwork
            const bgMedia = (state.bgVideo && state.bgVideo.readyState >= 2 && state.bgVideo.videoWidth > 0)
                ? state.bgVideo
                : state.bgImg;
            if (bgMedia) {
                const mw = bgMedia.videoWidth || bgMedia.width || 1;
                const mh = bgMedia.videoHeight || bgMedia.height || 1;
                const scale = Math.max(w / mw, h / mh);
                const bw = mw * scale;
                const bh = mh * scale;
                const baseOp = ((typeof config.bgOpacity === 'number' ? config.bgOpacity : 80) / 100);
                ctx.globalAlpha = Math.min(1, baseOp * (0.88 + kickEnv * 0.16));
                if (engine.drawBackdrop) engine.drawBackdrop(ctx, bgMedia, w, h); else ctx.drawImage(bgMedia, (w - bw) / 2, (h - bh) / 2, bw, bh);
                ctx.globalAlpha = 1;

                const vig = ctx.createRadialGradient(cx, cy, effectiveMinDim * 0.12, cx, cy, Math.max(w, h) * 0.68);
                vig.addColorStop(0, waveColor + '22');
                vig.addColorStop(1, 'rgba(2, 2, 10, 0.82)');
                ctx.fillStyle = vig;
                ctx.fillRect(0, 0, w, h);
            } else {
                drawProceduralBackdrop(ctx, w, h, cx, cy, config.phonkBgTheme || 'mage', waveColor, bass, isBeat && isActivePlayback, t);
            }

            // 2. Radial Hyperspace Streak Sparks
            if (config.logoParticles !== false) {
                if (!state.phonkSparks || state.phonkSparks.length !== 90) {
                    state.phonkSparks = [];
                    for (let i = 0; i < 90; i++) {
                        state.phonkSparks.push({
                            angle: Math.random() * Math.PI * 2,
                            dist: Math.random(),
                            speed: 0.22 + Math.random() * 0.45,
                            len: 6 + Math.random() * 14
                        });
                    }
                }
                const maxSparkDist = Math.hypot(cx, cy);
                const minSparkDist = effectiveMinDim * 0.14;
                const sparkSpeedMul = isIdle ? 0.18 : (0.45 + bass * 2.4 + kickEnv * 1.6);

                ctx.save();
                ctx.translate(cx, cy);
                ctx.strokeStyle = '#ffffff';
                ctx.lineCap = 'round';

                for (let i = 0; i < state.phonkSparks.length; i++) {
                    const sp = state.phonkSparks[i];
                    sp.dist += sp.speed * sparkSpeedMul * dt;
                    if (sp.dist > 1) {
                        sp.dist = 0.05 + Math.random() * 0.12;
                        sp.angle = Math.random() * Math.PI * 2;
                    }
                    const r1 = minSparkDist + sp.dist * (maxSparkDist - minSparkDist);
                    const streakLen = sp.len * resScale * (0.6 + sp.dist * 1.3 + kickEnv * 1.3);
                    const r2 = r1 + streakLen;
                    const ca = Math.cos(sp.angle);
                    const sa = Math.sin(sp.angle);

                    ctx.globalAlpha = Math.min(0.88, sp.dist * (0.45 + bass * 0.45));
                    ctx.lineWidth = (1.2 + sp.dist * 1.4) * resScale;
                    ctx.beginPath();
                    ctx.moveTo(ca * r1, sa * r1);
                    ctx.lineTo(ca * r2, sa * r2);
                    ctx.stroke();
                }
                ctx.restore();
            }

            // 3. Liquid Neon Plasma Ring + Zoom-Blur Echoes
            const baseR = effectiveMinDim * 0.185;
            const sens = config.sensitivity;
            const thickMul = (typeof config.logoLineThickness === 'number' ? config.logoLineThickness : 2) / 2;
            const baseGlow = (typeof config.logoGlowSize === 'number' ? config.logoGlowSize : 40) * resScale * Math.max(0.25, bloomMul);

            ctx.save();
            ctx.translate(cx, cy);

            const rawRayCount = typeof config.logoRayCount === 'number' ? config.logoRayCount : 128;
            const ptsCount = Math.max(32, Math.min(128, Math.round(rawRayCount / 2 / 2) * 2));
            const halfPts = ptsCount / 2;
            const ringStartBin = 3;
            const ringSpan = Math.max(16, Math.floor(freqData.length * 0.36) - ringStartBin);

            const buildRingPoints = (scaleMul, phaseShift) => {
                const arr = [];
                for (let i = 0; i < ptsCount; i++) {
                    const symIdx = i <= halfPts ? i : ptsCount - i;
                    const norm = symIdx / halfPts;

                    let rawVal = 0;
                    if (isIdle) {
                        rawVal = (0.08 + 0.05 * Math.sin(norm * Math.PI * 4 + t * 2.2)) * Math.min(1.5, sens) * 0.45;
                    } else {
                        const binIdx = Math.min(freqData.length - 1, ringStartBin + Math.floor(Math.pow(norm, 1.2) * ringSpan));
                        rawVal = (freqData[binIdx] / 255) * sens;
                    }

                    const hornBoost = norm < 0.28
                        ? Math.sin((norm / 0.28) * Math.PI) * (0.45 + bass * 0.95)
                        : Math.sin(norm * Math.PI * 3 + t * 3.5 + phaseShift) * 0.15;

                    const displacement = Math.min(baseR * 1.15, Math.max(0, (rawVal * 0.52 + hornBoost * rawVal * 0.55) * baseR * scaleMul));
                    const angle = (i / ptsCount) * Math.PI * 2 - Math.PI / 2 + rotOffset;
                    const r = baseR * scaleMul + displacement;
                    arr.push({
                        x: Math.cos(angle) * r,
                        y: Math.sin(angle) * r,
                        r,
                        angle,
                        val: rawVal
                    });
                }
                return arr;
            };

            const drawSmoothClosedLoop = (pts) => {
                const len = pts.length;
                ctx.beginPath();
                const startMidX = (pts[len - 1].x + pts[0].x) / 2;
                const startMidY = (pts[len - 1].y + pts[0].y) / 2;
                ctx.moveTo(startMidX, startMidY);
                for (let i = 0; i < len; i++) {
                    const curr = pts[i];
                    const next = pts[(i + 1) % len];
                    const midX = (curr.x + next.x) / 2;
                    const midY = (curr.y + next.y) / 2;
                    ctx.quadraticCurveTo(curr.x, curr.y, midX, midY);
                }
                ctx.closePath();
            };

            const echoCount = kickEnv > 0.25 ? 3 : 1;
            for (let e = echoCount; e >= 1; e--) {
                const echoScale = 1 + (e / echoCount) * kickEnv * 0.22;
                const echoPts = buildRingPoints(echoScale, e * 0.4);
                drawSmoothClosedLoop(echoPts);
                ctx.strokeStyle = waveColor;
                ctx.lineWidth = (4 + kickEnv * 5) * (1 - e * 0.2) * resScale * thickMul;
                ctx.globalAlpha = (0.16 + kickEnv * 0.22) / e;
                ctx.stroke();
            }

            const outerPts = buildRingPoints(1.06, 1.3);
            drawSmoothClosedLoop(outerPts);
            ctx.strokeStyle = waveColor;
            ctx.lineWidth = 5.5 * resScale * thickMul;
            ctx.globalAlpha = 0.65;
            ctx.shadowBlur = baseGlow;
            ctx.shadowColor = waveColor;
            ctx.stroke();

            const mainPts = buildRingPoints(1.0, 0);
            drawSmoothClosedLoop(mainPts);
            ctx.strokeStyle = waveColor;
            ctx.lineWidth = (8.5 + bass * 4) * resScale * thickMul;
            ctx.globalAlpha = 0.95;
            ctx.shadowBlur = baseGlow * 1.2;
            ctx.shadowColor = waveColor;
            ctx.stroke();

            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = (2.8 + bass * 1.5) * resScale * Math.max(0.75, thickMul * 0.85);
            ctx.globalAlpha = 0.98;
            ctx.shadowBlur = 12 * resScale * Math.max(0.3, bloomMul);
            ctx.shadowColor = '#ffffff';
            ctx.stroke();

            // Inner Triangular Bass Spikes
            ctx.fillStyle = '#ffffff';
            ctx.shadowBlur = 10 * resScale * Math.max(0.3, bloomMul);
            ctx.shadowColor = waveColor;
            const teethCount = 12;
            if (!isIdle) {
                for (let k = 0; k < teethCount; k++) {
                    const a = (k / teethCount) * Math.PI * 2 + t * 0.3 + rotOffset;
                    const binIdx = 3 + ((k * 5) % Math.max(1, Math.min(58, freqData.length - 3)));
                    const fVal = (freqData[binIdx] / 255) * sens;
                    if (fVal < 0.38) continue;
                    const toothBaseR = baseR * 0.98;
                    const toothTipR = toothBaseR + (8 + fVal * 13) * resScale;
                    const spread = 0.045;
                    ctx.beginPath();
                    ctx.moveTo(Math.cos(a - spread) * toothBaseR, Math.sin(a - spread) * toothBaseR);
                    ctx.lineTo(Math.cos(a) * toothTipR, Math.sin(a) * toothTipR);
                    ctx.lineTo(Math.cos(a + spread) * toothBaseR, Math.sin(a + spread) * toothBaseR);
                    ctx.closePath();
                    ctx.globalAlpha = Math.min(0.95, fVal * 0.72);
                    ctx.fill();
                }
            }
            ctx.shadowBlur = 0;
            ctx.globalAlpha = 1;

            // 4. Center Circular Emblem / Logo Disc
            ctx.save();
            ctx.beginPath();
            ctx.arc(0, 0, baseR * 0.94, 0, Math.PI * 2);
            ctx.clip();

            if (state.logoImg) {
                const s = Math.max(
                    (baseR * 1.9) / state.logoImg.width,
                    (baseR * 1.9) / state.logoImg.height
                );
                const lw = state.logoImg.width * s;
                const lh = state.logoImg.height * s;
                ctx.drawImage(state.logoImg, -lw / 2, -lh / 2, lw, lh);
            } else {
                const discGrad = ctx.createRadialGradient(0, -baseR * 0.2, baseR * 0.05, 0, 0, baseR);
                discGrad.addColorStop(0, '#160d2e');
                discGrad.addColorStop(0.7, '#06040e');
                discGrad.addColorStop(1, '#020106');
                ctx.fillStyle = discGrad;
                ctx.fillRect(-baseR, -baseR, baseR * 2, baseR * 2);

                ctx.fillStyle = waveColor;
                ctx.globalAlpha = 0.25 + kickEnv * 0.45;
                ctx.beginPath();
                ctx.arc(0, baseR * 0.15, baseR * (0.42 + kickEnv * 0.18), 0, Math.PI * 2);
                ctx.fill();

                ctx.globalAlpha = 0.92;
                ctx.fillStyle = '#ffffff';
                ctx.shadowBlur = 16 * resScale;
                ctx.shadowColor = waveColor;
                const cr = baseR * 0.34;
                ctx.beginPath();
                ctx.moveTo(-cr * 0.75, -cr * 0.45);
                ctx.lineTo(-cr * 0.9, -cr * 0.95);
                ctx.lineTo(-cr * 0.35, -cr * 0.65);
                ctx.lineTo(0, -cr * 1.05);
                ctx.lineTo(cr * 0.35, -cr * 0.65);
                ctx.lineTo(cr * 0.9, -cr * 0.95);
                ctx.lineTo(cr * 0.75, -cr * 0.45);
                ctx.closePath();
                ctx.fill();

                ctx.fillRect(-cr * 0.7, -cr * 0.28, cr * 0.6, cr * 1.15);
                ctx.fillRect(cr * 0.1, -cr * 0.28, cr * 0.6, cr * 0.85);
                ctx.fillStyle = '#070410';
                ctx.shadowBlur = 0;
                ctx.fillRect(-cr * 0.48, -cr * 0.06, cr * 0.22, cr * 0.35);
                ctx.fillRect(cr * 0.3, -cr * 0.06, cr * 0.22, cr * 0.35);
            }
            ctx.restore();

            ctx.beginPath();
            ctx.arc(0, 0, baseR * 0.94, 0, Math.PI * 2);
            ctx.strokeStyle = waveColor;
            ctx.lineWidth = 2.5 * resScale;
            ctx.globalAlpha = 0.85;
            ctx.stroke();

            ctx.restore();
            ctx.restore();
        }
    };

    function getTrackSongTime(engine, introDur) {
        if (engine.state && engine.state.exportTime !== null && engine.state.exportTime !== undefined) {
            return engine.state.exportTime;
        }
        const el = window.__wfAudioElement;
        if (el && el.src && el.src !== window.location.href) {
            return el.currentTime || 0;
        }
        return (introDur || 3.5) + 1;
    }
})(window.WaveForgeVisualizers = window.WaveForgeVisualizers || {});
