/*
 * WaveForge — Radial Spectrum mode (mode 13, v12.10)
 * A mirrored circular spectrum around your cover art or logo. Four looks: bars, smooth wave,
 * dots and LED blocks, plus an inner echo ring, peak caps, a beat flash and sparks thrown
 * outward on hits. Original WaveForge code.
 */
(function (registry) {
    'use strict';

    const N = 72;                       // bars per half circle (mirrored to 144)
    const fresh = () => ({ lv: null, peak: null, top: null, sparks: [], last: 0, rot: 0, flash: 0 });
    let S = fresh();                    // lives on engine.state, so preview and export never share it

    function bins(freq, sens, dt) {
        const k60 = dt * 60;
        if (!S.lv) { S.lv = new Float32Array(N); S.peak = new Float32Array(N); S.top = new Float32Array(N).fill(0.3); }
        const n = freq.length;
        // bass sits at the top, highs fall toward the bottom (log-ish spread)
        for (let i = 0; i < N; i++) {
            const a = Math.floor(Math.pow(i / N, 1.6) * n * 0.82) + 2;
            const b = Math.max(a + 1, Math.floor(Math.pow((i + 1) / N, 1.6) * n * 0.82) + 2);
            let s = 0;
            for (let j = a; j < b && j < n; j++) s += freq[j];
            let v = (s / Math.max(1, Math.min(b, n) - a)) / 255;
            v = Math.pow(v, 1.35) * sens * (1 + i / N * 0.9);   // lift the quieter highs
            // per-bar auto level: every part of the ring moves, not only the bass at the top
            S.top[i] = Math.max(v, S.top[i] * Math.pow(0.995, k60), 0.12);
            v = Math.min(1.25, v * 0.45 + (v / S.top[i]) * 0.55 * Math.min(1, sens));
            S.lv[i] += (v - S.lv[i]) * (1 - Math.pow(v > S.lv[i] ? 0.38 : 0.8, k60));
            S.peak[i] = Math.max(S.lv[i], S.peak[i] - 0.012 * k60);
        }
    }

    function drawCover(engine, ctx, cx, cy, r, pulse) {
        const st = engine.state;
        const img = st.logoImg || st.bgImg;
        ctx.save();
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.closePath();
        if (img) {
            ctx.clip();
            const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
            const s = Math.max((r * 2) / iw, (r * 2) / ih) * (1 + pulse * 0.04);
            ctx.drawImage(img, cx - iw * s / 2, cy - ih * s / 2, iw * s, ih * s);
        } else {
            const g = ctx.createRadialGradient(cx - r * 0.3, cy - r * 0.35, r * 0.1, cx, cy, r);
            g.addColorStop(0, engine.getColor(1));
            g.addColorStop(1, engine.getColor(0));
            ctx.fillStyle = g;
            ctx.fill();
            // simple music note mark
            ctx.fillStyle = 'rgba(255,255,255,0.92)';
            const u = r / 7;
            ctx.beginPath(); ctx.ellipse(cx - u * 1.3, cy + u * 1.9, u * 1.25, u * 0.95, -0.4, 0, Math.PI * 2); ctx.fill();
            ctx.fillRect(cx - u * 0.2, cy - u * 2.6, u * 0.55, u * 4.5);
            ctx.beginPath(); ctx.moveTo(cx + u * 0.35, cy - u * 2.6); ctx.quadraticCurveTo(cx + u * 2.6, cy - u * 1.8, cx + u * 1.9, cy - u * 0.2); ctx.quadraticCurveTo(cx + u * 2.1, cy - u * 1.4, cx + u * 0.35, cy - u * 1.6); ctx.fill();
        }
        ctx.restore();
        ctx.save();
        ctx.strokeStyle = 'rgba(255,255,255,0.85)';
        ctx.lineWidth = Math.max(1.5, r * 0.025);
        ctx.shadowColor = engine.getColor(0);
        ctx.shadowBlur = r * (0.15 + pulse * 0.35);
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }

    function render(engine, ctx, w, h, cx, cy, data, isBeat) {
        const cfg = engine.config;
        const st = engine.state;
        const t = engine.nowSec();
        S = st.radialMem || (st.radialMem = fresh());
        const dt = S.last ? Math.min(0.1, Math.max(0, t - S.last)) : 1 / 60;
        S.last = t;
        const live = st.isPlaying || st.exportTime !== null;
        const freq = data.freq;
        bins(freq, live ? (cfg.sensitivity || 1.6) * 0.85 : 0, dt);
        let bass = 0;
        for (let i = 0; i < 8; i++) bass += S.lv[i];
        bass /= 8;
        if (isBeat && live) S.flash = 1; else S.flash *= Math.exp(-dt * 6);
        S.rot = Math.sin(t * 0.25) * 0.12;   // a gentle sway that keeps the mirror axis upright

        const m = Math.min(w, h);
        const r0 = m * (0.2 + bass * 0.018);
        const maxLen = m * 0.2;
        const style = cfg.radialStyle || 'bars';
        const col0 = engine.getColor(0), col1 = engine.getColor(1), col2 = engine.getColor(2);

        // soft halo behind everything
        const halo = ctx.createRadialGradient(cx, cy, r0 * 0.6, cx, cy, r0 + maxLen * 1.6);
        halo.addColorStop(0, col0 + '30');
        halo.addColorStop(0.5, col1 + '14');
        halo.addColorStop(1, 'transparent');
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, w, h);

        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(S.rot);
        const total = N * 2;
        const angOf = (k) => -Math.PI / 2 + (k / total) * Math.PI * 2;
        const lenOf = (k) => { const i = k < N ? k : total - 1 - k; return S.lv[i]; };
        const peakOf = (k) => { const i = k < N ? k : total - 1 - k; return S.peak[i]; };
        const grad = ctx.createRadialGradient(0, 0, r0, 0, 0, r0 + maxLen);
        grad.addColorStop(0, col0);
        grad.addColorStop(0.6, col1);
        grad.addColorStop(1, col2);
        ctx.globalCompositeOperation = 'lighter';
        ctx.shadowColor = col0;
        ctx.shadowBlur = m * 0.02 * (0.6 + S.flash);

        // inner echo ring (short, reversed, faint)
        ctx.globalAlpha = 0.35;
        ctx.strokeStyle = col1;
        ctx.lineWidth = Math.max(1, m * 0.004);
        ctx.beginPath();
        for (let k = 0; k < total; k += 2) {
            const a = angOf(k) + Math.PI / total;
            const l = lenOf(k) * maxLen * 0.32;
            ctx.moveTo(Math.cos(a) * (r0 * 0.93), Math.sin(a) * (r0 * 0.93));
            ctx.lineTo(Math.cos(a) * (r0 * 0.93 - l), Math.sin(a) * (r0 * 0.93 - l));
        }
        ctx.stroke();
        ctx.globalAlpha = 1;

        const gap = r0 * 1.06;
        if (style === 'wave') {
            ctx.fillStyle = grad;
            ctx.globalAlpha = 0.5;
            ctx.shadowBlur = 0;
            ctx.beginPath();
            for (let k = 0; k <= total; k++) {
                const kk = k % total;
                const a = angOf(kk);
                const rr = gap + lenOf(kk) * maxLen;
                const x = Math.cos(a) * rr, y = Math.sin(a) * rr;
                if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.arc(0, 0, gap, 0, Math.PI * 2, true);
            ctx.fill('evenodd');
            ctx.globalAlpha = 0.9;
            ctx.strokeStyle = grad;
            ctx.shadowBlur = m * 0.015;
            ctx.lineWidth = Math.max(1.2, m * 0.004);
            ctx.beginPath();
            for (let k = 0; k <= total; k++) {
                const kk = k % total;
                const a = angOf(kk);
                const rr = gap + lenOf(kk) * maxLen;
                if (k === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
            }
            ctx.stroke();
        } else if (style === 'dots') {
            // one path for every dot, so the glow is drawn once (fast on any device)
            ctx.fillStyle = grad;
            ctx.beginPath();
            for (let k = 0; k < total; k++) {
                const a = angOf(k);
                const l = lenOf(k);
                const n = 1 + Math.round(l * 6);
                const ca = Math.cos(a), sa = Math.sin(a);
                for (let d = 0; d < n; d++) {
                    const rr = gap + d * maxLen * 0.15;
                    const s = Math.max(1, m * 0.0055 * (1 - d / 9));
                    ctx.moveTo(ca * rr + s, sa * rr);
                    ctx.arc(ca * rr, sa * rr, s, 0, Math.PI * 2);
                }
            }
            ctx.fill();
        } else {
            const bw = (Math.PI * 2 * gap / total) * (style === 'blocks' ? 0.72 : 0.56);
            ctx.lineWidth = bw;
            ctx.lineCap = style === 'blocks' ? 'butt' : 'round';
            ctx.strokeStyle = grad;
            if (style === 'blocks') {
                const seg = maxLen / 9;
                ctx.setLineDash([seg * 0.7, seg * 0.3]);
            }
            ctx.beginPath();
            for (let k = 0; k < total; k++) {
                const a = angOf(k);
                const l = Math.max(m * 0.004, lenOf(k) * maxLen);
                ctx.moveTo(Math.cos(a) * gap, Math.sin(a) * gap);
                ctx.lineTo(Math.cos(a) * (gap + l), Math.sin(a) * (gap + l));
            }
            ctx.stroke();
            ctx.setLineDash([]);
            // peak caps
            ctx.fillStyle = '#ffffff';
            ctx.shadowBlur = 0;
            ctx.beginPath();
            for (let k = 0; k < total; k++) {
                const a = angOf(k);
                const rr = gap + peakOf(k) * maxLen + bw * 0.9;
                const cr = Math.max(0.8, bw * 0.32);
                ctx.moveTo(Math.cos(a) * rr + cr, Math.sin(a) * rr);
                ctx.arc(Math.cos(a) * rr, Math.sin(a) * rr, cr, 0, Math.PI * 2);
            }
            ctx.fill();
        }
        ctx.restore();

        // beat flash ring
        if (S.flash > 0.03) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            ctx.globalAlpha = S.flash * 0.55;
            ctx.strokeStyle = col0;
            ctx.lineWidth = m * 0.006;
            ctx.beginPath();
            ctx.arc(cx, cy, r0 * (1.06 + (1 - S.flash) * 0.9), 0, Math.PI * 2);
            ctx.stroke();
            ctx.restore();
        }

        // sparks flung outward on hits
        if (isBeat && live) {
            for (let i = 0; i < 14; i++) {
                const a = Math.random() * Math.PI * 2;
                S.sparks.push({ a, r: r0 * 1.1, v: m * (0.25 + Math.random() * 0.45), life: 1, c: Math.floor(Math.random() * 3) });
            }
            if (S.sparks.length > 260) S.sparks.splice(0, S.sparks.length - 260);
        }
        if (S.sparks.length) {
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            for (let i = S.sparks.length - 1; i >= 0; i--) {
                const p = S.sparks[i];
                p.r += p.v * dt;
                p.life -= dt * 0.9;
                if (p.life <= 0) { S.sparks.splice(i, 1); continue; }
                ctx.globalAlpha = p.life * 0.9;
                ctx.fillStyle = engine.getColor(p.c);
                ctx.beginPath();
                ctx.arc(cx + Math.cos(p.a) * p.r, cy + Math.sin(p.a) * p.r, Math.max(1, m * 0.004 * p.life), 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        }

        drawCover(engine, ctx, cx, cy, r0 * 0.92, Math.max(bass, S.flash * 0.6));
    }

    registry[13] = {
        name: 'Radial Spectrum',
        newBadge: true,
        icon: '🌀',
        desc: 'Mirrored circular spectrum around your cover art or logo. Bars, wave, dots or LED blocks.',
        render
    };
})(window.WaveForgeVisualizers = window.WaveForgeVisualizers || {});
