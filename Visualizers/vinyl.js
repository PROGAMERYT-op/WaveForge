/*
 * WaveForge — Vinyl Showcase mode (mode 2) — NEW in v11.0
 * Spinning 12-inch vinyl record with realistic grooves, specular light sheen,
 * custom cover-art center label, animated tonearm, and warm reactive groove halo.
 */
(function (registry) {
    'use strict';

    registry[2] = {
        name: 'Vinyl Showcase',
        icon: '💿',
        desc: 'Spinning 12-inch vinyl record with cover-art center label, tonearm & reactive groove halo.',
        newBadge: true,
        ownBackground: true,

        render(engine, ctx, w, h, cx, cy, data, isBeat) {
            const state = engine.state;
            const config = engine.config;
            const freqData = data.freq;
            const t = engine.nowSec();
            const isActive = state.isPlaying || state.exportTime !== null;

            const minDim = engine.getActiveMinDim ? engine.getActiveMinDim(w, h) : Math.min(w, h);
            const resScale = Math.max(0.55, minDim / 500);
            const c0 = engine.getColor(0);
            const c1 = engine.getColor(1);

            let bass = 0;
            if (isActive) {
                for (let i = 3; i < Math.min(18, freqData.length); i++) bass += freqData[i];
                bass = (bass / 15) / 255;
            }
            let highs = 0;
            if (isActive) {
                for (let i = 45; i < Math.min(120, freqData.length); i++) highs += freqData[i];
                highs = (highs / 75) / 255;
            }

            const dt = state.lastVinylT ? Math.min(Math.abs(t - state.lastVinylT), 0.1) : 0.016;
            state.lastVinylT = t;
            // Smooth 33.3 RPM spin when playing, gentle coast-down when paused
            if (state.vinylSpeed === undefined) state.vinylSpeed = 0;
            const targetSpin = isActive ? (1.15 * (state.playbackSpeed || 1)) : 0;
            state.vinylSpeed += (targetSpin - state.vinylSpeed) * Math.min(1, dt * 4.5);
            state.vinylAngle = (state.vinylAngle || 0) + state.vinylSpeed * dt;

            // Tonearm engagement angle (rests off-record when paused, tracks grooves when playing)
            if (state.tonearmProg === undefined) state.tonearmProg = 0;
            state.tonearmProg += ((isActive ? 1 : 0) - state.tonearmProg) * Math.min(1, dt * 5);

            // 1. Ambient Backdrop (Uploaded BG or blurred cover art or warm studio gradient)
            ctx.fillStyle = '#07070c';
            ctx.fillRect(0, 0, w, h);

            const bgMedia = (state.bgVideo && state.bgVideo.readyState >= 2 && state.bgVideo.videoWidth > 0)
                ? state.bgVideo
                : (state.bgImg || state.logoImg);

            if (bgMedia) {
                const mw = bgMedia.videoWidth || bgMedia.width || 1;
                const mh = bgMedia.videoHeight || bgMedia.height || 1;
                const scale = Math.max(w / mw, h / mh) * 1.08;
                const bw = mw * scale;
                const bh = mh * scale;
                ctx.save();
                ctx.globalAlpha = state.bgImg || state.bgVideo ? ((config.bgOpacity || 80) / 100) * 0.55 : 0.30;
                if (engine.drawBackdrop) engine.drawBackdrop(ctx, bgMedia, w, h, { scale: 1.08 }); else ctx.drawImage(bgMedia, (w - bw) / 2, (h - bh) / 2, bw, bh);
                ctx.restore();
            }

            // Warm dark studio radial vignette
            const vig = ctx.createRadialGradient(cx, cy, minDim * 0.12, cx, cy, Math.max(w, h) * 0.72);
            vig.addColorStop(0, c0 + (isBeat && isActive ? '34' : '20'));
            vig.addColorStop(0.55, 'rgba(9, 9, 14, 0.78)');
            vig.addColorStop(1, 'rgba(4, 4, 8, 0.96)');
            ctx.fillStyle = vig;
            ctx.fillRect(0, 0, w, h);

            // Floating ambient dust motes
            if (!state.vinylDust || state.vinylDust.length !== 36) {
                state.vinylDust = [];
                for (let i = 0; i < 36; i++) {
                    state.vinylDust.push({
                        x: Math.random(),
                        y: Math.random(),
                        r: 0.8 + Math.random() * 1.8,
                        sp: 0.01 + Math.random() * 0.025,
                        ph: Math.random() * Math.PI * 2
                    });
                }
            }
            ctx.save();
            for (let i = 0; i < state.vinylDust.length; i++) {
                const d = state.vinylDust[i];
                d.y -= d.sp * dt * (isActive ? 1.4 : 0.4);
                if (d.y < -0.02) { d.y = 1.02; d.x = Math.random(); }
                const dx = d.x * w + Math.sin(t * 0.9 + d.ph) * 12 * resScale;
                const dy = d.y * h;
                ctx.globalAlpha = 0.14 + highs * 0.25;
                ctx.fillStyle = i % 2 === 0 ? '#ffffff' : c1;
                ctx.beginPath();
                ctx.arc(dx, dy, d.r * resScale, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();

            // 2. Reactive Outer Halo Ring around the vinyl platter
            const discR = minDim * 0.34;
            const pulseR = discR * (1 + bass * 0.028);

            ctx.save();
            ctx.translate(cx, cy);

            // Subtle audio-reactive outer spectrum arc
            const arcBars = 72;
            const sens = config.sensitivity || 1.4;
            ctx.lineCap = 'round';
            for (let i = 0; i < arcBars; i++) {
                const ang = (i / arcBars) * Math.PI * 2 - Math.PI / 2;
                const bin = 3 + Math.floor((i % (arcBars / 2)) / (arcBars / 2) * (freqData.length * 0.38));
                const v = isActive ? Math.min(1, (freqData[bin] / 255) * sens * 0.72) : 0.04;
                const rIn = pulseR + 6 * resScale;
                const rOut = rIn + (4 + v * minDim * 0.075);
                ctx.strokeStyle = i % 2 === 0 ? c0 : c1;
                ctx.globalAlpha = 0.22 + v * 0.68;
                ctx.lineWidth = Math.max(1.8, 2.6 * resScale);
                ctx.beginPath();
                ctx.moveTo(Math.cos(ang) * rIn, Math.sin(ang) * rIn);
                ctx.lineTo(Math.cos(ang) * rOut, Math.sin(ang) * rOut);
                ctx.stroke();
            }
            ctx.globalAlpha = 1;

            // Drop shadow under platter
            ctx.save();
            ctx.shadowBlur = 42 * resScale;
            ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
            ctx.fillStyle = '#0a0a0e';
            ctx.beginPath();
            ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();

            // 3. Vinyl Disc Body + Grooves
            ctx.save();
            ctx.rotate(state.vinylAngle);

            const discGrad = ctx.createRadialGradient(0, 0, pulseR * 0.34, 0, 0, pulseR);
            discGrad.addColorStop(0, '#17171f');
            discGrad.addColorStop(0.45, '#0b0b10');
            discGrad.addColorStop(0.85, '#14141c');
            discGrad.addColorStop(1, '#08080c');
            ctx.fillStyle = discGrad;
            ctx.beginPath();
            ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
            ctx.fill();

            // Fine concentric vinyl grooves
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.045)';
            ctx.lineWidth = Math.max(0.7, 0.9 * resScale);
            const grooveCount = 26;
            for (let g = 0; g < grooveCount; g++) {
                const gr = pulseR * (0.40 + (g / grooveCount) * 0.56);
                ctx.beginPath();
                ctx.arc(0, 0, gr, 0, Math.PI * 2);
                ctx.stroke();
            }

            // Center Label (Custom Uploaded Cover Art / Logo OR sleek color-matched label)
            const labelR = pulseR * 0.36;
            ctx.save();
            ctx.beginPath();
            ctx.arc(0, 0, labelR, 0, Math.PI * 2);
            ctx.clip();

            const labelMedia = state.logoImg || state.bgImg;
            if (labelMedia) {
                const ls = Math.max((labelR * 2) / labelMedia.width, (labelR * 2) / labelMedia.height);
                const lw = labelMedia.width * ls;
                const lh = labelMedia.height * ls;
                ctx.drawImage(labelMedia, -lw / 2, -lh / 2, lw, lh);
            } else {
                const lblGrad = ctx.createLinearGradient(-labelR, -labelR, labelR, labelR);
                lblGrad.addColorStop(0, c0);
                lblGrad.addColorStop(1, c1);
                ctx.fillStyle = lblGrad;
                ctx.fillRect(-labelR, -labelR, labelR * 2, labelR * 2);

                ctx.strokeStyle = 'rgba(255,255,255,0.35)';
                ctx.lineWidth = 1.5 * resScale;
                ctx.beginPath();
                ctx.arc(0, 0, labelR * 0.82, 0, Math.PI * 2);
                ctx.stroke();

                ctx.fillStyle = 'rgba(255,255,255,0.92)';
                ctx.font = `700 ${Math.round(labelR * 0.19)}px "Plus Jakarta Sans", sans-serif`;
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('WAVEFORGE', 0, -labelR * 0.42);
                ctx.font = `500 ${Math.round(labelR * 0.13)}px "JetBrains Mono", monospace`;
                ctx.fillStyle = 'rgba(255,255,255,0.72)';
                ctx.fillText('33⅓ RPM · HI-FI', 0, labelR * 0.46);
            }
            ctx.restore();

            // Label rim & spindle hole
            ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
            ctx.lineWidth = 1.5 * resScale;
            ctx.beginPath();
            ctx.arc(0, 0, labelR, 0, Math.PI * 2);
            ctx.stroke();

            ctx.fillStyle = '#09090d';
            ctx.beginPath();
            ctx.arc(0, 0, pulseR * 0.045, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.28)';
            ctx.lineWidth = 1.2 * resScale;
            ctx.stroke();

            ctx.restore(); // end vinyl rotation

            // 4. Static Anisotropic Specular Sheen (stays fixed to studio lighting as disc rotates)
            ctx.save();
            ctx.beginPath();
            ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
            ctx.clip();
            const sheen = ctx.createLinearGradient(-pulseR, -pulseR, pulseR, pulseR);
            sheen.addColorStop(0, 'rgba(255,255,255,0.0)');
            sheen.addColorStop(0.42, 'rgba(255,255,255,0.02)');
            sheen.addColorStop(0.5, 'rgba(255,255,255,0.12)');
            sheen.addColorStop(0.58, 'rgba(255,255,255,0.02)');
            sheen.addColorStop(1, 'rgba(255,255,255,0.0)');
            ctx.fillStyle = sheen;
            ctx.fillRect(-pulseR, -pulseR, pulseR * 2, pulseR * 2);
            ctx.restore();

            // Outer polished rim highlight
            ctx.strokeStyle = c0 + '66';
            ctx.lineWidth = 1.8 * resScale;
            ctx.beginPath();
            ctx.arc(0, 0, pulseR, 0, Math.PI * 2);
            ctx.stroke();

            ctx.restore(); // end translate(cx, cy)

            // 5. Minimalist Studio Tonearm (top-right of platter)
            const pivotX = cx + pulseR * 0.96;
            const pivotY = cy - pulseR * 0.78;
            const restAngle = 0.24;
            const playAngle = 0.56 + bass * 0.015;
            const armAngle = restAngle + (playAngle - restAngle) * state.tonearmProg;
            const armLen = pulseR * 1.12;

            ctx.save();
            ctx.translate(pivotX, pivotY);

            // Pivot base
            ctx.fillStyle = '#1b1b24';
            ctx.strokeStyle = 'rgba(255,255,255,0.18)';
            ctx.lineWidth = 1.5 * resScale;
            ctx.beginPath();
            ctx.arc(0, 0, 14 * resScale, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();

            ctx.rotate(armAngle);
            // Tonearm shaft
            ctx.strokeStyle = '#d4d4d8';
            ctx.lineWidth = 3.2 * resScale;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(0, -14 * resScale);
            ctx.lineTo(0, armLen * 0.84);
            ctx.lineTo(-10 * resScale, armLen);
            ctx.stroke();

            // Cartridge headshell
            ctx.fillStyle = '#27272a';
            ctx.strokeStyle = c0;
            ctx.lineWidth = 1.4 * resScale;
            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(-16 * resScale, armLen - 8 * resScale, 12 * resScale, 20 * resScale, 3 * resScale);
            else ctx.rect(-16 * resScale, armLen - 8 * resScale, 12 * resScale, 20 * resScale);
            ctx.fill();
            ctx.stroke();

            ctx.restore();
        }
    };
})(window.WaveForgeVisualizers = window.WaveForgeVisualizers || {});
