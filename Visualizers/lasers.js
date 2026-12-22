/*
 * WaveForge — Club Laser Stage mode (mode 6) — NEW in v12.0
 * Built for High-Bass Party, Festival EDM, Club Dance & House tracks.
 * Features sweeping volumetric festival laser beams, smoky club haze,
 * beat-locked strobe ceiling fixtures, and pulsing floor bass shockwaves.
 */
(function (registry) {
    'use strict';

    registry[6] = {
        name: 'Club Laser Stage',
        icon: '🎆',
        desc: 'Sweeping festival laser beams, smoky club haze, beat strobes & high-bass floor shockwaves.',
        ownBackground: true,

        render(engine, ctx, w, h, cx, cy, data, isBeat) {
            const state = engine.state;
            const config = engine.config;
            const freqData = data.freq;
            const t = engine.nowSec();
            const isActive = state.isPlaying || state.exportTime !== null;
            const minDim = engine.getActiveMinDim ? engine.getActiveMinDim(w, h) : Math.min(w, h);
            const resScale = Math.max(0.6, minDim / 500);

            const dt = state.lastLaserT ? Math.min(Math.abs(t - state.lastLaserT), 0.1) : 0.016;
            state.lastLaserT = t;

            // Compute sub-bass & highs (skipping DC bins 0..2)
            let bass = 0, highs = 0;
            if (isActive) {
                for (let i = 3; i < Math.min(18, freqData.length); i++) bass += freqData[i];
                bass = (bass / 15) / 255;
                for (let i = 50; i < Math.min(130, freqData.length); i++) highs += freqData[i];
                highs = (highs / 80) / 255;
            }

            if (state.laserStrobe === undefined) state.laserStrobe = 0;
            const predHit = (state.hasPredictiveMap && isActive) ? Math.max(state.predShake || 0, state.predFlash || 0) : 0;
            if (isActive && (isBeat || predHit > 0.42)) {
                state.laserStrobe = Math.min(1, Math.max(state.laserStrobe, 0.55 + Math.max(bass, predHit) * 0.45));
            } else {
                state.laserStrobe *= Math.pow(0.5, dt / 0.08);
            }
            const strobe = state.laserStrobe;

            const c0 = engine.getColor(0);
            const c1 = engine.getColor(1);
            const c2 = engine.getColor(2 % engine.palette.length);

            // 1. Dark Club Arena Backdrop
            ctx.fillStyle = '#030308';
            ctx.fillRect(0, 0, w, h);

            const bgMedia = (state.bgVideo && state.bgVideo.readyState >= 2 && state.bgVideo.videoWidth > 0)
                ? state.bgVideo
                : state.bgImg;
            if (bgMedia) {
                const mw = bgMedia.videoWidth || bgMedia.width || 1;
                const mh = bgMedia.videoHeight || bgMedia.height || 1;
                const scale = Math.max(w / mw, h / mh);
                ctx.save();
                ctx.globalAlpha = ((config.bgOpacity || 80) / 100) * 0.42;
                if (engine.drawBackdrop) engine.drawBackdrop(ctx, bgMedia, w, h); else ctx.drawImage(bgMedia, (w - mw * scale) / 2, (h - mh * scale) / 2, mw * scale, mh * scale);
                ctx.restore();
            }

            // 2. Smoky Club Haze Glow at Horizon
            const stageY = h * 0.72;
            const haze = ctx.createRadialGradient(cx, stageY, minDim * 0.05, cx, stageY, Math.max(w, h) * 0.72);
            haze.addColorStop(0, c0 + (strobe > 0.3 ? '52' : '2c'));
            haze.addColorStop(0.45, c1 + '1a');
            haze.addColorStop(1, 'transparent');
            ctx.fillStyle = haze;
            ctx.fillRect(0, 0, w, h);

            // 3. Sweeping Volumetric Festival Laser Cones from 4 Ceiling Rigs
            const rigPositions = [w * 0.14, w * 0.38, w * 0.62, w * 0.86];
            const rigY = h * 0.03;
            const beamColors = [c0, c1, c2, c0];
            // Sweep position grows with the current speed, so louder parts sweep faster without the beams jumping
            state.laserBass = (state.laserBass || 0) + (bass - (state.laserBass || 0)) * Math.min(1, dt * 8);
            state.laserSweep = (state.laserSweep || 0) + (isActive ? (1.1 + state.laserBass * 1.4) : 0.35) * dt;

            ctx.save();
            ctx.globalCompositeOperation = 'lighter';

            for (let r = 0; r < rigPositions.length; r++) {
                const rx = rigPositions[r];
                const col = beamColors[r];
                const baseSweep = Math.sin(state.laserSweep + r * 1.45) * 0.42;
                const fanCount = 3;

                for (let b = 0; b < fanCount; b++) {
                    const spread = (b - 1) * (0.16 + highs * 0.12);
                    const angle = Math.PI / 2 + baseSweep + spread + (r < 2 ? 0.12 : -0.12);
                    const beamLen = Math.hypot(w, h) * 1.1;
                    const halfCone = 0.022 + bass * 0.024 + strobe * 0.018;

                    const x1 = rx + Math.cos(angle - halfCone) * beamLen;
                    const y1 = rigY + Math.sin(angle - halfCone) * beamLen;
                    const x2 = rx + Math.cos(angle + halfCone) * beamLen;
                    const y2 = rigY + Math.sin(angle + halfCone) * beamLen;

                    const bGrad = ctx.createLinearGradient(rx, rigY, rx + Math.cos(angle) * (h * 0.95), rigY + Math.sin(angle) * (h * 0.95));
                    bGrad.addColorStop(0, '#ffffff');
                    bGrad.addColorStop(0.12, col + (strobe > 0.3 ? 'cc' : '88'));
                    bGrad.addColorStop(0.7, col + '22');
                    bGrad.addColorStop(1, 'transparent');

                    ctx.fillStyle = bGrad;
                    ctx.globalAlpha = 0.28 + bass * 0.32 + strobe * 0.25;
                    ctx.beginPath();
                    ctx.moveTo(rx, rigY);
                    ctx.lineTo(x1, y1);
                    ctx.lineTo(x2, y2);
                    ctx.closePath();
                    ctx.fill();

                    // Sharp core laser line
                    ctx.strokeStyle = '#ffffff';
                    ctx.globalAlpha = 0.22 + strobe * 0.45;
                    ctx.lineWidth = (1.1 + strobe * 1.4) * resScale;
                    ctx.beginPath();
                    ctx.moveTo(rx, rigY);
                    ctx.lineTo(rx + Math.cos(angle) * beamLen, rigY + Math.sin(angle) * beamLen);
                    ctx.stroke();
                }

                // Glowing ceiling fixture bulb
                const bulbG = ctx.createRadialGradient(rx, rigY, 0, rx, rigY, (24 + strobe * 32) * resScale);
                bulbG.addColorStop(0, '#ffffff');
                bulbG.addColorStop(0.35, col + 'cc');
                bulbG.addColorStop(1, 'transparent');
                ctx.globalAlpha = 0.75 + strobe * 0.25;
                ctx.fillStyle = bulbG;
                ctx.beginPath();
                ctx.arc(rx, rigY, (24 + strobe * 32) * resScale, 0, Math.PI * 2);
                ctx.fill();
            }

            // 4. Center Stage Bass Energy Equalizer Arc + Floor Reflection
            const numBars = 40;
            const stageW = w * 0.78;
            const startX = cx - stageW / 2;
            const barStep = stageW / numBars;
            const barW = Math.max(2.5 * resScale, barStep * 0.58);
            const sens = config.sensitivity || 1.6;

            for (let i = 0; i < numBars; i++) {
                const distC = Math.abs(i - (numBars - 1) / 2) / (numBars / 2);
                const bin = 3 + Math.floor(distC * (freqData.length * 0.38));
                const v = isActive ? Math.min(1, (freqData[bin] / 255) * sens * (1 - distC * 0.25)) : 0.05;
                const bh = Math.max(3 * resScale, v * h * 0.24);
                const bx = startX + i * barStep + (barStep - barW) / 2;
                const col = i % 2 === 0 ? c0 : c1;

                ctx.fillStyle = col;
                ctx.globalAlpha = 0.65 + strobe * 0.3;
                ctx.fillRect(bx, stageY - bh, barW, bh);

                // Glossy club floor mirror reflection
                ctx.globalAlpha = 0.22;
                ctx.fillRect(bx, stageY + 3 * resScale, barW, bh * 0.45);
            }

            // 5. Expanding Drop Shockwave Ellipses on the Stage Floor
            if (!state.laserWaves) state.laserWaves = [];
            if (isActive && (strobe > 0.72) && (!state.lastLaserWaveT || t - state.lastLaserWaveT > 0.28)) {
                state.laserWaves.push({ r: 0.05, alpha: 0.85, col: c2 });
                state.lastLaserWaveT = t;
            }
            for (let i = state.laserWaves.length - 1; i >= 0; i--) {
                const lw = state.laserWaves[i];
                lw.r += dt * 1.15;
                lw.alpha *= Math.pow(0.25, dt);
                if (lw.r > 1.2 || lw.alpha < 0.03) {
                    state.laserWaves.splice(i, 1);
                    continue;
                }
                ctx.strokeStyle = lw.col;
                ctx.globalAlpha = lw.alpha;
                ctx.lineWidth = (2.5 * (1 - lw.r * 0.6)) * resScale;
                ctx.beginPath();
                ctx.ellipse(cx, stageY + h * 0.08, lw.r * w * 0.55, lw.r * h * 0.14, 0, 0, Math.PI * 2);
                ctx.stroke();
            }

            ctx.restore();
            ctx.globalAlpha = 1;
        }
    };
})(window.WaveForgeVisualizers = window.WaveForgeVisualizers || {});
