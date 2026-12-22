/**
 * WaveForge Studio v12.11 — Auto-Lyrics worker
 * Runs Whisper speech recognition in a background thread, so the studio never freezes while it works.
 * Uses the graphics card (WebGPU) when the browser offers it, otherwise the CPU (WebAssembly).
 * The song is processed in 30-second windows: that gives real progress, and words are kept from the
 * middle of each overlapping window so nothing is lost or doubled at the joins.
 * Audio never leaves the device: only the model files are downloaded (and then cached by the browser).
 */
const LIB = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.5';
// "_timestamped" exports include the attention outputs Whisper needs for word-by-word timing.
// CPU: 8-bit (Base, Small) or 4-bit (Turbo) weights. Graphics card: 4-bit weights (fp16 maths when supported).
const MODELS = {
    base: { id: 'onnx-community/whisper-base_timestamped', wasm: 'q8' },      // ~73 MB
    small: { id: 'onnx-community/whisper-small_timestamped', wasm: 'q8' },    // ~238 MB
    turbo: { id: 'onnx-community/whisper-large-v3-turbo_timestamped', wasm: 'q4' }   // ~724 MB (538 MB on a graphics card)
};

let T = null;
let asr = null;
let loadedKey = '';

const post = (type, data) => self.postMessage(Object.assign({ type }, data || {}));

async function gpuInfo() {
    try {
        if (!self.navigator || !navigator.gpu) return null;
        const a = await navigator.gpu.requestAdapter();
        if (!a) return null;
        return { f16: a.features && a.features.has('shader-f16') };
    } catch (e) { return null; }
}

async function load(modelKey) {
    const m = MODELS[modelKey] || MODELS.small;
    if (!T) {
        post('progress', { msg: 'Loading the AI engine…', pct: 2 });
        T = await import(LIB);
        T.env.allowLocalModels = false;
        T.env.useBrowserCache = true;
    }
    const gpu = await gpuInfo();
    const device = gpu ? 'webgpu' : 'wasm';
    const key = modelKey + '|' + device;
    if (asr && loadedKey === key) return device;
    asr = null;
    const files = new Map();
    const progress_callback = (p) => {
        if (!p || p.status !== 'progress' || !p.total) return;
        files.set(p.file, { loaded: p.loaded, total: p.total });
        let a = 0, b = 0;
        files.forEach((f) => { a += f.loaded; b += f.total; });
        post('progress', { msg: `Downloading the lyrics AI (first time only): ${Math.round(a / 1048576)} / ${Math.round(b / 1048576)} MB`, pct: 3 + 37 * (a / Math.max(1, b)) });
    };
    const dtype = device === 'webgpu' ? (gpu.f16 ? 'q4f16' : 'q4') : m.wasm;
    try {
        asr = await T.pipeline('automatic-speech-recognition', m.id, { device, dtype, progress_callback });
    } catch (e) {
        if (device !== 'webgpu') throw e;
        // some graphics drivers fail: fall back to the CPU
        asr = await T.pipeline('automatic-speech-recognition', m.id, { device: 'wasm', dtype: m.wasm, progress_callback });
        loadedKey = modelKey + '|wasm';
        return 'wasm';
    }
    loadedKey = key;
    return device;
}

// Drops runs where the model got stuck repeating the same few words (a known Whisper failure on
// music): any 1-4 word phrase may repeat 3 times in a row, the 4th and later copies are dropped.
function dropLoops(words) {
    const out = [];
    for (const w of words) {
        out.push(w);
        for (let n = 1; n <= 4; n++) {
            if (out.length < 4 * n) continue;
            let rep = true;
            for (let r = 1; r < 4 && rep; r++) {
                for (let k = 0; k < n; k++) {
                    if (norm(out[out.length - 1 - k].w) !== norm(out[out.length - 1 - k - r * n].w)) { rep = false; break; }
                }
            }
            if (rep) { out.splice(out.length - n, n); break; }
        }
    }
    return out;
}
const norm = (w) => String(w || '').toLowerCase().replace(/[^\p{L}\p{N}']/gu, '');

self.onmessage = async (e) => {
    const d = e.data || {};
    if (d.type !== 'run') return;
    try {
        const device = await load(d.model);
        post('progress', { msg: device === 'webgpu' ? 'Listening with your graphics card…' : 'Listening (this can take a few minutes on a phone)…', pct: 40, device });
        const pcm = d.pcm;
        const SR = 16000, WIN = 30, HOP = 26;
        const total = pcm.length / SR;
        const starts = [];
        for (let s = 0; s < total; s += HOP) { starts.push(s); if (s + WIN >= total) break; }
        const opts = { return_timestamps: 'word' };
        if (d.language && d.language !== 'auto') { opts.language = d.language; opts.task = 'transcribe'; }
        let words = [];
        for (let k = 0; k < starts.length; k++) {
            const s = starts[k];
            const seg = pcm.subarray(Math.floor(s * SR), Math.min(pcm.length, Math.floor((s + WIN) * SR)));
            // quiet windows (intros, outros, breaks) are skipped: Whisper invents words in silence
            let energy = 0;
            for (let i = 0; i < seg.length; i += 16) energy += seg[i] * seg[i];
            if (energy / (seg.length / 16) < 1e-6) continue;
            let out;
            try { out = await asr(seg, opts); }
            catch (err) { out = await asr(seg, Object.assign({}, opts, { return_timestamps: true })); }
            const lo = k === 0 ? -1 : s + (WIN - HOP) / 2;
            const hi = k === starts.length - 1 ? Infinity : s + HOP + (WIN - HOP) / 2;
            (out.chunks || []).forEach((c) => {
                const ts = c.timestamp || [];
                const t = s + (Number(ts[0]) || 0);
                // Whisper leaves the end of the last word open (null): give it a short length
                const e1 = ts[1] === null || ts[1] === undefined ? NaN : Number(ts[1]);
                const en = Math.max(t + 0.05, s + (Number.isFinite(e1) ? e1 : (Number(ts[0]) || 0) + 0.35));
                const text = String(c.text || '').trim();
                if (!text || /^\[.*\]$|^\(.*\)$/.test(text) || t < lo || t >= hi) return;
                // line-level fallback chunks hold several words: spread them across the chunk
                const parts = text.split(/\s+/);
                parts.forEach((w, i) => words.push({ w, t: t + (en - t) * i / parts.length, e: t + (en - t) * (i + 1) / parts.length }));
            });
            post('progress', { msg: `Listening… ${Math.round(Math.min(total, s + WIN))} / ${Math.round(total)} s`, pct: 40 + 58 * (k + 1) / starts.length });
        }
        words = dropLoops(words.filter((w) => norm(w.w)));
        post('done', { words, device });
    } catch (err) {
        post('error', { msg: (err && err.message) || String(err) });
    }
};
