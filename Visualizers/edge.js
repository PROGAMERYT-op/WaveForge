/*
 * WaveForge — Edge Glow mode (mode 7) — NEW in v12.1
 * The viral "slowed + reverb edit" look: your artwork full-screen, framed by glowing
 * audio-reactive waveforms down both edges, a radial zoom-blur punch on every beat and a
 * big italic title in the middle.
 *
 * Uses the backdrop image/video from Settings → Backdrop (falls back to a built-in dusk sky).
 * Title / artist come from Settings → Style & Text (overlayTitle / overlayArtist); this mode
 * draws them itself (ownTitle) so the generic bottom-left caption is skipped.
 */
(function (registry) {
    'use strict';

    const N_POINTS = 56;          // samples along each edge line
    const N_SPARKS = 46;

    function clamp(v, a, b) { return v < a ? a : (v > b ? b : v); }
    function smoothstep(a, b, x) { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }

    // Built-in dusk sky (used when no backdrop is uploaded). Cached per size.
    function fallbackArt(state, w, h) {
        const key = w + 'x' + h;
        const cache = state.edgeArts || (state.edgeArts = new Map());
        if (cache.has(key)) return cache.get(key);
        if (cache.size >= 3) cache.delete(cache.keys().next().value);   // main view + layers can differ in size
        const c = document.createElement('canvas');
        c.width = w; c.height = h;
        const g = c.getContext('2d');
        const sky = g.createLinearGradient(0, 0, w, h);
        sky.addColorStop(0, '#121732');
        sky.addColorStop(0.45, '#3a3560');
        sky.addColorStop(0.78, '#c98aa0');
        sky.addColorStop(1, '#f2b8b0');
        g.fillStyle = sky; g.fillRect(0, 0, w, h);
        // diagonal light beam
        g.save();
        g.translate(w * 0.62, h * 0.12); g.rotate(-0.55);
        const beam = g.createLinearGradient(0, -h * 0.25, 0, h * 0.25);
        beam.addColorStop(0, 'rgba(255,214,200,0)');
        beam.addColorStop(0.5, 'rgba(255,214,200,0.38)');
        beam.addColorStop(1, 'rgba(255,214,200,0)');
        g.fillStyle = beam; g.fillRect(-w * 1.2, -h * 0.25, w * 2.4, h * 0.5);
        g.restore();
        // soft cloud blobs
        let seed = 7;
        const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
        for (let i = 0; i < 14; i++) {
            const x = rnd() * w, y = h * (0.15 + rnd() * 0.8), r = Math.min(w, h) * (0.12 + rnd() * 0.25);
            const cg = g.createRadialGradient(x, y, 0, x, y, r);
            const warm = y > h * 0.55;
            cg.addColorStop(0, warm ? 'rgba(255,190,190,0.22)' : 'rgba(120,120,190,0.20)');
            cg.addColorStop(1, 'rgba(0,0,0,0)');
            g.fillStyle = cg; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
        }
        // stars in the dark corner
        for (let i = 0; i < 90; i++) {
            const x = rnd() * w * 0.7, y = rnd() * h * 0.55;
            if (x / w + y / h > 0.75) continue;
            g.fillStyle = `rgba(255,255,255,${0.25 + rnd() * 0.6})`;
            g.beginPath(); g.arc(x, y, Math.max(0.6, Math.min(w, h) * 0.0016 * rnd()), 0, Math.PI * 2); g.fill();
        }
        c.isFallbackArt = true;
        cache.set(key, c);
        return c;
    }

    function drawCover(ctx, media, w, h, scale, dx, dy, alpha, engine) {
        if (engine && engine.drawBackdrop) { ctx.globalAlpha = alpha; engine.drawBackdrop(ctx, media, w, h, { scale, dx, dy }); return; }
        const mw = media.videoWidth || media.width || 1;
        const mh = media.videoHeight || media.height || 1;
        const s = Math.max(w / mw, h / mh) * scale;
        const bw = mw * s, bh = mh * s;
        ctx.globalAlpha = alpha;
        ctx.drawImage(media, (w - bw) / 2 + dx, (h - bh) / 2 + dy, bw, bh);
    }

    function edgePath(ctx, pts, side, w) {
        // pts: [{x, y}] for the LEFT edge; mirrored for the right edge
        const X = (p) => (side === 'left' ? p.x : w - p.x);
        ctx.moveTo(X(pts[0]), pts[0].y);
        for (let i = 1; i < pts.length - 1; i++) {
            const xc = (X(pts[i]) + X(pts[i + 1])) / 2, yc = (pts[i].y + pts[i + 1].y) / 2;
            ctx.quadraticCurveTo(X(pts[i]), pts[i].y, xc, yc);
        }
        const last = pts[pts.length - 1];
        ctx.lineTo(X(last), last.y);
    }

    registry[7] = {
        name: 'Edge Glow',
        icon: '💫',
        desc: 'Your artwork framed by glowing edge waveforms, beat zoom-blur & a big italic title — the slowed + reverb edit look.',
        newBadge: true,
        ownBackground: true,
        ownTitle: true,

        render(engine, ctx, w, h, cx, cy, data, isBeat) {
            const state = engine.state;
            const config = engine.config;
            const freq = data.freq;
            const wave = data.wave;
            const t = engine.nowSec();
            const active = state.isPlaying || state.exportTime !== null;
            const minDim = engine.getActiveMinDim ? engine.getActiveMinDim(w, h) : Math.min(w, h);
            const sens = clamp(Number(config.sensitivity) || 1.5, 0.5, 5);

            const dt = state.lastEdgeT ? Math.min(Math.abs(t - state.lastEdgeT), 0.1) : 0.016;
            state.lastEdgeT = t;

            // ---- energy + beat envelope
            let bass = 0, high = 0;
            if (active) {
                for (let i = 2; i < 12; i++) bass += freq[i];
                bass = bass / 10 / 255;
                for (let i = 90; i < 180; i++) high += freq[i];
                high = high / 90 / 255;
            }
            if (state.edgeKick === undefined) state.edgeKick = 0;
            if (isBeat && active) state.edgeKick = Math.max(state.edgeKick, 0.65 + 0.35 * bass);
            const drop = Math.max(0, Number(state.predFlash) || 0);
            state.edgeKick = Math.max(state.edgeKick * Math.exp(-dt * 6.5), drop * 0.9);
            const kick = state.edgeKick;

            // ---- 1. artwork with slow drift + beat zoom
            const media = (state.bgVideo && state.bgVideo.readyState >= 2 && state.bgVideo.videoWidth > 0)
                ? state.bgVideo : (state.bgImg || fallbackArt(state, w, h));
            ctx.fillStyle = '#05060c'; ctx.fillRect(0, 0, w, h);
            const baseZoom = 1.06 + 0.02 * Math.sin(t * 0.07) + 0.045 * kick;
            const dx = Math.sin(t * 0.05) * minDim * 0.012, dy = Math.cos(t * 0.043) * minDim * 0.008;
            const userAlpha = media.isFallbackArt ? 1 : clamp((config.bgOpacity || 80) / 100, 0.2, 1);
            ctx.save();
            drawCover(ctx, media, w, h, baseZoom, dx, dy, userAlpha, engine);
            // radial zoom-blur on hits (stacked, faded upscaled copies)
            if (kick > 0.06) {
                const copies = kick > 0.5 ? 4 : 3;
                for (let k = 1; k <= copies; k++) {
                    drawCover(ctx, media, w, h, baseZoom * (1 + k * 0.022 * kick), dx, dy, userAlpha * 0.2 * kick, engine);
                }
            }
            ctx.restore();

            // grade: soft darken + vignette so lines & title pop
            ctx.fillStyle = `rgba(6, 6, 14, ${0.16 - 0.06 * kick})`;
            ctx.fillRect(0, 0, w, h);
            const vg = ctx.createRadialGradient(cx, cy, minDim * 0.35, cx, cy, Math.hypot(w, h) * 0.62);
            vg.addColorStop(0, 'rgba(0,0,0,0)');
            vg.addColorStop(1, 'rgba(0,0,0,0.5)');
            ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);

            // ---- 2. floating sparkles
            if (!state.edgeSparks || state.edgeSparks.length !== N_SPARKS) {
                state.edgeSparks = [];
                for (let i = 0; i < N_SPARKS; i++) {
                    state.edgeSparks.push({ x: Math.random(), y: Math.random(), s: 0.4 + Math.random(), v: 0.006 + Math.random() * 0.018, ph: Math.random() * 6.28 });
                }
            }
            ctx.save();
            ctx.globalCompositeOperation = 'lighter';
            for (const p of state.edgeSparks) {
                p.y -= p.v * dt * (1 + kick * 2);
                p.x += Math.sin(t * 0.6 + p.ph) * 0.024 * dt;
                if (p.y < -0.02) { p.y = 1.02; p.x = Math.random(); }
                const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * 1.7 + p.ph));
                const a = clamp((0.18 + high * 1.6) * tw, 0, 0.9);
                const r = minDim * 0.0035 * p.s * (1 + kick * 0.6);
                const g = ctx.createRadialGradient(p.x * w, p.y * h, 0, p.x * w, p.y * h, r * 3);
                g.addColorStop(0, `rgba(255, 246, 240, ${a})`);
                g.addColorStop(1, 'rgba(255, 246, 240, 0)');
                ctx.fillStyle = g;
                ctx.beginPath(); ctx.arc(p.x * w, p.y * h, r * 3, 0, Math.PI * 2); ctx.fill();
            }
            ctx.restore();

            // ---- 3. edge waveforms
            if (!state.edgeAmpL || state.edgeAmpL.length !== N_POINTS) {
                state.edgeAmpL = new Float32Array(N_POINTS);
                state.edgeAmpR = new Float32Array(N_POINTS);
            }
            const margin = minDim * 0.016;
            const corner = minDim * 0.075;
            const maxAmp = minDim * 0.095;
            const buildSide = (amps, binOffset, waveOffset) => {
                const raw = new Float32Array(N_POINTS);
                for (let j = 0; j < N_POINTS; j++) {
                    const u = Math.abs(j / (N_POINTS - 1) - 0.5) * 2;        // 0 centre → 1 ends
                    const bin = Math.min(freq.length - 1, Math.round(3 + binOffset + u * u * 150));
                    let v = active ? freq[bin] / 255 : 0;
                    v = Math.pow(clamp(v * (0.75 + sens * 0.22), 0, 1.15), 1.6);
                    raw[j] = v;
                }
                for (let j = 0; j < N_POINTS; j++) {                         // spatial smoothing
                    const a = raw[Math.max(0, j - 1)], b = raw[j], c = raw[Math.min(N_POINTS - 1, j + 1)];
                    const target = (a + 2 * b + c) / 4;
                    const rate = 1 - Math.pow(target > amps[j] ? 0.45 : 0.88, dt * 60);   // fast attack, slow release
                    amps[j] += (target - amps[j]) * rate;
                }
                const pts = [];
                for (let j = 0; j < N_POINTS; j++) {
                    const yN = j / (N_POINTS - 1);
                    const endDist = Math.min(yN, 1 - yN);
                    const curl = corner * (1 - smoothstep(0, 0.11, endDist));
                    const wv = wave ? ((wave[(j * 9 + waveOffset) % wave.length] - 128) / 128) : 0;
                    const x = margin + curl + amps[j] * maxAmp * (1 + kick * 0.35) + wv * minDim * 0.006 * (active ? 1 : 0);
                    pts.push({ x, y: yN * h });
                }
                return pts;
            };
            const left = buildSide(state.edgeAmpL, 0, 0);
            const right = buildSide(state.edgeAmpR, 2, 5);
            const lw = Math.max(2, minDim * 0.0052);
            const tint = engine.getColor(0);

            for (const [pts, side] of [[left, 'left'], [right, 'right']]) {
                // glowing strip between the screen edge and the line
                ctx.save();
                ctx.beginPath();
                ctx.moveTo(side === 'left' ? 0 : w, 0);
                edgePath(ctx, pts, side, w);
                ctx.lineTo(side === 'left' ? 0 : w, h);
                ctx.closePath();
                const sg = ctx.createLinearGradient(side === 'left' ? 0 : w, 0, side === 'left' ? maxAmp * 1.6 : w - maxAmp * 1.6, 0);
                sg.addColorStop(0, `rgba(255,255,255,${0.10 + 0.14 * kick})`);
                sg.addColorStop(1, 'rgba(255,255,255,0)');
                ctx.fillStyle = sg; ctx.fill();
                ctx.restore();

                // line: wide coloured glow, white glow, crisp white core
                ctx.save();
                ctx.lineJoin = 'round'; ctx.lineCap = 'round';
                ctx.beginPath(); edgePath(ctx, pts, side, w);
                ctx.globalAlpha = 0.32;
                ctx.shadowColor = tint; ctx.shadowBlur = minDim * (0.03 + 0.03 * kick);
                ctx.strokeStyle = tint; ctx.lineWidth = lw * 2.2; ctx.stroke();
                ctx.globalAlpha = 1;
                ctx.shadowColor = 'rgba(255,255,255,0.95)'; ctx.shadowBlur = minDim * (0.014 + 0.016 * kick);
                ctx.strokeStyle = '#ffffff'; ctx.lineWidth = lw; ctx.stroke();
                ctx.shadowBlur = 0; ctx.lineWidth = lw * 0.55; ctx.stroke();
                ctx.restore();
            }

            // ---- 4. big italic title
            const title = String(config.overlayTitle || '').trim();
            const sub = String(config.overlayArtist || '').trim();
            if (title || sub) {
                const face = config.overlayFont || 'Montserrat';
                const pulse = config.overlayBeatPulse === false ? 1 : 1 + 0.045 * kick;
                let size = minDim * (w > h ? 0.135 : 0.11) * (config.overlaySize || 100) / 100;
                ctx.save();
                ctx.font = `italic 900 ${size}px '${face}', 'Montserrat', 'Plus Jakarta Sans', sans-serif`;
                const maxW = w * 0.8 - margin * 4;
                const tw = title ? ctx.measureText(title.toUpperCase()).width : 0;
                if (tw > maxW) size *= maxW / tw;
                const subSize = Math.max(10, size * 0.36);
                // Title placement follows Settings → Text Position. When synced lyrics would sit in the
                // middle of the frame, a centred title moves up so the two never overlap.
                const isExp = state.exportTime !== null && state.exportTime !== undefined;
                const fb = engine.getTextSafeBounds ? engine.getTextSafeBounds(w, h, isExp) : (engine.getActiveFrameBounds ? engine.getActiveFrameBounds(w, h, isExp) : { fx: 0, fy: 0, fw: w, fh: h });
                const pos = config.overlayPosition || 'center';
                const lyr = window.WaveForgeLyrics;
                const lyricsOn = lyr && lyr.lines && lyr.lines.length > 0 && config.lyricStyle && config.lyricStyle !== 'off';
                const lyrPos = config.lyricPosition && config.lyricPosition !== 'auto' ? config.lyricPosition : (config.lyricStyle === 'kinetic' ? 'center' : 'lower');
                let anchorY = cy;
                if (pos === 'top-center' || (pos === 'center' && lyricsOn && lyrPos === 'center')) anchorY = fb.fy + fb.fh * 0.14;
                else if (pos === 'bottom-center' || pos === 'bottom-left') anchorY = fb.fy + fb.fh * (lyricsOn && (lyrPos === 'lower' || lyrPos === 'bottom') ? 0.5 : (config.ctaEnabled ? 0.62 : 0.7));
                const ty = anchorY - (sub ? subSize * 0.55 : 0);
                ctx.translate(cx, ty); ctx.scale(pulse, pulse);
                ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
                if (title) {
                    const T = title.toUpperCase();
                    ctx.font = `italic 900 ${size}px '${face}', 'Montserrat', 'Plus Jakarta Sans', sans-serif`;
                    if (kick > 0.08) {                                     // zoom-blur ghosts + slight colour split
                        for (let k = 3; k >= 1; k--) {
                            ctx.save(); ctx.scale(1 + k * 0.035 * kick, 1 + k * 0.035 * kick);
                            ctx.globalAlpha = 0.16 * kick; ctx.fillStyle = '#ffffff'; ctx.fillText(T, 0, 0); ctx.restore();
                        }
                        ctx.globalAlpha = 0.5 * kick;
                        ctx.fillStyle = 'rgba(255, 60, 90, 1)'; ctx.fillText(T, -size * 0.03 * kick, 0);
                        ctx.fillStyle = 'rgba(60, 220, 255, 1)'; ctx.fillText(T, size * 0.03 * kick, 0);
                        ctx.globalAlpha = 1;
                    }
                    ctx.shadowColor = 'rgba(255,255,255,0.85)';
                    ctx.shadowBlur = minDim * (0.02 + 0.03 * kick);
                    const fill = ctx.createLinearGradient(0, -size / 2, 0, size / 2);
                    fill.addColorStop(0, '#ffffff'); fill.addColorStop(1, '#e6e6ee');
                    ctx.fillStyle = fill; ctx.fillText(T, 0, 0);
                    ctx.shadowBlur = minDim * 0.006; ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.fillText(T, 0, 0);
                }
                if (sub) {
                    ctx.font = `italic 700 ${subSize}px '${face}', 'Montserrat', 'Plus Jakarta Sans', sans-serif`;
                    if ('letterSpacing' in ctx) ctx.letterSpacing = `${Math.round(subSize * 0.08)}px`;
                    ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = minDim * 0.01;
                    ctx.fillStyle = 'rgba(255,255,255,0.92)';
                    ctx.fillText(sub.toUpperCase(), 0, title ? size * 0.62 : 0);
                }
                ctx.restore();
            }
        }
    };
})(window.WaveForgeVisualizers = window.WaveForgeVisualizers || {});
