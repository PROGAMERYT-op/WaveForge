/*
 * WaveForge — 3D Audio Terrain mode (mode 8) — NEW in v11.0
 * Perspective 3D scrolling topographic sound waves / wireframe mountain ridges
 * driven by rolling spectrum history with depth fog and neon crest highlights.
 */
(function (registry) {
    'use strict';

    registry[8] = {
        name: '3D Audio Terrain',
        icon: '🏔️',
        desc: '3D perspective topographic sound mountains scrolling forward with neon ridge crests.',
        newBadge: true,

        render(engine, ctx, w, h, cx, cy, data, isBeat) {
            const state = engine.state;
            const freqData = data.freq;
            const isActive = state.isPlaying || state.exportTime !== null;
            const t = engine.nowSec();
            const sens = engine.config.sensitivity || 1.5;
            const resScale = Math.max(0.6, Math.min(w, h) / 500);

            const ROWS = 26;
            const COLS = 56;

            if (!state.terrainHistory || state.terrainHistory.length !== ROWS) {
                state.terrainHistory = [];
                for (let r = 0; r < ROWS; r++) {
                    state.terrainHistory.push(new Float32Array(COLS));
                }
                state.terrainAccum = 0;
                state.lastTerrainT = t;
            }

            const dt = Math.min(0.1, Math.max(0.001, Math.abs(t - (state.lastTerrainT || t))));
            state.lastTerrainT = t;
            state.terrainAccum = (state.terrainAccum || 0) + dt;

            // Sample current spectrum into a symmetrical mountain ridge profile
            const sampleRow = (outArr) => {
                const startBin = 3;
                const span = Math.max(16, Math.floor(freqData.length * 0.45) - startBin);
                for (let c = 0; c < COLS; c++) {
                    const u = c / (COLS - 1); // 0..1
                    const distFromCenter = Math.abs(u - 0.5) * 2; // 0 at center, 1 at edges
                    // Bell-curve mountain envelope so center peaks rise tall and edges taper gracefully
                    const env = Math.pow(Math.cos(distFromCenter * Math.PI * 0.48), 1.65);

                    let val = 0;
                    if (isActive) {
                        const binIdx = Math.min(freqData.length - 1, startBin + Math.floor(Math.pow(distFromCenter, 1.3) * span));
                        val = (freqData[binIdx] / 255) * sens * env;
                    } else {
                        // Gentle calm topographic contour when paused
                        val = (0.04 + 0.03 * Math.sin(u * Math.PI * 5 + t * 0.8)) * env;
                    }
                    outArr[c] = Math.min(1.25, val);
                }
            };

            // Push new ridge row at ~24 Hz for silky forward terrain scrolling
            const stepInterval = 1 / 24;
            if (state.terrainAccum >= stepInterval) {
                state.terrainAccum = Math.min(state.terrainAccum - stepInterval, stepInterval);
                const recycled = state.terrainHistory.pop();
                sampleRow(recycled);
                state.terrainHistory.unshift(recycled);
            } else {
                // Smooth live front-row interpolation
                const front = state.terrainHistory[0];
                const tmp = new Float32Array(COLS);
                sampleRow(tmp);
                for (let c = 0; c < COLS; c++) {
                    front[c] += (tmp[c] - front[c]) * Math.min(1, dt * 18);
                }
            }

            // Horizon glow behind the 3D terrain
            const c0 = engine.getColor(0);
            const c1 = engine.getColor(1);
            const c2 = engine.getColor(2 % engine.palette.length);
            const horizonY = h * 0.24;
            const bottomY = h * 0.90;

            const skyGrad = ctx.createRadialGradient(cx, horizonY + h * 0.06, 10, cx, horizonY + h * 0.1, Math.max(w, h) * 0.65);
            skyGrad.addColorStop(0, c0 + (isBeat && isActive ? '34' : '22'));
            skyGrad.addColorStop(0.45, c1 + '10');
            skyGrad.addColorStop(1, 'transparent');
            ctx.fillStyle = skyGrad;
            ctx.fillRect(0, 0, w, h);

            // Render back-to-front so foreground mountain ridges cleanly occlude distant ones
            for (let r = ROWS - 1; r >= 0; r--) {
                const depth = 1 - r / (ROWS - 1); // 0 = farthest back, 1 = closest front
                const persp = Math.pow(depth, 1.55);
                const baseY = horizonY + persp * (bottomY - horizonY);
                const rowWidth = w * (0.46 + persp * 0.66);
                const startX = cx - rowWidth / 2;
                const maxPeakH = h * (0.09 + persp * 0.22);
                const rowData = state.terrainHistory[r];

                ctx.beginPath();
                let firstX = startX;
                let firstY = baseY - rowData[0] * maxPeakH;
                ctx.moveTo(firstX, firstY);

                for (let c = 1; c < COLS; c++) {
                    const px = startX + (c / (COLS - 1)) * rowWidth;
                    const py = baseY - rowData[c] * maxPeakH;
                    const prevX = startX + ((c - 1) / (COLS - 1)) * rowWidth;
                    const prevY = baseY - rowData[c - 1] * maxPeakH;
                    const midX = (prevX + px) * 0.5;
                    const midY = (prevY + py) * 0.5;
                    ctx.quadraticCurveTo(prevX, prevY, midX, midY);
                }
                const lastX = startX + rowWidth;
                const lastY = baseY - rowData[COLS - 1] * maxPeakH;
                ctx.lineTo(lastX, lastY);

                // Dark translucent occlusion fill underneath the ridge
                ctx.save();
                ctx.lineTo(lastX, baseY + h * 0.14);
                ctx.lineTo(firstX, baseY + h * 0.14);
                ctx.closePath();
                ctx.fillStyle = `rgba(5, 5, 11, ${(0.72 + depth * 0.24).toFixed(2)})`;
                ctx.fill();
                ctx.restore();

                // Neon ridge crest stroke with depth-based color & fog fade
                const strokeGrad = ctx.createLinearGradient(startX, baseY, lastX, baseY);
                strokeGrad.addColorStop(0, c1 + '44');
                strokeGrad.addColorStop(0.28, c0);
                strokeGrad.addColorStop(0.5, depth > 0.65 ? '#ffffff' : c2);
                strokeGrad.addColorStop(0.72, c0);
                strokeGrad.addColorStop(1, c1 + '44');

                ctx.strokeStyle = strokeGrad;
                ctx.lineWidth = (0.9 + depth * 1.9) * resScale;
                ctx.globalAlpha = 0.18 + depth * 0.82;
                ctx.stroke();
            }

            ctx.globalAlpha = 1;
        }
    };
})(window.WaveForgeVisualizers = window.WaveForgeVisualizers || {});
