/*
 * WaveForge — Orb Field mode (mode 14, v12.10)
 * A slowly turning 3D sphere of glowing points. Each latitude band listens to its own part of the
 * spectrum (bass at the poles, highs at the equator), so the orb breathes, bulges and ripples with
 * the song. Two looks: points or latitude rings. Original WaveForge code.
 */
(function (registry) {
    'use strict';

    const COUNT = 900;
    const BANDS = 24;
    let pts0 = null;
    const fresh = () => ({ pts: pts0 || (pts0 = build()), lv: new Float32Array(BANDS), rx: 0, ry: 0, last: 0, shock: 0, buf: new Float32Array(COUNT * 4) });
    let S = null;                       // lives on engine.state, so preview and export never share it

    function build() {
        // Fibonacci sphere: evenly spread points
        const pts = new Float32Array(COUNT * 4);
        const ga = Math.PI * (3 - Math.sqrt(5));
        for (let i = 0; i < COUNT; i++) {
            const y = 1 - (i / (COUNT - 1)) * 2;
            const r = Math.sqrt(1 - y * y);
            const th = ga * i;
            pts[i * 4] = Math.cos(th) * r;
            pts[i * 4 + 1] = y;
            pts[i * 4 + 2] = Math.sin(th) * r;
            pts[i * 4 + 3] = Math.min(BANDS - 1, Math.floor(Math.abs(y) * BANDS));   // band by latitude
        }
        return pts;
    }

    function render(engine, ctx, w, h, cx, cy, data, isBeat) {
        const cfg = engine.config;
        const st = engine.state;
        const t = engine.nowSec();
        S = st.orbMem || (st.orbMem = fresh());
        const dt = S.last ? Math.min(0.1, Math.max(0, t - S.last)) : 1 / 60;
        S.last = t;
        const live = st.isPlaying || st.exportTime !== null;
        const freq = data.freq;
        const n = freq.length;
        const sens = live ? (cfg.sensitivity || 1.6) * 0.8 : 0;
        // equator (band 0) = highs, poles (last band) = bass
        for (let b = 0; b < BANDS; b++) {
            const f = 1 - b / BANDS;
            const a = Math.floor(Math.pow(f, 1.7) * n * 0.7) + 2;
            const e = Math.max(a + 1, Math.floor(Math.pow(f + 1 / BANDS, 1.7) * n * 0.7) + 2);
            let s = 0;
            for (let j = a; j < e && j < n; j++) s += freq[j];
            const v = Math.min(1.3, Math.pow((s / Math.max(1, Math.min(e, n) - a)) / 255, 1.3) * sens * (1 + f * 0.8));
            S.lv[b] += (v - S.lv[b]) * (1 - Math.pow(v > S.lv[b] ? 0.45 : 0.82, dt * 60));
        }
        let bass = 0;
        for (let b = BANDS - 5; b < BANDS; b++) bass += S.lv[b];
        bass /= 5;
        if (isBeat && live) S.shock = 1; else S.shock *= Math.exp(-dt * 4.5);
        S.ry += dt * (0.22 + bass * 0.9);
        S.rx = Math.sin(t * 0.21) * 0.45;

        const m = Math.min(w, h);
        const R = m * 0.26 * (1 + S.shock * 0.06);
        const fov = 2.6;
        const cyR = Math.cos(S.ry), syR = Math.sin(S.ry), cxR = Math.cos(S.rx), sxR = Math.sin(S.rx);
        const P = S.pts, B = S.buf;
        for (let i = 0; i < COUNT; i++) {
            const o = i * 4;
            const band = P[o + 3];
            const wob = 1 + S.lv[band] * 0.42 + Math.sin(t * 2 + P[o + 1] * 6) * 0.015;
            let x = P[o] * wob, y = P[o + 1] * wob, z = P[o + 2] * wob;
            const x1 = x * cyR + z * syR, z1 = -x * syR + z * cyR;     // turn around Y
            const y2 = y * cxR - z1 * sxR, z2 = y * sxR + z1 * cxR;    // tilt around X
            const k = fov / (fov + z2);
            B[o] = cx + x1 * R * k;
            B[o + 1] = cy + y2 * R * k;
            B[o + 2] = z2;
            B[o + 3] = band;
        }

        // core glow
        const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, R * 1.25);
        core.addColorStop(0, engine.getColor(0) + '55');
        core.addColorStop(0.45, engine.getColor(1) + '1e');
        core.addColorStop(1, 'transparent');
        ctx.fillStyle = core;
        ctx.fillRect(0, 0, w, h);

        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        const style = cfg.orbStyle || 'points';
        if (style === 'rings') {
            // latitude rings: join neighbouring points of similar height (sorted per band by angle)
            ctx.lineWidth = Math.max(1, m * 0.0022);
            for (let b = 0; b < BANDS; b += 2) {
                for (const hemi of [1, -1]) {
                    const ring = [];
                    for (let i = 0; i < COUNT; i++) if (P[i * 4 + 3] === b && (P[i * 4 + 1] >= 0) === (hemi > 0)) ring.push(i);
                    if (ring.length < 3) continue;
                    ring.sort((a, c) => Math.atan2(P[a * 4 + 2], P[a * 4]) - Math.atan2(P[c * 4 + 2], P[c * 4]));
                    ctx.strokeStyle = engine.getColor(b % 3);
                    ctx.globalAlpha = 0.35 + S.lv[b] * 0.5;
                    ctx.beginPath();
                    ring.forEach((i, k) => { if (k === 0) ctx.moveTo(B[i * 4], B[i * 4 + 1]); else ctx.lineTo(B[i * 4], B[i * 4 + 1]); });
                    ctx.closePath();
                    ctx.stroke();
                }
            }
        }
        const dot = Math.max(0.9, m * 0.0034);
        for (let i = 0; i < COUNT; i++) {
            const o = i * 4;
            const z = B[o + 2];
            const depth = (1 - z) / 2;                  // 1 = front, 0 = back
            const band = B[o + 3];
            const a = 0.12 + depth * 0.8 + S.lv[band] * 0.25;
            ctx.globalAlpha = Math.min(1, style === 'rings' ? a * 0.55 : a);
            ctx.fillStyle = engine.getColor(band % 4);
            const s = dot * (0.5 + depth * 0.9 + S.lv[band] * 0.8);
            ctx.fillRect(B[o] - s / 2, B[o + 1] - s / 2, s, s);
        }
        // shockwave ring on hits
        if (S.shock > 0.03) {
            ctx.globalAlpha = S.shock * 0.5;
            ctx.strokeStyle = engine.getColor(0);
            ctx.lineWidth = m * 0.005;
            ctx.beginPath();
            ctx.ellipse(cx, cy, R * (1.15 + (1 - S.shock) * 0.8), R * (1.15 + (1 - S.shock) * 0.8) * 0.35, 0, 0, Math.PI * 2);
            ctx.stroke();
        }
        ctx.restore();
    }

    registry[14] = {
        name: 'Orb Field',
        newBadge: true,
        icon: '🔮',
        desc: 'A turning 3D sphere of glowing points that breathes with the bass and ripples with the highs.',
        render
    };
})(window.WaveForgeVisualizers = window.WaveForgeVisualizers || {});
