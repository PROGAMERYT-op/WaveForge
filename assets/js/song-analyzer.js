/* ==========================================================================
   WaveForge Song Analyzer (v12.6.0) — full-song music analysis, 100% in-browser.
   Runs inside a Web Worker (falls back to the main thread) so the page never
   freezes. Nothing is uploaded anywhere.

   What it extracts from the whole track:
   - Tempo (BPM + confidence), every beat (dynamic-programming beat tracker),
     bar lines / downbeats
   - Musical key + major/minor (tuning-corrected chroma, Krumhansl + Temperley
     profiles) with Camelot code
   - Loudness (≈ LUFS, K-weighted, gated), loudness range, peak
   - Timbre: bass / brightness balance, percussive vs harmonic (HPSS), hi-hat
     density, four-on-the-floor kick, "washed-out" reverb sustain, detuning
   - Speech vs music, vocal presence
   - Song structure: intro / verse / build / drop / chorus / breakdown /
     bridge / outro sections, drops and build-ups
   - Mood (valence × arousal) and genre / style scores with confidence
   ========================================================================== */
(function (root) {
    'use strict';

    const SR = 22050;          // analysis sample rate
    const N = 2048;            // FFT size (93 ms)
    const HOP = 512;           // 23.2 ms hop -> 43.07 frames / s
    const FPS = SR / HOP;
    const NBINS = N / 2 + 1;
    const NMEL = 40;
    const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
    const FLATS = { 'C#': 'Db', 'D#': 'Eb', 'G#': 'Ab', 'A#': 'Bb', 'F#': 'F#' };

    // ------------------------------------------------------------------ helpers
    const clamp = (x, a = 0, b = 1) => (x < a ? a : x > b ? b : x);
    const mean = (a, s = 0, e = a.length) => { let t = 0; for (let i = s; i < e; i++) t += a[i]; return e > s ? t / (e - s) : 0; };
    const std = (a) => { const m = mean(a); let t = 0; for (let i = 0; i < a.length; i++) t += (a[i] - m) * (a[i] - m); return Math.sqrt(t / Math.max(1, a.length)); };
    const pct = (arr, p) => { if (!arr.length) return 0; const s = Float32Array.from(arr).sort(); return s[Math.min(s.length - 1, Math.max(0, Math.floor(p * (s.length - 1))))]; };
    const median = (arr) => pct(arr, 0.5);
    const db = (x) => 10 * Math.log10(x + 1e-12);
    const sig = (x) => 1 / (1 + Math.exp(-x));
    const gauss = (x, c, w) => Math.exp(-0.5 * ((x - c) / w) * ((x - c) / w));
    const hzToMel = (f) => 2595 * Math.log10(1 + f / 700);
    const melToHz = (m) => 700 * (Math.pow(10, m / 2595) - 1);

    // ------------------------------------------------------------------ FFT (radix-2, two real frames per complex FFT)
    const rev = new Uint32Array(N), cosT = new Float32Array(N / 2), sinT = new Float32Array(N / 2);
    (() => {
        const bits = Math.log2(N);
        for (let i = 0; i < N; i++) { let r = 0; for (let b = 0; b < bits; b++) r |= ((i >> b) & 1) << (bits - 1 - b); rev[i] = r; }
        for (let i = 0; i < N / 2; i++) { cosT[i] = Math.cos(-2 * Math.PI * i / N); sinT[i] = Math.sin(-2 * Math.PI * i / N); }
    })();
    function fft(re, im) {
        for (let i = 0; i < N; i++) { const j = rev[i]; if (j > i) { let t = re[i]; re[i] = re[j]; re[j] = t; t = im[i]; im[i] = im[j]; im[j] = t; } }
        // first two stages without multiplications
        for (let i = 0; i < N; i += 4) {
            const r0 = re[i], i0 = im[i], r1 = re[i + 1], i1 = im[i + 1], r2 = re[i + 2], i2 = im[i + 2], r3 = re[i + 3], i3 = im[i + 3];
            const ar = r0 + r1, ai = i0 + i1, br = r0 - r1, bi = i0 - i1, cr = r2 + r3, ci = i2 + i3, dr = r2 - r3, di = i2 - i3;
            re[i] = ar + cr; im[i] = ai + ci; re[i + 2] = ar - cr; im[i + 2] = ai - ci;
            re[i + 1] = br + di; im[i + 1] = bi - dr; re[i + 3] = br - di; im[i + 3] = bi + dr;
        }
        for (let size = 8; size <= N; size <<= 1) {
            const half = size >> 1, step = N / size;
            for (let j = 0; j < half; j++) {
                const c = cosT[j * step], sn = sinT[j * step];
                for (let a = j; a < N; a += size) {
                    const b = a + half;
                    const tr = re[b] * c - im[b] * sn, ti = re[b] * sn + im[b] * c;
                    re[b] = re[a] - tr; im[b] = im[a] - ti; re[a] += tr; im[a] += ti;
                }
            }
        }
    }
    function fftGeneric(re, im) { // any power of two (used for autocorrelation)
        const n = re.length, bits = Math.round(Math.log2(n));
        for (let i = 0; i < n; i++) { let r = 0, x = i; for (let b = 0; b < bits; b++) { r = (r << 1) | (x & 1); x >>= 1; } if (r > i) { let t = re[i]; re[i] = re[r]; re[r] = t; t = im[i]; im[i] = im[r]; im[r] = t; } }
        for (let size = 2; size <= n; size <<= 1) {
            const half = size >> 1, ang = -2 * Math.PI / size;
            for (let j = 0; j < half; j++) {
                const c = Math.cos(ang * j), s = Math.sin(ang * j);
                for (let i = j; i < n; i += size) {
                    const b = i + half, tr = re[b] * c - im[b] * s, ti = re[b] * s + im[b] * c;
                    re[b] = re[i] - tr; im[b] = im[i] - ti; re[i] += tr; im[i] += ti;
                }
            }
        }
    }

    // ------------------------------------------------------------------ resample to 22.05 kHz
    function resample(x, sr) {
        if (Math.abs(sr - SR) < 1) return x;
        const ratio = sr / SR, outLen = Math.floor(x.length / ratio), out = new Float32Array(outLen);
        // box pre-filter of width ~ratio (cheap anti-alias) + linear interpolation
        const w = Math.max(1, Math.round(ratio));
        let src = x;
        if (w > 1) {
            src = new Float32Array(x.length); let acc = 0;
            for (let i = 0; i < x.length; i++) { acc += x[i]; if (i >= w) acc -= x[i - w]; src[i] = acc / w; }
        }
        const shift = (w - 1) / 2;
        for (let i = 0; i < outLen; i++) {
            const p = i * ratio + shift, i0 = Math.floor(p), f = p - i0;
            out[i] = i0 + 1 < src.length ? src[i0] * (1 - f) + src[i0 + 1] * f : src[Math.min(src.length - 1, i0)];
        }
        return out;
    }

    // ------------------------------------------------------------------ biquad (for K-weighted loudness)
    function biquad(x, b0, b1, b2, a1, a2) {
        const y = new Float32Array(x.length); let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
        for (let i = 0; i < x.length; i++) { const v = b0 * x[i] + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x[i]; y2 = y1; y1 = v; y[i] = v; }
        return y;
    }
    function kWeight(x, sr) {
        // ITU-R BS.1770 pre-filter (high shelf +4 dB @1.68 kHz) and RLB high-pass (38 Hz), designed for this sample rate
        let f0 = 1681.974450955533, G = 3.999843853973347, Q = 0.7071752369554196;
        let K = Math.tan(Math.PI * f0 / sr), Vh = Math.pow(10, G / 20), Vb = Math.pow(Vh, 0.4996667741545416);
        let a0 = 1 + K / Q + K * K;
        let y = biquad(x, (Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0);
        f0 = 38.13547087602444; Q = 0.5003270373238773; K = Math.tan(Math.PI * f0 / sr); a0 = 1 + K / Q + K * K;
        return biquad(y, 1 / a0 * 1, -2 / a0, 1 / a0, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0);
    }

    function loudness(x, sr) {
        const y = kWeight(x, sr);
        const blk = Math.round(0.4 * sr), hop = Math.round(0.1 * sr), ms = [];
        for (let s = 0; s + blk <= y.length; s += hop) { let t = 0; for (let i = s; i < s + blk; i++) t += y[i] * y[i]; ms.push(t / blk); }
        const L = (m) => -0.691 + 10 * Math.log10(m + 1e-12) + 3.01; // +3 dB: mono mix of a (correlated) stereo master
        let gated = ms.filter((m) => L(m) > -70);
        if (!gated.length) return { lufs: -70, lra: 0, short: [] };
        const rel = L(mean(gated)) - 10;
        gated = gated.filter((m) => L(m) > rel);
        const lufs = L(mean(gated));
        // short-term (3 s) loudness for LRA
        const st = [];
        for (let i = 0; i + 30 <= ms.length; i += 10) { let t = 0; for (let j = i; j < i + 30; j++) t += ms[j]; st.push(L(t / 30)); }
        const stG = st.filter((v) => v > -70 && v > lufs - 20);
        const lra = stG.length > 2 ? pct(stG, 0.95) - pct(stG, 0.10) : 0;
        return { lufs, lra };
    }

    // ------------------------------------------------------------------ median helpers (for HPSS)
    const medScratch = new Float32Array(64);
    function medianOf(buf, n) { // small n: insertion sort on a reused scratch copy
        const a = medScratch; for (let i = 0; i < n; i++) a[i] = buf[i];
        for (let i = 1; i < n; i++) { const v = a[i]; let j = i - 1; while (j >= 0 && a[j] > v) { a[j + 1] = a[j]; j--; } a[j + 1] = v; }
        return a[n >> 1];
    }

    // genre / style model — hand-built logits, calibrated on 23 labelled songs (15 real CC-BY tracks + 8 synthetic ground-truth songs)
    function genreLogits(F) {
        const lin = (v, a, b) => clamp((v - a) / (b - a));
      const tf = (lo, hi, oct = true) => { const f = (b) => (b >= lo && b <= hi) ? 1 : Math.exp(-0.5 * Math.pow(Math.log2(b < lo ? lo / b : b / hi) / 0.12, 2)); return oct ? Math.max(f(F.bpm), f(F.bpm * 2) * 0.85, f(F.bpm / 2) * 0.85) : f(F.bpm); };
      const beat = lin(F.pulse, 0.14, 0.38), noBeat = 1 - beat, drums = lin(F.onsetRate, 1.3, 2.6);
      const quiet = lin(-F.lufs, 12, 20), loudM = lin(F.lufs, -17, -10), rise = clamp(F.risers / 2);
      const dance = lin(F.fourFloor, 0.42, 0.75) * (0.5 + 0.5 * F.kickOnBeat);
      return {
        podcast: 4.2 * F.speech - 1.6 * F.percussive - 1.2 * F.fourFloor - 0.8 * F.keyStrength - 1.1,
        ambient: 1.8 * noBeat + 1.2 * (1 - lin(F.onsetRate, 0.5, 1.6)) + 0.8 * F.sustain + 0.6 * F.valence + 0.6 * (1 - F.minorProb) + 0.5 * (1 - F.arousal) - 1.0 * drums - 1.5 * F.speech - 2.6,
        'sad-lofi': 1.2 * noBeat * (1 - lin(F.onsetRate, 1.6, 3)) + (1.3 * F.minorProb + 1.2 * (1 - F.valence)) * (1 - lin(F.arousal, 0.45, 0.7)) + 1.0 * (1 - F.arousal) + 0.5 * F.keyStrength + 0.4 * beat * (1 - drums) - 0.8 * dance - 0.6 * F.bright - 1.5 * F.speech - 2.7,
        lofi: 1.6 * beat * tf(65, 95, false) * (0.4 + 0.6 * lin(F.hatRate, 1.6, 2.4)) + 0.9 * (1 - F.arousal) - 0.5 * lin(F.bright, 0.4, 0.8) + 0.6 * lin(F.hatRate, 1.4, 2.8) + 0.5 * (1 - dance) + 0.6 * F.dark * beat + 0.5 * quiet + 0.4 * (1 - F.valence) + 0.4 * F.sustain - 1.0 * lin(F.bassShare, 0.45, 0.6) - 0.7 * loudM - 0.8 * noBeat - 0.8 * lin(F.detune, 0.15, 0.35) - 1.5 * F.speech - 2.6,
        hiphop: 1.3 * beat * tf(68, 108) + 1.5 * lin(F.bassShare, 0.33, 0.55) + 0.8 * (1 - dance) + 0.6 * lin(F.hatRate, 1.8, 3.4) + 0.7 * loudM + 0.4 * lin(F.arousal, 0.35, 0.6) - 0.8 * lin(F.percussive, 0.35, 0.55) - 0.5 * F.dark - 0.6 * lin(F.onsetRate, 3.6, 4.6) - 1.5 * F.speech - 2.9,
        party: 1.2 * tf(108, 132, false) + 1.6 * dance + 0.8 * F.valence + 0.8 * F.arousal + 0.6 * F.bright + 0.4 * loudM - 0.8 * F.minorProb - 0.8 * rise - 1.5 * F.speech - 3.3,
        edm: 1.2 * tf(105, 150, false) + 1.6 * dance + 1.0 * rise + 0.6 * lin(F.bigJump, 3, 9) + 0.8 * F.arousal + 0.6 * F.bright + 0.5 * F.minorProb + 0.4 * lin(F.percussive, 0.3, 0.5) - 0.6 * lin(F.bassShare, 0.4, 0.6) - 0.6 * lin(F.onsetRate, 3.8, 4.8) - 1.5 * F.speech - 3.6,
        synthwave: 1.1 * tf(95, 125, false) + 1.2 * lin(F.onsetRate, 3.2, 4.4) + 0.9 * lin(F.percussive, 0.38, 0.55) + 0.6 * F.arousal + 0.5 * F.minorProb + 0.5 * F.sustain + 0.4 * (1 - lin(F.bassShare, 0.35, 0.55)) - 0.5 * rise - 1.5 * F.speech - 3.3,
        phonk: 1.3 * tf(125, 165) + 1.2 * lin(F.bassShare, 0.3, 0.55) + 1.0 * lin(F.hatRate, 1.8, 3) + 1.0 * F.minorProb + 0.9 * F.arousal + 0.6 * F.kickStrength + 0.6 * (1 - F.valence) - 0.5 * F.bright - 0.6 * rise - 0.5 * lin(F.onsetRate, 3.8, 4.8) - 1.5 * F.speech - 3.8,
        slowed: 2.2 * lin(F.detune, 0.15, 0.35) + 0.8 * F.dark + 0.7 * F.sustain + 0.8 * beat * tf(58, 92, false) + 0.4 * (1 - F.arousal) - 0.6 * dance - 1.5 * F.speech - 2.6
      };
    }

    // ==================================================================== MAIN
    function analyze(input, inputSr, onProgress) {
        const prog = (p, stage) => { if (onProgress) onProgress(p, stage); };
        const t0 = Date.now();
        prog(0.02, 'Listening to the full song');

        let peak = 0; for (let i = 0; i < input.length; i += 4) { const v = Math.abs(input[i]); if (v > peak) peak = v; }
        const x = resample(input, inputSr);
        const duration = input.length / inputSr;
        const nF = Math.max(1, Math.floor((x.length - N) / HOP) + 1);

        // ---------- filters
        const binHz = SR / N;
        const melEdges = []; { const lo = hzToMel(30), hi = hzToMel(11000); for (let i = 0; i < NMEL + 2; i++) melEdges.push(melToHz(lo + (hi - lo) * i / (NMEL + 1))); }
        const melFb = []; // [{k0, w:[]}]
        for (let m = 0; m < NMEL; m++) {
            const f0 = melEdges[m], f1 = melEdges[m + 1], f2 = melEdges[m + 2];
            const k0 = Math.max(1, Math.floor(f0 / binHz)), k2 = Math.min(NBINS - 1, Math.ceil(f2 / binHz));
            const w = [];
            for (let k = k0; k <= k2; k++) { const f = k * binHz; w.push(f < f1 ? Math.max(0, (f - f0) / (f1 - f0)) : Math.max(0, (f2 - f) / (f2 - f1))); }
            const s = w.reduce((a, b) => a + b, 0) || 1;
            melFb.push({ k0, w: w.map((v) => v / s) });
        }
        const melCenter = melEdges.slice(1, NMEL + 1);
        const BANDS = [[20, 60], [60, 250], [250, 500], [500, 2000], [2000, 4000], [4000, 11025]];
        const bandK = BANDS.map(([a, b]) => [Math.max(1, Math.round(a / binHz)), Math.min(NBINS - 1, Math.round(b / binHz))]);
        // chroma: 60 bins / octave (5 per semitone) from 80 Hz to 5 kHz
        const chK0 = Math.ceil(180 / binHz), chK1 = Math.floor(5000 / binHz);
        const chI0 = new Int16Array(NBINS), chF = new Float32Array(NBINS);
        for (let k = chK0; k <= chK1; k++) { const midi = 12 * Math.log2(k * binHz / 440) + 69, p = midi * 5, i0 = Math.floor(p); chI0[k] = ((i0 % 60) + 60) % 60; chF[k] = p - i0; }
        const flM0 = melCenter.findIndex((c) => c > 100), flM1 = melCenter.findIndex((c) => c > 8000);

        // ---------- per-frame features
        const win = new Float32Array(N); for (let i = 0; i < N; i++) win[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / N);
        const melP = new Float32Array(nF * NMEL);       // linear mel power
        const bands = new Float32Array(nF * 6);
        const chroma60 = new Float32Array(nF * 60);
        const rms = new Float32Array(nF), centroid = new Float32Array(nF), rolloff = new Float32Array(nF), flatness = new Float32Array(nF);
        const re = new Float32Array(N), im = new Float32Array(N), pA = new Float32Array(NBINS), pB = new Float32Array(NBINS), mag = new Float32Array(NBINS);
        const bandsM = new Float32Array(nF * 6);
        const tuK0 = Math.round(150 / binHz), tuK1 = Math.round(2500 / binHz); let tuC = 0, tuS = 0;


        const frameFeatures = (f, P) => {
            let tot = 0, cen = 0;
            for (let k = 1; k < NBINS; k++) { const m = Math.sqrt(P[k]); mag[k] = m; tot += m; cen += m * k; }
            centroid[f] = tot > 1e-9 ? (cen / tot) * binHz : 0;
            let acc = 0; const target = tot * 0.85; let k = 1; for (; k < NBINS; k++) { acc += mag[k]; if (acc >= target) break; } rolloff[f] = k * binHz;
            if ((f & 3) === 0) { // tuning: parabolic-interpolated spectral peaks 150 Hz – 2.5 kHz
                let mx = 0; for (let j = tuK0; j < tuK1; j++) if (P[j] > mx) mx = P[j];
                const thr = mx * 0.01;
                for (let j = tuK0; j < tuK1; j++) {
                    if (P[j] > thr && P[j] > P[j - 1] && P[j] >= P[j + 1]) {
                        const a = Math.log(P[j - 1] + 1e-20), b = Math.log(P[j] + 1e-20), c = Math.log(P[j + 1] + 1e-20);
                        const d = 0.5 * (a - c) / (a - 2 * b + c || 1);
                        const midi = 12 * Math.log2((j + d) * binHz / 440) + 69, dev = midi - Math.round(midi), w = mag[j];
                        tuC += w * Math.cos(2 * Math.PI * dev); tuS += w * Math.sin(2 * Math.PI * dev);
                    }
                }
            }
            for (let m = 0; m < NMEL; m++) { const fb = melFb[m]; let s = 0; for (let j = 0; j < fb.w.length; j++) s += P[fb.k0 + j] * fb.w[j]; melP[f * NMEL + m] = s; }
            { let lg = 0, ar = 0; for (let m = flM0; m < flM1; m++) { const v = melP[f * NMEL + m]; lg += Math.log(v + 1e-12); ar += v; } const nn = flM1 - flM0; flatness[f] = ar > 1e-10 ? Math.exp(lg / nn) / (ar / nn) : 1; } // spectral flatness on mel bands (cheap)
            for (let b = 0; b < 6; b++) { let s = 0, sm = 0; for (let j = bandK[b][0]; j < bandK[b][1]; j++) { s += P[j]; sm += mag[j]; } bands[f * 6 + b] = s; bandsM[f * 6 + b] = sm; }
            const o = f * 60;
            for (let j = chK0; j <= chK1; j++) { const m = Math.sqrt(P[j]); const i0 = chI0[j], fr = chF[j]; chroma60[o + i0] += m * (1 - fr); chroma60[o + (i0 + 1) % 60] += m * fr; }
        };

        for (let f = 0; f < nF; f += 2) {
            const sA = f * HOP, sB = (f + 1) * HOP, hasB = f + 1 < nF;
            let eA = 0, eB = 0;
            for (let i = 0; i < N; i++) {
                const a = x[sA + i] || 0, b = hasB ? (x[sB + i] || 0) : 0;
                re[i] = a * win[i]; im[i] = b * win[i];
                if (i >= (N - HOP) / 2 && i < (N + HOP) / 2) { eA += a * a; eB += b * b; }
            }
            rms[f] = Math.sqrt(eA / HOP); if (hasB) rms[f + 1] = Math.sqrt(eB / HOP);
            fft(re, im);
            for (let k = 0; k < NBINS; k++) {
                const nk = (N - k) % N;
                const ar = (re[k] + re[nk]) * 0.5, ai = (im[k] - im[nk]) * 0.5;
                const br = (im[k] + im[nk]) * 0.5, bi = (re[nk] - re[k]) * 0.5;
                pA[k] = ar * ar + ai * ai; pB[k] = br * br + bi * bi;
            }
            frameFeatures(f, pA); if (hasB) frameFeatures(f + 1, pB);
            if ((f & 255) === 0) prog(0.04 + 0.42 * f / nF, 'Listening to the full song');
        }

        const tuningPre = Math.atan2(tuS, tuC) / (2 * Math.PI);
        // ---------- silence trimming (music start / end)
        const rmsDb = new Float32Array(nF); for (let f = 0; f < nF; f++) rmsDb[f] = 20 * Math.log10(rms[f] + 1e-9);
        const loudRef = pct(rmsDb, 0.95);
        let fStart = 0, fEnd = nF - 1;
        while (fStart < nF - 1 && rmsDb[fStart] < loudRef - 45) fStart++;
        while (fEnd > fStart && rmsDb[fEnd] < loudRef - 45) fEnd--;
        const musicStart = fStart / FPS, musicEnd = Math.min(duration, (fEnd + 1) * HOP / SR + N / SR / 2);

        // ---------- HPSS on the mel spectrogram (harmonic = median over time, percussive = median over frequency)
        prog(0.48, 'Separating drums from melody');
        const H = new Float32Array(nF * NMEL), Pm = new Float32Array(nF * NMEL);
        { const tw = 8, buf = new Float32Array(2 * tw + 1), fbuf = new Float32Array(7);
            for (let m = 0; m < NMEL; m++) {
                for (let f = 0; f < nF; f++) { let n = 0; for (let d = -tw; d <= tw; d++) { const ff = f + d; if (ff >= 0 && ff < nF) buf[n++] = melP[ff * NMEL + m]; } H[f * NMEL + m] = medianOf(buf, n); }
            }
            for (let f = 0; f < nF; f++) {
                for (let m = 0; m < NMEL; m++) { let n = 0; for (let d = -3; d <= 3; d++) { const mm = m + d; if (mm >= 0 && mm < NMEL) fbuf[n++] = melP[f * NMEL + mm]; } Pm[f * NMEL + m] = medianOf(fbuf, n); }
            }
        }
        const percFrame = new Float32Array(nF), kickE = new Float32Array(nF), lowTot = new Float32Array(nF); let percNum = 0, percDen = 0;
        const lowMel = melCenter.findIndex((c) => c > 150);
        for (let f = 0; f < nF; f++) {
            let ps = 0, ts = 0, kp = 0, lt = 0;
            for (let m = 0; m < NMEL; m++) { const h = H[f * NMEL + m], p = Pm[f * NMEL + m], tot = melP[f * NMEL + m]; const mask = (p * p) / (h * h + p * p + 1e-20); ps += tot * mask; ts += tot; if (m < lowMel) { kp += tot * mask; lt += tot; } }
            percFrame[f] = ts > 0 ? ps / ts : 0; percNum += ps; percDen += ts; kickE[f] = kp; lowTot[f] = lt;
        }
        const percussive = percDen > 0 ? percNum / percDen : 0;

        // ---------- onset envelopes (log-mel spectral flux, max-filtered reference = "superflux")
        prog(0.56, 'Finding every beat');
        const melDb = new Float32Array(nF * NMEL); for (let i = 0; i < melDb.length; i++) melDb[i] = 10 * Math.log10(melP[i] + 1e-10);
        const onset = new Float32Array(nF), onLow = new Float32Array(nF), onMid = new Float32Array(nF), onHigh = new Float32Array(nF);
        const lowM = melCenter.findIndex((c) => c > 160), highM = melCenter.findIndex((c) => c > 5000);
        for (let f = 1; f < nF; f++) {
            let s = 0, sl = 0, sm = 0, sh = 0;
            for (let m = 0; m < NMEL; m++) {
                const prev = Math.max(melDb[(f - 1) * NMEL + Math.max(0, m - 1)], melDb[(f - 1) * NMEL + m], melDb[(f - 1) * NMEL + Math.min(NMEL - 1, m + 1)]);
                const d = Math.max(0, melDb[f * NMEL + m] - prev);
                s += d; if (m < lowM) sl += d; else if (m >= highM) sh += d; else sm += d;
            }
            onset[f] = s / NMEL; onLow[f] = sl / Math.max(1, lowM); onMid[f] = sm / Math.max(1, highM - lowM); onHigh[f] = sh / Math.max(1, NMEL - highM);
        }
        const detrend = (o) => { // subtract 1 s moving average, half-wave rectify, unit std
            const w = Math.round(FPS * 0.5), out = new Float32Array(o.length); let acc = 0; const pre = new Float64Array(o.length + 1);
            for (let i = 0; i < o.length; i++) pre[i + 1] = pre[i] + o[i];
            for (let i = 0; i < o.length; i++) { const a = Math.max(0, i - w), b = Math.min(o.length, i + w + 1); out[i] = Math.max(0, o[i] - (pre[b] - pre[a]) / (b - a) * 0.9); acc += out[i] * out[i]; }
            const s = Math.sqrt(acc / Math.max(1, o.length)) || 1; for (let i = 0; i < o.length; i++) out[i] /= s; return out;
        };
        const oN = detrend(onset), oLow = detrend(onLow), oHigh = detrend(onHigh), oMid = detrend(onMid);

        // ---------- tempo: windowed autocorrelation of the onset envelope + log-normal tempo prior
        const maxLag = Math.ceil(FPS * 60 / 40), W = 512, acSum = new Float64Array(maxLag + 1);
        { const re2 = new Float32Array(1024), im2 = new Float32Array(1024); let nw = 0;
            for (let s = fStart; s + W <= Math.max(fStart + W, fEnd); s += 128) {
                re2.fill(0); im2.fill(0); let any = 0;
                for (let i = 0; i < W && s + i < nF; i++) { re2[i] = oN[s + i]; any += oN[s + i]; }
                if (any < 1e-3) continue;
                fftGeneric(re2, im2);
                for (let i = 0; i < 1024; i++) { re2[i] = re2[i] * re2[i] + im2[i] * im2[i]; im2[i] = 0; }
                fftGeneric(re2, im2);
                const z = re2[0] || 1; for (let l = 0; l <= maxLag; l++) acSum[l] += re2[l] / z; nw++;
            }
            if (nw) for (let l = 0; l <= maxLag; l++) acSum[l] /= nw;
        }
        const acAt = (lag) => { if (lag < 1 || lag >= maxLag) return 0; const i = Math.floor(lag), f = lag - i; return acSum[i] * (1 - f) + acSum[i + 1] * f; };
        const tempoScore = (bpm) => { const L = 60 * FPS / bpm; return acAt(L) + 0.5 * acAt(2 * L) + 0.25 * acAt(L / 2); };
        let bestBpm = 120, bestS = -1; const curve = [];
        for (let b = 50; b <= 210; b += 0.25) { const s = tempoScore(b) * Math.exp(-0.5 * Math.pow(Math.log2(b / 120) / 1.0, 2)); curve.push(s); if (s > bestS) { bestS = s; bestBpm = b; } }
        // pulse clarity: strongest normalized autocorrelation peak in the musical tempo range
        let pulse = 0; for (let l = Math.floor(FPS * 60 / 200); l <= Math.ceil(FPS * 60 / 50); l++) pulse = Math.max(pulse, acSum[l]);
        const curveMed = median(curve), curveMax = Math.max(...curve);
        const tempoConf = clamp(((bestS - curveMed) / Math.max(1e-6, curveMax)) * 1.4) * clamp(pulse * 3.2);

        // ---------- beat tracking (Ellis dynamic programming)
        const trackBeats = (bpm) => {
            const period = 60 * FPS / bpm, half = Math.ceil(period);
            const gw = []; for (let i = -half; i <= half; i++) gw.push(Math.exp(-0.5 * Math.pow(i * 32 / period, 2)));
            const local = new Float32Array(nF);
            for (let i = 0; i < nF; i++) { let s = 0; for (let j = -half; j <= half; j++) { const k = i + j; if (k >= 0 && k < nF) s += oN[k] * gw[j + half]; } local[i] = s; }
            const cum = new Float32Array(nF), back = new Int32Array(nF).fill(-1), tight = 100;
            const lo = Math.round(period / 2), hi = Math.round(2 * period);
            for (let i = 0; i < nF; i++) {
                let best = -Infinity, bj = -1;
                for (let j = i - hi; j <= i - lo; j++) { if (j < 0) continue; const v = cum[j] - tight * Math.pow(Math.log((i - j) / period), 2); if (v > best) { best = v; bj = j; } }
                cum[i] = local[i] + (bj >= 0 ? best : 0); back[i] = bj;
            }
            // last beat: last local max of cum within the final period whose value is solid
            let last = nF - 1, lv = -Infinity; for (let i = Math.max(1, nF - hi); i < nF - 1; i++) { if (cum[i] > lv) { lv = cum[i]; last = i; } }
            const beats = []; for (let i = last; i >= 0; i = back[i]) { beats.push(i); if (back[i] < 0) break; }
            beats.reverse();
            // trim weak leading/trailing beats (silence / ambient intros)
            const rmsLocal = Math.sqrt(mean(Array.from(local, (v) => v * v)));
            let a = 0, b = beats.length - 1;
            while (a < b && local[beats[a]] < 0.5 * rmsLocal) a++;
            while (b > a && local[beats[b]] < 0.5 * rmsLocal) b--;
            return { frames: beats.slice(a, b + 1), local };
        };
        let bt = trackBeats(bestBpm);
        // refine BPM from the tracked beats, then re-track once with the refined tempo
        const ibis = []; for (let i = 1; i < bt.frames.length; i++) ibis.push(bt.frames[i] - bt.frames[i - 1]);
        let bpm = bestBpm;
        if (ibis.length > 8) { const mIbi = median(ibis); const refined = 60 * FPS / mIbi; if (Math.abs(refined - bestBpm) / bestBpm < 0.08) { bpm = refined; bt = trackBeats(bpm); } }
        // sub-frame refinement: precise period = least squares fit through the beat grid
        if (bt.frames.length > 8) {
            const n = bt.frames.length; let sx = 0, sy = 0, sxx = 0, sxy = 0;
            for (let i = 0; i < n; i++) { sx += i; sy += bt.frames[i]; sxx += i * i; sxy += i * bt.frames[i]; }
            const slope = (n * sxy - sx * sy) / (n * sxx - sx * sx);
            const fitted = 60 * FPS / slope; if (Math.abs(fitted - bpm) / bpm < 0.03) bpm = fitted;
        }
        // drum-less, gentle music (piano, ambient): the felt tempo is usually the slower octave
        const kickPresence = clamp(mean(Array.from(oLow).slice(fStart, fEnd)) / 1.2);
        if (bpm > 112 && percussive < 0.24 && kickPresence < 0.55 && tempoScore(bpm / 2) > 0.45 * tempoScore(bpm)) { bpm /= 2; bt = trackBeats(bpm); }
        // beat-phase sanity check: if the off-beats carry more low end / onsets, the grid locked onto the "and"s
        if (bt.frames.length > 8) {
            const per = 60 * FPS / bpm, sc = (fr) => { let s = 0; for (const f of fr) { const k = Math.round(f); if (k > 0 && k < nF) s += oLow[k] * 1.2 + oN[k] * 0.6; } return s; };
            const shifted = bt.frames.map((f) => Math.round(f + per / 2)).filter((f) => f < nF);
            if (sc(shifted) > sc(bt.frames) * 1.12) bt.frames = shifted;
        }
        const LAT = (N / 2 - HOP * 0.5) / SR + 0.03; // frame -> seconds (flux peaks half a hop after the window centre crosses the attack)
        const fTime = (f) => f / FPS + LAT - 0.5 / FPS;
        const beatFrames = bt.frames;
        const beats = beatFrames.map((f) => +fTime(f).toFixed(3));

        // ---------- downbeats (bar phase): kick on the one + harmonic change at bar lines
        prog(0.64, 'Finding bars and the key');
        const chromaAt = (fa, fb) => { const c = new Float32Array(12); for (let f = fa; f < fb; f++) for (let j = 0; j < 60; j++) c[Math.round(j / 5) % 12] += chroma60[f * 60 + j]; let s = 0; for (let i = 0; i < 12; i++) s += c[i] * c[i]; s = Math.sqrt(s) || 1; for (let i = 0; i < 12; i++) c[i] /= s; return c; };
        const beatKick = beatFrames.map((f) => { let m = 0; for (let d = -2; d <= 2; d++) { const k = f + d; if (k >= 0 && k < nF) m = Math.max(m, oLow[k]); } return m; });
        const beatChange = beatFrames.map((f, i) => {
            if (i === 0 || i >= beatFrames.length - 1) return 0;
            const a = chromaAt(beatFrames[i - 1], f), b = chromaAt(f, beatFrames[i + 1]); let d = 0; for (let k = 0; k < 12; k++) d += a[k] * b[k]; return 1 - d;
        });
        const beatSnare = beatFrames.map((f) => { let m = 0; for (let d = -2; d <= 2; d++) { const k = f + d; if (k >= 0 && k < nF) m = Math.max(m, oMid[k] * percFrame[k]); } return m; });
        const beatE = beatFrames.map((f) => rmsDb[Math.min(nF - 1, f + 2)]);
        const beatJump = beatFrames.map((f, i) => { if (i < 4 || i > beatFrames.length - 5) return 0; let a = 0, b = 0; for (let k = 1; k <= 4; k++) { a += beatE[i - k]; b += beatE[i + k - 1]; } const j = (b - a) / 4; return j > 3 ? j * j : 0; });
        const nK = mean(beatKick) || 1, nC = mean(beatChange) || 1, nS = mean(beatSnare) || 1, nJ = Math.max(1, mean(beatJump));
        let phase = 0, bestPh = -Infinity;
        for (let p = 0; p < 4; p++) {
            let s = 0, c = 0;
            for (let i = p; i < beatFrames.length; i += 4) {
                const back = ((beatSnare[i + 1] || 0) + (beatSnare[i + 3] || 0) - beatSnare[i] - (beatSnare[i + 2] || 0)) / nS; // snare / clap on 2 & 4
                s += beatKick[i] / nK + 1.3 * beatChange[i] / nC + 0.9 * back + 2.2 * beatJump[i] / nJ; c++;
            }
            s /= Math.max(1, c); if (s > bestPh) { bestPh = s; phase = p; }
        }
        const downbeatIdx = []; for (let i = phase; i < beatFrames.length; i += 4) downbeatIdx.push(i);
        const downbeats = downbeatIdx.map((i) => beats[i]);

        // ---------- bass notes: separate high-resolution pass (2.76 kHz, 0.74 s window -> 1.35 Hz bins)
        const D = 8, BSR = SR / D, BN = 2048, BHOP = 384;
        const xs = (() => { let a = new Float32Array(x.length), acc = 0; for (let i = 0; i < x.length; i++) { acc += x[i]; if (i >= D) acc -= x[i - D]; a[i] = acc / D; } let b2 = new Float32Array(Math.floor(x.length / D)); acc = 0; for (let i = 0, j = 0; i < a.length; i++) { acc += a[i]; if (i >= D) acc -= a[i - D]; if (i % D === 0 && j < b2.length) b2[j++] = acc / D; } return b2; })();
        const nBF = Math.max(0, Math.floor((xs.length - BN) / BHOP) + 1);
        const bassFrames = new Float32Array(nBF * 12), bwin = new Float32Array(BN); for (let i = 0; i < BN; i++) bwin[i] = 0.5 - 0.5 * Math.cos(2 * Math.PI * i / BN);
        { const br = new Float32Array(BN), bi = new Float32Array(BN), k0 = Math.ceil(38 / (BSR / BN)), k1 = Math.floor(260 / (BSR / BN));
            for (let g = 0; g < nBF; g++) {
                for (let i = 0; i < BN; i++) { br[i] = xs[g * BHOP + i] * bwin[i]; bi[i] = 0; }
                fft(br, bi);
                for (let k = k0; k <= k1; k++) {
                    const m = Math.sqrt(br[k] * br[k] + bi[k] * bi[k]);
                    const midi = 12 * Math.log2(k * (BSR / BN) / 440) + 69 - tuningPre, r = Math.round(midi), w = Math.max(0, 1 - 2 * Math.abs(midi - r));
                    bassFrames[g * 12 + ((r % 12) + 12) % 12] += m * m * w;
                }
            }
        }
        const bTime = (g) => (g * BHOP + BN / 2) / BSR;

        // ---------- tuning + key
        const tot60 = new Float64Array(60);
        for (let f = fStart; f <= fEnd; f++) { const w = (1 - percFrame[f]) * (1 - Math.min(1, flatness[f] * 3)); for (let j = 0; j < 60; j++) tot60[j] += chroma60[f * 60 + j] * w; }
        const tuning = tuningPre; // semitones (-0.5..0.5) from A = 440 Hz
        const tuneBins = tuning * 5;
        const fold = (c60) => { const c = new Float64Array(12); for (let j = 0; j < 60; j++) { const rel = (j - tuneBins) / 5, r = Math.round(rel), w = 1 - Math.abs(rel - r); c[((r % 12) + 12) % 12] += c60[j] * w; } return c; };
        const keyChroma = fold(tot60);
        const KK_MAJ = [6.35, 2.23, 3.48, 2.33, 4.38, 4.09, 2.52, 5.19, 2.39, 3.66, 2.29, 2.88], KK_MIN = [6.33, 2.68, 3.52, 5.38, 2.60, 3.53, 2.54, 4.75, 3.98, 2.69, 3.34, 3.17];
        const TP_MAJ = [0.748, 0.060, 0.488, 0.082, 0.670, 0.460, 0.096, 0.715, 0.104, 0.366, 0.057, 0.400], TP_MIN = [0.712, 0.084, 0.474, 0.618, 0.049, 0.460, 0.105, 0.747, 0.404, 0.067, 0.133, 0.330];
        const corr = (c, prof, r) => { const mc = mean(c), mp = mean(prof); let n = 0, dc = 0, dp = 0; for (let i = 0; i < 12; i++) { const a = c[(i + r) % 12] - mc, b = prof[i] - mp; n += a * b; dc += a * a; dp += b * b; } return n / Math.sqrt(dc * dp || 1); };
        // bass notes (tuning-corrected) over the whole song and in the first / last 12 s (songs usually open & close on the tonic)
        const bassTot = new Float64Array(12), edge = new Float64Array(12), edgeW = Math.round(FPS * 4);
        for (let g = 0; g < nBF; g++) { const t = bTime(g); if (t < musicStart || t > musicEnd) continue; const isEdge = t < musicStart + 6 || t > musicEnd - 6; for (let c = 0; c < 12; c++) { const v = bassFrames[g * 12 + c]; bassTot[c] += v; if (isEdge) edge[c] += v; } }
        const edgeCh = new Float64Array(12); for (let f = fStart; f <= fEnd; f++) { if (!(f < fStart + edgeW || f > fEnd - edgeW)) continue; for (let j = 0; j < 60; j++) { const rel = (j - tuneBins) / 5, r = Math.round(rel); edgeCh[((r % 12) + 12) % 12] += chroma60[f * 60 + j] * (1 - percFrame[f]); } }
        const nrm = (a) => { const m = Math.max(...a) || 1; return Array.from(a, (v) => v / m); };
        const bassN = nrm(bassTot), edgeB = nrm(edge), edgeN = nrm(edgeCh);
        const triadFit = (r, minor) => (edgeN[r] + edgeN[(r + (minor ? 3 : 4)) % 12] + edgeN[(r + 7) % 12]) / 3 - (edgeN[(r + (minor ? 4 : 3)) % 12]) * 0.5;
        const keyScores = [];
        for (let r = 0; r < 12; r++) {
            const bassBonus = 0.10 * bassN[r] + 0.05 * edgeB[r];
            keyScores.push({ tonic: r, mode: 'major', s: corr(keyChroma, KK_MAJ, r) * 0.5 + corr(keyChroma, TP_MAJ, r) * 0.5 + bassBonus + 0.08 * triadFit(r, false) });
            keyScores.push({ tonic: r, mode: 'minor', s: corr(keyChroma, KK_MIN, r) * 0.5 + corr(keyChroma, TP_MIN, r) * 0.5 + bassBonus + 0.08 * triadFit(r, true) });
        }
        keyScores.sort((a, b) => b.s - a.s);
        const kBest = keyScores[0];
        const relOf = (k) => k.mode === 'major' ? { tonic: (k.tonic + 9) % 12, mode: 'minor' } : { tonic: (k.tonic + 3) % 12, mode: 'major' };
        const k2 = keyScores.find((k) => !(k.tonic === relOf(kBest).tonic && k.mode === relOf(kBest).mode)) || keyScores[1];
        // tonal strength: how "in key" the music is at all (speech / noise / drums-only -> low)
        const keyStrength = clamp((kBest.s - 0.35) / 0.5);
        const keyConf = clamp(((kBest.s - k2.s) * 6) * 0.6 + keyStrength * 0.4);
        const minorProb = (() => { const mj = keyScores.find((k) => k.mode === 'major'), mn = keyScores.find((k) => k.mode === 'minor'); return clamp(0.5 + (mn.s - mj.s) * 4); })();
        const camelot = (k) => { const majNum = [8, 3, 10, 5, 12, 7, 2, 9, 4, 11, 6, 1], minNum = [5, 12, 7, 2, 9, 4, 11, 6, 1, 8, 3, 10]; return k.mode === 'major' ? majNum[k.tonic] + 'B' : minNum[k.tonic] + 'A'; };
        const keyName = (k) => { const n = NAMES[k.tonic]; return (k.mode === 'major' && FLATS[n] && n !== 'F#' ? FLATS[n] : (k.mode === 'minor' && (n === 'A#' || n === 'D#') ? FLATS[n] : n)) + ' ' + k.mode; };

        // ---------- loudness
        prog(0.70, 'Measuring loudness and tone');
        const loud = loudness(x, SR);

        // ---------- song-level timbre features
        const fA = fStart, fB = Math.max(fA + 1, fEnd);
        const bandTot = new Float64Array(6); for (let f = fA; f < fB; f++) for (let b = 0; b < 6; b++) bandTot[b] += bandsM[f * 6 + b];
        const bandSum = bandTot.reduce((a, b) => a + b, 0) || 1;
        const bassShare = (bandTot[0] + bandTot[1]) / bandSum;
        const highShare = (bandTot[4] + bandTot[5]) / bandSum;
        const midShare = (bandTot[2] + bandTot[3]) / bandSum;
        const wCent = (() => { let s = 0, w = 0; for (let f = fA; f < fB; f++) { const e = rms[f] * rms[f]; s += centroid[f] * e; w += e; } return w ? s / w : 0; })();
        const roll = (() => { const a = []; for (let f = fA; f < fB; f++) if (rmsDb[f] > loudRef - 25) a.push(rolloff[f]); return median(a); })();
        const flat = (() => { const a = []; for (let f = fA; f < fB; f++) if (rmsDb[f] > loudRef - 25) a.push(flatness[f]); return median(a); })();
        const active = []; for (let f = fA; f < fB; f++) active.push(rmsDb[f]);
        const sustain = clamp((pct(active, 0.2) - pct(active, 0.9) + 18) / 14); // quiet frames close to loud ones -> washed / sustained
        // hi-hat density and four-on-the-floor kick
        const beatSpan = beatFrames.length > 4 ? (beatFrames[beatFrames.length - 1] - beatFrames[0]) / (beatFrames.length - 1) : 60 * FPS / bpm;
        const peaks = (env, thr) => { const out = []; for (let i = 2; i < env.length - 2; i++) if (env[i] > thr && env[i] >= env[i - 1] && env[i] > env[i + 1] && env[i] >= env[i - 2] && env[i] > env[i + 2]) out.push(i); return out; };
        const hatPeaks = peaks(oHigh, 1.0).filter((f) => f >= fA && f <= fB);
        const hatRate = hatPeaks.length / Math.max(1, (fB - fA) / beatSpan); // hi-hat hits per beat
        const onsetPeaks = peaks(oN, 1.0).filter((f) => f >= fA && f <= fB);
        const onsetRate = onsetPeaks.length / Math.max(1, (fB - fA) / FPS);  // onsets per second
        // kick layer = percussive part of the sub/bass band (a piano's bass notes are harmonic and don't count)
        let kpS = 0, ltS = 0, totS = 0; for (let f = fA; f < fB; f++) { kpS += kickE[f]; ltS += lowTot[f]; totS += rms[f] * rms[f]; }
        const lowPerc = ltS > 0 ? kpS / ltS : 0;
        const beatKickE = beatFrames.map((f) => { let m = 0; for (let d = -1; d <= 3; d++) { const k = f + d; if (k >= 0 && k < nF) m = Math.max(m, kickE[k]); } return m; });
        const offKickE = beatFrames.slice(0, -1).map((f, i) => { const mid = Math.round((f + beatFrames[i + 1]) / 2); let m = 0; for (let d = -1; d <= 3; d++) { const k = mid + d; if (k >= 0 && k < nF) m = Math.max(m, kickE[k]); } return m; });
        const loudBeats = beatFrames.map((f, i) => ({ i, e: rmsDb[f] })).filter((b) => b.e > loudRef - 9);
        const kRef = pct(loudBeats.map((b) => beatKickE[b.i]), 0.85) || 1e-9;
        const fourFloor = loudBeats.length > 8 ? loudBeats.filter((b) => beatKickE[b.i] > 0.4 * kRef).length / loudBeats.length * clamp(lowPerc * 3) : 0;
        const kickOnBeat = clamp(mean(beatKickE) / (mean(offKickE) + 1e-12) / 3); // kicks land on the beat, not between
        const kickStrength = clamp(lowPerc * 2.2) * (0.5 + 0.5 * kickOnBeat);
        // speech: syllable-rate (3–7 Hz) modulation of the voice band, pauses, weak key, weak pulse
        const voice = new Float32Array(nF); for (let f = 0; f < nF; f++) voice[f] = db(bands[f * 6 + 3] + bands[f * 6 + 2] * 0.5);
        let modRatio = 0; { const Wm = 256, re3 = new Float32Array(Wm), im3 = new Float32Array(Wm); let n = 0;
            for (let s = fA; s + Wm <= fB; s += 128) { let m = 0; for (let i = 0; i < Wm; i++) m += voice[s + i]; m /= Wm; for (let i = 0; i < Wm; i++) { re3[i] = (voice[s + i] - m) * (0.5 - 0.5 * Math.cos(2 * Math.PI * i / Wm)); im3[i] = 0; } fftGeneric(re3, im3);
                let band = 0, all = 0; for (let k = 1; k < Wm / 2; k++) { const hz = k * FPS / Wm, p = re3[k] * re3[k] + im3[k] * im3[k]; if (hz > 0.5 && hz < 16) all += p; if (hz >= 2.5 && hz <= 7) band += p; } if (all > 0) { modRatio += band / all; n++; } }
            modRatio = n ? modRatio / n : 0; }
        const pauses = active.filter((v) => v < loudRef - 22).length / Math.max(1, active.length);
        const speech = clamp((1 - keyStrength) * 0.42 + (1 - clamp(pulse * 4.5)) * 0.30 + clamp(pauses * 2.5) * 0.18 + sig((modRatio - 0.3) * 10) * 0.10 - fourFloor * 0.35);
        const detune = Math.abs(tuning);           // slowed / sped-up edits are rarely in tune with A=440
        const dark = clamp((Math.log2(4500) - Math.log2(roll + 1)) / Math.log2(4500 / 1100));  // low roll-off: muffled / slowed / lo-fi
        const bright = clamp((Math.log2(wCent + 1) - Math.log2(900)) / Math.log2(3200 / 900));

        // ---------- mood: valence × arousal (Russell circumplex)
        const loudN = clamp((loud.lufs + 24) / 16);
        const bpmN = clamp((bpm - 60) / 100), onsetN = clamp(onsetRate / 6);
        const arousal = clamp(0.06 + loudN * 0.30 + onsetN * 0.18 + clamp(percussive * 1.6) * 0.20 + bpmN * 0.14 * (0.4 + tempoConf) + bright * 0.12 + kickStrength * 0.12 - sustain * 0.10);
        const valence = clamp(0.5 + (0.5 - minorProb) * 0.55 * (0.5 + keyConf) + (bright - 0.4) * 0.25 + (bpmN - 0.4) * 0.15 - dark * 0.08 - detune * 0.15);
        const moodLabel = (() => {
            if (speech > 0.6) return { id: 'spoken', label: 'Spoken word', emoji: '🎙️' };
            if (arousal < 0.36) return valence < 0.42 ? { id: 'melancholic', label: 'Melancholic', emoji: '🌧️' } : (valence < 0.6 ? { id: 'calm', label: 'Calm & dreamy', emoji: '🌙' } : { id: 'peaceful', label: 'Warm & peaceful', emoji: '🌅' });
            if (arousal < 0.62) return valence < 0.42 ? { id: 'moody', label: 'Moody & nostalgic', emoji: '🌫️' } : (valence < 0.6 ? { id: 'chill', label: 'Chill & groovy', emoji: '😌' } : { id: 'uplifting', label: 'Uplifting', emoji: '☀️' });
            return valence < 0.42 ? { id: 'dark', label: 'Dark & aggressive', emoji: '😈' } : (valence < 0.6 ? { id: 'energetic', label: 'Energetic', emoji: '⚡' } : { id: 'euphoric', label: 'Euphoric', emoji: '🎆' });
        })();

        // ---------- song structure
        prog(0.78, 'Mapping intro, drops and choruses');
        const useBeats = beatFrames.length >= 16 && tempoConf > 0.12;
        const unitFrames = [];
        if (useBeats) { for (let i = 0; i < beatFrames.length; i++) unitFrames.push(beatFrames[i]); }
        else { const step = Math.round(FPS); for (let f = fA; f < fB; f += step) unitFrames.push(f); }
        if (unitFrames.length && unitFrames[0] > fA + 4) unitFrames.unshift(fA);
        unitFrames.push(Math.min(nF, fB + 1));
        const nU = unitFrames.length - 1;
        // per-unit features: chroma (12), timbre (12 cepstral-ish coefficients), loudness
        const uCh = [], uTi = [], uE = new Float32Array(nU), uPerc = new Float32Array(nU), uBass = new Float32Array(nU), uHigh = new Float32Array(nU), uOn = new Float32Array(nU);
        const dct = []; for (let c = 1; c <= 12; c++) { const row = new Float32Array(NMEL); for (let m = 0; m < NMEL; m++) row[m] = Math.cos(Math.PI * c * (m + 0.5) / NMEL); dct.push(row); }
        for (let u = 0; u < nU; u++) {
            const a = unitFrames[u], b = Math.max(a + 1, unitFrames[u + 1]);
            const c60 = new Float64Array(60), mel = new Float64Array(NMEL); let e = 0, pc = 0, ba = 0, hi = 0, on = 0;
            for (let f = a; f < b && f < nF; f++) {
                for (let j = 0; j < 60; j++) c60[j] += chroma60[f * 60 + j];
                for (let m = 0; m < NMEL; m++) mel[m] += melDb[f * NMEL + m];
                e += rms[f] * rms[f]; pc += percFrame[f];
                const bt_ = bands[f * 6] + bands[f * 6 + 1], tt = bands[f * 6] + bands[f * 6 + 1] + bands[f * 6 + 2] + bands[f * 6 + 3] + bands[f * 6 + 4] + bands[f * 6 + 5] + 1e-12;
                ba += bt_ / tt; hi += (bands[f * 6 + 4] + bands[f * 6 + 5]) / tt; on += oN[f];
            }
            const n = Math.max(1, Math.min(b, nF) - a);
            const c = fold(c60); let cs = 0; for (let i = 0; i < 12; i++) cs += c[i] * c[i]; cs = Math.sqrt(cs) || 1; uCh.push(Array.from(c, (v) => v / cs));
            const ti = dct.map((row) => { let s = 0; for (let m = 0; m < NMEL; m++) s += row[m] * mel[m] / n; return s; }); uTi.push(ti);
            uE[u] = 10 * Math.log10(e / n + 1e-12); uPerc[u] = pc / n; uBass[u] = ba / n; uHigh[u] = hi / n; uOn[u] = on / n;
        }
        // standardise timbre
        for (let c = 0; c < 12; c++) { const col = uTi.map((t) => t[c]); const m = mean(col), s = std(col) || 1; uTi.forEach((t) => { t[c] = (t[c] - m) / s; }); }
        const sim = (i, j) => { let a = 0; for (let k = 0; k < 12; k++) a += uCh[i][k] * uCh[j][k]; let b = 0, na = 0, nb = 0; for (let k = 0; k < 12; k++) { b += uTi[i][k] * uTi[j][k]; na += uTi[i][k] * uTi[i][k]; nb += uTi[j][k] * uTi[j][k]; } b /= Math.sqrt(na * nb) || 1; const e = Math.exp(-Math.abs(uE[i] - uE[j]) / 4); return a * 0.4 + b * 0.35 + e * 0.25; };
        // checkerboard-kernel novelty (Foote) over the self-similarity matrix
        const unitsPerBar = useBeats ? 4 : 2;
        const Kh = Math.max(4, unitsPerBar * 4);
        const novelty = new Float32Array(nU);
        for (let i = 0; i < nU; i++) {
            let s = 0, w = 0;
            for (let a = -Kh; a < Kh; a++) for (let b = -Kh; b < Kh; b++) {
                const ia = i + a, ib = i + b; if (ia < 0 || ib < 0 || ia >= nU || ib >= nU) continue;
                const g = Math.exp(-0.5 * (((a + 0.5) / Kh * 2) ** 2 + ((b + 0.5) / Kh * 2) ** 2));
                const sign = (a < 0) === (b < 0) ? 1 : -1; s += sign * g * sim(ia, ib); w += g;
            }
            novelty[i] = w ? s / w : 0;
        }
        // energy-change novelty (2 bars before vs after)
        const eNov = new Float32Array(nU); { const k = unitsPerBar * 2; for (let i = 0; i < nU; i++) eNov[i] = Math.abs(mean(uE, i, Math.min(nU, i + k)) - mean(uE, Math.max(0, i - k), i)); }
        // robust z-score (median / MAD) over the interior, so the song's edges and one giant change don't hide the rest
        const nz = (a) => { const inner = Array.from(a).slice(Kh, Math.max(Kh + 1, a.length - Kh)); const m = median(inner); const mad = median(inner.map((v) => Math.abs(v - m))) * 1.4826 || std(inner) || 1; return Array.from(a, (v, i) => (i < Kh / 2 || i > a.length - Kh / 2 ? Math.min(0, (v - m) / mad) : (v - m) / mad)); };
        const nov1 = nz(novelty), nov2 = nz(eNov);
        const nov = nov1.map((v, i) => v * 0.55 + nov2[i] * 0.45);
        // peak picking with a minimum section length, snapped to bar lines on the phrase grid
        const minLen = unitsPerBar * 4;
        const isDown = new Uint8Array(nU); if (useBeats) { const off = unitFrames[0] === beatFrames[0] ? 0 : 1; downbeatIdx.forEach((i) => { if (i + off < nU) isDown[i + off] = 1; }); } else isDown.fill(1);
        const cands = [];
        for (let i = minLen; i < nU - minLen / 2; i++) {
            let isMax = true; for (let d = -unitsPerBar * 2; d <= unitsPerBar * 2; d++) { const k = i + d; if (k >= 0 && k < nU && nov[k] > nov[i]) { isMax = false; break; } }
            if (isMax && nov[i] > 1.5) cands.push(i);
        }
        const firstDown = useBeats ? (downbeatIdx[0] || 0) + (unitFrames[0] === beatFrames[0] ? 0 : 1) : 0;
        const snap = (i) => { if (!useBeats) return i; let best = i, bs = -Infinity; for (let d = -unitsPerBar; d <= unitsPerBar; d++) { const k = i + d; if (k < 1 || k >= nU || !isDown[k]) continue; const bar = Math.round((k - firstDown) / unitsPerBar); const phrase = bar % 8 === 0 ? 0.6 : (bar % 4 === 0 ? 0.35 : 0); const s = nov[k] + phrase - Math.abs(d) * 0.04; if (s > bs) { bs = s; best = k; } } return best; };
        let bounds = [...new Set(cands.map(snap))].sort((a, b) => a - b);
        const maxSections = Math.max(2, Math.round((musicEnd - musicStart) / 13) + 2);
        if (bounds.length > maxSections - 1) bounds = bounds.map((i) => ({ i, s: nov[i] })).sort((a, b) => b.s - a.s).slice(0, maxSections - 1).map((o) => o.i).sort((a, b) => a - b);
        const merged = []; for (const b of bounds) if (!merged.length ? b >= minLen * 0.75 : b - merged[merged.length - 1] >= minLen * 0.75) merged.push(b);
        while (merged.length && nU - merged[merged.length - 1] < minLen * 0.6) merged.pop();
        const segU = [0, ...merged, nU];
        const uTime = (u) => u >= nU ? musicEnd : (u === 0 ? musicStart : fTime(unitFrames[u]));

        // ---------- label sections
        const mkSec = (a, b) => {
            const e = mean(uE, a, b), n = b - a;
            let sx = 0, sy = 0, sxx = 0, sxy = 0; for (let u = a; u < b; u++) { const xx = u - a; sx += xx; sy += uE[u]; sxx += xx * xx; sxy += xx * uE[u]; }
            const slope = n > 2 ? (n * sxy - sx * sy) / (n * sxx - sx * sx) * unitsPerBar : 0; // dB per bar
            let hs = 0; for (let u = a; u < b; u++) hs += (u - a - (n - 1) / 2) * uHigh[u]; const hiSlope = n > 2 ? hs / (n * n * n / 12) * unitsPerBar * 100 : 0;
            const tail = mean(uE, Math.max(a, b - unitsPerBar), b), headE = mean(uE, a, Math.min(b, a + unitsPerBar));
            return { a, b, start: uTime(a), end: uTime(b), e, slope, hiSlope, perc: mean(uPerc, a, b), bass: mean(uBass, a, b), on: mean(uOn, a, b), hi: mean(uHigh, a, b), tail, headE, I: e + 30 * mean(uHigh, a, b) + 2.5 * mean(uOn, a, b) };
        };
        let secs = [];
        for (let k = 0; k < segU.length - 1; k++) secs.push(mkSec(segU[k], segU[k + 1]));
        // split a long section that ramps up into a much louder one: the ramp is the build-up
        for (let i = 0; i < secs.length - 1; i++) {
            const s0 = secs[i], nx = secs[i + 1], bars = Math.floor((s0.b - s0.a) / unitsPerBar);
            if (bars < 6 || nx.e - s0.e < 4) continue;
            const I = []; for (let k = 0; k < bars; k++) { const ua = s0.a + k * unitsPerBar, ub = ua + unitsPerBar; I.push(mean(uE, ua, ub) + 40 * mean(uHigh, ua, ub) + 3 * mean(uOn, ua, ub)); }
            const st = (I[0] + I[1]) / 2, en = (I[bars - 1] + I[bars - 2]) / 2;
            if (en - st < 3) continue;
            let k = I.findIndex((v) => v > st + 0.3 * (en - st));
            const ph = Math.round(k / 4) * 4; if (Math.abs(ph - k) <= 2 && ph >= 2) k = ph;
            if (k < 2 || k > bars - 2) continue;
            const cut = s0.a + k * unitsPerBar;
            secs.splice(i, 1, mkSec(s0.a, cut), mkSec(cut, s0.b)); secs[i + 1].forcedBuild = true; i++;
        }
        const eMax = Math.max(...secs.map((s) => s.e)), eMin = Math.min(...secs.map((s) => s.e));
        const eRange = Math.max(3, eMax - eMin);
        secs.forEach((s) => { s.rel = clamp((s.e - eMin) / eRange); });

        // ---------- genre / style scores (needs drop info, so do a light pre-pass of "has drops")
        const jumps = []; for (let i = 1; i < secs.length; i++) jumps.push(secs[i].headE - secs[i - 1].tail);
        const bigJump = jumps.length ? Math.max(...jumps) : 0;
        const risers = secs.filter((q, i) => q.forcedBuild || ((q.slope > 0.35 || q.hiSlope > 0.25) && secs[i + 1] && secs[i + 1].e > q.e + 3)).length;
        const tempoFit = (lo, hi, allowOctave = true) => {
            const f = (b) => (b >= lo && b <= hi) ? 1 : Math.exp(-0.5 * Math.pow(Math.log2(b < lo ? lo / b : b / hi) / 0.12, 2));
            return allowOctave ? Math.max(f(bpm), f(bpm * 2) * 0.85, f(bpm / 2) * 0.85) : f(bpm);
        };
        const F = { bpm, tempoConf, pulse, percussive, fourFloor, hatRate, bassShare, highShare, bright, dark, sustain, speech, pauses, modRatio, keyStrength, minorProb, arousal, valence, lufs: loud.lufs, lra: loud.lra, onsetRate, detune, kickStrength, lowPerc, kickOnBeat, bigJump, risers, flat };
        const lin = (v, a, b) => clamp((v - a) / (b - a));
        const S = genreLogits(F);
        const keys = Object.keys(S); const ex = keys.map((k) => Math.exp(S[k] * 2.2)); const exSum = ex.reduce((a, b) => a + b, 0);
        const genreProbs = {}; keys.forEach((k, i) => { genreProbs[k] = ex[i] / exSum; });
        const ranked = keys.slice().sort((a, b) => genreProbs[b] - genreProbs[a]);
        const GENRE_LABELS = { podcast: '🎙️ Podcast / Speech', ambient: '🌌 Ambient / Dream', 'sad-lofi': '🌧️ Sad Piano / Emotional', lofi: '📼 Lo-Fi / Chill', hiphop: '📊 Hip-Hop / Pop', party: '🎆 Party / Club', edm: '🏔️ EDM / Techno', synthwave: '🌆 Synthwave / Retro', phonk: '😈 Phonk / Hardtekk', slowed: '💫 Slowed + Reverb' };
        const genreId = ranked[0];
        const electronic = ['edm', 'party', 'phonk', 'synthwave'].includes(genreId) || (fourFloor > 0.6 && bigJump > 3);

        // ---------- final section labels
        const n = secs.length;
        secs.forEach((s, i) => {
            const prev = secs[i - 1], next = secs[i + 1];
            const gap = eMax - s.e, high = gap <= Math.max(2.5, 0.17 * eRange), low = gap >= Math.max(5, 0.4 * eRange);
            const rising = s.forcedBuild || ((s.slope > 0.35 || s.hiSlope > 0.25) && next && next.e > s.e + 3 && (eMax - next.e) <= Math.max(2.5, 0.17 * eRange));
            if (i === 0 && !high && !s.forcedBuild) s.type = 'intro';
            else if (i === n - 1 && !high && (n > 2 || (s.end - s.start) < 0.35 * (musicEnd - musicStart))) s.type = 'outro';
            else if (rising && !high) s.type = 'build';
            else if (high) s.type = electronic ? 'drop' : 'chorus';
            else if ((low || (prev && prev.type === 'drop' && s.e < prev.e - 4)) && i > 0 && i < n - 1) s.type = electronic ? 'breakdown' : 'bridge';
            else s.type = 'verse';
            if (speech > 0.6) s.type = i === 0 && n > 1 && !high ? 'intro' : 'talk';
            if (genreId === 'ambient' || (!useBeats && speech <= 0.6)) s.type = i === 0 && n > 2 ? 'intro' : (i === n - 1 && n > 2 ? 'outro' : (high ? 'peak' : 'flow'));
        });
        // verse vs chorus: among the "high" sections, split by intensity (loudness + brightness + rhythmic density)
        const highs = secs.filter((q) => q.type === 'chorus' || q.type === 'drop');
        if (highs.length >= 2) {
            const Is = highs.map((q) => q.I).sort((a, b) => a - b);
            let bestT = null, bestV = 0;
            for (let k = 1; k < Is.length; k++) { const lo = Is.slice(0, k), hi2 = Is.slice(k); const v = lo.length * hi2.length * Math.pow(mean(hi2) - mean(lo), 2); if (v > bestV) { bestV = v; bestT = (Is[k - 1] + Is[k]) / 2; } }
            const loM = mean(Is.filter((v) => v < bestT)), hiM = mean(Is.filter((v) => v >= bestT));
            if (bestT !== null && hiM - loM >= 1.5) highs.forEach((q) => { if (q.I < bestT) q.type = 'verse'; });
            else if (!electronic && hiM - loM < 1.5 && highs.length >= secs.length - 2 && !secs.some((q) => q.type === 'bridge' || q.type === 'breakdown')) highs.forEach((q) => { q.type = 'main'; });
        }
        // a rising stretch made of several pieces right before a build/drop is all one build-up
        for (let i = secs.length - 2; i >= 1; i--) { const s0 = secs[i], nx = secs[i + 1]; if (nx.type === 'build' && s0.type !== 'drop' && s0.type !== 'chorus' && s0.type !== 'intro' && (s0.slope > 0.2 || s0.hiSlope > 0.5) && s0.e < nx.e + 1) s0.type = 'build'; }
        // a section right before a drop that ends quieter than it starts is still the build ("riser into silence")
        secs.forEach((s, i) => { const next = secs[i + 1]; if (next && (next.type === 'drop' || next.type === 'chorus') && s.type === 'verse' && s.slope > 0.15) s.type = 'build'; });
        for (let i = secs.length - 1; i >= 1; i--) { if (secs[i].type === secs[i - 1].type && ['build', 'intro', 'outro', 'talk', 'flow', 'main'].includes(secs[i].type)) { secs[i - 1].end = secs[i].end; secs[i - 1].b = secs[i].b; secs[i - 1].tail = secs[i].tail; secs.splice(i, 1); } }
        // drops / impacts: big energy jump into a high section, snapped to the strongest kick on the bar line
        const drops = [], impacts = [];
        secs.forEach((s, i) => {
            if (i === 0 && s.type !== 'drop') return;
            const prevTail = i > 0 ? secs[i - 1].tail : uE[0] - 12;
            const jump = s.headE - prevTail;
            if (!(s.type === 'drop' || s.type === 'chorus' || s.type === 'peak') || jump < 2.5) return;
            const cont = i > 0 && secs[i - 1].type === s.type; // a new phrase inside the same drop/chorus
            let f0 = unitFrames[s.a], best = f0, bv = -1;
            const r = Math.round(FPS * 0.12);
            for (let f = Math.max(0, f0 - r); f <= Math.min(nF - 1, f0 + r); f++) if (oLow[f] + oN[f] * 0.5 > bv) { bv = oLow[f] + oN[f] * 0.5; best = f; }
            const t = i === 0 ? fTime(best) : fTime(best);
            const strength = clamp(jump / 9) * (0.55 + 0.45 * clamp(s.perc * 2.2));
            impacts.push({ t: +t.toFixed(3), strength: +strength.toFixed(3) });
            if (strength >= 0.3 && (!cont || jump >= 6)) drops.push(+t.toFixed(3));
        });
        // back-to-back phrases of the same drop / chorus read as one section (the re-hits stay as impacts)
        for (let i = secs.length - 1; i >= 1; i--) {
            if (secs[i].type === secs[i - 1].type && ['drop', 'chorus', 'peak'].includes(secs[i].type) && !drops.some((d) => Math.abs(d - secs[i].start) < 0.6)) {
                secs[i - 1].end = secs[i].end; secs[i - 1].b = secs[i].b; secs[i - 1].tail = secs[i].tail; secs[i - 1].rel = Math.max(secs[i - 1].rel, secs[i].rel); secs.splice(i, 1);
            }
        }
        const builds = [];
        secs.forEach((s, i) => { if (s.type === 'build') builds.push({ start: +s.start.toFixed(3), end: +s.end.toFixed(3) }); });
        drops.forEach((d) => { if (!builds.some((b) => Math.abs(b.end - d) < 0.5)) { const spb = 60 / bpm; builds.push({ start: +Math.max(0, d - spb * 8).toFixed(3), end: d, implied: true }); } });
        const sectionsOut = secs.map((s) => ({ type: s.type, start: +s.start.toFixed(3), end: +s.end.toFixed(3), energy: +s.rel.toFixed(3), loudnessDb: +s.e.toFixed(1) }));

        // ---------- timeline (4 points / s) for the report + live director
        prog(0.92, 'Writing the song report');
        const step = Math.round(FPS / 4), tl = [], tlB = [];
        for (let f = 0; f < nF; f += step) { let e = 0, h = 0, c = 0; for (let g = f; g < Math.min(nF, f + step); g++) { e += rms[g] * rms[g]; h += uHighAt(g); c++; } tl.push(10 * Math.log10(e / c + 1e-12)); tlB.push(h / c); }
        function uHighAt(g) { const t = bands[g * 6] + bands[g * 6 + 1] + bands[g * 6 + 2] + bands[g * 6 + 3] + bands[g * 6 + 4] + bands[g * 6 + 5] + 1e-12; return (bands[g * 6 + 4] + bands[g * 6 + 5]) / t; }
        const tlMax = Math.max(...tl), tlLo = pct(tl, 0.05);
        const energyTl = tl.map((v) => +clamp((v - tlLo) / Math.max(6, tlMax - tlLo)).toFixed(3));

        const res = {
            version: 1,
            duration: +duration.toFixed(3), musicStart: +musicStart.toFixed(3), musicEnd: +musicEnd.toFixed(3),
            tempo: { bpm: +bpm.toFixed(1), confidence: +tempoConf.toFixed(3), pulse: +pulse.toFixed(3), beats, downbeats, beatsPerBar: 4, steady: useBeats },
            key: { tonic: NAMES[kBest.tonic], mode: kBest.mode, name: keyName(kBest), camelot: camelot(kBest), confidence: +keyConf.toFixed(3), strength: +keyStrength.toFixed(3), minorProb: +minorProb.toFixed(3), tuningCents: Math.round(tuning * 100), alt: keyName(k2), relative: (() => { const rk = keyScores.find((k) => k.tonic === relOf(kBest).tonic && k.mode === relOf(kBest).mode); return rk && kBest.s - rk.s < 0.08 ? keyName(rk) : null; })() },
            loudness: { lufs: +loud.lufs.toFixed(1), lra: +loud.lra.toFixed(1), peakDb: +(20 * Math.log10(peak + 1e-9)).toFixed(1) },
            timbre: { bassShare: +bassShare.toFixed(3), midShare: +midShare.toFixed(3), highShare: +highShare.toFixed(3), centroidHz: Math.round(wCent), rolloffHz: Math.round(roll), brightness: +bright.toFixed(3), darkness: +dark.toFixed(3), percussive: +percussive.toFixed(3), sustain: +sustain.toFixed(3), hatRate: +hatRate.toFixed(2), fourOnFloor: +fourFloor.toFixed(3), kick: +kickStrength.toFixed(3), onsetRate: +onsetRate.toFixed(2), flatness: +flat.toFixed(3) },
            voice: { speech: +speech.toFixed(3), pauses: +pauses.toFixed(3), modulation: +modRatio.toFixed(3) },
            mood: { valence: +valence.toFixed(3), arousal: +arousal.toFixed(3), id: moodLabel.id, label: moodLabel.label, emoji: moodLabel.emoji },
            genre: { id: genreId, label: GENRE_LABELS[genreId], confidence: +genreProbs[genreId].toFixed(3), scores: Object.fromEntries(ranked.map((k) => [k, +genreProbs[k].toFixed(3)])), labels: GENRE_LABELS, electronic },
            sections: sectionsOut, drops, impacts, builds,
            timeline: { step: step / FPS, energy: energyTl, brightness: tlB.map((v) => +v.toFixed(3)) },
            features: F,
            debug: (typeof globalThis !== "undefined" && globalThis.__WF_DEBUG) ? { secs: secs.map((q) => ({ t: +q.start.toFixed(1), e: +q.e.toFixed(1), I: +q.I.toFixed(1), hiS: +q.hi.toFixed(3), on: +q.on.toFixed(2), rel: +q.rel.toFixed(2), slope: +q.slope.toFixed(2), hi: +q.hiSlope.toFixed(2), type: q.type })), novDump: Array.from(nov).map((v, i) => i % 4 === 0 ? +uTime(i).toFixed(0) + ':' + v.toFixed(1) + '/' + nov1[i].toFixed(1) + '/' + nov2[i].toFixed(1) : null).filter(Boolean).join(' '), cands: cands.map((i) => +uTime(i).toFixed(1) + ':' + nov[i].toFixed(2)), phase, phaseScores: [0, 1, 2, 3].map((p) => { let s = 0, c = 0; for (let i = p; i < beatFrames.length; i += 4) { s += beatKick[i] / nK; c++; } const k = s / c; s = 0; for (let i = p; i < beatFrames.length; i += 4) s += beatChange[i] / nC; const ch = s / c; s = 0; for (let i = p; i < beatFrames.length; i += 4) s += ((beatSnare[i + 1] || 0) + (beatSnare[i + 3] || 0) - beatSnare[i] - (beatSnare[i + 2] || 0)) / nS; return [k.toFixed(2), ch.toFixed(2), (s / c).toFixed(2)].join('/'); }), firstBeat: beats[0], keys: keyScores.slice(0, 5).map((k) => keyName(k) + ':' + k.s.toFixed(3)), chroma: Array.from(nrm(keyChroma), (v) => v.toFixed(2)).join(' '), bass: bassN.map((v) => v.toFixed(2)).join(' '), edge: edgeN.map((v) => v.toFixed(2)).join(' '), tuning } : undefined,
            ms: Date.now() - t0
        };
        prog(1, 'Done');
        return res;
    }

    const api = { analyze, SR };
    root.WFSongAnalyzer = api;
    if (typeof module !== 'undefined' && module.exports) module.exports = api;

    // ------------------------------------------------------------------ worker entry
    if (typeof WorkerGlobalScope !== 'undefined' && root instanceof WorkerGlobalScope) {
        root.onmessage = (e) => {
            const { id, samples, sampleRate } = e.data || {};
            try {
                let last = 0;
                const result = analyze(samples, sampleRate, (p, stage) => { const now = Date.now(); if (now - last > 80 || p >= 1) { last = now; root.postMessage({ id, type: 'progress', p, stage }); } });
                root.postMessage({ id, type: 'result', result });
            } catch (err) {
                root.postMessage({ id, type: 'error', message: String(err && err.message || err) });
            }
        };
    }
})(typeof self !== 'undefined' ? self : this);
