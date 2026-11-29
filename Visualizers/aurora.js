/*
 * WaveForge — Aurora Silk mode (mode 10) — NEW in v11.0
 * Organic Northern Lights fluid silk ribbons & soft ambient bokeh orbs.
 * Ideal for Lo-Fi, Dream Pop, Indie, Piano, and Cinematic Chill tracks.
 */
(function (registry) {
    'use strict';

    registry[10] = {
        name: 'Aurora Silk',
        icon: '🌌',
        desc: 'Flowing Northern Lights silk ribbons & dreamy bokeh light orbs for chill, indie & pop.',
        newBadge: true,

        render(engine, ctx, w, h, cx, cy, data, isBeat) {
            const state = engine.state;
            const freqData = data.freq;
            const isActive = state.isPlaying || state.exportTime !== null;
            const t = engine.nowSec();
            const sens = engine.config.sensitivity || 1.4;
            const resScale = Math.max(0.6, Math.min(w, h) / 500);

            // Smooth 3-band energy (skipping DC bins 0..2)
            let bass = 0, mid = 0, high = 0;
            if (isActive) {
                for (let i = 3; i < Math.min(18, freqData.length); i++) bass += freqData[i];
                bass = (bass / 15) / 255;
                for (let i = 18; i < Math.min(64, freqData.length); i++) mid += freqData[i];
                mid = (mid / 46) / 255;
                for (let i = 64; i < Math.min(150, freqData.length); i++) high += freqData[i];
                high = (high / 86) / 255;
            }

            const dt = state.lastAuroraT ? Math.min(Math.abs(t - state.lastAuroraT), 0.1) : 0.016;
            state.lastAuroraT = t;
            if (state.auroraBass === undefined) { state.auroraBass = 0; state.auroraMid = 0; }
            state.auroraBass += (bass - state.auroraBass) * Math.min(1, dt * 8);
            state.auroraMid += (mid - state.auroraMid) * Math.min(1, dt * 10);

            const c0 = engine.getColor(0);
            const c1 = engine.getColor(1);
            const c2 = engine.getColor(2 % engine.palette.length);

            // 1. Soft Bokeh Orbs drifting in background
            if (!state.auroraBokeh || state.auroraBokeh.length !== 18) {
                state.auroraBokeh = [];
                for (let i = 0; i < 18; i++) {
                    state.auroraBokeh.push({
                        x: Math.random(),
                        y: Math.random(),
                        r: 18 + Math.random() * 58,
                        vx: (Math.random() - 0.5) * 0.02,
                        vy: -0.008 - Math.random() * 0.018,
                        colorIdx: i % 3,
                        ph: Math.random() * Math.PI * 2
                    });
                }
            }

            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            for (let i = 0; i < state.auroraBokeh.length; i++) {
                const b = state.auroraBokeh[i];
                b.x += b.vx * dt * (1 + state.auroraBass * 1.4);
                b.y += b.vy * dt * (1 + state.auroraMid * 1.2);
                if (b.y < -0.15) { b.y = 1.15; b.x = Math.random(); }
                if (b.x < -0.15) b.x = 1.15;
                if (b.x > 1.15) b.x = -0.15;

                const bx = b.x * w;
                const by = b.y * h;
                const br = b.r * resScale * (0.9 + state.auroraBass * 0.35 + Math.sin(t * 1.2 + b.ph) * 0.1);
                const col = engine.getColor(b.colorIdx % engine.palette.length);
                const g = ctx.createRadialGradient(bx, by, 0, bx, by, br);
                g.addColorStop(0, col + '33');
                g.addColorStop(0.55, col + '12');
                g.addColorStop(1, 'transparent');
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.arc(bx, by, br, 0, Math.PI * 2);
                ctx.fill();
            }

            // 2. Layered Organic Aurora Silk Ribbons (5 translucent flowing curtains)
            const ribbonCount = 5;
            const pts = 48;
            const ribbonColors = [c0, c1, c2, c0, c1];

            for (let r = 0; r < ribbonCount; r++) {
                const normR = r / (ribbonCount - 1);
                const baseY = h * (0.28 + normR * 0.44);
                const amp = h * (0.065 + state.auroraBass * 0.095 * Math.min(1.5, sens));
                const phase = t * (0.55 + r * 0.14) + r * 1.35;
                const ribbonH = h * (0.14 + state.auroraMid * 0.14);

                const topPts = [];
                for (let i = 0; i <= pts; i++) {
                    const u = i / pts;
                    const x = u * w;
                    const bin = 3 + Math.floor(u * (freqData.length * 0.28));
                    const fVal = isActive ? (freqData[bin] / 255) * sens * 0.55 : 0;

                    const wave1 = Math.sin(u * Math.PI * (2.2 + r * 0.45) + phase) * amp;
                    const wave2 = Math.cos(u * Math.PI * 4.5 - phase * 0.7) * (amp * 0.32);
                    const audioLift = -fVal * h * 0.11 * Math.sin(u * Math.PI);
                    topPts.push({ x, y: baseY + wave1 + wave2 + audioLift });
                }

                // Vertical silk curtain gradient
                const col = ribbonColors[r];
                const silkGrad = ctx.createLinearGradient(0, baseY - ribbonH, 0, baseY + ribbonH);
                silkGrad.addColorStop(0, 'transparent');
                silkGrad.addColorStop(0.35, col + '26');
                silkGrad.addColorStop(0.55, col + (isBeat && isActive ? '55' : '3e'));
                silkGrad.addColorStop(1, 'transparent');

                ctx.beginPath();
                ctx.moveTo(topPts[0].x, topPts[0].y);
                for (let i = 1; i < topPts.length; i++) {
                    const prev = topPts[i - 1];
                    const curr = topPts[i];
                    ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + curr.x) * 0.5, (prev.y + curr.y) * 0.5);
                }
                ctx.lineTo(w, topPts[topPts.length - 1].y);
                for (let i = topPts.length - 1; i >= 0; i--) {
                    ctx.lineTo(topPts[i].x, topPts[i].y + ribbonH);
                }
                ctx.closePath();
                ctx.fillStyle = silkGrad;
                ctx.fill();

                // Crisp luminous silk crest thread
                ctx.beginPath();
                ctx.moveTo(topPts[0].x, topPts[0].y);
                for (let i = 1; i < topPts.length; i++) {
                    const prev = topPts[i - 1];
                    const curr = topPts[i];
                    ctx.quadraticCurveTo(prev.x, prev.y, (prev.x + curr.x) * 0.5, (prev.y + curr.y) * 0.5);
                }
                ctx.strokeStyle = col;
                ctx.lineWidth = (1.6 + state.auroraBass * 1.4) * resScale;
                ctx.globalAlpha = 0.55 + high * 0.35;
                ctx.stroke();
            }

            ctx.restore();
            ctx.globalAlpha = 1;
        }
    };
})(window.WaveForgeVisualizers = window.WaveForgeVisualizers || {});
