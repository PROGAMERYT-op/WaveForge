/*
 * WaveForge — Bar Spectrum Pro mode (mode 0) — v11.0 Fixed
 * Clean rounded neon capsule spectrum with glossy floor reflection and peak-hold LEDs.
 * Fixes v10.5 DC-bin bug where the 2 center bars stayed pinned at the top during playback & silence.
 */
(function (registry) {
    'use strict';

    registry[0] = {
        name: 'Bar Spectrum',
        icon: '📊',
        desc: 'Clean studio capsule analyzer with glossy floor reflection & peak-hold LEDs.',

        render(engine, ctx, w, h, cx, cy, data, isBeat) {
            const freqData = data.freq;
            const isSilent = !engine.state.isPlaying && engine.state.exportTime === null;
            const sens = engine.config.sensitivity * (isBeat && !isSilent ? 1.07 : 1.0);
            const t = engine.nowSec();
            const resScale = Math.max(0.6, Math.min(w, h) / 500);

            // Compute sub-bass skipping DC bins (0..2) so low-shelf EQ / DC offset never pins center aura
            let bass = 0;
            if (!isSilent) {
                const bStart = 3;
                const bEnd = Math.min(20, freqData.length);
                for (let i = bStart; i < bEnd; i++) bass += freqData[i];
                bass = bEnd > bStart ? (bass / (bEnd - bStart)) / 255 : 0;
            }

            const auraR = Math.min(w, h) * (0.35 + bass * 0.22);
            const aura = ctx.createRadialGradient(cx, cy, 10, cx, cy, auraR);
            aura.addColorStop(0, engine.getColor(0) + '28');
            aura.addColorStop(0.5, engine.getColor(1) + '10');
            aura.addColorStop(1, 'transparent');
            ctx.fillStyle = aura;
            ctx.fillRect(0, 0, w, h);

            const aspect = w / Math.max(1, h);
            const numBars = aspect < 0.8 ? 42 : 64;
            const totalHalfW = cx * 0.92;
            const step = totalHalfW / numBars;
            const barW = Math.max(2.5 * resScale, step * 0.68);
            const baseY = cy + h * 0.08;
            const maxBarH = h * 0.56;

            const peaks = engine.state.peaks || (engine.state.peaks = {});
            if (!peaks.bars || peaks.bars.length !== numBars) peaks.bars = new Float32Array(numBars);
            if (!peaks.smoothBars || peaks.smoothBars.length !== numBars) peaks.smoothBars = new Float32Array(numBars);
            if (peaks.barsT === undefined) peaks.barsT = t;
            const dt = Math.min(0.1, Math.max(0.001, Math.abs(t - peaks.barsT)));
            peaks.barsT = t;
            const fall = h * 0.36 * dt;

            const mainGrad = ctx.createLinearGradient(0, baseY, 0, baseY - maxBarH);
            mainGrad.addColorStop(0, engine.getColor(0));
            mainGrad.addColorStop(0.55, engine.getColor(1));
            mainGrad.addColorStop(1, engine.getColor(2 % engine.palette.length));

            const reflGrad = ctx.createLinearGradient(0, baseY, 0, baseY + maxBarH * 0.42);
            reflGrad.addColorStop(0, engine.getColor(0) + '48');
            reflGrad.addColorStop(1, 'transparent');

            const drawCapsule = (x, y, bw, bh, radius) => {
                if (bh <= 1) return;
                const r = Math.min(radius, bw / 2, bh / 2);
                ctx.beginPath();
                if (ctx.roundRect) {
                    ctx.roundRect(x, y, bw, bh, r);
                } else {
                    ctx.rect(x, y, bw, bh);
                }
                ctx.fill();
            };

            const capRad = 4 * resScale;
            const capH = Math.max(2.5, 3 * resScale);
            const restH = 3 * resScale;

            // Start at bin 3 (~65 Hz) to completely skip DC offset & sub-20Hz EQ rumble that pinned the 2 center bars
            const startBin = 3;
            const usableBins = Math.max(16, Math.floor(freqData.length * 0.65) - startBin);

            for (let i = 0; i < numBars; i++) {
                let targetH = restH;
                if (!isSilent) {
                    const norm = i / Math.max(1, numBars - 1);
                    // Perceptual log-hybrid frequency spread with 3-bin local smoothing
                    const fCenter = Math.floor(startBin + Math.pow(norm, 1.32) * usableBins);
                    const b0 = freqData[Math.max(startBin, fCenter - 1)] || 0;
                    const b1 = freqData[Math.min(freqData.length - 1, fCenter)] || 0;
                    const b2 = freqData[Math.min(freqData.length - 1, fCenter + 1)] || 0;
                    const avgBin = (b0 * 0.25 + b1 * 0.5 + b2 * 0.25) / 255;

                    // Gentle low-end taper on the innermost 4 bars so bass doesn't pin center bars at 100%
                    const lowTaper = i < 4 ? (0.64 + i * 0.09) : 1.0;
                    const rawVal = avgBin * sens * lowTaper;
                    // Soft-knee compression near top so loud mixes stay dynamic instead of flat-topping
                    const shaped = rawVal <= 0.78 ? rawVal : 0.78 + Math.tanh((rawVal - 0.78) * 1.4) * 0.22;
                    targetH = Math.min(maxBarH, Math.max(restH, shaped * maxBarH));
                }

                const lerpRate = isSilent ? Math.min(1, dt * 14) : Math.min(1, dt * 22);
                peaks.smoothBars[i] += (targetH - peaks.smoothBars[i]) * lerpRate;
                const bh = peaks.smoothBars[i];

                const xR = cx + i * step + (step - barW) / 2;
                const xL = cx - (i + 1) * step + (step - barW) / 2;
                const topY = baseY - bh;

                ctx.fillStyle = mainGrad;
                drawCapsule(xR, topY, barW, bh, capRad);
                drawCapsule(xL, topY, barW, bh, capRad);

                ctx.fillStyle = reflGrad;
                drawCapsule(xR, baseY + 3 * resScale, barW, bh * 0.34, capRad * 0.75);
                drawCapsule(xL, baseY + 3 * resScale, barW, bh * 0.34, capRad * 0.75);

                const pk = isSilent
                    ? Math.max(restH, peaks.bars[i] - fall * 1.8)
                    : Math.max(bh, peaks.bars[i] - fall);
                peaks.bars[i] = pk;
                if (pk > bh + 3 * resScale && pk > restH + 4 * resScale) {
                    const capY = baseY - pk - 5 * resScale;
                    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
                    ctx.fillRect(xR, capY, barW, capH);
                    ctx.fillRect(xL, capY, barW, capH);
                }
            }
        }
    };
})(window.WaveForgeVisualizers = window.WaveForgeVisualizers || {});
