/*
 * WaveForge — Cyber Tunnel mode (mode 9)
 */
(function (registry) {
    'use strict';

    registry[9] = {
        name: 'Cyber Tunnel',
        icon: '🌀',
        desc: '3D neon polygon tunnel flying at beat-reactive warp speed.',

        render(engine, ctx, w, h, cx, cy, data, isBeat) {
            const freqData = data.freq;
            const waveData = data.wave;
            const t = engine.nowSec();
            const sens = engine.config.sensitivity;
            const resScale = Math.max(0.6, Math.min(w, h) / 500);

            let bass = 0;
            for (let i = 0; i < 20; i++) bass += freqData[i];
            bass = (bass / 20) / 255;

            let mid = 0;
            for (let i = 20; i < Math.min(80, freqData.length); i++) mid += freqData[i];
            mid = (mid / 60) / 255;

            // Distance flown so far. (time × speed made every bass change move the whole tunnel, so it jittered
            // instead of speeding up, more and more the longer it ran.)
            const st = engine.state;
            const dt = st.lastTunnelT ? Math.max(0, Math.min(0.1, t - st.lastTunnelT)) : 0;
            st.lastTunnelT = t;
            st.tunnelBass = (st.tunnelBass || 0) + (bass - (st.tunnelBass || 0)) * Math.min(1, dt * 10);
            st.tunnelDist = (st.tunnelDist || 0) + (0.65 + st.tunnelBass * 1.4) * 0.35 * dt;
            const rings = 22;
            const sides = 8;
            const maxR = Math.hypot(cx, cy) * 1.15;

            ctx.save();
            ctx.translate(cx, cy);

            const swayX = Math.sin(t * 1.3) * w * 0.03 * (1 + mid);
            const swayY = Math.cos(t * 0.9) * h * 0.03 * (1 + mid);

            ctx.lineWidth = 1.2 * resScale;
            for (let s = 0; s < sides * 2; s++) {
                const ang = (s / (sides * 2)) * Math.PI * 2 + t * 0.18;
                const fVal = (freqData[(s * 6) % freqData.length] / 255) * sens;
                ctx.strokeStyle = engine.getColor(s % engine.palette.length);
                ctx.globalAlpha = 0.15 + Math.min(0.55, fVal * 0.35);
                ctx.beginPath();
                ctx.moveTo(swayX, swayY);
                ctx.lineTo(Math.cos(ang) * maxR, Math.sin(ang) * maxR);
                ctx.stroke();
            }

            for (let i = 0; i < rings; i++) {
                const depth = ((i / rings) + st.tunnelDist) % 1;
                const persp = Math.pow(depth, 2.35);
                const r = Math.max(4 * resScale, persp * maxR);
                const fIdx = Math.floor((1 - depth) * freqData.length * 0.45);
                const fVal = (freqData[fIdx] / 255) * sens;

                const offsetX = swayX * (1 - persp);
                const offsetY = swayY * (1 - persp);
                const rot = t * 0.25 + (1 - depth) * 1.4 + (isBeat ? 0.04 : 0);

                ctx.beginPath();
                for (let s = 0; s <= sides; s++) {
                    const a = (s / sides) * Math.PI * 2 + rot;
                    const binIdx = (s * 8 + i * 3) % Math.min(128, freqData.length);
                    const binBoost = 1 + (freqData[binIdx] / 255) * 0.28 * sens;
                    const px = offsetX + Math.cos(a) * r * binBoost;
                    const py = offsetY + Math.sin(a) * r * binBoost;
                    if (s === 0) ctx.moveTo(px, py);
                    else ctx.lineTo(px, py);
                }
                ctx.closePath();

                const color = engine.getColor(i % engine.palette.length);
                ctx.strokeStyle = color;
                ctx.lineWidth = Math.max(1, persp * (3.5 + fVal * 2.5)) * resScale;
                ctx.globalAlpha = Math.min(1, persp * (0.55 + fVal * 0.6));
                ctx.stroke();
            }

            const coreR = Math.min(cx, cy) * (0.09 + bass * 0.08);
            ctx.beginPath();
            const step = Math.max(1, Math.floor(waveData.length / 64));
            for (let i = 0; i < 64; i++) {
                const a = (i / 64) * Math.PI * 2;
                const wv = (waveData[i * step] - 128) / 128;
                const rad = coreR + wv * coreR * 0.65 * sens;
                const px = swayX + Math.cos(a) * rad;
                const py = swayY + Math.sin(a) * rad;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = (isBeat ? 3.5 : 2) * resScale;
            ctx.globalAlpha = 0.9;
            ctx.stroke();

            ctx.globalAlpha = 1;
            ctx.restore();
        }
    };
})(window.WaveForgeVisualizers = window.WaveForgeVisualizers || {});
