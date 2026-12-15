/**
 * WaveForge Studio v12.9 — Synced Lyrics & Client-Side AI Auto-Lyrics Engine
 * v12.9: word-level timing (AI word timestamps, enhanced LRC <mm:ss.xx> word tags, or a smart estimate),
 *        5 new animated styles (karaoke fill, pop-in words, typewriter, scrolling stack, neon), size option.
 * Supports:
 *  1) Automatic AI vocal transcription via Transformers.js (Whisper Tiny, loaded on-demand)
 *  2) .LRC and .SRT file import & live editable timestamp text
 *  3) Tap-to-Sync & Auto-Spread for plain pasted lyrics
 *  4) Beat-synced karaoke/subtitle canvas rendering (live preview + 4K offline export)
 */
(function (global) {
    'use strict';

    const state = {
        lines: [],         // [{ start: sec, end: sec, text: string }]
        rawText: '',
        isTranscribing: false,
        _pipeline: null
    };

    function formatLrcTime(sec) {
        const s = Math.max(0, Number(sec) || 0);
        const m = Math.floor(s / 60);
        const rem = s % 60;
        const whole = Math.floor(rem);
        const cs = Math.floor((rem - whole) * 100);
        return `${String(m).padStart(2, '0')}:${String(whole).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
    }

    function parseSrtTimestamp(ts) {
        const m = ts.trim().match(/(\d+):(\d+):(\d+)[,.](\d+)/);
        if (!m) return 0;
        return parseInt(m[1], 10) * 3600 + parseInt(m[2], 10) * 60 + parseInt(m[3], 10) + parseInt(m[4].padEnd(3, '0').slice(0, 3), 10) / 1000;
    }

    function parseLyricsText(text, fallbackDuration = 0) {
        const prev = state.lines;
        const out = _parse(text, fallbackDuration);
        // Re-parsing the text box keeps the AI word timing of every line that did not change
        if (prev && prev.length) {
            const key = (l) => l.text + '@' + l.start.toFixed(2);
            const map = new Map();
            prev.forEach((l) => { if (l.words && l.words.length) map.set(key(l), l.words); });
            out.forEach((l) => { if (!l.words && map.has(key(l))) l.words = map.get(key(l)); });
        }
        return out;
    }

    // Enhanced LRC word tags: [00:12.00] <00:12.00>I <00:12.40>don't <00:12.90>know
    const WORD_TAG = /<(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?>/g;
    function _wordsFromTags(row, lineStart) {
        if (!/<\d{1,2}:\d{2}/.test(row)) return null;
        const parts = row.split(WORD_TAG);
        // split with 3 capture groups => [pre, m, s, frac, text, m, s, frac, text, ...]
        const segs = [];
        for (let i = 1; i + 2 < parts.length; i += 4) {
            const t = parseInt(parts[i], 10) * 60 + parseInt(parts[i + 1], 10) + (parts[i + 2] ? parseInt(parts[i + 2].padEnd(3, '0').slice(0, 3), 10) / 1000 : 0);
            const ws = String(parts[i + 3] || '').trim().split(/\s+/).filter(Boolean);
            if (ws.length) segs.push({ t, ws });
        }
        if (!segs.length) return null;
        const words = [];
        segs.forEach((sg, i) => {
            const next = segs[i + 1] ? segs[i + 1].t : sg.t + 0.45 * sg.ws.length;
            const step = Math.max(0.05, (next - sg.t) / sg.ws.length);
            sg.ws.forEach((w, k) => words.push({ w, t: sg.t + k * step, e: sg.t + (k + 1) * step }));
        });
        if (words[0].t < lineStart - 0.01) words[0].t = lineStart;
        return words;
    }

    function _parse(text, fallbackDuration = 0) {
        const raw = String(text || '').replace(/\r\n/g, '\n').trim();
        state.rawText = raw;
        if (!raw) {
            state.lines = [];
            return state.lines;
        }

        // 1. Detect SRT format (00:00:01,000 --> 00:00:04,500)
        if (/-->/.test(raw)) {
            const blocks = raw.split(/\n\s*\n/);
            const parsed = [];
            for (const block of blocks) {
                const rows = block.split('\n').map(r => r.trim()).filter(Boolean);
                const timeRowIdx = rows.findIndex(r => r.includes('-->'));
                if (timeRowIdx === -1) continue;
                const [a, b] = rows[timeRowIdx].split('-->');
                const start = parseSrtTimestamp(a);
                const end = parseSrtTimestamp(b);
                const txt = rows.slice(timeRowIdx + 1).join(' ').replace(/<[^>]+>/g, '').trim();
                if (txt) parsed.push({ start, end: Math.max(start + 0.5, end), text: txt });
            }
            parsed.sort((a, b) => a.start - b.start);
            state.lines = parsed;
            return state.lines;
        }

        // 2. Detect LRC format ([mm:ss.xx] text)
        const lrcLines = [];
        const lrcRe = /\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]/g;
        for (const row of raw.split('\n')) {
            const matches = Array.from(row.matchAll(lrcRe));
            if (!matches.length) continue;
            const body = row.replace(lrcRe, '');
            const txt = body.replace(WORD_TAG, ' ').replace(/\s+/g, ' ').trim();
            if (!txt) continue;
            for (const m of matches) {
                const min = parseInt(m[1], 10);
                const sec = parseInt(m[2], 10);
                const frac = m[3] ? parseInt(m[3].padEnd(3, '0').slice(0, 3), 10) / 1000 : 0;
                const start = min * 60 + sec + frac;
                const line = { start, end: 0, text: txt };
                const words = _wordsFromTags(body, start);
                if (words) line.words = words;
                lrcLines.push(line);
            }
        }

        if (lrcLines.length > 0) {
            lrcLines.sort((a, b) => a.start - b.start);
            for (let i = 0; i < lrcLines.length; i++) {
                const nextStart = i + 1 < lrcLines.length ? lrcLines[i + 1].start : lrcLines[i].start + 4.0;
                lrcLines[i].end = Math.max(lrcLines[i].start + 0.4, Math.min(nextStart, lrcLines[i].start + 6.0));
                const ws = lrcLines[i].words;
                if (ws && ws.length) lrcLines[i].end = Math.max(lrcLines[i].end, Math.min(nextStart, ws[ws.length - 1].e + 0.3));
            }
            state.lines = lrcLines;
            return state.lines;
        }

        // 3. Plain untimed lyrics -> spread evenly across track duration
        const plain = raw.split('\n').map(r => r.trim()).filter(Boolean);
        const dur = fallbackDuration > 2 ? fallbackDuration : plain.length * 3.5;
        const step = dur / Math.max(1, plain.length);
        state.lines = plain.map((txt, idx) => ({
            start: idx * step,
            end: (idx + 1) * step,
            text: txt
        }));
        return state.lines;
    }

    function toLrcString(lines = state.lines, withWords = false) {
        return lines.map((l) => {
            if (withWords && l.words && l.words.length) {
                return `[${formatLrcTime(l.start)}] ` + l.words.map((w) => `<${formatLrcTime(w.t)}>${w.w}`).join(' ');
            }
            return `[${formatLrcTime(l.start)}] ${l.text}`;
        }).join('\n');
    }

    // Word timing for a line: real AI / tagged timings when present, otherwise a natural estimate
    // (longer words take longer to sing; the line is usually sung in the first ~85% of its time).
    function wordTimes(line) {
        if (line.words && line.words.length) return line.words;
        if (line._est && line._estKey === line.start + '|' + line.end + '|' + line.text) return line._est;
        const words = line.text.split(/\s+/).filter(Boolean);
        const span = Math.max(0.3, Math.min(line.end - line.start, 0.42 * words.length + 0.9)) * 0.88;
        const weights = words.map((w) => w.replace(/[^\p{L}\p{N}]/gu, '').length + 2);
        const total = weights.reduce((a, b) => a + b, 0) || 1;
        let t = line.start;
        const out = words.map((w, i) => {
            const d = span * weights[i] / total;
            const o = { w, t, e: t + d };
            t += d;
            return o;
        });
        line._est = out;
        line._estKey = line.start + '|' + line.end + '|' + line.text;
        return out;
    }

    function shiftAll(sec) {
        state.lines.forEach((l) => {
            l.start = Math.max(0, l.start + sec);
            l.end = Math.max(l.start + 0.3, l.end + sec);
            if (l.words) l.words.forEach((w) => { w.t = Math.max(0, w.t + sec); w.e = Math.max(w.t + 0.05, w.e + sec); });
            l._est = null;
        });
        state.rawText = toLrcString();
    }

    // Moves one line's start (and its words) and keeps the neighbours consistent
    function setLineStart(idx, sec) {
        const l = state.lines[idx];
        if (!l) return;
        const d = Math.max(0, sec) - l.start;
        l.start += d;
        l.end = Math.max(l.start + 0.3, l.end + d);
        if (l.words) l.words.forEach((w) => { w.t += d; w.e += d; });
        l._est = null;
        if (idx > 0) {
            const p = state.lines[idx - 1];
            if (p.end > l.start || l.start - p.end < 0.6) p.end = Math.max(p.start + 0.3, l.start);
            p._est = null;
        }
        const n = state.lines[idx + 1];
        if (n && l.end > n.start) l.end = Math.max(l.start + 0.3, n.start);
        state.lines.sort((a, b) => a.start - b.start);
        state.rawText = toLrcString();
    }

    function setLines(lines) {
        state.lines = (lines || []).filter((l) => l && l.text).map((l) => ({
            start: Math.max(0, Number(l.start) || 0), end: Math.max(Number(l.start) + 0.3, Number(l.end) || 0),
            text: String(l.text).slice(0, 200),
            words: Array.isArray(l.words) && l.words.length ? l.words.map((w) => ({ w: String(w.w), t: Number(w.t) || 0, e: Number(w.e) || 0 })) : undefined
        })).sort((a, b) => a.start - b.start);
        state.rawText = toLrcString();
        return state.lines;
    }

    function getActiveIndex(timeSec) {
        const lines = state.lines;
        if (!lines.length) return -1;
        let idx = -1;
        for (let i = 0; i < lines.length; i++) {
            if (timeSec >= lines[i].start && timeSec <= lines[i].end + 0.15) {
                idx = i;
            } else if (lines[i].start > timeSec) {
                break;
            }
        }
        return idx;
    }

    // Downsample AudioBuffer to 16 kHz mono Float32Array for Whisper
    function resampleTo16kMono(audioBuffer) {
        const targetSr = 16000;
        const srcSr = audioBuffer.sampleRate;
        const ch0 = audioBuffer.getChannelData(0);
        const ch1 = audioBuffer.numberOfChannels > 1 ? audioBuffer.getChannelData(1) : null;
        const srcLen = audioBuffer.length;
        const outLen = Math.max(1, Math.floor(srcLen * (targetSr / srcSr)));
        const out = new Float32Array(outLen);
        const ratio = srcSr / targetSr;
        for (let i = 0; i < outLen; i++) {
            const pos = i * ratio;
            const i0 = Math.floor(pos);
            const i1 = Math.min(srcLen - 1, i0 + 1);
            const frac = pos - i0;
            const s0 = ch1 ? (ch0[i0] + ch1[i0]) * 0.5 : ch0[i0];
            const s1 = ch1 ? (ch0[i1] + ch1[i1]) * 0.5 : ch0[i1];
            out[i] = s0 + (s1 - s0) * frac;
        }
        return out;
    }

    // Groups AI word timestamps into singable lines (pause, punctuation or length breaks)
    function groupWords(words) {
        const lines = [];
        let cur = [];
        const flush = () => {
            if (!cur.length) return;
            lines.push({ start: cur[0].t, end: cur[cur.length - 1].e + 0.25, text: cur.map((w) => w.w).join(' '), words: cur });
            cur = [];
        };
        for (let i = 0; i < words.length; i++) {
            const w = words[i];
            const prev = cur[cur.length - 1];
            if (prev && (w.t - prev.e > 0.7 || cur.length >= 9 || (w.e - cur[0].t) > 5.5
                || (cur.length >= 4 && /[.!?,;]$/.test(prev.w)))) flush();
            cur.push(w);
        }
        flush();
        for (let i = 0; i < lines.length - 1; i++) lines[i].end = Math.min(lines[i].end, lines[i + 1].start);
        return lines;
    }

    async function autoTranscribe(audioBuffer, onProgress, opts) {
        if (!audioBuffer) throw new Error('Load an audio track first');
        if (state.isTranscribing) throw new Error('Transcription already running');
        state.isTranscribing = true;

        try {
            if (onProgress) onProgress('Loading browser AI model (first run downloads ~40MB)…', 10);

            // Dynamic ESM import so normal studio page load has 0 KB overhead
            let transformers;
            try {
                transformers = await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.4.0');
            } catch (e) {
                throw new Error('Could not load AI engine (check internet connection or upload an .LRC/.SRT file).');
            }

            if (transformers.env) {
                transformers.env.allowLocalModels = false;
                transformers.env.useBrowserCache = true;
            }

            const modelId = (opts && opts.model === 'base') ? 'Xenova/whisper-base' : 'Xenova/whisper-tiny';
            if (!state._pipeline || state._pipelineId !== modelId) {
                state._pipelineId = modelId;
                state._pipeline = await transformers.pipeline(
                    'automatic-speech-recognition',
                    modelId,
                    {
                        dtype: 'q8',
                        progress_callback: (p) => {
                            if (p && typeof p.progress === 'number' && onProgress) {
                                onProgress(`Downloading Whisper AI… ${Math.round(p.progress)}%`, 10 + p.progress * 0.55);
                            }
                        }
                    }
                );
            }

            if (onProgress) onProgress('Resampling audio to 16 kHz…', 68);
            const pcm16k = resampleTo16kMono(audioBuffer);

            if (onProgress) onProgress('Transcribing vocals & word timing…', 75);
            let result = null;
            let lines = [];
            // v12.9: word-level timestamps first (true word-by-word sync), line timestamps as the fallback
            try {
                result = await state._pipeline(pcm16k, { chunk_length_s: 25, stride_length_s: 4, return_timestamps: 'word' });
                const words = ((result && result.chunks) || []).map((c) => {
                    const ts = Array.isArray(c.timestamp) ? c.timestamp : [];
                    const t = Number(ts[0]);
                    const e = Number(ts[1]);
                    return { w: String(c.text || '').trim(), t: Number.isFinite(t) ? t : NaN, e: Number.isFinite(e) ? e : NaN };
                }).filter((w) => w.w && Number.isFinite(w.t) && !/^\[.*\]$/.test(w.w));
                words.forEach((w) => { if (!(w.e > w.t)) w.e = w.t + 0.35; });
                if (words.length) lines = groupWords(words);
            } catch (e) { lines = []; }
            if (!lines.length) {
                if (onProgress) onProgress('Transcribing vocals & timestamps…', 85);
                result = await state._pipeline(pcm16k, { chunk_length_s: 25, stride_length_s: 4, return_timestamps: true });
            }
            const chunks = (!lines.length && result && Array.isArray(result.chunks)) ? result.chunks : [];
            for (const ch of chunks) {
                const txt = String(ch.text || '').trim();
                if (!txt || /^\[.*\]$/.test(txt)) continue;
                const ts = Array.isArray(ch.timestamp) ? ch.timestamp : [0, 3];
                const start = Math.max(0, Number(ts[0]) || 0);
                const end = Math.max(start + 0.6, Number(ts[1]) || (start + 3.0));
                lines.push({ start, end, text: txt });
            }

            if (!lines.length && result && result.text && result.text.trim()) {
                parseLyricsText(result.text.trim(), audioBuffer.duration);
            } else {
                state.lines = lines;
                state.rawText = toLrcString(lines);
            }

            const wordSynced = state.lines.some((l) => l.words && l.words.length);
            if (onProgress) onProgress(`Done — ${state.lines.length} lyric lines synced${wordSynced ? ' word by word' : ''}`, 100);
            return { lines: state.lines, lrc: state.rawText };
        } finally {
            state.isTranscribing = false;
        }
    }

    function wrapText(ctx, text, maxWidth) {
        const words = text.split(/\s+/);
        const rows = [];
        let cur = '';
        for (const w of words) {
            const test = cur ? cur + ' ' + w : w;
            if (ctx.measureText(test).width > maxWidth && cur) {
                rows.push(cur);
                cur = w;
            } else {
                cur = test;
            }
        }
        if (cur) rows.push(cur);
        return rows.slice(0, 3);
    }

    // Emotional lyric fonts (v12.7.2): style / weight / optical size so every face reads the same size.
    const LYRIC_FONTS = {
        'Cormorant Garamond': { st: 'italic', w: '600', k: 1.24 },
        'Playfair Display': { st: 'italic', w: '500', k: 1.04 },
        'Caveat': { st: 'normal', w: '600', k: 1.32 }
    };

    function fontSpec(face) {
        if (LYRIC_FONTS[face]) return LYRIC_FONTS[face];
        const w = (face === 'Anton' || face === 'Bebas Neue' || face === 'New Rocker') ? '400' : '700';
        return { st: 'normal', w, k: 1 };
    }

    function roundRectPath(ctx, x, y, w, h, r) {
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
        else ctx.rect(x, y, w, h);
    }


    // ---------------- v12.9 animated lyric styles ----------------
    function lineLayout(ctx, text, maxW) {
        let rows = wrapText(ctx, text, maxW);
        if (rows.length > 1) {
            let lo = maxW * 0.4, hi = maxW;
            for (let k = 0; k < 7; k++) {
                const mid = (lo + hi) / 2;
                if (wrapText(ctx, text, mid).length <= rows.length) hi = mid; else lo = mid;
            }
            rows = wrapText(ctx, text, hi);
        }
        return rows;
    }

    // Lays the words of a line out on rows and returns [{w, x, y, width, t, e}] (x/y relative to the centre)
    function placeWords(ctx, line, txt, maxW, lineH) {
        const rows = lineLayout(ctx, txt, maxW);
        const timed = wordTimes(line);
        const space = ctx.measureText(' ').width;
        const out = [];
        let k = 0;
        const totalH = rows.length * lineH;
        rows.forEach((row, r) => {
            const parts = row.split(' ');
            const rowW = ctx.measureText(row).width;
            let x = -rowW / 2;
            const y = -totalH / 2 + (r + 0.5) * lineH;
            parts.forEach((w) => {
                const width = ctx.measureText(w).width;
                const tm = timed[Math.min(k, timed.length - 1)] || { t: line.start, e: line.end };
                out.push({ w, x, y, width, t: tm.t, e: Math.max(tm.t + 0.05, tm.e) });
                x += width + space;
                k++;
            });
        });
        return { words: out, totalH, rows };
    }

    // v12.10.1: the smallest lyric size scales with very small preview frames (a 9:16 frame on a
    // landscape phone is ~130 px wide), so a line is not broken one word per row over the title.
    // Frames wider than ~230 px, and every export, keep the usual minimum.
    function minFont(px, minDim) { return Math.min(px, Math.max(8, minDim * 0.07)); }

    function styleCommon(ctx, bounds, timeSec, idx, o, k) {
        const line = state.lines[idx];
        const txt = o.lower ? line.text.toLowerCase() : line.text;
        const baseSize = Math.max(minFont(16, o.minDim), Math.round(o.minDim * k * o.spec.k * o.sizeMul));
        ctx.font = `${o.spec.st} ${o.spec.w} ${baseSize}px '${o.fontFace}', 'Inter', sans-serif`;
        const lineH = baseSize * (o.spec.k > 1.1 ? 1.12 : 1.24);
        const pos = o.position && o.position !== 'auto' ? o.position : 'lower';
        const POS_Y = { upper: 0.30, center: 0.50, lower: 0.72, bottom: 0.74 };
        const lay = placeWords(ctx, line, txt, bounds.fw * 0.84, lineH);
        let cy = bounds.fy + bounds.fh * (POS_Y[pos] || 0.72);
        if (pos === 'lower' || pos === 'bottom') {
            const floor = bounds.fy + bounds.fh * (o.ctaActive ? 0.755 : 0.8);
            const ceil = bounds.fy + bounds.fh * 0.67;
            cy = Math.max(ceil + lay.totalH / 2, Math.min(cy, floor - lay.totalH / 2));
        }
        const fadeIn = Math.min(1, Math.max(0, timeSec - line.start) / 0.2);
        const fadeOut = Math.min(1, Math.max(0, (line.end - timeSec + 0.15) / 0.25));
        return { line, txt, baseSize, lineH, lay, cx: bounds.fx + bounds.fw / 2, cy, alpha: Math.max(0, Math.min(fadeIn, fadeOut)), fadeIn };
    }

    function shadowText(ctx, w, x, y, blur) {
        ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
        ctx.shadowBlur = blur;
        ctx.fillText(w, x, y);
    }

    const NEW_STYLES = {
        // Karaoke fill: the whole line is shown, each word fills with colour exactly as it is sung
        'karaoke-fill'(ctx, bounds, timeSec, idx, o) {
            const c = styleCommon(ctx, bounds, timeSec, idx, o, 0.05);
            if (c.alpha <= 0.01) return;
            ctx.save();
            ctx.globalAlpha = c.alpha;
            ctx.translate(c.cx, c.cy);
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.lineJoin = 'round';
            c.lay.words.forEach((wd) => {
                ctx.lineWidth = Math.max(2, c.baseSize * 0.12);
                ctx.strokeStyle = 'rgba(0, 0, 0, 0.55)';
                ctx.strokeText(wd.w, wd.x, wd.y);
                ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
                ctx.fillText(wd.w, wd.x, wd.y);
                const p = Math.max(0, Math.min(1, (timeSec - wd.t) / Math.max(0.08, wd.e - wd.t)));
                if (p <= 0) return;
                ctx.save();
                ctx.beginPath();
                ctx.rect(wd.x - 2, wd.y - c.lineH, (wd.width + 4) * p, c.lineH * 2);
                ctx.clip();
                ctx.fillStyle = o.accent;
                ctx.shadowColor = o.accent;
                ctx.shadowBlur = c.baseSize * 0.5;
                ctx.fillText(wd.w, wd.x, wd.y);
                ctx.restore();
            });
            ctx.restore();
        },

        // Pop-in words: each word bounces in at the moment it is sung and stays until the line ends
        pop(ctx, bounds, timeSec, idx, o) {
            const c = styleCommon(ctx, bounds, timeSec, idx, o, 0.058);
            if (c.alpha <= 0.01) return;
            ctx.save();
            ctx.translate(c.cx, c.cy);
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            c.lay.words.forEach((wd) => {
                const dt = timeSec - wd.t;
                if (dt < 0) return;
                const k = Math.min(1, dt / 0.22);
                const over = 1 + Math.sin(k * Math.PI) * 0.28 * (1 - k * 0.4);
                const sc = (0.35 + 0.65 * k) * over;
                const active = timeSec < wd.e + 0.05;
                ctx.save();
                ctx.globalAlpha = c.alpha * Math.min(1, k * 1.6);
                ctx.translate(wd.x + wd.width / 2, wd.y + (1 - k) * c.baseSize * 0.35);
                ctx.scale(sc, sc);
                ctx.rotate((1 - k) * (wd.w.length % 2 ? 0.12 : -0.12));
                ctx.fillStyle = active ? '#ffffff' : 'rgba(255, 255, 255, 0.9)';
                ctx.shadowColor = active ? o.accent : 'rgba(0, 0, 0, 0.8)';
                ctx.shadowBlur = active ? c.baseSize * 0.6 : c.baseSize * 0.3;
                ctx.fillText(wd.w, 0, 0);
                ctx.restore();
            });
            ctx.restore();
        },

        // Typewriter: letters type out in time with the singing, with a blinking caret
        typewriter(ctx, bounds, timeSec, idx, o) {
            const c = styleCommon(ctx, bounds, timeSec, idx, o, 0.046);
            if (c.alpha <= 0.01) return;
            ctx.save();
            ctx.globalAlpha = c.alpha;
            ctx.translate(c.cx, c.cy);
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#f8fafc';
            let caret = null;
            c.lay.words.forEach((wd) => {
                const p = Math.max(0, Math.min(1, (timeSec - wd.t) / Math.max(0.08, wd.e - wd.t)));
                if (p <= 0) return;
                const n = Math.max(1, Math.round(wd.w.length * p));
                const part = wd.w.slice(0, n);
                shadowText(ctx, part, wd.x, wd.y, c.baseSize * 0.35);
                caret = { x: wd.x + ctx.measureText(part).width + c.baseSize * 0.08, y: wd.y };
            });
            if (caret && (Math.floor(timeSec * 2.4) % 2 === 0 || timeSec < c.line.end - 0.4)) {
                ctx.shadowBlur = 0;
                ctx.fillStyle = o.accent;
                ctx.fillRect(caret.x, caret.y - c.baseSize * 0.5, Math.max(2, c.baseSize * 0.08), c.baseSize);
            }
            ctx.restore();
        },

        // Scrolling stack: previous line above, current line bright, next line below, gliding upward
        stack(ctx, bounds, timeSec, idx, o) {
            const line = state.lines[idx];
            const baseSize = Math.max(minFont(15, o.minDim), Math.round(o.minDim * 0.048 * o.spec.k * o.sizeMul));
            const gap = baseSize * 1.9;
            const pos = o.position && o.position !== 'auto' ? o.position : 'center';
            const POS_Y = { upper: 0.32, center: 0.5, lower: 0.68, bottom: 0.7 };
            const cx = bounds.fx + bounds.fw / 2;
            const cy = bounds.fy + bounds.fh * (POS_Y[pos] || 0.5);
            const k = Math.min(1, Math.max(0, timeSec - line.start) / 0.35);
            const ease = 1 - Math.pow(1 - k, 3);
            const scroll = (1 - ease) * gap;
            ctx.save();
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            for (let d = -2; d <= 2; d++) {
                const l = state.lines[idx + d];
                if (!l) continue;
                const isCur = d === 0;
                const y = cy + d * gap + scroll;
                const dist = Math.abs(y - cy) / (gap * 2.4);
                const a = Math.max(0, 1 - dist) * (isCur ? 1 : 0.42);
                if (a <= 0.02) continue;
                const size = isCur ? baseSize * (1 + 0.08 * ease) : baseSize * 0.78;
                ctx.font = `${o.spec.st} ${o.spec.w} ${Math.round(size)}px '${o.fontFace}', 'Inter', sans-serif`;
                const t = o.lower ? l.text.toLowerCase() : l.text;
                const rows = lineLayout(ctx, t, bounds.fw * 0.82).slice(0, 2);
                ctx.globalAlpha = a;
                ctx.fillStyle = isCur ? '#ffffff' : '#cbd5e1';
                ctx.shadowColor = isCur ? o.accent : 'rgba(0, 0, 0, 0.8)';
                ctx.shadowBlur = isCur ? size * 0.45 : size * 0.25;
                rows.forEach((r, i) => ctx.fillText(r, cx, y + (i - (rows.length - 1) / 2) * size * 1.15));
            }
            ctx.restore();
        },

        // Neon sign: glowing tube letters that flicker on with the line
        neon(ctx, bounds, timeSec, idx, o) {
            const c = styleCommon(ctx, bounds, timeSec, idx, o, 0.056);
            if (c.alpha <= 0.01) return;
            const dt = timeSec - c.line.start;
            const flick = dt < 0.45 ? ((Math.sin(dt * 90) > 0.2 || dt > 0.3) ? 1 : 0.25) : (0.93 + 0.07 * Math.sin(timeSec * 13));
            ctx.save();
            ctx.globalAlpha = c.alpha * flick;
            ctx.translate(c.cx, c.cy);
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.lineJoin = 'round';
            c.lay.rows.forEach((row, r) => {
                const y = -c.lay.totalH / 2 + (r + 0.5) * c.lineH;
                ctx.shadowColor = o.accent;
                ctx.shadowBlur = c.baseSize * 0.9;
                ctx.strokeStyle = o.accent;
                ctx.lineWidth = Math.max(2, c.baseSize * 0.09);
                ctx.strokeText(row, 0, y);
                ctx.shadowBlur = c.baseSize * 0.35;
                ctx.fillStyle = '#ffffff';
                ctx.fillText(row, 0, y);
            });
            ctx.restore();
        }
    };

    function renderOnCanvas(ctx, bounds, timeSec, opts) {
        if (!state.lines.length || !opts || opts.style === 'off') return;
        const idx = getActiveIndex(timeSec);
        if (idx === -1) return;

        const active = state.lines[idx];
        const next = idx + 1 < state.lines.length ? state.lines[idx + 1] : null;
        const minDim = Math.min(bounds.fw, bounds.fh);
        const fontFace = (opts.lyricFont && opts.lyricFont !== 'match') ? opts.lyricFont : (opts.font || 'Plus Jakarta Sans');
        const spec = fontSpec(fontFace);
        const accent = opts.accent || '#6366f1';
        const style = opts.style || 'karaoke';
        const lower = opts.lyricCase === 'lower';
        const txt = lower ? active.text.toLowerCase() : active.text;

        const elapsed = Math.max(0, timeSec - active.start);
        const dur = Math.max(0.4, active.end - active.start);
        // 'cinematic-line' (v12.8.3) is the Cinematic Soft look with the whole line shown at once,
        // so the words never run ahead of or behind the singer
        const cine = style === 'cinematic' || style === 'cinematic-line';
        const fadeIn = Math.min(1, elapsed / (cine ? 0.35 : 0.18));
        const fadeOut = Math.min(1, Math.max(0, (active.end - timeSec + 0.15) / (cine ? 0.4 : 0.22)));
        const alpha = Math.max(0, Math.min(1, Math.min(fadeIn, fadeOut)));
        if (alpha <= 0.01) return;

        const sizeMul = Math.max(0.5, Math.min(2, Number(opts.size) || 1));
        if (NEW_STYLES[style]) {
            NEW_STYLES[style](ctx, bounds, timeSec, idx, { ...opts, fontFace, spec, accent, lower, sizeMul, minDim });
            return;
        }
        const baseSize = Math.max(minFont(16, minDim), Math.round(minDim * (style === 'kinetic' ? 0.056 : cine ? 0.06 : 0.044) * spec.k * sizeMul));
        const maxW = bounds.fw * (cine ? 0.8 : 0.84);
        const cx = bounds.fx + bounds.fw / 2;
        // Position: 'upper' third (open sky), 'center', 'lower' third, 'bottom' (last third, just above the
        // Shorts/Reels UI) or 'auto' (kinetic = center, others = lower). All stay inside the vertical safe zone.
        const pos = opts.position && opts.position !== 'auto' ? opts.position : (style === 'kinetic' ? 'center' : 'lower');
        const POS_Y = { upper: 0.30, center: 0.50, lower: 0.72, bottom: 0.74 };

        ctx.save();
        ctx.font = `${spec.st} ${spec.w} ${baseSize}px '${fontFace}', 'Inter', sans-serif`;
        let rows = wrapText(ctx, txt, maxW);
        if (rows.length > 1) {
            // Balance the rows (no lonely last word): narrowest width that still needs the same row count.
            let lo = maxW * 0.4, hi = maxW;
            for (let k = 0; k < 7; k++) {
                const mid = (lo + hi) / 2;
                if (wrapText(ctx, txt, mid).length <= rows.length) hi = mid; else lo = mid;
            }
            rows = wrapText(ctx, txt, hi);
        }
        const lineH = baseSize * (spec.k > 1.1 ? 1.12 : 1.24);
        const totalH = rows.length * lineH;
        let cy = bounds.fy + bounds.fh * (POS_Y[pos] || 0.72);
        // Keep lower / bottom lyrics in the last third but clear of the "listen to the full song" CTA and
        // the platform UI underneath it.
        if (pos === 'lower' || pos === 'bottom') {
            const floor = bounds.fy + bounds.fh * (opts.ctaActive ? 0.755 : 0.8);
            const ceil = bounds.fy + bounds.fh * 0.67;
            cy = Math.max(ceil + totalH / 2, Math.min(cy, floor - totalH / 2));
        }

        ctx.globalAlpha = alpha;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const popScale = cine ? 1 : ((opts.beatPulse && opts.isBeat) ? 1.04 : (0.97 + fadeIn * 0.03));
        ctx.translate(cx, cy + (1 - fadeIn) * (cine ? 5 : 8));
        ctx.scale(popScale, popScale);

        if (style === 'subtitle') {
            const padX = Math.round(baseSize * 0.6);
            const padY = Math.round(baseSize * 0.35);
            const widest = Math.max(...rows.map(r => ctx.measureText(r).width));
            ctx.fillStyle = 'rgba(9, 9, 11, 0.72)';
            roundRectPath(ctx, -widest / 2 - padX, -totalH / 2 - padY, widest + padX * 2, totalH + padY * 2, 10);
            ctx.fill();
        }

        if (cine) {
            // Soft, film-subtitle look: no neon, a wide dark shadow for readability on any background,
            // and the words drift in one after another across the first ~65% of the line.
            ctx.textAlign = 'left';
            const words = [];
            rows.forEach((row, rIdx) => {
                const parts = row.split(' ');
                const rowW = ctx.measureText(row).width;
                const space = ctx.measureText(' ').width;
                let x = -rowW / 2;
                const y = -totalH / 2 + (rIdx + 0.5) * lineH;
                parts.forEach((wd) => { words.push({ wd, x, y }); x += ctx.measureText(wd).width + space; });
            });
            const reveal = style === 'cinematic-line'
                ? words.length + 1   // whole line at once (it still fades in with the line)
                : Math.min(1, elapsed / Math.max(0.5, Math.min(dur * 0.65, 0.45 * words.length + 0.4))) * words.length;
            ctx.fillStyle = '#f4f7fb';
            words.forEach((w, i) => {
                const a = Math.max(0, Math.min(1, (reveal - i) * 1.4 + 0.15));
                if (a <= 0) return;
                ctx.globalAlpha = alpha * a;
                ctx.shadowColor = 'rgba(0, 6, 20, 0.9)';
                ctx.shadowBlur = baseSize * 0.55;
                ctx.shadowOffsetY = baseSize * 0.06;
                ctx.fillText(w.wd, w.x, w.y + (1 - a) * baseSize * 0.18);
                ctx.shadowColor = 'rgba(170, 205, 255, 0.35)';
                ctx.shadowBlur = baseSize * 0.4;
                ctx.shadowOffsetY = 0;
                ctx.fillText(w.wd, w.x, w.y + (1 - a) * baseSize * 0.18);
            });
            ctx.restore();
            return;
        }

        if (style === 'karaoke' || style === 'kinetic') {
            ctx.shadowColor = accent;
            ctx.shadowBlur = style === 'kinetic' ? 22 : 14;
        } else {
            ctx.shadowColor = 'rgba(0,0,0,0.85)';
            ctx.shadowBlur = 8;
        }
        ctx.fillStyle = '#ffffff';

        rows.forEach((row, rIdx) => {
            const y = -totalH / 2 + (rIdx + 0.5) * lineH;
            ctx.fillText(row, 0, y);
        });

        // Subtle preview of next lyric line in karaoke mode
        if (style === 'karaoke' && next && (next.start - timeSec) < 5.0) {
            ctx.shadowBlur = 4;
            ctx.shadowColor = 'rgba(0,0,0,0.8)';
            ctx.globalAlpha = alpha * 0.42;
            ctx.font = `500 ${Math.round(baseSize * 0.64 / spec.k)}px 'Inter', sans-serif`;
            ctx.fillStyle = '#e4e4e7';
            const nt = lower ? next.text.toLowerCase() : next.text;
            const nextTxt = nt.length > 48 ? nt.slice(0, 46) + '…' : nt;
            ctx.fillText(nextTxt, 0, totalH / 2 + baseSize * 0.78);
        }

        ctx.restore();
    }

    global.WaveForgeLyrics = {
        get lines() { return state.lines; },
        get rawText() { return state.rawText; },
        get isTranscribing() { return state.isTranscribing; },
        parseLyricsText,
        toLrcString,
        formatLrcTime,
        getActiveIndex,
        autoTranscribe,
        renderOnCanvas,
        wordTimes,
        shiftAll,
        setLineStart,
        setLines,
        get hasWordTiming() { return state.lines.some((l) => l.words && l.words.length); },
        clear() {
            state.lines = [];
            state.rawText = '';
        }
    };
})(window);
