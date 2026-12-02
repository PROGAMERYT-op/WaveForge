/*
 * WaveForge — Rainy Window mode (mode 4) — NEW in v12.0
 * Built for Sad Lo-Fi, Emotional Piano & Late-Night Melancholy tracks.
 * Features blurred night-city streetlamp bokeh behind dark glass, falling rain streaks,
 * trickling window droplets with specular highlights, and gentle note-reactive ripples.
 */
(function (registry) {
    'use strict';

    registry[4] = {
        name: 'Rainy Window',
        icon: '🌧️',
        desc: 'Late-night rain on dark glass, blurred city bokeh & soft piano-reactive water ripples.',
        newBadge: true,
        ownBackground: true,

        render(engine, ctx, w, h, cx, cy, data, isBeat) {
            const state = engine.state;
            const config = engine.config;
            const freqData = data.freq;
            const t = engine.nowSec();
            const isActive = state.isPlaying || state.exportTime !== null;
            const minDim = engine.getActiveMinDim ? engine.getActiveMinDim(w, h) : Math.min(w, h);
            const resScale = Math.max(0.6, minDim / 500);

            const dt = state.lastRainyT ? Math.min(Math.abs(t - state.lastRainyT), 0.1) : 0.016;
            state.lastRainyT = t;

            // Smooth melodic mid & gentle bass energy (skipping DC bins 0..2)
            let bass = 0, mid = 0, high = 0;
            if (isActive) {
                for (let i = 3; i < Math.min(16, freqData.length); i++) bass += freqData[i];
                bass = (bass / 13) / 255;
                for (let i = 16; i < Math.min(64, freqData.length); i++) mid += freqData[i];
                mid = (mid / 48) / 255;
                for (let i = 64; i < Math.min(140, freqData.length); i++) high += freqData[i];
                high = (high / 76) / 255;
            }
            if (state.rainMidSmooth === undefined) state.rainMidSmooth = 0;
            state.rainMidSmooth += (mid - state.rainMidSmooth) * Math.min(1, dt * 6);
            const mSmooth = state.rainMidSmooth;

            const c0 = engine.getColor(0);
            const c1 = engine.getColor(1);

            // 1. Deep Rainy Night Backdrop (supports custom uploaded image/video too)
            const bgMedia = (state.bgVideo && state.bgVideo.readyState >= 2 && state.bgVideo.videoWidth > 0)
                ? state.bgVideo
                : state.bgImg;

            const nightGrad = ctx.createLinearGradient(0, 0, 0, h);
            nightGrad.addColorStop(0, '#050814');
            nightGrad.addColorStop(0.55, '#091022');
            nightGrad.addColorStop(1, '#04060d');
            ctx.fillStyle = nightGrad;
            ctx.fillRect(0, 0, w, h);

            if (bgMedia) {
                const mw = bgMedia.videoWidth || bgMedia.width || 1;
                const mh = bgMedia.videoHeight || bgMedia.height || 1;
                const scale = Math.max(w / mw, h / mh);
                const bw = mw * scale;
                const bh = mh * scale;
                ctx.save();
                ctx.globalAlpha = ((config.bgOpacity || 80) / 100) * 0.45;
                if (engine.drawBackdrop) engine.drawBackdrop(ctx, bgMedia, w, h); else ctx.drawImage(bgMedia, (w - bw) / 2, (h - bh) / 2, bw, bh);
                ctx.restore();
            }

            // 2. Out-of-Focus Distant Night City Streetlamp Bokeh behind the window
            if (!state.rainBokeh || state.rainBokeh.length !== 22) {
                state.rainBokeh = [];
                const bokehPalette = ['#60a5fa', '#93c5fd', '#f59e0b', '#fbbf24', '#818cf8', '#38bdf8', '#e2e8f0'];
                for (let i = 0; i < 22; i++) {
                    state.rainBokeh.push({
                        x: Math.random(),
                        y: 0.25 + Math.random() * 0.65,
                        r: 14 + Math.random() * 44,
                        col: bokehPalette[i % bokehPalette.length],
                        ph: Math.random() * Math.PI * 2,
                        warm: i % 4 === 0
                    });
                }
            }
            ctx.save();
            ctx.globalCompositeOperation = 'screen';
            for (let i = 0; i < state.rainBokeh.length; i++) {
                const b = state.rainBokeh[i];
                const bx = b.x * w;
                const by = b.y * h;
                const breathe = 0.85 + Math.sin(t * 0.7 + b.ph) * 0.15 + mSmooth * 0.35;
                const br = b.r * resScale * breathe;
                const g = ctx.createRadialGradient(bx, by, 0, bx, by, br);
                g.addColorStop(0, b.col + (b.warm ? '36' : '2c'));
                g.addColorStop(0.55, b.col + '12');
                g.addColorStop(1, 'transparent');
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.arc(bx, by, br, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();

            // 3. Soft Mist / Window Condensation Vignette
            const mist = ctx.createRadialGradient(cx, cy * 0.88, minDim * 0.1, cx, cy, Math.max(w, h) * 0.78);
            mist.addColorStop(0, c0 + '18');
            mist.addColorStop(0.6, 'rgba(6, 10, 22, 0.35)');
            mist.addColorStop(1, 'rgba(2, 4, 10, 0.84)');
            ctx.fillStyle = mist;
            ctx.fillRect(0, 0, w, h);

            // 4. Piano / Vocal Reactive Water Ripples (soft concentric rings when melody swells)
            if (!state.rainRipples) state.rainRipples = [];
            if (isActive && (mid - (state.prevRainMid || 0) > 0.045 || (isBeat && mid > 0.22)) && state.rainRipples.length < 14) {
                state.rainRipples.push({
                    x: w * (0.15 + Math.random() * 0.7),
                    y: h * (0.2 + Math.random() * 0.55),
                    r: 4 * resScale,
                    maxR: (36 + mid * 72) * resScale,
                    alpha: 0.45 + mid * 0.35
                });
            }
            state.prevRainMid = mid;

            ctx.save();
            for (let i = state.rainRipples.length - 1; i >= 0; i--) {
                const rp = state.rainRipples[i];
                rp.r += (26 + mSmooth * 35) * resScale * dt;
                const prog = rp.r / rp.maxR;
                if (prog >= 1) {
                    state.rainRipples.splice(i, 1);
                    continue;
                }
                ctx.strokeStyle = c1;
                ctx.globalAlpha = rp.alpha * (1 - prog) * (1 - prog);
                ctx.lineWidth = Math.max(1, 1.8 * resScale * (1 - prog * 0.5));
                ctx.beginPath();
                ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
                ctx.stroke();
            }
            ctx.restore();

            // 5. Distant Falling Rain Streaks (outside the glass)
            if (!state.rainStreaks || state.rainStreaks.length !== 85) {
                state.rainStreaks = [];
                for (let i = 0; i < 85; i++) {
                    state.rainStreaks.push({
                        x: Math.random(),
                        y: Math.random(),
                        len: 14 + Math.random() * 28,
                        sp: 0.42 + Math.random() * 0.52,
                        alpha: 0.08 + Math.random() * 0.18
                    });
                }
            }
            ctx.save();
            ctx.strokeStyle = '#cbd5e1';
            ctx.lineCap = 'round';
            const wind = -0.045;
            for (let i = 0; i < state.rainStreaks.length; i++) {
                const r = state.rainStreaks[i];
                const speedMul = isActive ? (0.85 + bass * 0.45) : 0.55;
                r.y += r.sp * speedMul * dt;
                r.x += wind * r.sp * dt;
                if (r.y > 1.08) { r.y = -0.06; r.x = Math.random(); }
                if (r.x < -0.05) r.x = 1.05;
                const rx = r.x * w;
                const ry = r.y * h;
                const rl = r.len * resScale;
                ctx.globalAlpha = r.alpha;
                ctx.lineWidth = Math.max(0.8, 1.1 * resScale);
                ctx.beginPath();
                ctx.moveTo(rx, ry);
                ctx.lineTo(rx + wind * rl * 2.2, ry + rl);
                ctx.stroke();
            }
            ctx.restore();

            // 6. Foreground Window Glass Droplets (slowly trickling down with specular glint)
            if (!state.glassDrops || state.glassDrops.length !== 42) {
                state.glassDrops = [];
                for (let i = 0; i < 42; i++) {
                    state.glassDrops.push({
                        x: Math.random(),
                        y: Math.random(),
                        r: 2.0 + Math.random() * 4.2,
                        vy: 0.008 + Math.random() * 0.032,
                        wobble: Math.random() * Math.PI * 2,
                        trail: 0
                    });
                }
            }
            ctx.save();
            for (let i = 0; i < state.glassDrops.length; i++) {
                const d = state.glassDrops[i];
                // Heavier drops periodically slip down the glass
                const slip = (Math.sin(t * 0.9 + d.wobble) > 0.35 ? 1.8 : 0.25);
                d.y += d.vy * slip * dt * (isActive ? 1.15 : 0.6);
                d.x += Math.sin(t * 1.4 + d.wobble) * 0.0018 * dt;
                if (d.y > 1.04) { d.y = -0.03; d.x = Math.random(); }
                const dx = d.x * w;
                const dy = d.y * h;
                const dr = d.r * resScale;

                // Subtle wet trail above moving droplet
                if (slip > 1) {
                    const trGrad = ctx.createLinearGradient(dx, dy - dr * 9, dx, dy);
                    trGrad.addColorStop(0, 'transparent');
                    trGrad.addColorStop(1, 'rgba(186, 230, 253, 0.14)');
                    ctx.strokeStyle = trGrad;
                    ctx.lineWidth = Math.max(1, dr * 0.75);
                    ctx.beginPath();
                    ctx.moveTo(dx, dy - dr * 9);
                    ctx.lineTo(dx, dy);
                    ctx.stroke();
                }

                // Droplet body
                ctx.fillStyle = 'rgba(186, 230, 253, 0.18)';
                ctx.beginPath();
                ctx.ellipse(dx, dy, dr * 0.85, dr * 1.12, 0, 0, Math.PI * 2);
                ctx.fill();

                // Crisp top-left specular highlight
                ctx.fillStyle = 'rgba(255, 255, 255, 0.58)';
                ctx.beginPath();
                ctx.arc(dx - dr * 0.26, dy - dr * 0.32, Math.max(0.8, dr * 0.28), 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();

            // 7. Soft Minimalist Melancholic Reflection Ribbon near lower third
            const baseY = h * 0.72;
            const pts = 72;
            const sens = Math.min(2.2, config.sensitivity || 1.3);
            ctx.save();
            ctx.beginPath();
            for (let i = 0; i <= pts; i++) {
                const u = i / pts;
                const x = u * w;
                const bin = 3 + Math.floor(Math.abs(u - 0.5) * 2 * (freqData.length * 0.26));
                const v = isActive ? (freqData[bin] / 255) * sens : 0;
                const env = Math.sin(u * Math.PI);
                const wave = Math.sin(u * Math.PI * 4 + t * 1.1) * 5 * resScale;
                const y = baseY - v * h * 0.10 * env + wave * env;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.strokeStyle = c0;
            ctx.lineWidth = 2.0 * resScale;
            ctx.globalAlpha = 0.55 + high * 0.3;
            ctx.shadowBlur = 16 * resScale;
            ctx.shadowColor = c0;
            ctx.stroke();
            ctx.restore();
        }
    };
})(window.WaveForgeVisualizers = window.WaveForgeVisualizers || {});
