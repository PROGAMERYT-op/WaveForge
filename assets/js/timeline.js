/**
 * WaveForge Studio v12.12 — Timeline and keyframes
 *  - KF: the keyframe engine. Before a frame is drawn, every animated setting gets its value for that
 *    song time; right after, the setting is put back. The preview and the export share this step, so the
 *    video matches the preview, and saved settings never contain a half-way value.
 *  - Timeline: waveform with song sections, drops, export range, zoom, and one lane per animated setting.
 */
(function () {
    'use strict';

    const W = () => window.__wf;
    const $ = (id) => document.getElementById(id);
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const icon = (n, s) => `<svg class="ic" width="${s || 15}" height="${s || 15}" aria-hidden="true"><use href="#i-${n}"/></svg>`;
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const fmt = (t, fine) => { const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (fine ? s.toFixed(1).padStart(4, '0') : String(Math.floor(s)).padStart(2, '0')); };
    const songNow = () => { const a = W() && W().audio; return a ? a.getCurrentTime() || 0 : 0; };
    const songLen = () => { const a = W() && W().audio; return a ? a.getDuration() || 0 : 0; };

    // Settings that can be animated. Range, unit and name come from the control itself.
    const NUM = ['vzScale', 'vzX', 'vzY', 'vzRotate', 'vzBounce', 'vzOpacity', 'vzBass', 'vzMid', 'vzTreble', 'vzRangeLo', 'vzRangeHi', 'vzRelease',
        'sensitivity', 'bloomIntensity', 'logoShakeIntensity', 'logoGlowSize', 'logoLineThickness', 'handheldIntensity', 'predictiveIntensity',
        'fxRays', 'fxTrails', 'fxLens', 'fxGrain', 'fxChromatic', 'fxGlitch', 'fxVhs', 'fxZoomBlur', 'bgOpacity', 'overlaySize', 'lyricSize'];
    const STEP = ['palette', 'vzMirror', 'colorGrade', 'atmosphere', 'shakeMode', 'lyricStyle', 'radialStyle', 'orbStyle', 'overlayPosition'];
    const COLOR = ['waveColor'];
    const LAYER_NUM = { x: 'Left / right', y: 'Up / down', scale: 'Size', rot: 'Rotation', opacity: 'Opacity', size: 'Text size', glow: 'Glow', stroke: 'Outline', w: 'Width', h: 'Height', thick: 'Line thickness', shadow: 'Shadow', reactAmt: 'Reaction strength' };
    const LAYER_COLOR = { color: 'Color', glowColor: 'Glow color', strokeColor: 'Outline color' };
    const EASE_NAMES = { linear: 'Steady', in: 'Start slow', out: 'End slow', inout: 'Smooth', hold: 'Jump (hold)', bounce: 'Bounce', custom: 'Custom curve' };

    function bezier(x, c) {
        // solve the curve's x for its parameter, then read y
        const [x1, y1, x2, y2] = c;
        let lo = 0, hi = 1, u = x;
        for (let i = 0; i < 18; i++) {
            u = (lo + hi) / 2;
            const bx = 3 * (1 - u) * (1 - u) * u * x1 + 3 * (1 - u) * u * u * x2 + u * u * u;
            if (bx < x) lo = u; else hi = u;
        }
        return 3 * (1 - u) * (1 - u) * u * y1 + 3 * (1 - u) * u * u * y2 + u * u * u;
    }
    function ease(k, e, c) {
        switch (e) {
            case 'in': return k * k * k;
            case 'out': return 1 - Math.pow(1 - k, 3);
            case 'inout': return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
            case 'hold': return 0;
            case 'custom': return bezier(k, c || [0.4, 0, 0.2, 1]);
            case 'bounce': {
                const n = 7.5625, d = 2.75;
                if (k < 1 / d) return n * k * k;
                if (k < 2 / d) { k -= 1.5 / d; return n * k * k + 0.75; }
                if (k < 2.5 / d) { k -= 2.25 / d; return n * k * k + 0.9375; }
                k -= 2.625 / d; return n * k * k + 0.984375;
            }
            default: return k;
        }
    }

    // =====================================================================
    // KEYFRAME ENGINE
    // =====================================================================
    const KF = {
        _on: false,
        holdT: null,
        lanes() { return W().CONFIG.anim; },
        // What a lane animates: { obj, prop, kind, name, min, max, step, unit, mul }
        info(key) {
            const C = W().CONFIG;
            const m = /^L:([\w-]+):(\w+)$/.exec(key);
            if (m) {
                const l = C.layers.find((x) => x.id === m[1]);
                if (!l) return null;
                const kind = LAYER_COLOR[m[2]] ? 'color' : LAYER_NUM[m[2]] ? 'num' : null;
                if (!kind) return null;
                const el = $('lp-' + m[2]);
                const range = { x: [-0.2, 1.2], y: [-0.2, 1.2], scale: [0.05, 4], rot: [-180, 180], opacity: [0, 1], size: [1, 30], glow: [0, 100], stroke: [0, 10], w: [0.02, 1.2], h: [0.01, 1.2], thick: [1, 40], shadow: [0, 100], reactAmt: [0, 150] }[m[2]] || [0, 1];
                const pct = ['x', 'y', 'scale', 'opacity', 'w', 'h'].includes(m[2]);
                return { obj: l, prop: m[2], kind, name: `${l.name}: ${LAYER_COLOR[m[2]] || LAYER_NUM[m[2]]}`, min: range[0], max: range[1], step: pct ? 0.01 : 0.5, unit: pct ? '%' : m[2] === 'rot' ? '°' : '', mul: pct ? 100 : 1, layer: l.id, el };
            }
            if (C[key] === undefined) return null;
            const el = document.querySelector(`#settings-modal [data-key="${key}"]`);
            const kind = COLOR.includes(key) ? 'color' : NUM.includes(key) ? 'num' : 'step';
            const row = el && el.closest('.control-row');
            const lab = row && row.querySelector('label');
            const o = { obj: C, prop: key, kind, name: (lab ? lab.firstChild.textContent : key).trim(), el, mul: 1, unit: (el && el.dataset.unit) || '' };
            if (kind === 'num') { o.min = el ? parseFloat(el.min) : 0; o.max = el ? parseFloat(el.max) : 100; o.step = el ? parseFloat(el.step) || 1 : 1; }
            else if (kind === 'step' && el && el.options) o.options = [...el.options].map((x) => [x.value, x.textContent]);
            return o;
        },
        can(key) { return NUM.includes(key) || STEP.includes(key) || COLOR.includes(key) || /^L:/.test(key); },

        // Value of a lane at song time t. Palettes return { mix: [from, to, 0..1] } between two keyframes.
        at(key, t) {
            const a = this.lanes()[key];
            if (!a || !a.length) return undefined;
            if (t <= a[0].t) return a[0].v;
            const last = a[a.length - 1];
            if (t >= last.t) return last.v;
            let lo = 0, hi = a.length - 1;
            while (hi - lo > 1) { const m = (lo + hi) >> 1; if (a[m].t <= t) lo = m; else hi = m; }
            const p = a[lo], q = a[hi];
            const k = ease((t - p.t) / Math.max(0.001, q.t - p.t), p.e, p.c);
            if (typeof p.v === 'number') return p.v + (q.v - p.v) * k;
            if (/^#[0-9a-f]{6}$/i.test(p.v) && /^#[0-9a-f]{6}$/i.test(q.v)) return W().mixHex(p.v, q.v, clamp(k, 0, 1));
            if (key === 'palette' && p.v !== q.v && k > 0) return { mix: [p.v, q.v, clamp(k, 0, 1)] };
            return p.v;
        },
        // The plain setting value at t (what a control shows)
        plain(key, t) { const v = this.at(key, t); return v && v.mix ? (v.mix[2] < 0.5 ? v.mix[0] : v.mix[1]) : v; },
        valueNow(key) { return this.plain(key, songNow()); },

        // Puts every animated setting to its value at t. Returns a function that puts them back.
        enter(t) {
            if (this._on) return null;
            const L = this.lanes();
            const keys = L ? Object.keys(L) : [];
            if (!keys.length) return null;
            this._on = true;
            const C = W().CONFIG, st = W().APP_STATE, undo = [];
            let layers = null;
            for (let i = 0; i < keys.length; i++) {
                const key = keys[i];
                let v = this.at(key, t), obj = C, prop = key;
                if (v === undefined) continue;
                if (key[0] === 'L' && key[1] === ':') {
                    if (!layers) { layers = new Map(); C.layers.forEach((l) => layers.set(l.id, l)); }
                    const c = key.lastIndexOf(':');
                    obj = layers.get(key.slice(2, c)); prop = key.slice(c + 1);
                    if (!obj) continue;
                } else if (v.mix) { st.palMix = v.mix; v = v.mix[0]; }
                undo.push(obj, prop, obj[prop]);
                obj[prop] = v;
            }
            return () => {
                for (let i = 0; i < undo.length; i += 3) undo[i][undo[i + 1]] = undo[i + 2];
                st.palMix = null;
                this._on = false;
            };
        },

        near(key, t, tol) { const a = this.lanes()[key]; return a ? a.find((k) => Math.abs(k.t - t) <= (tol || 0.06)) : undefined; },
        set(key, t, v, e) {
            const L = this.lanes(), inf = this.info(key);
            if (!inf || v === undefined) return null;
            if (inf.kind === 'num') { v = Number(v); if (!Number.isFinite(v)) return null; }
            const a = L[key] || (L[key] = []);
            t = Math.max(0, Math.round(t * 1000) / 1000);
            let k = this.near(key, t);
            if (k) k.v = v;
            else { k = { t, v, e: e || (inf.kind === 'step' && key !== 'palette' ? 'hold' : 'inout') }; a.push(k); a.sort((x, y) => x.t - y.t); }
            this.changed();
            return k;
        },
        del(key, k) {
            const L = this.lanes(), a = L[key];
            if (!a) return;
            const i = a.indexOf(k);
            if (i >= 0) a.splice(i, 1);
            if (!a.length) this.drop(key); else this.changed();
        },
        drop(key) {
            const inf = this.info(key), v = this.valueNow(key);
            delete this.lanes()[key];
            if (inf && v !== undefined) inf.obj[inf.prop] = v;   // the setting stays as it looks right now
            this.changed(true);
        },
        // A control was moved: on an animated setting that means "this value, at this moment"
        edited(key, v) {
            const L = this.lanes();
            if (!L || !L[key]) return false;
            // while a slider or a layer is being dragged, all of it belongs to the moment the drag began
            this.set(key, this.holdT !== null ? this.holdT : songNow(), v);
            return true;
        },
        changed(sync) {
            W().persistConfig();
            if (sync) W().UI.applyConfigToUI();
            TL.dirty();
            Marks.sync();
        }
    };
    window.__wfKF = KF;

    // =====================================================================
    // DIAMONDS next to the controls
    // =====================================================================
    const Marks = {
        last: 'vzScale',
        add(row, key) {
            if (!row || row.querySelector('.kf-btn')) return;
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'kf-btn';
            b.dataset.kf = key;
            b.innerHTML = '<i aria-hidden="true"></i>';
            row.appendChild(b);
        },
        build() {
            document.querySelectorAll('#settings-modal [data-key]').forEach((el) => {
                if (KF.can(el.dataset.key)) this.add(el.closest('.control-row'), el.dataset.key);
            });
        },
        layerProps(id) {
            document.querySelectorAll('#layer-props-body [data-prop]').forEach((el) => {
                const p = el.dataset.prop;
                if (LAYER_NUM[p] || LAYER_COLOR[p]) this.add(el.closest('.control-row'), `L:${id}:${p}`);
            });
            this.sync(true);
        },
        toggle(key) {
            const t = songNow();
            const k = KF.near(key, t);
            if (k) { KF.del(key, k); return; }
            const inf = KF.info(key);
            if (!inf) return;
            const first = !KF.lanes()[key];
            const v = first ? inf.obj[inf.prop] : KF.valueNow(key);
            TL.sel = { key, k: KF.set(key, t, v) };
            if (first) {
                TL.lane = key;
                if (!TL.open && !TL.small()) TL.toggle(true);
                W().UI.showToast(`Keyframe added at ${fmt(t, true)}. Move to another moment and change "${inf.name}"`, 'success');
            }
            TL.dirty();
        },
        sync(force) {
            const t = songNow(), L = KF.lanes() || {};
            document.querySelectorAll('.kf-btn').forEach((b) => {
                const key = b.dataset.kf, lane = L[key];
                const st = !lane ? 'none' : KF.near(key, t) ? 'on' : 'lane';
                if (b.dataset.st === st && !force) return;
                b.dataset.st = st;
                const label = st === 'on' ? 'Remove the keyframe at this moment' : lane ? 'Add a keyframe at this moment' : 'Animate: add a keyframe';
                b.title = label;
                b.setAttribute('aria-label', label);
                b.closest('.control-row').classList.toggle('is-animated', Boolean(lane));
            });
        },
        // Controls of animated settings follow the song
        follow() {
            const L = KF.lanes();
            if (!L) return;
            const t = songNow();
            Object.keys(L).forEach((key) => {
                const el = key.startsWith('L:') ? (document.querySelector(`.kf-btn[data-kf="${key}"]`) || {}).previousElementSibling : document.querySelector(`#settings-modal [data-key="${key}"]`);
                const c = el && el.matches && (el.matches('input,select') ? el : el.parentElement.querySelector('input,select'));
                if (!c || c === this.held || !c.offsetParent) return;
                let v = KF.plain(key, t);
                if (typeof v === 'number') v = Math.round(v * (parseFloat(c.dataset.mul) || 1) * 100) / 100;
                if (String(c.value) === String(v)) return;
                c.value = v;
                if (c.type === 'range') {
                    W().UI.syncRangeTrack(c);
                    const lab = c.parentElement.querySelector('.slider-value');
                    if (lab) lab.textContent = (Number.isInteger(+c.value) ? c.value : (+c.value).toFixed(1)) + (c.dataset.unit || '');
                }
            });
        }
    };

    // =====================================================================
    // TIMELINE
    // =====================================================================
    const TL = {
        open: false,
        v0: 0, v1: 0,          // visible part of the song, in seconds
        lane: null,            // the lane shown on phones
        sel: null,             // { key, k } selected keyframe
        snap: true,
        peaks: null, peaksOf: null,
        _dirty: true,

        dirty() { this._dirty = true; this._lanesDirty = true; },
        x(t) { return (t - this.v0) / Math.max(0.01, this.v1 - this.v0) * this.w; },
        t(x) { return this.v0 + x / Math.max(1, this.w) * (this.v1 - this.v0); },

        init() {
            this.cv = $('tl-canvas');
            this.box = $('tl-wave');
            if (!this.cv || !this.box) return;
            this.ctx = this.cv.getContext('2d');
            this.stat = document.createElement('canvas');
            this.buildLanes();
            const btn = $('btn-timeline');
            if (btn) btn.addEventListener('click', () => this.toggle());
            if (window.ResizeObserver) new ResizeObserver(() => { this.measure(); this.dirty(); }).observe(this.box);
            document.addEventListener('wf-song', () => { this.peaks = null; this.v0 = 0; this.v1 = 0; this.dirty(); });
            document.addEventListener('wf-panel', (e) => { if (e.detail && this.open && this.small()) this.toggle(false); });
            document.addEventListener('wf-look', () => { this.dirty(); Marks.sync(true); });
            document.addEventListener('wf-layer-props', (e) => Marks.layerProps(e.detail));
            ['export-start-time', 'export-duration'].forEach((id) => { const el = $(id); if (el) ['input', 'change'].forEach((n) => el.addEventListener(n, () => { this._dirty = true; })); });
            W().audio.audioElement.addEventListener('durationchange', () => { this.v0 = 0; this.v1 = 0; this.dirty(); });
            this.bindSeek();
            this.bindRange();
            this.bindControls();
            this.measure();
            let slow = 0;
            const loop = (now) => {
                requestAnimationFrame(loop);
                if (W().APP_STATE.isFastExporting) return;
                this.draw();
                if (now - slow > 110) { slow = now; Marks.sync(); Marks.follow(); }
            };
            requestAnimationFrame(loop);
        },

        measure() {
            const r = this.box.getBoundingClientRect();
            const dpr = Math.min(2, window.devicePixelRatio || 1);
            this.w = Math.max(40, r.width); this.h = Math.max(20, r.height); this.dpr = dpr;
            [this.cv, this.stat].forEach((c) => { c.width = Math.round(this.w * dpr); c.height = Math.round(this.h * dpr); });
            this._dirty = true;
        },

        toggle(show) {
            this.open = typeof show === 'boolean' ? show : !this.open;
            // small screens have room for the panel or the timeline next to the preview, not both
            if (this.open && this.small()) window.__wfPro.togglePanel(false);
            document.body.classList.toggle('wf-tl-open', this.open);
            $('tl-lanes').hidden = !this.open;
            const b = $('btn-timeline');
            if (b) b.setAttribute('aria-expanded', this.open ? 'true' : 'false');
            if (this.open && !Object.keys(KF.lanes()).length) this.lane = null;
            if (!this.open) { this.v0 = 0; this.v1 = 0; }
            this.dirty();
        },

        small() { return !window.__wfPro.panel().side || window.innerHeight < 560; },

        // Loudest sample per 1/100 s, once per song
        getPeaks() {
            const buf = W().APP_STATE.decodedAudioBuffer;
            if (!buf) return null;
            if (this.peaks && this.peaksOf === buf) return this.peaks;
            const n = Math.max(1, Math.ceil(buf.duration * 100)), step = buf.length / n, d = buf.getChannelData(0);
            const out = new Float32Array(n);
            let top = 0.05;
            for (let i = 0; i < n; i++) {
                let m = 0;
                const b = Math.min(buf.length, Math.floor((i + 1) * step));
                for (let j = Math.floor(i * step); j < b; j += 6) { const v = d[j] < 0 ? -d[j] : d[j]; if (v > m) m = v; }
                out[i] = m;
                if (m > top) top = m;
            }
            for (let i = 0; i < n; i++) out[i] = Math.pow(out[i] / top, 0.85);
            this.peaks = out; this.peaksOf = buf;
            return out;
        },

        range() {
            const dur = songLen(), s = $('export-start-time'), d = $('export-duration');
            const a = clamp(parseFloat(s && s.value) || 0, 0, Math.max(0, dur - 0.1));
            const speed = Number(W().APP_STATE.playbackSpeed) || 1;
            const len = d && d.value !== 'full' ? parseFloat(d.value) * speed : dur;
            return [a, Math.min(dur, a + len)];
        },

        draw() {
            const dur = songLen();
            if (!this.v1 && dur) this.v1 = dur;
            const t = songNow();
            // zoomed in: the view follows the playhead
            const span = this.v1 - this.v0;
            if (dur && span < dur - 0.05 && W().APP_STATE.isPlaying && !this._drag && (t > this.v0 + span * 0.92 || t < this.v0)) {
                this.v0 = clamp(t - span * 0.12, 0, dur - span); this.v1 = this.v0 + span; this.dirty();
            }
            if (this._dirty || this.peaksOf !== W().APP_STATE.decodedAudioBuffer) { this._dirty = false; this.drawStatic(dur); }
            const g = this.ctx, k = this.dpr;
            g.setTransform(1, 0, 0, 1, 0, 0);
            g.clearRect(0, 0, this.cv.width, this.cv.height);
            g.drawImage(this.stat, 0, 0);
            if (!dur) return;
            const px = this.x(t) * k;
            if (px > 0 && !this.open) { g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,255,255,0.32)'; g.fillRect(0, 0, px, this.cv.height); g.globalCompositeOperation = 'source-over'; }
            if (px >= -2 && px <= this.cv.width + 2) {
                g.fillStyle = '#fff';
                g.fillRect(px - k, 0, 2 * k, this.cv.height);
                g.beginPath(); g.arc(px, 4 * k, 4 * k, 0, 7); g.fill();
            }
            if (this._lanesDirty) { this._lanesDirty = false; this.drawLanes(); }
            const ph = this.head;
            if (ph && this.open) { const x = this.x(t); ph.style.transform = `translateX(${x}px)`; ph.hidden = x < 0 || x > this.w; }
        },

        drawStatic(dur) {
            const g = this.stat.getContext('2d'), k = this.dpr, W0 = this.w, H = this.h;
            g.setTransform(k, 0, 0, k, 0, 0);
            g.clearRect(0, 0, W0, H);
            const [ra, rb] = this.range();
            const inEl = $('tl-in'), outEl = $('tl-out');
            [inEl, outEl].forEach((el) => { if (el) el.hidden = !this.open || !dur; });
            if (!dur) {
                g.fillStyle = 'rgba(255,255,255,0.14)';
                for (let x = 2; x < W0; x += 6) { const h = 3 + 7 * Math.abs(Math.sin(x * 0.045) * Math.sin(x * 0.013)); g.fillRect(x, H / 2 - h, 3, h * 2); }
                return;
            }
            const top = this.open ? 18 : 0, bot = H - (this.open ? 5 : 4), mid = (top + bot) / 2, amp = (bot - top) / 2 - 1;
            const song = W().APP_STATE.songAI, META = W().SECTION_META;
            const secs = song && song.sections ? song.sections : [];
            const colorAt = (t) => { const s = secs.find((x) => t >= x.start && t < x.end); return s ? (META[s.type] || META.main).color : '#818cf8'; };
            if (this.open) secs.forEach((s) => {
                const a = this.x(s.start), b = this.x(s.end);
                if (b < 0 || a > W0) return;
                const m = META[s.type] || META.main;
                g.globalAlpha = 0.1; g.fillStyle = m.color; g.fillRect(a, top, b - a, bot - top); g.globalAlpha = 1;
            });
            const p = this.getPeaks();
            const bar = 3, gap = 1;
            for (let x = 0; x < W0; x += bar + gap) {
                const a = this.t(x), b = this.t(x + bar + gap);
                let m = 0.03;
                if (p) for (let i = Math.max(0, Math.floor(a * 100)); i <= Math.min(p.length - 1, Math.floor(b * 100)); i += Math.max(1, Math.floor((b - a) * 100 / 12))) if (p[i] > m) m = p[i];
                g.fillStyle = colorAt(a);
                g.globalAlpha = b >= ra && a <= rb ? 0.85 : 0.35;
                const h = Math.max(1.5, m * amp);
                g.fillRect(x, mid - h, bar, h * 2);
            }
            g.globalAlpha = 1;
            // ruler
            if (this.open) {
                const span = this.v1 - this.v0;
                const step = [0.5, 1, 2, 5, 10, 15, 30, 60, 120].find((s) => s / span * W0 > 56) || 300;
                g.font = '500 10px "JetBrains Mono", monospace';
                g.textBaseline = 'middle';
                g.fillStyle = 'rgba(255,255,255,0.5)';
                for (let t = Math.ceil(this.v0 / step) * step; t <= this.v1; t += step) {
                    const x = this.x(t);
                    g.fillRect(x, 13, 1, 4);
                    if (x < W0 - 24) g.fillText(fmt(t, step < 1), x + 4, 8);
                }
                secs.forEach((s) => { const a = Math.max(0, this.x(s.start)), b = this.x(s.end); if (b - a > 60) { g.fillStyle = 'rgba(255,255,255,0.62)'; g.font = '600 10px Inter, sans-serif'; g.fillText((META[s.type] || META.main).label, a + 5, top + 9); } });
            }
            // folded up: the keyframes of the setting in use still show as dots
            const kl = !this.open && KF.lanes() && KF.lanes()[this.lane];
            if (kl) { g.fillStyle = '#c7d2fe'; kl.forEach((q) => { const x = this.x(q.t); g.save(); g.translate(x, 5); g.rotate(Math.PI / 4); g.fillRect(-3.5, -3.5, 7, 7); g.restore(); }); }
            // drops
            g.fillStyle = '#fff';
            (W().APP_STATE.predDrops || []).forEach((d) => { const x = this.x(d); if (x < 0 || x > W0) return; g.beginPath(); g.moveTo(x - 4, bot + 4); g.lineTo(x + 4, bot + 4); g.lineTo(x, bot - 3); g.closePath(); g.fill(); });
            // export range
            if (rb - ra < dur - 0.05 || this.open) {
                g.fillStyle = '#818cf8';
                g.fillRect(this.x(ra), H - 2, this.x(rb) - this.x(ra), 2);
            }
            if (this.open) {
                g.fillStyle = 'rgba(9,9,11,0.45)';
                g.fillRect(0, top, Math.max(0, this.x(ra)), bot - top);
                g.fillRect(this.x(rb), top, Math.max(0, W0 - this.x(rb)), bot - top);
                inEl.style.left = clamp(this.x(ra), -20, W0 + 20) + 'px';
                outEl.style.left = clamp(this.x(rb), -20, W0 + 20) + 'px';
                inEl.style.visibility = this.x(ra) < -4 ? 'hidden' : ''; outEl.style.visibility = this.x(rb) > W0 + 4 ? 'hidden' : '';
            }
        },

        // Beats, drops and section starts attract the pointer (hold Alt to place freely)
        snapT(t, e) {
            if (!this.snap || (e && e.altKey)) return t;
            const tol = 8 / Math.max(1, this.w) * (this.v1 - this.v0);
            const song = W().APP_STATE.songAI;
            const pts = [].concat((song && song.tempo && song.tempo.beats) || [], W().APP_STATE.predDrops || [], ((song && song.sections) || []).map((s) => s.start), [songNow()]);
            let best = t, bd = tol;
            pts.forEach((p) => { const d = Math.abs(p - t); if (d < bd) { bd = d; best = p; } });
            return best;
        },
        seek(t) {
            const a = W().audio.audioElement;
            if (!a.duration) return;
            a.currentTime = clamp(t, 0, a.duration - 0.02);
            W().UI.updateProgressBar();
        },
        bindSeek() {
            const tip = $('seek-tooltip');
            const at = (e) => clamp(this.t(e.clientX - this.box.getBoundingClientRect().left), 0, songLen());
            const pts = new Map();
            let pinch = null;
            this.box.addEventListener('pointerdown', (e) => {
                if (e.target.closest('.tl-range') || !songLen()) return;
                pts.set(e.pointerId, e.clientX);
                if (pts.size === 2 && this.open) { const xs = [...pts.values()]; pinch = { d: Math.abs(xs[0] - xs[1]) || 1, span: this.v1 - this.v0, mid: this.t((xs[0] + xs[1]) / 2 - this.box.getBoundingClientRect().left) }; this._drag = null; return; }
                this._drag = 'seek';
                try { this.box.setPointerCapture(e.pointerId); } catch (er) {}
                this.seek(at(e));
                e.preventDefault();
                $('seek-bar').focus({ preventScroll: true });
            });
            this.box.addEventListener('pointermove', (e) => {
                if (songLen()) { tip.textContent = fmt(at(e), this.open); tip.style.left = clamp(e.clientX - this.box.getBoundingClientRect().left, 16, this.w - 16) + 'px'; tip.classList.add('visible'); }
                if (pts.has(e.pointerId)) pts.set(e.pointerId, e.clientX);
                if (pinch && pts.size === 2) { const xs = [...pts.values()]; this.zoomTo(pinch.span * pinch.d / Math.max(12, Math.abs(xs[0] - xs[1])), pinch.mid); return; }
                if (this._drag === 'seek') this.seek(at(e));
            });
            const end = (e) => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (this._drag === 'seek') this._drag = null; };
            this.box.addEventListener('pointerup', end);
            this.box.addEventListener('pointercancel', end);
            this.box.addEventListener('pointerleave', () => tip.classList.remove('visible'));
            const wheel = (e) => {
                if (!this.open || !songLen()) return;
                if (Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.shiftKey) { e.preventDefault(); this.pan((e.deltaX || e.deltaY) / this.w * (this.v1 - this.v0)); return; }
                if (e.currentTarget !== this.box && !(e.ctrlKey || e.metaKey)) return;   // over the lanes the wheel scrolls them
                e.preventDefault();
                this.zoomTo((this.v1 - this.v0) * (e.deltaY > 0 ? 1.2 : 1 / 1.2), at(e));
            };
            this.box.addEventListener('wheel', wheel, { passive: false });
            $('tl-lanes').addEventListener('wheel', wheel, { passive: false });
        },
        pan(d) { const dur = songLen(), s = this.v1 - this.v0; this.v0 = clamp(this.v0 + d, 0, Math.max(0, dur - s)); this.v1 = this.v0 + s; this.dirty(); },
        zoomTo(span, mid) {
            const dur = songLen();
            if (!dur) return;
            const s = clamp(span, Math.min(2, dur), dur), k = (mid - this.v0) / Math.max(0.01, this.v1 - this.v0);
            this.v0 = clamp(mid - s * k, 0, dur - s); this.v1 = this.v0 + s;
            this.dirty();
        },

        bindRange() {
            const setRange = (a, b) => {
                const dur = songLen(), s = $('export-start-time'), d = $('export-duration');
                const speed = Number(W().APP_STATE.playbackSpeed) || 1;
                a = clamp(a, 0, dur - 0.5); b = clamp(b, a + 0.5, dur);
                s.value = a.toFixed(1);
                const len = Math.round((b - a) / speed * 10) / 10;
                if (a < 0.05 && b > dur - 0.05) d.value = 'full';
                else {
                    let o = d.querySelector('[data-custom]');
                    if (!o) { o = document.createElement('option'); o.dataset.custom = '1'; d.prepend(o); }
                    o.value = String(len); o.textContent = `${len} seconds (chosen on the timeline)`;
                    d.value = o.value;
                }
                this._dirty = true;
            };
            [['tl-in', 0], ['tl-out', 1]].forEach(([id, side]) => {
                const el = $(id);
                let on = false;
                el.addEventListener('pointerdown', (e) => { on = true; el.setPointerCapture(e.pointerId); e.preventDefault(); e.stopPropagation(); });
                el.addEventListener('pointermove', (e) => {
                    if (!on) return;
                    const t = this.snapT(this.t(e.clientX - this.box.getBoundingClientRect().left), e), r = this.range();
                    if (side) setRange(r[0], t); else setRange(Math.min(t, r[1] - 0.5), r[1]);
                });
                ['pointerup', 'pointercancel'].forEach((n) => el.addEventListener(n, () => { on = false; }));
                el.addEventListener('keydown', (e) => {
                    const d = e.key === 'ArrowLeft' ? -0.5 : e.key === 'ArrowRight' ? 0.5 : 0;
                    if (!d) return;
                    e.preventDefault(); e.stopPropagation();
                    const r = this.range();
                    if (side) setRange(r[0], r[1] + d); else setRange(r[0] + d, r[1]);
                });
            });
        },

        // ---------------------------------------------------------------- lanes
        buildLanes() {
            const box = $('tl-lanes');
            box.innerHTML = `
                <div class="tl-bar">
                    <select id="tl-add" aria-label="Animate a setting"></select>
                    <select id="tl-recipe" aria-label="Ready-made animations">
                        <option value="">Quick animations…</option>
                        <option value="zoom">Slow zoom in</option>
                        <option value="punch">Punch in on every drop</option>
                        <option value="fade">Fade in from black</option>
                        <option value="colors">New colors in every section</option>
                        <option value="glitch">Glitch on every drop</option>
                    </select>
                    <span class="tl-nav"><button type="button" id="tl-prev" class="icon-only-btn" aria-label="Previous keyframe" title="Previous keyframe (,)">${icon('left')}</button><button type="button" id="tl-key" class="icon-only-btn kf-now" aria-label="Add a keyframe here" title="Add a keyframe here (K)"><i aria-hidden="true"></i></button><button type="button" id="tl-next" class="icon-only-btn" aria-label="Next keyframe" title="Next keyframe (.)">${icon('right')}</button></span>
                    <span class="tl-nav"><button type="button" id="tl-snap" class="icon-only-btn" aria-pressed="true" aria-label="Snap to the beat" title="Snap to the beat">${icon('magnet')}</button><button type="button" id="tl-zout" class="icon-only-btn" aria-label="Zoom out" title="Zoom out">${icon('minus')}</button><button type="button" id="tl-zin" class="icon-only-btn" aria-label="Zoom in" title="Zoom in">${icon('plus')}</button></span>
                </div>
                <div class="tl-inspect" id="tl-inspect" hidden></div>
                <div class="tl-chips" id="tl-chips" role="group" aria-label="Animated settings"></div>
                <div class="tl-scroll"><div class="tl-rows" id="tl-rows"></div><div class="tl-head" id="tl-head" aria-hidden="true"></div></div>
                <p class="tl-empty" id="tl-empty">Nothing is animated yet. Press the diamond next to a setting, or pick a quick animation. Then move the playhead and change the setting: it glides from one value to the next.</p>`;
            this.rows = $('tl-rows');
            this.head = $('tl-head');
        },
        fillAdd() {
            const sel = $('tl-add'), L = KF.lanes();
            const groups = {};
            const put = (g, key, name) => { (groups[g] = groups[g] || []).push([key, name]); };
            document.querySelectorAll('#settings-modal .settings-pane').forEach((pane) => {
                const tab = document.querySelector(`.settings-tab[data-tab="${pane.id}"] .tab-txt`);
                pane.querySelectorAll('[data-key]').forEach((el) => { const k = el.dataset.key; if (KF.can(k) && !L[k]) { const i = KF.info(k); if (i) put(tab ? tab.textContent : 'Settings', k, i.name); } });
            });
            W().CONFIG.layers.forEach((l) => ['x', 'y', 'scale', 'rot', 'opacity'].concat(l.type === 'text' || l.type === 'shape' ? ['color', 'glow'] : []).forEach((p) => { const k = `L:${l.id}:${p}`; if (!L[k]) put(l.name, k, LAYER_COLOR[p] || LAYER_NUM[p]); }));
            sel.innerHTML = '<option value="">Animate a setting…</option>' + Object.keys(groups).map((g) => `<optgroup label="${esc(g)}">${groups[g].map(([k, n]) => `<option value="${esc(k)}">${esc(n)}</option>`).join('')}</optgroup>`).join('');
        },
        drawLanes() {
            if (!this.open) return;
            const L = KF.lanes(), keys = Object.keys(L).filter((k) => KF.info(k));
            if (!keys.includes(this.lane)) this.lane = keys[0] || null;
            $('tl-empty').hidden = keys.length > 0;
            const cur = this.sel && L[this.sel.key] && L[this.sel.key].includes(this.sel.k) ? this.sel : (this.sel = null);
            $('tl-chips').innerHTML = keys.map((k) => `<button type="button" class="chip${k === this.lane ? ' active' : ''}" data-lane="${esc(k)}" aria-pressed="${k === this.lane}">${esc(KF.info(k).name)}</button>`).join('');
            // keep the row being dragged alive: only its keys move
            const want = keys.join('|');
            if (this.rows.dataset.keys !== want) {
                this.rows.dataset.keys = want;
                this.rows.innerHTML = keys.map((k) => { const i = KF.info(k); return `<div class="tl-lane" data-lane="${esc(k)}"><div class="tl-label"><button type="button" class="tl-name" title="Show this setting">${esc(i.name)}</button><button type="button" class="tl-x" aria-label="Stop animating ${esc(i.name)}" title="Stop animating">${icon('close', 12)}</button></div><div class="tl-track"><canvas></canvas></div></div>`; }).join('');
                this.fillAdd();
            }
            this.rows.querySelectorAll('.tl-lane').forEach((row) => {
                const key = row.dataset.lane, inf = KF.info(key), a = L[key], tr = row.querySelector('.tl-track');
                row.classList.toggle('sel', key === this.lane);
                const btns = [...tr.querySelectorAll('.kf')];
                while (btns.length > a.length) btns.pop().remove();
                while (btns.length < a.length) { const b = document.createElement('button'); b.type = 'button'; b.className = 'kf'; b.innerHTML = '<i></i>'; tr.appendChild(b); btns.push(b); }
                a.forEach((k, i) => {
                    const b = btns[i], x = this.x(k.t);
                    b.dataset.i = i;
                    b.style.left = x + 'px';
                    b.hidden = x < -10 || x > this.w + 10;
                    b.classList.toggle('sel', Boolean(cur && cur.k === k));
                    b.classList.toggle('hold', k.e === 'hold');
                    b.setAttribute('aria-label', `${inf.name} ${this.show(inf, k.v)} at ${fmt(k.t, true)}`);
                    b.title = `${this.show(inf, k.v)} at ${fmt(k.t, true)}`;
                    b.firstChild.style.background = inf.kind === 'color' ? k.v : '';
                });
                this.curve(tr.querySelector('canvas'), key, inf, a);
            });
            this.inspect();
        },
        show(inf, v) {
            if (typeof v === 'number') return (Math.round(v * inf.mul * 10) / 10) + inf.unit;
            const o = inf.options && inf.options.find((x) => x[0] === v);
            return o ? o[1] : v;
        },
        curve(c, key, inf, a) {
            const r = c.parentElement.getBoundingClientRect();
            if (!r.width) return;
            const k = this.dpr, w = r.width, h = r.height;
            c.width = Math.round(w * k); c.height = Math.round(h * k);
            const g = c.getContext('2d');
            g.setTransform(k, 0, 0, k, 0, 0);
            if (inf.kind === 'num') {
                let lo = Infinity, hi = -Infinity;
                a.forEach((x) => { lo = Math.min(lo, x.v); hi = Math.max(hi, x.v); });
                const y = (v) => hi === lo ? h / 2 : h - 6 - (v - lo) / (hi - lo) * (h - 12);
                g.beginPath();
                for (let x = 0; x <= w; x += 3) { const v = KF.at(key, this.t(x)); if (x) g.lineTo(x, y(v)); else g.moveTo(x, y(v)); }
                g.strokeStyle = 'rgba(129,140,248,0.75)'; g.lineWidth = 1.5; g.stroke();
                g.lineTo(w, h); g.lineTo(0, h); g.closePath(); g.fillStyle = 'rgba(99,102,241,0.12)'; g.fill();
            } else {
                const P = W().PALETTES;
                for (let x = 0; x < w; x += 4) {
                    const v = KF.at(key, this.t(x));
                    let col = 'rgba(99,102,241,0.22)';
                    if (inf.kind === 'color') col = v;
                    else if (key === 'palette') { const m = v && v.mix; col = m ? W().mixHex(P[m[0]][0], P[m[1]][0], m[2]) : (P[v] || ['#666'])[0]; }
                    else { const i = inf.options ? inf.options.findIndex((o) => o[0] === v) : 0; col = i % 2 ? 'rgba(99,102,241,0.34)' : 'rgba(99,102,241,0.14)'; }
                    g.fillStyle = col; g.globalAlpha = inf.kind === 'step' && key !== 'palette' ? 1 : 0.55; g.fillRect(x, h * 0.3, 4, h * 0.4);
                }
            }
        },
        inspect() {
            const box = $('tl-inspect'), s = this.sel;
            box.hidden = !s;
            if (!s) { box.dataset.for = ''; return; }
            const inf = KF.info(s.key), a = KF.lanes()[s.key];
            const id = s.key + '|' + a.indexOf(s.k) + '|' + s.k.e;
            if (box.dataset.for === id && box.contains(document.activeElement)) return;
            box.dataset.for = id;
            const val = inf.kind === 'num' ? `<input type="number" id="tl-val" class="text-input" step="${Math.max(0.1, inf.step * inf.mul)}" value="${Math.round(s.k.v * inf.mul * 100) / 100}">`
                : inf.kind === 'color' ? `<input type="color" id="tl-val" value="${esc(s.k.v)}">`
                    : `<select id="tl-val">${(inf.options || [[s.k.v, s.k.v]]).map((o) => `<option value="${esc(o[0])}"${o[0] === s.k.v ? ' selected' : ''}>${esc(o[1])}</option>`).join('')}</select>`;
            const last = a.indexOf(s.k) === a.length - 1;
            const eases = Object.keys(EASE_NAMES);
            box.innerHTML = `<strong>${esc(inf.name)}</strong>
                <label>Value ${val}</label>
                <label>Time <input type="number" id="tl-time" class="text-input" min="0" step="0.1" value="${Math.round(s.k.t * 100) / 100}"></label>
                <label${last || (inf.kind === 'step' && s.key !== 'palette') ? ' hidden' : ''}>To the next <select id="tl-ease">${eases.map((e) => `<option value="${e}"${s.k.e === e ? ' selected' : ''}>${EASE_NAMES[e]}</option>`).join('')}</select></label>
                ${s.k.e === 'custom' && !last ? '<canvas id="tl-bez" width="176" height="112" aria-label="Curve editor: drag the two handles"></canvas>' : ''}
                <button type="button" id="tl-copy" class="icon-only-btn" aria-label="Copy to the playhead" title="Copy to the playhead">${icon('copy')}</button>
                <button type="button" id="tl-del" class="icon-only-btn" aria-label="Delete this keyframe" title="Delete (Del)">${icon('trash')}</button>`;
            const bez = $('tl-bez');
            if (bez) this.bez(bez, s.k);
        },
        bez(cv, k) {
            const g = cv.getContext('2d'), w = cv.width, h = cv.height, m = 16;
            const X = (v) => m + v * (w - 2 * m), Y = (v) => h - 26 - v * (h - 52);
            const paint = () => {
                g.clearRect(0, 0, w, h);
                g.strokeStyle = 'rgba(255,255,255,0.18)'; g.strokeRect(X(0), Y(1), X(1) - X(0), Y(0) - Y(1));
                const [a, b, c, d] = k.c;
                g.strokeStyle = 'rgba(255,255,255,0.4)'; g.beginPath(); g.moveTo(X(0), Y(0)); g.lineTo(X(a), Y(b)); g.moveTo(X(1), Y(1)); g.lineTo(X(c), Y(d)); g.stroke();
                g.strokeStyle = '#818cf8'; g.lineWidth = 3; g.beginPath(); g.moveTo(X(0), Y(0)); g.bezierCurveTo(X(a), Y(b), X(c), Y(d), X(1), Y(1)); g.stroke(); g.lineWidth = 1;
                g.fillStyle = '#fff'; [[a, b], [c, d]].forEach(([x, y]) => { g.beginPath(); g.arc(X(x), Y(y), 7, 0, 7); g.fill(); });
            };
            let i = -1;
            const pos = (e) => { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) * w / r.width - m) / (w - 2 * m), (h - 26 - (e.clientY - r.top) * h / r.height) / (h - 52)]; };
            cv.onpointerdown = (e) => { const [x, y] = pos(e); i = Math.hypot(x - k.c[0], y - k.c[1]) < Math.hypot(x - k.c[2], y - k.c[3]) ? 0 : 2; cv.setPointerCapture(e.pointerId); };
            cv.onpointermove = (e) => { if (i < 0) return; const [x, y] = pos(e); k.c[i] = Math.round(clamp(x, 0, 1) * 100) / 100; k.c[i + 1] = Math.round(clamp(y, -0.4, 1.4) * 100) / 100; paint(); this._lanesDirty = true; };
            cv.onpointerup = cv.onpointercancel = () => { if (i >= 0) { i = -1; W().persistConfig(); } };
            paint();
        },

        jump(dir) {
            const t = songNow(), all = [];
            const L = KF.lanes(), stack = document.body.classList.contains('wf-stack');
            Object.keys(L).forEach((k) => { if (!stack || k === this.lane) L[k].forEach((x) => all.push([x.t, k, x])); });
            all.sort((a, b) => a[0] - b[0]);
            const hit = dir > 0 ? all.find((x) => x[0] > t + 0.05) : all.reverse().find((x) => x[0] < t - 0.05);
            if (!hit) return;
            this.seek(hit[0]); this.sel = { key: hit[1], k: hit[2] }; this.lane = hit[1]; this.dirty();
        },
        keyHere() {
            const key = this.lane || Marks.last;
            const inf = KF.info(key);
            if (!inf) return;
            Marks.toggle(key);
        },

        recipe(id) {
            const dur = songLen();
            if (!dur) { W().UI.showToast('Load a song first', 'warning'); return; }
            const C = W().CONFIG, L = KF.lanes(), st = W().APP_STATE;
            const secs = (st.songAI && st.songAI.sections) || [];
            let hits = (st.predDrops || []).slice(0, 24);
            if (!hits.length) hits = secs.filter((s) => ['chorus', 'peak', 'drop'].includes(s.type)).map((s) => s.start);
            const k = (t, v, e) => ({ t: Math.max(0, Math.round(t * 1000) / 1000), v, e });
            const burst = (base, top, len) => { const a = [k(0, base, 'hold')]; hits.forEach((h) => { if (h - 0.05 > a[a.length - 1].t) a.push(k(h - 0.04, base, 'linear')); a.push(k(h, top, 'out'), k(Math.min(dur, h + len), base, 'hold')); }); return a; };
            let key = 'vzScale';
            if (id === 'zoom') { const s = Math.min(150, C.vzScale); L.vzScale = [k(0, s, 'inout'), k(dur, Math.min(200, Math.round(s * 1.35)), 'inout')]; }
            else if (id === 'fade') { key = 'vzOpacity'; L.vzOpacity = [k(0, 10, 'inout'), k(Math.min(3, dur / 3), C.vzOpacity, 'hold')]; }
            else if (id === 'colors') {
                key = 'palette';
                const set = [C.palette, 'cyberpunk', 'sunset', 'ocean', 'vaporwave', 'fire'].filter((x, i, a) => a.indexOf(x) === i);
                const parts = secs.length > 1 ? secs : [0, 1, 2, 3].map((i) => ({ start: dur * i / 4 }));
                L.palette = [];
                parts.forEach((s, i) => { if (i) L.palette.push(k(Math.max(0, s.start - 0.8), set[(i - 1) % set.length], 'inout')); L.palette.push(k(s.start, set[i % set.length], 'hold')); });
                L.palette.sort((a, b) => a.t - b.t);
            } else if (!hits.length) { W().UI.showToast('No drops found in this song. Try "Slow zoom in" instead', 'info'); return; }
            else if (id === 'punch') { const s = Math.min(160, C.vzScale); L.vzScale = burst(s, Math.round(s * 1.28), 0.7); }
            else if (id === 'glitch') { key = 'fxGlitch'; L.fxGlitch = burst(0, 75, 0.9); }
            this.lane = key; this.sel = null;
            KF.changed();
            W().UI.showToast(`Added: ${$('tl-recipe').querySelector(`[value="${id}"]`).textContent}`, 'success', { label: 'Undo', run: () => W().History.undo() });
        },

        bindControls() {
            const on = (id, ev, fn) => $(id).addEventListener(ev, fn);
            on('tl-prev', 'click', () => this.jump(-1));
            on('tl-next', 'click', () => this.jump(1));
            on('tl-key', 'click', () => this.keyHere());
            on('tl-snap', 'click', (e) => { this.snap = !this.snap; e.currentTarget.setAttribute('aria-pressed', this.snap ? 'true' : 'false'); });
            on('tl-zin', 'click', () => this.zoomTo((this.v1 - this.v0) / 1.6, songNow()));
            on('tl-zout', 'click', () => this.zoomTo((this.v1 - this.v0) * 1.6, songNow()));
            on('tl-recipe', 'change', (e) => { const v = e.target.value; e.target.value = ''; if (v) this.recipe(v); });
            on('tl-add', 'change', (e) => { const v = e.target.value; e.target.value = ''; if (v) { this.lane = v; Marks.last = v; Marks.toggle(v); } });
            on('tl-add', 'pointerdown', () => this.fillAdd());
            on('tl-chips', 'click', (e) => { const b = e.target.closest('[data-lane]'); if (b) { this.lane = b.dataset.lane; this.sel = null; this.dirty(); } });
            const box = $('tl-inspect');
            const edit = (e) => {
                const s = this.sel;
                if (!s) return;
                const inf = KF.info(s.key);
                if (e.target.id === 'tl-val') { const v = inf.kind === 'num' ? clamp(parseFloat(e.target.value) / inf.mul, inf.min, inf.max) : e.target.value; if (v === v) { s.k.v = v; KF.changed(); } }
                else if (e.target.id === 'tl-time' && e.type === 'change') { s.k.t = clamp(parseFloat(e.target.value) || 0, 0, songLen()); KF.lanes()[s.key].sort((a, b) => a.t - b.t); KF.changed(); }
                else if (e.target.id === 'tl-ease' && e.type === 'change') { s.k.e = e.target.value; if (s.k.e === 'custom' && !s.k.c) s.k.c = [0.4, 0, 0.2, 1]; e.target.blur(); KF.changed(); }
            };
            box.addEventListener('input', edit);
            box.addEventListener('change', edit);
            box.addEventListener('click', (e) => {
                const b = e.target.closest('button'), s = this.sel;
                if (!b || !s) return;
                if (b.id === 'tl-del') { this.sel = null; KF.del(s.key, s.k); }
                if (b.id === 'tl-copy') { const k = KF.set(s.key, songNow(), s.k.v, s.k.e); if (k && s.k.c) k.c = s.k.c.slice(); this.sel = { key: s.key, k }; this.dirty(); }
            });

            // lanes: drag keyframes, double-click the track to add one
            const rows = this.rows;
            let drag = null;
            rows.addEventListener('pointerdown', (e) => {
                const b = e.target.closest('.kf'), row = e.target.closest('.tl-lane');
                if (!row) return;
                const key = row.dataset.lane;
                if (b) {
                    const k = KF.lanes()[key][+b.dataset.i];
                    W().History.commit();   // earlier edits are their own undo step
                    this.sel = { key, k }; this.lane = key;
                    drag = { key, k, x: e.clientX, moved: false };
                    this._drag = 'key';
                    rows.setPointerCapture(e.pointerId);
                    e.preventDefault();
                    this._lanesDirty = true;
                } else if (e.target.closest('.tl-track')) {
                    this.lane = key;
                    this.seek(clamp(this.t(e.clientX - this.box.getBoundingClientRect().left), 0, songLen()));
                    this._lanesDirty = true;
                }
            });
            rows.addEventListener('pointermove', (e) => {
                if (!drag) return;
                if (!drag.moved && Math.abs(e.clientX - drag.x) < 4) return;
                drag.moved = true;
                drag.k.t = Math.round(clamp(this.snapT(this.t(e.clientX - this.box.getBoundingClientRect().left), e), 0, songLen()) * 1000) / 1000;
                KF.lanes()[drag.key].sort((a, b) => a.t - b.t);
                this._lanesDirty = true;
            });
            const end = () => {
                if (!drag) return;
                if (drag.moved) KF.changed(); else this.seek(drag.k.t);
                drag = null; this._drag = null; this.dirty();
            };
            rows.addEventListener('pointerup', end);
            rows.addEventListener('pointercancel', end);
            rows.addEventListener('dblclick', (e) => {
                const row = e.target.closest('.tl-lane');
                if (!row || e.target.closest('.kf') || !e.target.closest('.tl-track')) return;
                const key = row.dataset.lane, t = this.snapT(this.t(e.clientX - this.box.getBoundingClientRect().left), e);
                this.sel = { key, k: KF.set(key, t, KF.plain(key, t)) }; this.dirty();
            });
            rows.addEventListener('click', (e) => {
                const row = e.target.closest('.tl-lane');
                if (!row) return;
                if (e.target.closest('.tl-x')) { const n = KF.info(row.dataset.lane).name; KF.drop(row.dataset.lane); W().UI.showToast(`${n} is no longer animated`, 'info', { label: 'Undo', run: () => W().History.undo() }); }
                else if (e.target.closest('.tl-name') && window.__wfUI) window.__wfUI.reveal(row.dataset.lane);
            });
            rows.addEventListener('keydown', (e) => {
                const b = e.target.closest('.kf');
                if (!b) return;
                const key = b.closest('.tl-lane').dataset.lane, k = KF.lanes()[key][+b.dataset.i];
                const d = e.key === 'ArrowLeft' ? -0.1 : e.key === 'ArrowRight' ? 0.1 : 0;
                if (d) { e.preventDefault(); e.stopPropagation(); k.t = clamp(k.t + d, 0, songLen()); this.sel = { key, k }; KF.lanes()[key].sort((x, y) => x.t - y.t); KF.changed(); }
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); this.sel = { key, k }; this.seek(k.t); this.dirty(); }
            });

            // controls: remember the last one used, and key animated settings
            const panel = $('settings-modal');
            const keyOf = (el) => el.dataset.key || (el.dataset.prop && window.__wfPro._debug.Layers.selected ? `L:${window.__wfPro._debug.Layers.selected}:${el.dataset.prop}` : null);
            const edited = (e) => {
                const key = e.target.dataset && keyOf(e.target);
                if (!key || !KF.can(key)) return;
                Marks.last = key;
                const inf = KF.info(key);
                if (inf && KF.lanes()[key]) KF.edited(key, inf.obj[inf.prop]);
            };
            panel.addEventListener('input', edited);
            panel.addEventListener('change', edited);
            panel.addEventListener('pointerdown', (e) => { if (e.target.matches && e.target.matches('input,select')) { Marks.held = e.target; if (e.target.type === 'range') KF.holdT = songNow(); } });
            $('viz-canvas').addEventListener('pointerdown', () => { KF.holdT = songNow(); });
            ['pointerup', 'pointercancel'].forEach((n) => window.addEventListener(n, () => { Marks.held = null; setTimeout(() => { KF.holdT = null; }, 0); }));
            panel.addEventListener('click', (e) => { const b = e.target.closest('.kf-btn'); if (b) { e.preventDefault(); Marks.last = b.dataset.kf; TL.lane = b.dataset.kf; Marks.toggle(b.dataset.kf); } });

            document.addEventListener('keydown', (e) => {
                const tag = e.target.tagName;
                if (tag === 'INPUT' && e.target.type !== 'range' && e.target.type !== 'checkbox' || tag === 'SELECT' || tag === 'TEXTAREA' || e.ctrlKey || e.metaKey || e.altKey) return;
                if (W().Exporter.busy() || W().UI.isAnyModalOpen()) return;
                if (e.code === 'KeyG') this.toggle();
                else if (e.code === 'KeyK') Marks.toggle(this.open && this.lane ? this.lane : Marks.last);
                else if (e.key === ',') this.jump(-1);
                else if (e.key === '.') this.jump(1);
                else if ((e.key === 'Delete' || e.key === 'Backspace') && this.open && this.sel && !window.__wfPro._debug.UIL.isLayersTabVisible()) { e.preventDefault(); const s = this.sel; this.sel = null; KF.del(s.key, s.k); }
            });
        }
    };
    window.__wfTL = TL;

    document.addEventListener('DOMContentLoaded', () => {
        if (!W()) return;
        try { Marks.build(); TL.init(); Marks.sync(true); } catch (e) { console.warn('Timeline init error:', e); }
    });
    KF._debug = { ease, bezier, Marks, TL };
})();
