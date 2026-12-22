/**
 * WaveForge Studio v12.9 — Studio Pro
 *  - Desktop editor layout: controls docked on the left, live export-frame preview on the right
 *    (phones keep the full-screen studio; every feature works on both)
 *  - My Projects: save / open whole projects in this browser (IndexedDB, nothing uploaded)
 *  - Short share links (only the changed settings, compressed)
 *  - Visualizer Pro rack: move / resize / spin / bounce / mirror / kaleidoscope any visualizer,
 *    and re-weight what it reacts to (bass / mids / highs, frequency range, fall-off)
 *  - Layers: text, image, shape and extra-visualizer layers with beat reactions and timing
 *  - Lyric timing editor with Tap Sync, .LRC / .SRT download
 * Everything here renders through the same code path as the export, so the preview matches the video.
 */
(function () {
    'use strict';

    const W = () => window.__wf;
    const $ = (id) => document.getElementById(id);
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const uid = () => Math.random().toString(36).slice(2, 9);
    const toast = (m, t) => { try { W().UI.showToast(m, t || 'info'); } catch (e) {} };
    let persistTimer = null;
    const persistSoon = () => { clearTimeout(persistTimer); persistTimer = setTimeout(() => { try { W().persistConfig(); } catch (e) {} }, 250); };
    const songTime = () => {
        const st = W().APP_STATE;
        if (st.exportTime !== null && st.exportTime !== undefined) return st.exportTime;
        const a = W().audio;
        return a && a.getCurrentTime ? a.getCurrentTime() : 0;
    };

    const Pro = window.__wfPro = {};

    // =====================================================================
    // INDEXEDDB (projects + layer images)
    // =====================================================================
    const DB = {
        _p: null,
        open() {
            if (this._p) return this._p;
            this._p = new Promise((resolve, reject) => {
                if (!window.indexedDB) { reject(new Error('This browser cannot store projects')); return; }
                const req = indexedDB.open('waveforge-studio', 1);
                req.onupgradeneeded = () => {
                    const db = req.result;
                    if (!db.objectStoreNames.contains('projects')) db.createObjectStore('projects', { keyPath: 'id' });
                    if (!db.objectStoreNames.contains('assets')) db.createObjectStore('assets', { keyPath: 'id' });
                };
                req.onsuccess = () => resolve(req.result);
                req.onerror = () => reject(req.error || new Error('Storage unavailable'));
            });
            return this._p;
        },
        async tx(store, mode, fn) {
            const db = await this.open();
            return new Promise((resolve, reject) => {
                const t = db.transaction(store, mode);
                const s = t.objectStore(store);
                let out;
                Promise.resolve(fn(s)).then((r) => { out = r; });
                t.oncomplete = () => resolve(out);
                t.onerror = () => reject(t.error);
                t.onabort = () => reject(t.error || new Error('Storage is full'));
            });
        },
        put(store, val) { return this.tx(store, 'readwrite', (s) => { s.put(val); }); },
        del(store, key) { return this.tx(store, 'readwrite', (s) => { s.delete(key); }); },
        get(store, key) {
            return this.open().then((db) => new Promise((resolve, reject) => {
                const r = db.transaction(store).objectStore(store).get(key);
                r.onsuccess = () => resolve(r.result);
                r.onerror = () => reject(r.error);
            }));
        },
        all(store) {
            return this.open().then((db) => new Promise((resolve, reject) => {
                const r = db.transaction(store).objectStore(store).getAll();
                r.onsuccess = () => resolve(r.result || []);
                r.onerror = () => reject(r.error);
            }));
        }
    };

    // =====================================================================
    // DESKTOP EDITOR LAYOUT
    // =====================================================================
    const ASPECTS = { '16:9': 16 / 9, '9:16': 9 / 16, '1:1': 1, '4:5': 4 / 5 };
    const Layout = {
        KEY: 'wf-layout',
        on: false,
        collapsed: false,
        pref() { try { return localStorage.getItem(this.KEY) || 'editor'; } catch (e) { return 'editor'; } },
        fits() { return window.innerWidth >= 1100 && window.innerHeight >= 560; },
        apply() {
            const want = this.pref() !== 'full' && this.fits();
            const was = this.on;
            this.on = want;
            document.body.classList.toggle('wf-editor', want);
            document.body.classList.toggle('wf-panel-collapsed', want && this.collapsed);
            const modal = $('settings-modal');
            const ui = W() && W().UI;
            if (want) {
                if (modal) modal.classList.add('open');
                if (ui) { ui.settingsOpen = true; try { ui.updateSliderLabels(); ui.syncAllRangeTracks(); } catch (e) {} }
                if (W() && W().UI && W().UI.els && W().UI.els.uiLayer) W().UI.els.uiLayer.style.opacity = '1';
            } else if (was && modal) {
                modal.classList.remove('open');
                if (ui) ui.settingsOpen = false;
            }
            const btn = $('btn-layout');
            if (btn) btn.setAttribute('aria-pressed', want ? 'true' : 'false');
            const bar = $('preview-bar');
            if (bar) bar.hidden = !want;
            this.measure();
            if (W() && W().viz) W().viz.resize();
            if (!want) this.clearCanvasBox();
        },
        measure() {
            if (!this.on) return;
            const top = document.querySelector('.top-cluster');
            const tb = top ? top.getBoundingClientRect().bottom : 60;
            document.body.style.setProperty('--ed-top', Math.round(tb + 8) + 'px');
        },
        clearCanvasBox() {
            const c = $('viz-canvas');
            if (c) { c.style.left = c.style.top = c.style.width = c.style.height = ''; }
        },
        // Called by VisualizerEngine.resize(): the preview is the export frame, fitted into the free area
        previewRect() {
            if (!this.on) return null;
            const c = $('viz-canvas');
            const panel = document.querySelector('#settings-modal .modal');
            const top = document.querySelector('.top-cluster');
            const dock = document.querySelector('.control-bar');
            const left = (this.collapsed || !panel) ? 16 : panel.getBoundingClientRect().right + 20;
            const t = (top ? top.getBoundingClientRect().bottom : 60) + 50;
            const bottom = (dock ? dock.getBoundingClientRect().top : window.innerHeight) - 16;
            const right = window.innerWidth - 20;
            const aw = Math.max(160, right - left), ah = Math.max(120, bottom - t);
            const r = ASPECTS[W().CONFIG.aspectRatio] || 16 / 9;
            let w = aw, h = aw / r;
            if (h > ah) { h = ah; w = ah * r; }
            w = Math.floor(w); h = Math.floor(h);
            const x = Math.round(left + (aw - w) / 2), y = Math.round(t + (ah - h) / 2);
            if (c) { c.style.left = x + 'px'; c.style.top = y + 'px'; c.style.width = w + 'px'; c.style.height = h + 'px'; }
            const bar = $('preview-bar');
            if (bar) { bar.style.left = x + 'px'; bar.style.top = (y - 42) + 'px'; bar.style.width = Math.max(w, 330) + 'px'; }
            this._aspect = W().CONFIG.aspectRatio;
            this.syncBar();
            return { w, h };
        },
        syncBar() {
            const bar = $('preview-bar');
            if (!bar) return;
            const a = W().CONFIG.aspectRatio;
            bar.querySelectorAll('[data-aspect]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.aspect === a ? 'true' : 'false'));
            const info = bar.querySelector('.pv-info');
            const dims = { '16:9': '1920×1080', '9:16': '1080×1920', '1:1': '1080×1080', '4:5': '1080×1350' };
            if (info) info.textContent = 'Export frame ' + (dims[a] || '') + ' and up to 4K';
            const sz = $('pv-safe');
            if (sz) sz.setAttribute('aria-pressed', W().CONFIG.showSafeZones ? 'true' : 'false');
        },
        setAspect(a) {
            const C = W().CONFIG;
            if (!ASPECTS[a]) return;
            C.aspectRatio = a;
            ['set-aspect', 'export-aspect'].forEach((id) => { const el = $(id); if (el) el.value = a; });
            W().persistConfig();
            if (W().viz) W().viz.resize();
        },
        toggleCollapse(force) {
            this.collapsed = typeof force === 'boolean' ? force : !this.collapsed;
            document.body.classList.toggle('wf-panel-collapsed', this.collapsed);
            setTimeout(() => { if (W().viz) W().viz.resize(); }, 30);
        },
        buildBar() {
            const bar = document.createElement('div');
            bar.id = 'preview-bar';
            bar.className = 'preview-bar';
            bar.hidden = true;
            bar.setAttribute('role', 'toolbar');
            bar.setAttribute('aria-label', 'Preview frame');
            bar.innerHTML = '<span class="pv-label">Preview</span>' +
                Object.keys(ASPECTS).map((a) => `<button type="button" class="pv-btn" data-aspect="${a}" aria-pressed="false" title="${a} frame">${a}</button>`).join('') +
                '<button type="button" class="pv-btn" id="pv-safe" aria-pressed="false" title="Show the TikTok / Reels / Shorts safe zones">Safe zones</button>' +
                '<span class="pv-info"></span>';
            document.body.appendChild(bar);
            bar.addEventListener('click', (e) => {
                const b = e.target.closest('button');
                if (!b) return;
                if (b.dataset.aspect) this.setAspect(b.dataset.aspect);
                if (b.id === 'pv-safe') {
                    const C = W().CONFIG;
                    C.showSafeZones = !C.showSafeZones;
                    const el = $('set-safe-zones');
                    if (el) el.checked = C.showSafeZones;
                    W().persistConfig();
                    this.syncBar();
                }
            });
        },
        init() {
            this.buildBar();
            // Settings / close buttons collapse or expand the docked panel instead of opening a modal
            window.addEventListener('click', (e) => {
                if (!this.on) return;
                const b = e.target.closest && e.target.closest('#btn-settings, #btn-close-settings');
                if (!b) return;
                e.stopPropagation();
                e.preventDefault();
                this.toggleCollapse(b.id === 'btn-close-settings' ? true : undefined);
            }, true);
            const ui = W().UI;
            const origToggle = ui.toggleSettings.bind(ui);
            ui.toggleSettings = (show) => {
                if (this.on) {
                    if (show) { this.toggleCollapse(false); try { ui.updateSliderLabels(); ui.syncAllRangeTracks(); } catch (e) {} }
                    return;   // Escape never hides the docked panel
                }
                origToggle(show);
            };
            const btn = $('btn-layout');
            if (btn) btn.addEventListener('click', () => this.toggleLayout());
            let rt = null;
            window.addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(() => this.apply(), 140); });
            // The aspect ratio can change from many places (templates, export dialog, presets)
            setInterval(() => {
                if (this.on && this._aspect !== W().CONFIG.aspectRatio && W().viz) W().viz.resize();
                if (this.on) this.syncBar();
            }, 300);
            const tc = document.querySelector('.top-cluster');
            if (tc && window.ResizeObserver) new ResizeObserver(() => { if (this.on) { this.measure(); W().viz && W().viz.resize(); } }).observe(tc);
            this.apply();
        },
        toggleLayout() {
            const next = this.on ? 'full' : 'editor';
            try { localStorage.setItem(this.KEY, next); } catch (e) {}
            this.apply();
            toast(this.on ? '🧩 Editor view: controls on the left, live preview on the right' : '⛶ Full-screen view', 'info');
        }
    };
    Pro.previewRect = () => (W() ? Layout.previewRect() : null);

    // =====================================================================
    // VISUALIZER PRO (data shaping + transform + mirror)
    // =====================================================================
    const VZ_DEFAULTS = { vzScale: 100, vzX: 0, vzY: 0, vzRotate: 0, vzSpin: 0, vzBounce: 0, vzOpacity: 100, vzMirror: 'off', vzBass: 100, vzMid: 100, vzTreble: 100, vzRangeLo: 0, vzRangeHi: 100, vzRelease: 0 };
    // Beat envelopes, levels and echo trails of whatever is being rendered: the preview, an export, or the
    // tail of a seamless loop. app.js swaps the slot together with the visualizers' own memory (v12.12).
    Pro.freshSlot = () => ({ env: 0, last: 0, prev: null, lv: { bass: 0, mid: 0, treble: 0, vol: 0 }, lvEnv: 0, lvLast: 0, trail: null, trailT: 0 });
    let slot = Pro.freshSlot();
    Pro.swapSlot = (s) => { const old = slot; slot = s || Pro.freshSlot(); return old; };
    const slotOf = () => slot;

    let _shapeBuf = null;
    Pro.shapeData = function (data) {
        const C = W().CONFIG;
        const src = data && data.freq;
        if (!src || !src.length) return data;
        const plain = C.vzBass === 100 && C.vzMid === 100 && C.vzTreble === 100 && C.vzRangeLo <= 0 && C.vzRangeHi >= 100 && !(C.vzRelease > 0);
        if (plain) return data;
        const n = src.length;
        if (!_shapeBuf || _shapeBuf.length !== n) _shapeBuf = new Uint8Array(n);
        const out = _shapeBuf;
        const lo = clamp(C.vzRangeLo, 0, 95) / 100, hi = clamp(Math.max(C.vzRangeHi, C.vzRangeLo + 5), 5, 100) / 100;
        const log = C.freqScale === 'log';
        const b1 = log ? 0.33 : 0.012, b2 = log ? 0.72 : 0.18;   // bass | mids | highs split (fraction of the spectrum)
        const gB = C.vzBass / 100, gM = C.vzMid / 100, gT = C.vzTreble / 100;
        const s = slotOf();
        if (!s.prev || s.prev.length !== n) s.prev = new Float32Array(n);
        const relT = W().nowSec();
        const relDt = clamp(relT - (s.relT || relT), 0, 0.1) || 1 / 60;
        s.relT = relT;
        const rel = Math.pow(clamp(C.vzRelease || 0, 0, 95) / 100, relDt * 60);   // by time, so it looks the same at any frame rate
        for (let i = 0; i < n; i++) {
            const f = lo + (hi - lo) * (i / n);
            const pos = f * (n - 1);
            const i0 = Math.floor(pos), fr = pos - i0;
            const v = src[i0] * (1 - fr) + (src[Math.min(n - 1, i0 + 1)] || 0) * fr;
            // smooth crossfade between the three band gains
            let g;
            if (f < b1 * 0.8) g = gB;
            else if (f < b1 * 1.25) { const k = (f - b1 * 0.8) / (b1 * 0.45); g = gB + (gM - gB) * k; }
            else if (f < b2 * 0.85) g = gM;
            else if (f < b2 * 1.15) { const k = (f - b2 * 0.85) / (b2 * 0.3); g = gM + (gT - gM) * k; }
            else g = gT;
            let x = v * g;
            if (rel > 0) { const p = s.prev[i]; if (x < p) x = p - (p - x) * (1 - rel); s.prev[i] = x; }
            out[i] = x > 255 ? 255 : x;
        }
        return { freq: out, wave: data.wave };
    };

    // Band levels (0..1) for layer reactions, smoothed per live / export slot
    function levels(data, isBeat) {
        const s = slotOf();
        const t = W().nowSec();
        const dt = clamp(t - (s.lvLast || t), 0, 0.2);
        s.lvLast = t;
        const f = data && data.freq;
        if (f && f.length) {
            const n = f.length, log = W().CONFIG.freqScale === 'log';
            const band = (a, b) => { let sum = 0, c = 0; for (let i = Math.floor(a * n); i < Math.max(Math.floor(a * n) + 1, Math.floor(b * n)); i++) { sum += f[i]; c++; } return c ? sum / c / 255 : 0; };
            const raw = log ? { bass: band(0.01, 0.3), mid: band(0.3, 0.7), treble: band(0.7, 1) } : { bass: band(0.002, 0.012), mid: band(0.012, 0.18), treble: band(0.18, 0.6) };
            raw.vol = (raw.bass + raw.mid + raw.treble) / 3;
            const k = 1 - Math.exp(-dt * 18);
            Object.keys(raw).forEach((key) => { s.lv[key] += (raw[key] - s.lv[key]) * (raw[key] > s.lv[key] ? Math.min(1, k * 2) : k * 0.6); });
        }
        if (isBeat) s.lvEnv = 1; else s.lvEnv *= Math.exp(-dt * 7);
        return { bass: s.lv.bass, mid: s.lv.mid, treble: s.lv.treble, vol: s.lv.vol, beat: s.lvEnv };
    }

    const offs = {};
    function offscreen(key, w, h) {
        let o = offs[key];
        if (!o) { const c = document.createElement('canvas'); o = offs[key] = { c, g: c.getContext('2d') }; }
        if (o.c.width !== w || o.c.height !== h) { o.c.width = w; o.c.height = h; }
        return o;
    }

    // Canvases of deleted layers, and the export-size buffers once a video is done, are given back
    function freeOffscreens(test) {
        Object.keys(offs).forEach((k) => { if (offs[k] && test(k)) { offs[k].c.width = offs[k].c.height = 1; delete offs[k]; } });
    }
    let wasExporting = false;
    setInterval(() => {
        const w = W();
        if (!w) return;
        const busy = w.APP_STATE.isRecording;
        if (busy) { wasExporting = true; return; }
        const live = new Set((w.CONFIG.layers || []).map((l) => l.id));
        freeOffscreens((k) => /^(ly[EL]|crop)/.test(k) && !live.has(k.replace(/^(ly[EL]|crop)/, '')));
        if (wasExporting) { wasExporting = false; freeOffscreens((k) => /^(lyE|vzE)/.test(k) || ['mirror', 'lens', 'raysSrc', 'raysAcc'].includes(k)); }
    }, 4000);

    function applyMirror(ctx, mode) {
        const c = ctx.canvas;
        const Wd = c.width, Hd = c.height;
        if (!Wd || !Hd) return;
        const tmp = offscreen('mirror', Wd, Hd);
        tmp.g.setTransform(1, 0, 0, 1, 0, 0);
        tmp.g.clearRect(0, 0, Wd, Hd);
        tmp.g.drawImage(c, 0, 0);
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';
        ctx.filter = 'none';
        if (mode === 'h' || mode === 'quad') {
            ctx.save(); ctx.translate(Wd, 0); ctx.scale(-1, 1);
            ctx.drawImage(tmp.c, 0, 0, Wd / 2, Hd, 0, 0, Wd / 2, Hd);
            ctx.restore();
        }
        if (mode === 'quad') { tmp.g.clearRect(0, 0, Wd, Hd); tmp.g.drawImage(c, 0, 0); }
        if (mode === 'v' || mode === 'quad') {
            ctx.save(); ctx.translate(0, Hd); ctx.scale(1, -1);
            ctx.drawImage(tmp.c, 0, 0, Wd, Hd / 2, 0, 0, Wd, Hd / 2);
            ctx.restore();
        }
        if (mode === 'k6' || mode === 'k8') {
            const n = mode === 'k6' ? 6 : 8;
            const a = Math.PI * 2 / n;
            const cx = Wd / 2, cy = Hd / 2, R = Math.hypot(cx, cy) + 2;
            ctx.fillStyle = '#000';
            ctx.fillRect(0, 0, Wd, Hd);
            for (let i = 0; i < n; i++) {
                ctx.save();
                ctx.translate(cx, cy);
                ctx.rotate(i * a);
                if (i % 2) ctx.scale(1, -1);
                ctx.beginPath();
                ctx.moveTo(0, 0);
                ctx.arc(0, 0, R, -a / 2 - 0.004, a / 2 + 0.004);
                ctx.closePath();
                ctx.clip();
                ctx.drawImage(tmp.c, -cx, -cy);
                ctx.restore();
            }
        }
        ctx.restore();
    }


    // =====================================================================
    // v12.10 POST-FX (plain 2D canvas, so they work on every device and in exports)
    //   Light Rays · Echo Trails · Beat Lens · Film Grain
    // =====================================================================
    let _grain = null;
    function grainTile() {
        if (_grain) return _grain;
        const c = document.createElement('canvas');
        c.width = c.height = 256;
        const g = c.getContext('2d');
        const img = g.createImageData(256, 256);
        let seed = 1337;
        const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
        for (let i = 0; i < img.data.length; i += 4) {
            const v = Math.floor(rnd() * 255);
            img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
            img.data[i + 3] = 255;
        }
        g.putImageData(img, 0, 0);
        _grain = c;
        return c;
    }

    function postFX(ctx, isExport) {
        const C = W().CONFIG;
        const rays = (C.fxRays || 0) / 100, trails = (C.fxTrails || 0) / 100, lens = (C.fxLens || 0) / 100, grain = (C.fxGrain || 0) / 100;
        if (rays <= 0 && trails <= 0 && lens <= 0 && grain <= 0) { slotOf().trail = null; return; }
        const c = ctx.canvas;
        const Wd = c.width, Hd = c.height;
        if (!Wd || !Hd) return;
        const s = slotOf();
        const kick = s.env || 0;
        const pcx = Wd / 2 + (C.vzX || 0) / 100 * Wd, pcy = Hd / 2 + (C.vzY || 0) / 100 * Hd;
        ctx.save();
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'source-over';

        // Echo trails: the last frames linger and fade (feedback through a held copy)
        if (trails > 0) {
            let o = s.trail;
            if (!o || o.c.width !== Wd || o.c.height !== Hd) {
                const tc = document.createElement('canvas');
                tc.width = Wd; tc.height = Hd;
                o = s.trail = { c: tc, g: tc.getContext('2d'), ready: false };
            }
            const tn = W().nowSec();
            const tdt = clamp(tn - (s.trailT || tn), 0, 0.1) || 1 / 60;
            s.trailT = tn;
            if (o.ready) {
                // 'lighten' keeps still areas unchanged; moving bright parts leave fading trails
                ctx.globalCompositeOperation = 'lighten';
                ctx.globalAlpha = Math.pow(0.45 + trails * 0.5, tdt * 60);
                ctx.drawImage(o.c, 0, 0);
                ctx.globalCompositeOperation = 'source-over';
                ctx.globalAlpha = 1;
            }
            o.g.setTransform(1, 0, 0, 1, 0, 0);
            o.g.globalCompositeOperation = 'copy';
            o.g.drawImage(c, 0, 0);
            o.g.globalCompositeOperation = 'source-over';
            o.ready = true;
        } else s.trail = null;

        // Beat lens: the middle of the picture swells like a fisheye on every hit
        if (lens > 0 && kick > 0.02) {
            const R = Math.min(Wd, Hd) * 0.42;
            const zoom = 1 + kick * lens * 0.22;
            const size = Math.ceil(R * 2);
            const o = offscreen('lens', size, size);
            const g = o.g;
            g.setTransform(1, 0, 0, 1, 0, 0);
            g.globalCompositeOperation = 'source-over';
            g.clearRect(0, 0, size, size);
            const sr = R / zoom;
            g.drawImage(c, pcx - sr, pcy - sr, sr * 2, sr * 2, 0, 0, size, size);
            g.globalCompositeOperation = 'destination-in';
            const mask = g.createRadialGradient(R, R, R * 0.55, R, R, R);
            mask.addColorStop(0, 'rgba(0,0,0,1)');
            mask.addColorStop(1, 'rgba(0,0,0,0)');
            g.fillStyle = mask;
            g.fillRect(0, 0, size, size);
            g.globalCompositeOperation = 'source-over';
            ctx.drawImage(o.c, pcx - R, pcy - R);
        }

        // Light rays: bright parts of the frame stream outward from the visualizer centre
        if (rays > 0) {
            const sw = Math.max(64, Math.round(Wd / 4)), sh = Math.max(36, Math.round(Hd / 4));
            const src = offscreen('raysSrc', sw, sh);
            const acc = offscreen('raysAcc', sw, sh);
            src.g.setTransform(1, 0, 0, 1, 0, 0);
            src.g.globalCompositeOperation = 'copy';
            if ('filter' in src.g) src.g.filter = 'brightness(0.75) contrast(2.4) saturate(1.3)';
            src.g.drawImage(c, 0, 0, sw, sh);
            if ('filter' in src.g) src.g.filter = 'none';
            src.g.globalCompositeOperation = 'source-over';
            acc.g.setTransform(1, 0, 0, 1, 0, 0);
            acc.g.globalCompositeOperation = 'source-over';
            acc.g.clearRect(0, 0, sw, sh);
            acc.g.globalCompositeOperation = 'lighter';
            const ox = pcx / Wd * sw, oy = pcy / Hd * sh;
            const steps = 8, spread = 0.38 + kick * 0.25;
            for (let i = 1; i <= steps; i++) {
                const k = 1 + spread * i / steps;
                acc.g.globalAlpha = (1 - i / (steps + 1)) * 0.32;
                acc.g.drawImage(src.c, ox - ox * k, oy - oy * k, sw * k, sh * k);
            }
            acc.g.globalAlpha = 1;
            acc.g.globalCompositeOperation = 'source-over';
            ctx.globalCompositeOperation = 'screen';
            ctx.globalAlpha = Math.min(1, rays * (0.55 + kick * 0.35));
            ctx.imageSmoothingEnabled = true;
            ctx.drawImage(acc.c, 0, 0, Wd, Hd);
            ctx.globalAlpha = 1;
            ctx.globalCompositeOperation = 'source-over';
        }

        // Film grain: fine moving noise for a filmic texture (deterministic per frame for exports)
        if (grain > 0) {
            const tile = grainTile();
            const t = W().nowSec();
            const f = Math.floor(t * 24);
            const ox = (f * 73) % 256, oy = (f * 151) % 256;
            const scale = Math.max(1, Math.round(Math.min(Wd, Hd) / 900));
            ctx.globalCompositeOperation = 'overlay';
            ctx.globalAlpha = grain * 0.42;
            ctx.translate(-ox * scale, -oy * scale);
            ctx.scale(scale, scale);
            ctx.fillStyle = ctx.createPattern(tile, 'repeat');
            ctx.fillRect(0, 0, Wd / scale + 512, Hd / scale + 512);
        }
        ctx.restore();
    }

    // Draws the active visualizer with the Pro transform, then extra visualizer layers and the mirror
    Pro.renderMode = function (mod, fn, engine, ctx, w, h, data, isBeat, isExport) {
        const C = W().CONFIG;
        const s = slotOf();
        const t = W().nowSec();
        const dt = clamp(t - (s.last || t), 0, 0.2);
        s.last = t;
        if (isBeat) s.env = 1; else s.env *= Math.exp(-dt * 9);
        const spin = C.vzSpin ? (t * C.vzSpin) % 360 : 0;
        const bounce = C.vzBounce > 0 ? 1 + s.env * (C.vzBounce / 100) * 0.2 : 1;
        const sc = (C.vzScale || 100) / 100 * bounce;
        const dx = (C.vzX || 0) / 100 * w, dy = (C.vzY || 0) / 100 * h;
        const rot = ((C.vzRotate || 0) + spin) * Math.PI / 180;
        const moved = sc !== 1 || dx || dy || rot;
        const op = clamp((C.vzOpacity == null ? 100 : C.vzOpacity) / 100, 0.05, 1);

        if (!moved && op >= 1) {
            fn(engine, ctx, w, h, w / 2, h / 2, data, isBeat);
        } else {
            // Modes that paint their own backdrop leave bare edges when moved: start from black
            if (mod.ownBackground && (moved || op < 1)) { ctx.save(); ctx.fillStyle = '#000'; ctx.fillRect(-w, -h, w * 3, h * 3); ctx.restore(); }
            let target = ctx, o = null;
            if (op < 1) {
                o = offscreen(isExport ? 'vzE' : 'vzL', ctx.canvas.width, ctx.canvas.height);
                o.g.setTransform(1, 0, 0, 1, 0, 0);
                o.g.clearRect(0, 0, o.c.width, o.c.height);
                o.g.setTransform(ctx.getTransform());
                target = o.g;
            }
            target.save();
            if (moved) {
                target.translate(w / 2 + dx, h / 2 + dy);
                if (rot) target.rotate(rot);
                if (sc !== 1) target.scale(sc, sc);
                target.translate(-w / 2, -h / 2);
            }
            target.lineWidth = 2;
            target.lineCap = 'round';
            fn(engine, target, w, h, w / 2, h / 2, data, isBeat);
            target.restore();
            if (o) {
                ctx.save();
                ctx.setTransform(1, 0, 0, 1, 0, 0);
                ctx.globalAlpha = op;
                ctx.drawImage(o.c, 0, 0);
                ctx.restore();
            }
        }
        if (C.vzMirror && C.vzMirror !== 'off') {
            try { applyMirror(ctx, C.vzMirror); } catch (e) {}
        }
        Layers.render(ctx, w, h, data, isBeat, isExport, 'viz');
        try { postFX(ctx, isExport); } catch (e) {}
    };

    Pro.afterOverlays = function (ctx, w, h, data, isBeat, isExport) {
        Layers.render(ctx, w, h, data, isBeat, isExport, 'top');
    };

    // =====================================================================
    // LAYERS
    // =====================================================================
    const FONT_FALLBACK = ['Plus Jakarta Sans', 'Inter', 'Montserrat', 'Anton', 'Bebas Neue', 'New Rocker', 'Cormorant Garamond', 'Playfair Display', 'Caveat', 'Space Grotesk'];
    const BLENDS = { 'source-over': 'Normal', screen: 'Screen (hide dark areas)', lighter: 'Add (glow)', multiply: 'Multiply (hide light areas)', overlay: 'Overlay', 'soft-light': 'Soft light', difference: 'Difference' };
    const LAYER_DEFAULTS = {
        common: { visible: true, x: 0.5, y: 0.5, scale: 1, rot: 0, opacity: 1, blend: 'source-over', react: 'none', reactTo: 'scale', reactAmt: 40, tIn: 0, tOut: 0, anim: 'fade', animDur: 0.6, preset: false },
        text: { name: 'Text', text: 'Your text', font: 'Plus Jakarta Sans', size: 7, color: '#ffffff', weight: '800', italic: false, glow: 30, glowColor: '', stroke: 0, strokeColor: '#000000', pill: false, upper: false },
        image: { name: 'Image', assetId: '', w: 0.3, radius: 0, circle: false, spin: 0, shadow: 30 },
        shape: { name: 'Shape', shape: 'ring', color: '#ffffff', w: 0.32, h: 0.32, thick: 6, filled: false, glow: 40 },
        viz: { name: 'Visualizer', mode: 0, w: 0.6, h: 0.4, blend: 'screen' }
    };
    const TYPE_ICON = { text: 'T', image: '🖼', shape: '◯', viz: '≋' };
    const images = new Map();   // assetId -> HTMLImageElement

    const Layers = {
        selected: null,
        boxes: new Map(),
        list() { return W().CONFIG.layers; },
        get(id) { return this.list().find((l) => l.id === id); },
        sanitize(arr) {
            if (!Array.isArray(arr)) return [];
            return arr.slice(0, 40).filter((l) => l && LAYER_DEFAULTS[l.type]).map((l) => {
                const d = Object.assign({}, LAYER_DEFAULTS.common, LAYER_DEFAULTS[l.type]);
                const out = { id: typeof l.id === 'string' ? l.id.slice(0, 16) : uid(), type: l.type };
                Object.keys(d).forEach((k) => {
                    const v = l[k];
                    if (typeof d[k] === 'number') out[k] = Number.isFinite(Number(v)) ? Number(v) : d[k];
                    else if (typeof d[k] === 'boolean') out[k] = typeof v === 'boolean' ? v : d[k];
                    else out[k] = typeof v === 'string' ? v.slice(0, 200) : d[k];
                });
                if (!BLENDS[out.blend]) out.blend = d.blend;
                out.x = clamp(out.x, -0.5, 1.5); out.y = clamp(out.y, -0.5, 1.5);
                out.scale = clamp(out.scale, 0.05, 8); out.opacity = clamp(out.opacity, 0, 1);
                return out;
            });
        },
        add(type, extra) {
            const C = W().CONFIG;
            const l = Object.assign({ id: uid(), type }, JSON.parse(JSON.stringify(LAYER_DEFAULTS.common)), JSON.parse(JSON.stringify(LAYER_DEFAULTS[type])), extra || {});
            if (type === 'viz') {
                const modes = Object.keys(W().VIS_MODS).map(Number).filter((m) => m !== W().APP_STATE.mode);
                l.mode = modes.includes(0) ? 0 : modes[0];
                l.name = 'Visualizer: ' + (W().VIS_MODS[l.mode] || {}).name;
                l.y = 0.75;
            }
            if (type === 'text') l.y = 0.2;
            const n = C.layers.filter((x) => x.type === type).length;
            if (n) l.name += ' ' + (n + 1);
            C.layers.unshift(l);   // top of the list = drawn last (on top)
            this.selected = l.id;
            persistSoon();
            UIL.refresh();
            return l;
        },
        remove(id) {
            const C = W().CONFIG;
            C.layers = C.layers.filter((x) => x.id !== id);   // its picture is kept until the next visit, so Undo can bring it back
            this.boxes.delete(id);
            if (this.selected === id) this.selected = null;
            persistSoon();
            UIL.refresh();
            try { W().UI.showToast('Layer deleted', 'info', { label: 'Undo', run: () => W().History.undo() }); } catch (e) {}
        },
        move(id, d) {
            const arr = this.list();
            const i = arr.findIndex((x) => x.id === id);
            const j = i + d;
            if (i < 0 || j < 0 || j >= arr.length) return;
            [arr[i], arr[j]] = [arr[j], arr[i]];
            persistSoon();
            UIL.refresh();
        },
        duplicate(id) {
            const l = this.get(id);
            if (!l) return;
            const c = JSON.parse(JSON.stringify(l));
            c.id = uid();
            c.name = (l.name || 'Layer') + ' copy';
            c.x = clamp(l.x + 0.03, 0, 1); c.y = clamp(l.y + 0.03, 0, 1);
            const arr = this.list();
            arr.splice(arr.indexOf(l), 0, c);
            this.selected = c.id;
            persistSoon();
            UIL.refresh();
        },
        // Pictures no layer uses any more (deleted layers, replaced images) are removed at the next start
        async cleanAssets() {
            const used = new Set(this.list().filter((l) => l.assetId).map((l) => l.assetId));
            try { for (const a of await DB.all('assets')) if (!used.has(a.id)) await DB.del('assets', a.id); } catch (e) {}
        },
        async loadImages() {
            const ids = [...new Set(this.list().filter((l) => l.type === 'image' && l.assetId).map((l) => l.assetId))];
            for (const id of ids) {
                if (images.has(id)) continue;
                try {
                    const rec = await DB.get('assets', id);
                    if (rec && rec.blob) await this.imageFromBlob(id, rec.blob);
                } catch (e) {}
            }
        },
        imageFromBlob(id, blob) {
            return new Promise((resolve) => {
                const img = new Image();
                const url = URL.createObjectURL(blob);
                img.onload = () => { URL.revokeObjectURL(url); images.set(id, img); resolve(img); };
                img.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
                img.src = url;
            });
        },

        // Timing + in/out animation: returns {a (alpha), k (0..1 entrance progress), dx, dy, s}
        timing(l, t) {
            if (!l.visible) return null;
            if (l.tIn > 0 && t < l.tIn) return null;
            if (l.tOut > 0 && t > l.tOut) return null;
            const d = Math.max(0.05, l.animDur || 0.6);
            let kin = l.tIn > 0 || t < d ? clamp((t - (l.tIn || 0)) / d, 0, 1) : 1;
            let kout = l.tOut > 0 ? clamp((l.tOut - t) / d, 0, 1) : 1;
            if (W().APP_STATE.exportTime === null && !W().APP_STATE.isPlaying) { kin = 1; kout = 1; }   // paused preview: show fully
            const k = Math.min(kin, kout);
            const ease = 1 - Math.pow(1 - k, 3);
            const r = { a: 1, k, dx: 0, dy: 0, s: 1, chars: 1 };
            switch (l.anim) {
                case 'fade': r.a = ease; break;
                case 'slide': r.a = ease; r.dy = (1 - ease) * 0.06; break;
                case 'pop': r.a = Math.min(1, k * 2); r.s = k >= 1 ? 1 : (0.4 + 0.6 * ease) * (1 + Math.sin(k * Math.PI) * 0.18); break;
                case 'type': r.chars = kin; r.a = kout; break;
                default: break;
            }
            return r;
        },

        render(ctx, w, h, data, isBeat, isExport, pass) {
            const arr = W().CONFIG.layers;
            if (!arr || !arr.length) return;
            const st = W().APP_STATE;
            if (typeof st.outroT === 'number') return;    // the ending card stays clean
            const want = (l) => (pass === 'viz') === (l.type === 'viz');
            if (!arr.some(want)) return;
            const viz = W().viz;
            const fb = viz.getActiveFrameBounds(w, h, isExport);
            const t = songTime();
            const lv = levels(data, isBeat);
            for (let i = arr.length - 1; i >= 0; i--) {   // bottom of the list first
                const l = arr[i];
                if (!want(l)) continue;
                const tm = this.timing(l, t);
                if (!tm) { if (!isExport) this.boxes.delete(l.id); continue; }
                try { this.draw(ctx, l, fb, tm, lv, data, isBeat, isExport); } catch (e) {}
            }
            if (!isExport && pass === 'top' && this.selected && UIL.isLayersTabVisible()) this.drawSelection(ctx);
        },

        react(l, lv) {
            if (!l.react || l.react === 'none') return 0;
            const v = l.react === 'beat' ? lv.beat : l.react === 'volume' ? lv.vol * 1.6 : (lv[l.react] || 0) * 1.5;
            return clamp(v, 0, 1.5) * (l.reactAmt / 100);
        },

        draw(ctx, l, fb, tm, lv, data, isBeat, isExport) {
            const m = Math.min(fb.fw, fb.fh);
            const r = this.react(l, lv);
            let scale = l.scale * tm.s, alpha = l.opacity * tm.a, rot = (l.rot || 0) * Math.PI / 180, glowBoost = 0, sx = 0, sy = 0;
            switch (l.reactTo) {
                case 'scale': scale *= 1 + r * 0.45; break;
                case 'opacity': alpha *= clamp(0.25 + r * 1.1, 0, 1); break;
                case 'glow': glowBoost = r; break;
                case 'shake': { const t = W().nowSec(); sx = Math.sin(t * 53) * r * m * 0.025; sy = Math.cos(t * 41) * r * m * 0.02; break; }
                case 'rotate': rot += r * 0.35 * Math.sin(W().nowSec() * 3); break;
                default: break;
            }
            if (l.type === 'image' && l.spin) rot += (W().nowSec() * l.spin) % 360 * Math.PI / 180;
            if (alpha <= 0.003) return;
            const cx = fb.fx + l.x * fb.fw + sx;
            const cy = fb.fy + (l.y + tm.dy) * fb.fh + sy;
            ctx.save();
            ctx.globalAlpha = clamp(alpha, 0, 1);
            ctx.globalCompositeOperation = l.blend || 'source-over';
            ctx.translate(cx, cy);
            if (rot) ctx.rotate(rot);
            ctx.scale(scale, scale);
            let bw = 0, bh = 0;
            if (l.type === 'text') [bw, bh] = this.drawText(ctx, l, m, glowBoost, tm);
            else if (l.type === 'image') [bw, bh] = this.drawImage(ctx, l, fb, glowBoost);
            else if (l.type === 'shape') [bw, bh] = this.drawShape(ctx, l, fb, m, glowBoost, lv, data);
            else if (l.type === 'viz') [bw, bh] = this.drawViz(ctx, l, fb, data, isBeat, isExport);
            ctx.restore();
            if (!isExport) this.boxes.set(l.id, { cx, cy, w: bw * scale, h: bh * scale, rot });
        },

        drawText(ctx, l, m, glowBoost, tm) {
            const size = Math.max(6, m * (l.size || 7) / 100);
            const font = l.font || 'Plus Jakarta Sans';
            const spec = font === 'Cormorant Garamond' ? 'italic 600' : font === 'Playfair Display' ? 'italic 500' : (l.italic ? 'italic ' : '') + (l.weight || '800');
            ctx.font = `${spec} ${size}px '${font}', 'Inter', sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            let text = String(l.text || '');
            if (l.upper) text = text.toUpperCase();
            const rows = text.split('\n').slice(0, 6);
            const total = rows.reduce((a, r) => a + r.length, 0);
            let budget = tm.chars < 1 ? Math.floor(total * tm.chars) : Infinity;
            const lh = size * 1.18;
            const widths = rows.map((r) => ctx.measureText(r).width);
            const bw = Math.max(10, ...widths) + size * (l.pill ? 1.1 : 0.2);
            const bh = rows.length * lh + (l.pill ? size * 0.5 : 0);
            if (l.pill) {
                ctx.save();
                ctx.fillStyle = 'rgba(8, 10, 18, 0.62)';
                ctx.beginPath();
                if (ctx.roundRect) ctx.roundRect(-bw / 2, -bh / 2, bw, bh, Math.min(bh / 2, size * 0.7)); else ctx.rect(-bw / 2, -bh / 2, bw, bh);
                ctx.fill();
                ctx.restore();
            }
            const glow = clamp((l.glow || 0) / 100 + glowBoost, 0, 2);
            rows.forEach((row, i) => {
                let r = row;
                if (budget !== Infinity) { r = row.slice(0, Math.max(0, budget)); budget -= row.length; }
                if (!r) return;
                const y = -((rows.length - 1) * lh) / 2 + i * lh;
                if (l.stroke > 0) {
                    ctx.lineJoin = 'round';
                    ctx.lineWidth = size * l.stroke / 40;
                    ctx.strokeStyle = l.strokeColor || '#000';
                    ctx.strokeText(r, 0, y);
                }
                if (glow > 0) { ctx.shadowColor = l.glowColor || l.color || '#fff'; ctx.shadowBlur = size * 0.6 * glow; }
                ctx.fillStyle = l.color || '#fff';
                ctx.fillText(r, 0, y);
                ctx.shadowBlur = 0;
            });
            return [bw, bh];
        },

        drawImage(ctx, l, fb, glowBoost) {
            const img = images.get(l.assetId);
            const bw = fb.fw * (l.w || 0.3);
            if (!img) {
                ctx.strokeStyle = 'rgba(255,255,255,0.4)';
                ctx.setLineDash([6, 6]);
                ctx.strokeRect(-bw / 2, -bw / 2, bw, bw);
                return [bw, bw];
            }
            const bh = bw * (img.naturalHeight / Math.max(1, img.naturalWidth));
            const box = l.circle ? Math.min(bw, bh) : 0;
            const w2 = l.circle ? box : bw, h2 = l.circle ? box : bh;
            let src = img, sw = img.naturalWidth, sh = img.naturalHeight;
            if (l.circle || l.radius > 0) {
                // crop once into a cached canvas (re-made only when the crop settings change)
                const key = 'crop' + l.id;
                const k = Math.min(1, 1024 / Math.max(img.naturalWidth, img.naturalHeight));
                const cw = Math.max(1, Math.round((l.circle ? Math.min(img.naturalWidth, img.naturalHeight) : img.naturalWidth) * k));
                const ch = Math.max(1, Math.round((l.circle ? Math.min(img.naturalWidth, img.naturalHeight) : img.naturalHeight) * k));
                const o = offscreen(key, cw, ch);
                const sig = [l.assetId, l.circle, l.radius, cw, ch].join('|');
                if (o.sig !== sig) {
                    o.sig = sig;
                    const g = o.g;
                    g.setTransform(1, 0, 0, 1, 0, 0);
                    g.clearRect(0, 0, cw, ch);
                    g.save();
                    g.beginPath();
                    if (l.circle) g.arc(cw / 2, ch / 2, cw / 2, 0, Math.PI * 2);
                    else if (g.roundRect) g.roundRect(0, 0, cw, ch, Math.min(cw, ch) * l.radius / 200);
                    else g.rect(0, 0, cw, ch);
                    g.clip();
                    const s = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
                    g.drawImage(img, (cw - img.naturalWidth * s) / 2, (ch - img.naturalHeight * s) / 2, img.naturalWidth * s, img.naturalHeight * s);
                    g.restore();
                }
                src = o.c; sw = cw; sh = ch;
            }
            if (l.shadow > 0 || glowBoost > 0) {
                ctx.shadowColor = glowBoost > 0 ? 'rgba(255,255,255,0.8)' : 'rgba(0,0,0,0.6)';
                ctx.shadowBlur = Math.min(w2, h2) * (l.shadow / 100 * 0.25 + glowBoost * 0.3);
            }
            ctx.drawImage(src, 0, 0, sw, sh, -w2 / 2, -h2 / 2, w2, h2);
            ctx.shadowBlur = 0;
            return [w2, h2];
        },

        drawShape(ctx, l, fb, m, glowBoost, lv, data) {
            const bw = fb.fw * (l.w || 0.3), bh = l.shape === 'line' ? Math.max(2, l.thick) : (l.shape === 'ring' || l.shape === 'circle' || l.shape === 'spectrum-ring' ? bw : fb.fh * (l.h || 0.3));
            const thick = Math.max(1, (l.thick || 4) * m / 600);
            ctx.strokeStyle = ctx.fillStyle = l.color || '#fff';
            ctx.lineWidth = thick;
            const glow = clamp((l.glow || 0) / 100 + glowBoost, 0, 2);
            if (glow > 0) { ctx.shadowColor = l.color || '#fff'; ctx.shadowBlur = m * 0.04 * glow; }
            ctx.beginPath();
            if (l.shape === 'ring' || l.shape === 'circle') {
                ctx.arc(0, 0, bw / 2, 0, Math.PI * 2);
                if (l.shape === 'circle' || l.filled) ctx.fill(); else ctx.stroke();
            } else if (l.shape === 'rect' || l.shape === 'frame') {
                if (l.filled && l.shape === 'rect') ctx.fillRect(-bw / 2, -bh / 2, bw, bh); else ctx.strokeRect(-bw / 2, -bh / 2, bw, bh);
            } else if (l.shape === 'line') {
                ctx.lineCap = 'round';
                ctx.moveTo(-bw / 2, 0); ctx.lineTo(bw / 2, 0); ctx.stroke();
            } else if (l.shape === 'spectrum-ring') {
                // a small spectrum ring element that can sit anywhere (around a logo, in a corner…)
                const f = data && data.freq;
                const n = 72, r0 = bw * 0.36;
                ctx.lineCap = 'round';
                for (let i = 0; i < n; i++) {
                    const fi = f ? f[Math.floor((i < n / 2 ? i : n - i) / (n / 2) * f.length * 0.6)] / 255 : 0;
                    const len = bw * 0.03 + fi * bw * 0.16;
                    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
                    ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
                    ctx.lineTo(Math.cos(a) * (r0 + len), Math.sin(a) * (r0 + len));
                }
                ctx.stroke();
            }
            return [bw, Math.max(bh, 8)];
        },

        drawViz(ctx, l, fb, data, isBeat, isExport) {
            const mods = W().VIS_MODS;
            const mod = mods[l.mode];
            const bw = Math.max(40, fb.fw * (l.w || 0.5)), bh = Math.max(40, fb.fh * (l.h || 0.4));
            if (!mod || l.mode === W().APP_STATE.mode) {
                if (!isExport) { ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.setLineDash([6, 6]); ctx.strokeRect(-bw / 2, -bh / 2, bw, bh); }
                return [bw, bh];
            }
            const m = ctx.getTransform();
            const dpr = clamp(Math.hypot(m.a, m.b), 0.25, 4);
            const o = offscreen((isExport ? 'lyE' : 'lyL') + l.id, Math.max(1, Math.round(bw * dpr)), Math.max(1, Math.round(bh * dpr)));
            o.g.setTransform(1, 0, 0, 1, 0, 0);
            o.g.clearRect(0, 0, o.c.width, o.c.height);
            o.g.fillStyle = '#000';
            o.g.fillRect(0, 0, o.c.width, o.c.height);
            o.g.setTransform(dpr, 0, 0, dpr, 0, 0);
            o.g.lineWidth = 2;
            o.g.lineCap = 'round';
            const fn = (isExport && mod.renderExport) || mod.render;
            fn(W().viz, o.g, bw, bh, bw / 2, bh / 2, data, isBeat);
            ctx.drawImage(o.c, -bw / 2, -bh / 2, bw, bh);
            return [bw, bh];
        },

        drawSelection(ctx) {
            const b = this.boxes.get(this.selected);
            if (!b) return;
            ctx.save();
            ctx.translate(b.cx, b.cy);
            if (b.rot) ctx.rotate(b.rot);
            ctx.globalAlpha = 0.95;
            ctx.globalCompositeOperation = 'source-over';
            ctx.strokeStyle = '#818cf8';
            ctx.lineWidth = 1.5;
            ctx.setLineDash([5, 4]);
            ctx.strokeRect(-b.w / 2 - 4, -b.h / 2 - 4, b.w + 8, b.h + 8);
            ctx.setLineDash([]);
            ctx.fillStyle = '#818cf8';
            [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([x, y]) => ctx.fillRect(x * (b.w / 2 + 4) - 3, y * (b.h / 2 + 4) - 3, 6, 6));
            ctx.restore();
        },

        hit(x, y) {
            for (const l of this.list()) {   // top layer first
                const b = this.boxes.get(l.id);
                if (!b) continue;
                const c = Math.cos(-b.rot || 0), s = Math.sin(-b.rot || 0);
                const lx = (x - b.cx) * c - (y - b.cy) * s, ly = (x - b.cx) * s + (y - b.cy) * c;
                if (Math.abs(lx) <= b.w / 2 + 8 && Math.abs(ly) <= b.h / 2 + 8) return l;
            }
            return null;
        }
    };
    Pro.sanitizeLayers = (a) => Layers.sanitize(a);

    // ---------- Layers panel UI ----------
    const UIL = {
        isLayersTabVisible() {
            // the Layers tab is the active one (on phones the sheet may be closed so the preview is free to drag on)
            const pane = $('tab-layers');
            return !!(pane && pane.classList.contains('active'));
        },
        fontOptions() {
            const sel = $('set-overlay-font');
            const fonts = sel ? Array.from(sel.options).map((o) => o.value) : [];
            FONT_FALLBACK.forEach((f) => { if (!fonts.includes(f)) fonts.push(f); });
            return fonts;
        },
        refresh() {
            const ul = $('layer-list');
            if (!ul) return;
            const arr = Layers.list();
            $('layer-empty').hidden = arr.length > 0;
            ul.innerHTML = arr.map((l, i) => `
                <li class="layer-item${l.id === Layers.selected ? ' selected' : ''}" data-id="${esc(l.id)}">
                    <button type="button" class="ly-eye" data-act="eye" aria-pressed="${l.visible ? 'true' : 'false'}" aria-label="${l.visible ? 'Hide' : 'Show'} ${esc(l.name)}" title="Show / hide">${l.visible ? '👁' : '◌'}</button>
                    <button type="button" class="ly-name" data-act="select" aria-label="Edit ${esc(l.name)}"><span class="ly-ico" aria-hidden="true">${TYPE_ICON[l.type]}</span>${esc(l.name)}</button>
                    <button type="button" data-act="up" aria-label="Move ${esc(l.name)} up" title="Bring forward" ${i === 0 ? 'disabled' : ''}>▲</button>
                    <button type="button" data-act="down" aria-label="Move ${esc(l.name)} down" title="Send backward" ${i === arr.length - 1 ? 'disabled' : ''}>▼</button>
                    <button type="button" data-act="dup" aria-label="Duplicate ${esc(l.name)}" title="Duplicate">⧉</button>
                    <button type="button" data-act="del" class="ly-del" aria-label="Delete ${esc(l.name)}" title="Delete">✕</button>
                </li>`).join('');
            this.renderProps();
        },
        renderProps() {
            const box = $('layer-props');
            const body = $('layer-props-body');
            const l = Layers.get(Layers.selected);
            if (!box || !body) return;
            if (!l) { box.classList.add('hidden'); body.innerHTML = ''; return; }
            box.classList.remove('hidden');
            $('layer-props-title').textContent = 'Edit: ' + l.name;
            const rng = (p, label, min, max, step, unit, mul) => {
                const v = mul ? Math.round(l[p] * mul * 100) / 100 : l[p];
                return `<div class="control-row"><label for="lp-${p}">${label}</label><input type="range" id="lp-${p}" data-prop="${p}" data-mul="${mul || 1}" min="${min}" max="${max}" step="${step}" value="${v}" data-unit="${unit || ''}"><span class="slider-value"></span></div>`;
            };
            const sel = (p, label, opts) => `<div class="control-row"><label for="lp-${p}">${label}</label><select id="lp-${p}" data-prop="${p}">${Object.keys(opts).map((k) => `<option value="${esc(k)}"${String(l[p]) === String(k) ? ' selected' : ''}>${esc(opts[k])}</option>`).join('')}</select></div>`;
            const chk = (p, label) => `<div class="control-row toggle-row"><label for="lp-${p}">${label}</label><label class="toggle-switch"><input type="checkbox" id="lp-${p}" data-prop="${p}"${l[p] ? ' checked' : ''}><span class="toggle-slider"></span></label></div>`;
            const col = (p, label) => `<div class="control-row"><label for="lp-${p}">${label}</label><input type="color" id="lp-${p}" data-prop="${p}" value="${/^#[0-9a-f]{6}$/i.test(l[p]) ? l[p] : '#ffffff'}"></div>`;
            const txt = (p, label, max) => `<div class="control-row"><label for="lp-${p}">${label}</label><input type="text" class="text-input" id="lp-${p}" data-prop="${p}" maxlength="${max}" value="${esc(l[p])}"></div>`;
            let h = txt('name', 'Layer name', 40);
            if (l.type === 'text') {
                h += `<div class="control-row control-col"><label for="lp-text">Text (Enter = new line)</label><textarea id="lp-text" data-prop="text" class="lyrics-textarea" rows="2" maxlength="200">${esc(l.text)}</textarea></div>`;
                const fonts = {}; this.fontOptions().forEach((f) => { fonts[f] = f; });
                h += sel('font', 'Font', fonts) + rng('size', 'Text size', 1, 30, 0.5, '') + col('color', 'Color') + sel('weight', 'Weight', { 400: 'Regular', 600: 'Semi-bold', 800: 'Bold', 900: 'Black' })
                    + chk('italic', 'Italic') + chk('upper', 'ALL CAPS') + rng('glow', 'Glow', 0, 100, 1, '%') + col('glowColor', 'Glow color')
                    + rng('stroke', 'Outline', 0, 10, 0.5, '') + col('strokeColor', 'Outline color') + chk('pill', 'Dark pill background');
            } else if (l.type === 'image') {
                h += `<div class="control-row"><span class="setting-hint" style="margin:0">${images.has(l.assetId) ? 'Image loaded' : 'No image yet'}</span><button type="button" data-act="pick-image">Choose image…</button></div>`;
                h += rng('w', 'Width', 2, 120, 1, '%', 100) + rng('radius', 'Rounded corners', 0, 100, 1, '%') + chk('circle', 'Circle crop') + rng('shadow', 'Shadow', 0, 100, 1, '%') + rng('spin', 'Spin', -180, 180, 1, '°/s');
            } else if (l.type === 'shape') {
                h += sel('shape', 'Shape', { ring: 'Ring', circle: 'Circle', rect: 'Rectangle', frame: 'Frame', line: 'Line', 'spectrum-ring': 'Spectrum ring (reacts to music)' })
                    + col('color', 'Color') + rng('w', 'Width', 1, 120, 1, '%', 100) + rng('h', 'Height', 1, 120, 1, '%', 100) + rng('thick', 'Line thickness', 1, 40, 1, '') + chk('filled', 'Filled') + rng('glow', 'Glow', 0, 100, 1, '%');
            } else if (l.type === 'viz') {
                const modes = {}; Object.keys(W().VIS_MODS).forEach((k) => { modes[k] = (W().VIS_MODS[k].icon ? W().VIS_MODS[k].icon + ' ' : '') + W().VIS_MODS[k].name + (Number(k) === W().APP_STATE.mode ? ' (main visualizer, pick another)' : ''); });
                h += sel('mode', 'Visualizer', modes) + rng('w', 'Box width', 5, 100, 1, '%', 100) + rng('h', 'Box height', 5, 100, 1, '%', 100);
            }
            h += '<h3 style="margin-top:14px">Position &amp; look</h3>'
                + rng('x', 'Position ← →', -20, 120, 0.5, '%', 100) + rng('y', 'Position ↑ ↓', -20, 120, 0.5, '%', 100)
                + rng('scale', 'Scale', 5, 400, 1, '%', 100) + rng('rot', 'Rotation', -180, 180, 1, '°') + rng('opacity', 'Opacity', 0, 100, 1, '%', 100)
                + sel('blend', 'Blend mode', BLENDS);
            h += '<h3 style="margin-top:14px">React to the music</h3>'
                + sel('react', 'Reacts to', { none: 'Nothing (static)', beat: 'Beat hits', bass: 'Bass', mid: 'Mids / vocals', treble: 'Highs', volume: 'Overall loudness' })
                + sel('reactTo', 'Effect', { scale: 'Pulse size', opacity: 'Flash opacity', glow: 'Glow', shake: 'Shake', rotate: 'Wobble' })
                + rng('reactAmt', 'Strength', 0, 150, 1, '%');
            h += '<h3 style="margin-top:14px">Timing</h3>'
                + `<div class="control-row"><label for="lp-tIn">Appears at (s)</label><input type="number" class="text-input num-input" id="lp-tIn" data-prop="tIn" min="0" step="0.1" value="${l.tIn}"><button type="button" data-act="tin-now" title="Use the current song time">Now</button></div>`
                + `<div class="control-row"><label for="lp-tOut">Disappears at (s, 0 = end)</label><input type="number" class="text-input num-input" id="lp-tOut" data-prop="tOut" min="0" step="0.1" value="${l.tOut}"><button type="button" data-act="tout-now" title="Use the current song time">Now</button></div>`
                + sel('anim', 'In / out animation', l.type === 'text' ? { none: 'None', fade: 'Fade', slide: 'Slide up', pop: 'Pop', type: 'Typewriter' } : { none: 'None', fade: 'Fade', slide: 'Slide up', pop: 'Pop' })
                + rng('animDur', 'Animation length', 0.1, 3, 0.1, 's');
            body.innerHTML = h;
            body.querySelectorAll('input[type="range"]').forEach((el) => { this.label(el); try { W().UI.syncRangeTrack(el); } catch (e) {} });
        },
        label(el) {
            const lab = el.parentElement.querySelector('.slider-value');
            if (!lab) return;
            const v = parseFloat(el.value);
            lab.textContent = (Number.isInteger(v) ? v : v.toFixed(1)) + (el.dataset.unit || '');
        },
        bind() {
            const tab = $('tab-layers');
            if (!tab) return;
            tab.querySelectorAll('[data-add-layer]').forEach((b) => b.addEventListener('click', () => {
                const type = b.dataset.addLayer;
                if (type === 'image') { this._pendingImage = null; $('layer-img-input').click(); return; }
                Layers.add(type);
            }));
            $('layer-img-input').addEventListener('change', async (e) => {
                const f = e.target.files && e.target.files[0];
                e.target.value = '';
                if (!f) return;
                if (!/^image\//.test(f.type)) { toast('Please choose an image file', 'warning'); return; }
                const id = 'img_' + uid();
                if (!await Layers.imageFromBlob(id, f)) { toast("This image can't be opened here. Try a PNG, JPG or WebP.", 'error'); return; }
                DB.put('assets', { id, blob: f, name: f.name, type: f.type }).catch(() => toast('Could not keep the image after a reload (browser storage is full or blocked)', 'warning'));
                const target = this._pendingImage && Layers.get(this._pendingImage);
                if (target) { target.assetId = id; persistSoon(); this.renderProps(); }
                else Layers.add('image', { assetId: id, name: f.name.replace(/\.[^.]+$/, '').slice(0, 24) || 'Image' });
                this._pendingImage = null;
            });
            $('layer-list').addEventListener('click', (e) => {
                const b = e.target.closest('button');
                const li = e.target.closest('li');
                if (!b || !li) return;
                const id = li.dataset.id;
                const act = b.dataset.act;
                if (act === 'select') { Layers.selected = Layers.selected === id ? null : id; this.refresh(); }
                else if (act === 'eye') { const l = Layers.get(id); if (l) { l.visible = !l.visible; persistSoon(); this.refresh(); } }
                else if (act === 'up') Layers.move(id, -1);
                else if (act === 'down') Layers.move(id, 1);
                else if (act === 'dup') Layers.duplicate(id);
                else if (act === 'del') Layers.remove(id);
            });
            const body = $('layer-props-body');
            const onEdit = (e) => {
                const el = e.target;
                const p = el.dataset && el.dataset.prop;
                const l = Layers.get(Layers.selected);
                if (!p || !l) return;
                let v;
                if (el.type === 'checkbox') v = el.checked;
                else if (el.type === 'range' || el.type === 'number') v = (parseFloat(el.value) || 0) / (parseFloat(el.dataset.mul) || 1);
                else v = el.value;
                if (p === 'mode') v = parseInt(v, 10);
                if (p === 'mode' && W().VIS_MODS[v]) l.name = l.name.startsWith('Visualizer') ? 'Visualizer: ' + W().VIS_MODS[v].name : l.name;
                l[p] = v;
                l.preset = false;   // edited: it is your layer now, and stays when you try other presets
                if (el.type === 'range') { this.label(el); try { W().UI.syncRangeTrack(el); } catch (er) {} }
                if (p === 'name') { const n = document.querySelector(`#layer-list li[data-id="${l.id}"] .ly-name`); if (n) n.lastChild.textContent = v; $('layer-props-title').textContent = 'Edit: ' + v; }
                if (p === 'mode' || p === 'shape') this.renderProps();
                persistSoon();
            };
            body.addEventListener('input', onEdit);
            body.addEventListener('change', onEdit);
            body.addEventListener('click', (e) => {
                const b = e.target.closest('button');
                const l = Layers.get(Layers.selected);
                if (!b || !l) return;
                if (b.dataset.act === 'pick-image') { this._pendingImage = l.id; $('layer-img-input').click(); }
                if (b.dataset.act === 'tin-now' || b.dataset.act === 'tout-now') {
                    const t = Math.round(songTime() * 10) / 10;
                    const key = b.dataset.act === 'tin-now' ? 'tIn' : 'tOut';
                    l[key] = t;
                    const inp = $('lp-' + key);
                    if (inp) inp.value = t;
                    persistSoon();
                }
            });
            this.bindCanvasDrag();
        },
        // Drag the selected (or clicked) layer on the preview; mouse wheel / pinch resizes it
        bindCanvasDrag() {
            const c = $('viz-canvas');
            if (!c) return;
            let drag = null;
            const toLocal = (e) => {
                const r = c.getBoundingClientRect();
                const v = W().viz;
                return { x: (e.clientX - r.left) * (v.width / r.width), y: (e.clientY - r.top) * (v.height / r.height) };
            };
            c.addEventListener('pointerdown', (e) => {
                if (!this.isLayersTabVisible() || !Layers.list().length) return;
                const p = toLocal(e);
                const hit = Layers.hit(p.x, p.y);
                if (!hit) return;
                if (Layers.selected !== hit.id) { Layers.selected = hit.id; this.refresh(); }
                const v = W().viz;
                const fb = v.getActiveFrameBounds(v.width, v.height, false);
                drag = { id: hit.id, sx: p.x, sy: p.y, ox: hit.x, oy: hit.y, fw: fb.fw, fh: fb.fh };
                try { c.setPointerCapture(e.pointerId); } catch (er) {}
                e.preventDefault();
            });
            c.addEventListener('pointermove', (e) => {
                if (!drag) return;
                const l = Layers.get(drag.id);
                if (!l) return;
                const p = toLocal(e);
                l.x = clamp(drag.ox + (p.x - drag.sx) / drag.fw, -0.2, 1.2);
                l.y = clamp(drag.oy + (p.y - drag.sy) / drag.fh, -0.2, 1.2);
                l.preset = false;
                ['x', 'y'].forEach((k) => { const el = $('lp-' + k); if (el) { el.value = Math.round(l[k] * 1000) / 10; this.label(el); try { W().UI.syncRangeTrack(el); } catch (er) {} } });
            });
            const end = () => { if (drag) { drag = null; persistSoon(); } };
            c.addEventListener('pointerup', end);
            c.addEventListener('pointercancel', end);
            c.addEventListener('wheel', (e) => {
                if (!this.isLayersTabVisible()) return;
                const l = Layers.get(Layers.selected);
                if (!l) return;
                e.preventDefault();
                l.scale = clamp(l.scale * (e.deltaY < 0 ? 1.06 : 1 / 1.06), 0.05, 4);
                const el = $('lp-scale');
                if (el) { el.value = Math.round(l.scale * 100); this.label(el); try { W().UI.syncRangeTrack(el); } catch (er) {} }
                persistSoon();
            }, { passive: false });
        }
    };

    // =====================================================================
    // GENERIC CONFIG CONTROLS (data-cfg)
    // =====================================================================
    const Controls = {
        bind() {
            document.querySelectorAll('[data-cfg]').forEach((el) => {
                const key = el.dataset.cfg;
                const handler = () => {
                    const C = W().CONFIG;
                    let v = el.type === 'checkbox' ? el.checked : el.value;
                    if (typeof W().DEFAULT_CONFIG[key] === 'number') v = parseFloat(v) || 0;
                    C[key] = v;
                    persistSoon();
                };
                el.addEventListener('input', handler);
                el.addEventListener('change', handler);
            });
            const reset = $('btn-vz-reset');
            if (reset) reset.addEventListener('click', () => {
                Object.assign(W().CONFIG, VZ_DEFAULTS);
                this.sync();
                persistSoon();
                toast('Visualizer Pro reset', 'info');
            });
        },
        sync() {
            const C = W().CONFIG;
            document.querySelectorAll('[data-cfg]').forEach((el) => {
                const v = C[el.dataset.cfg];
                if (v === undefined) return;
                if (el.type === 'checkbox') el.checked = !!v; else el.value = v;
                if (el.type === 'range') { try { W().UI.syncRangeTrack(el); } catch (e) {} }
            });
            try { W().UI.updateSliderLabels(); } catch (e) {}
        }
    };
    Pro.syncControls = () => { if (W()) { Controls.sync(); UIL.refresh(); Layers.loadImages(); } };
    Pro.onConfigApplied = () => { if (W() && W().viz) W().viz.resize(); };

    // =====================================================================
    // SHORT SHARE LINKS
    // =====================================================================
    const b64url = (bytes) => {
        let s = '';
        for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
        return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    };
    const unb64url = (str) => {
        const s = atob(str.replace(/-/g, '+').replace(/_/g, '/'));
        const out = new Uint8Array(s.length);
        for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
        return out;
    };
    async function pipeBytes(bytes, stream) {
        const resp = new Response(new Blob([bytes]).stream().pipeThrough(stream));
        return new Uint8Array(await resp.arrayBuffer());
    }
    // When the look started from a template, the link names the template and carries only what differs from it
    function templateBase() {
        const id = W().APP_STATE.activeTemplateId;
        const t = W().findLook(id);
        return t ? { id, settings: t.settings } : null;
    }
    function lookDiff() {
        const C = W().CONFIG;
        const tb = templateBase();
        const D = Object.assign({}, W().DEFAULT_CONFIG, tb ? tb.settings : {});
        const out = {};
        if (tb) out.tpl = tb.id;
        Object.keys(C).forEach((k) => {
            if (k === 'layers') return;
            if (JSON.stringify(C[k]) !== JSON.stringify(D[k])) out[k] = C[k];
        });
        // image layers need the picture itself, which never leaves this device
        // layers are sent without their default values (filled back in when the link is opened)
        const ly = (C.layers || []).filter((l) => l.type !== 'image').map((l) => {
            const d = Object.assign({}, LAYER_DEFAULTS.common, LAYER_DEFAULTS[l.type]);
            const o = { type: l.type };
            Object.keys(d).forEach((k) => {
                let v = l[k];
                if (typeof v === 'number') v = Math.round(v * 1000) / 1000;
                if (v !== undefined && JSON.stringify(v) !== JSON.stringify(d[k])) o[k] = v;
            });
            return o;
        });
        if (ly.length) out.layers = ly;
        out.mode = W().APP_STATE.mode;
        if ((W().APP_STATE.playbackSpeed || 1) !== 1) out.playbackSpeed = W().APP_STATE.playbackSpeed;
        return out;
    }
    Pro.makeShortLink = async function () {
        const base = 'https://waveforgestudio.in/visualizer.html';
        const json = JSON.stringify(lookDiff());
        const raw = new TextEncoder().encode(json);
        if (window.CompressionStream) {
            try {
                const z = await pipeBytes(raw, new CompressionStream('deflate-raw'));
                return base + '#s=' + b64url(z);
            } catch (e) {}
        }
        return base + '#j=' + b64url(raw);
    };
    async function readShortLink() {
        const h = location.hash || '';
        if (!/^#[sj]=/.test(h)) return;
        // The link is applied once: keeping it in the address bar would undo later edits on every reload
        try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
        try {
            let bytes = unb64url(h.slice(3));
            if (h[1] === 's') {
                if (!window.DecompressionStream) throw new Error('old browser');
                bytes = await pipeBytes(bytes, new DecompressionStream('deflate-raw'));
            }
            let obj = JSON.parse(new TextDecoder().decode(bytes));
            const t = W().findLook(obj.tpl);
            if (t) obj = Object.assign({}, t.settings, obj);
            W().UI.applyPresetObject(obj, { fromDefaults: true });
            toast('🔗 Shared look loaded. Add your song to start', 'success');
        } catch (e) {
            toast("That share link couldn't be read, so your last look is kept", 'warning');
        }
    }

    // =====================================================================
    // MY PROJECTS
    // =====================================================================
    const Projects = {
        current: null,
        status(msg) { const p = $('proj-status'); if (p) p.textContent = msg || ''; },
        thumb() {
            try {
                const src = $('viz-canvas');
                const c = document.createElement('canvas');
                const r = src.width / Math.max(1, src.height);
                c.width = 192; c.height = Math.round(192 / r);
                if (c.height > 192) { c.height = 192; c.width = Math.round(192 * r); }
                c.getContext('2d').drawImage(src, 0, 0, c.width, c.height);
                return c.toDataURL('image/jpeg', 0.72);
            } catch (e) { return ''; }
        },
        async save(asNew) {
            const st = W().APP_STATE;
            const nameEl = $('proj-name');
            let name = (nameEl && nameEl.value.trim()) || st.audioName || (W().CONFIG.overlayTitle || '').trim() || 'Untitled project';
            name = name.slice(0, 60);
            const withSong = !$('proj-with-song') || $('proj-with-song').checked;
            const L = window.WaveForgeLyrics;
            const layerAssets = {};
            const C = W().CONFIG;
            for (const l of C.layers || []) {
                if (l.type === 'image' && l.assetId && !layerAssets[l.assetId]) {
                    try { const rec = await DB.get('assets', l.assetId); if (rec && rec.blob) layerAssets[l.assetId] = rec.blob; } catch (e) {}
                }
            }
            const id = (!asNew && this.current) ? this.current : 'p_' + Date.now().toString(36) + uid();
            const prev = (!asNew && this.current) ? await DB.get('projects', id).catch(() => null) : null;
            const rec = {
                id, name, v: 1,
                created: prev ? prev.created : Date.now(),
                updated: Date.now(),
                thumb: this.thumb(),
                config: JSON.parse(JSON.stringify(C)),
                mode: st.mode,
                speed: st.playbackSpeed || 1,
                lookId: st.activeTemplateId,
                lookBase: st.lookBase,
                touched: [...st.touched],
                hadSong: st.audioName && st.audioName !== 'Demo Track' ? st.audioName : null,
                lyrics: L ? L.lines.map((l) => ({ start: l.start, end: l.end, text: l.text, words: l.words })) : [],
                audio: (withSong && st.audioFile) ? { blob: st.audioFile, name: st.audioFile.name, type: st.audioFile.type } : (st.audioName === 'Demo Track' ? { demo: true } : null),
                bg: st.bgFile ? { blob: st.bgFile, name: st.bgFile.name, type: st.bgFile.type } : null,
                logo: st.logoFile ? { blob: st.logoFile, name: st.logoFile.name, type: st.logoFile.type } : null,
                layerAssets
            };
            try {
                await DB.put('projects', rec);
                this.current = id;
                if (nameEl) nameEl.value = name;
                if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
                toast(`💾 Saved "${name}" in this browser`, 'success');
                this.refresh();
            } catch (e) {
                toast('Could not save: browser storage is full or blocked. Try without the song file.', 'error');
            }
        },
        async open(id) {
            const rec = await DB.get('projects', id).catch(() => null);
            if (!rec) { toast('Project not found', 'error'); return; }
            const UI = W().UI, st = W().APP_STATE;
            // assets for image layers first, so they show at once
            for (const [aid, blob] of Object.entries(rec.layerAssets || {})) {
                try { await DB.put('assets', { id: aid, blob }); await Layers.imageFromBlob(aid, blob); } catch (e) {}
            }
            if (W().Exporter.busy()) { toast('Wait until the video is rendered, or cancel it first', 'warning'); return; }
            const preset = Object.assign({}, rec.config, { mode: rec.mode, playbackSpeed: rec.speed, lookId: rec.lookId, lookBase: rec.lookBase, touched: rec.touched });
            st.audioName = null;   // these lyrics belong to this project's song
            UI.applyPresetObject(preset, { fromDefaults: true });
            const L = window.WaveForgeLyrics;
            if (L) {
                L.setLines(rec.lyrics || []);
                const ta = $('set-lyrics-text');
                if (ta) ta.value = L.toLrcString();
                const ls = $('lyrics-status');
                if (ls) ls.textContent = L.lines.length ? `${L.lines.length} lyric lines active` : 'No lyrics loaded';
            }
            const clr = $('btn-clear-branding');
            if ((st.bgImg || st.bgVideo || st.logoImg) && clr) clr.click();
            const asFile = (o) => new File([o.blob], o.name || 'file', { type: o.type || o.blob.type || '' });
            if (rec.bg && rec.bg.blob) {
                const f = asFile(rec.bg);
                if (/^video\//.test(f.type) || /\.(mp4|webm|mov)$/i.test(f.name)) UI._loadCustomVideo(f); else UI._loadCustomImage(f, 'bg');
            }
            if (rec.logo && rec.logo.blob) UI._loadCustomImage(asFile(rec.logo), 'logo');
            // the project's settings are used exactly as they were saved: the AI does not re-tune them
            st.skipDirectorOnce = Boolean(rec.audio && (rec.audio.blob || rec.audio.demo));
            if (rec.audio && rec.audio.blob) UI.handleFile(asFile(rec.audio));
            else if (rec.audio && rec.audio.demo) UI.loadDemoTrack();
            this.current = id;
            const nameEl = $('proj-name');
            if (nameEl) nameEl.value = rec.name;
            Layers.selected = null;
            UIL.refresh();
            this.refresh();
            toast(`📂 Opened "${rec.name}"${!rec.audio && rec.hadSong ? `. Add the song again to play it (${rec.hadSong})` : ''}`, 'success');
        },
        async remove(id) {
            const rec = await DB.get('projects', id).catch(() => null);
            if (!rec) return;
            if (!confirm(`Delete the project "${rec.name}" from this browser?`)) return;
            await DB.del('projects', id).catch(() => {});
            if (this.current === id) this.current = null;
            this.refresh();
        },
        async refresh() {
            const ul = $('proj-list');
            if (!ul) return;
            let all = [];
            try { all = await DB.all('projects'); } catch (e) { this.status('Projects need browser storage, which is blocked here (private mode?)'); return; }
            all.sort((a, b) => b.updated - a.updated);
            const size = (r) => [r.audio, r.bg, r.logo].reduce((a, o) => a + (o && o.blob ? o.blob.size : 0), 0) + Object.values(r.layerAssets || {}).reduce((a, b) => a + (b.size || 0), 0);
            const fmt = (n) => n > 1048576 ? (n / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1024)) + ' KB';
            ul.innerHTML = all.length ? all.map((r) => `
                <li class="proj-item${r.id === this.current ? ' current' : ''}" data-id="${esc(r.id)}">
                    ${r.thumb ? `<img src="${esc(r.thumb)}" alt="" width="64" height="40" loading="lazy">` : '<span class="proj-noimg" aria-hidden="true">♪</span>'}
                    <span class="proj-meta"><strong>${esc(r.name)}</strong><small>${new Date(r.updated).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })} · ${fmt(size(r) + 2048)}${r.audio && r.audio.blob ? ' · with song' : ''}</small></span>
                    <button type="button" data-act="open" aria-label="Open ${esc(r.name)}">Open</button>
                    <button type="button" data-act="del" class="ly-del" aria-label="Delete ${esc(r.name)}" title="Delete">✕</button>
                </li>`).join('') : '';
            let usage = '';
            if (navigator.storage && navigator.storage.estimate) {
                try { const e = await navigator.storage.estimate(); if (e && e.usage) usage = ` Using ${fmt(e.usage)} of browser storage.`; } catch (er) {}
            }
            this.status(all.length ? `${all.length} saved project${all.length > 1 ? 's' : ''}.${usage}` : 'No saved projects yet.');
            const save = $('btn-proj-save');
            if (save) save.textContent = this.current ? '💾 Save changes' : '💾 Save Project';
        },
        bind() {
            const s = $('btn-proj-save');
            if (s) s.addEventListener('click', () => this.save(false));
            const n = $('btn-proj-new');
            if (n) {
                n.textContent = '＋ Save as new';
                n.addEventListener('click', () => this.save(true));
            }
            const ul = $('proj-list');
            if (ul) ul.addEventListener('click', (e) => {
                const b = e.target.closest('button');
                const li = e.target.closest('li');
                if (!b || !li) return;
                if (b.dataset.act === 'open') this.open(li.dataset.id);
                if (b.dataset.act === 'del') this.remove(li.dataset.id);
            });
            this.refresh();
        }
    };

    // =====================================================================
    // LYRIC TIMING EDITOR (+ Tap Sync, .LRC / .SRT download)
    // =====================================================================
    // Song time on the lyrics' own clock (the "Timing Offset" slider shifts when lines are shown)
    const lyricNow = () => Math.max(0, songTime() - (Number(W().CONFIG.lyricOffset) || 0));

    const LyricEditor = {
        open: false,
        tap: -1,
        build() {
            const m = document.createElement('div');
            m.id = 'lyric-editor-modal';
            m.className = 'modal-overlay';
            m.setAttribute('role', 'dialog');
            m.setAttribute('aria-modal', 'true');
            m.setAttribute('aria-labelledby', 'le-title');
            m.innerHTML = `
                <div class="modal interactive le-modal">
                    <div class="sheet-handle" aria-hidden="true"></div>
                    <div class="modal-header">
                        <div><span class="modal-eyebrow">LYRICS</span><h2 id="le-title">Timing Editor</h2></div>
                        <button type="button" class="close-icon-btn" id="le-close" aria-label="Close timing editor">✕</button>
                    </div>
                    <div class="le-tools">
                        <button type="button" id="le-tap" class="btn-studio-primary">👆 Tap Sync</button>
                        <button type="button" id="le-shift-m" title="Move every line 0.1 s earlier">All −0.1s</button>
                        <button type="button" id="le-shift-p" title="Move every line 0.1 s later">All +0.1s</button>
                        <button type="button" id="le-add">＋ Line</button>
                    </div>
                    <p class="setting-hint" id="le-hint">Click ▶ to hear a line, ⏱ to set its start to the current song time, or use Tap Sync: play the song and tap the big button (or press Enter) as each line starts.</p>
                    <div class="le-tapbar hidden" id="le-tapbar">
                        <button type="button" id="le-tap-hit" class="le-tap-hit">TAP at the start of: <strong id="le-tap-next"></strong></button>
                        <button type="button" id="le-tap-stop">Done</button>
                    </div>
                    <ol class="le-list" id="le-list"></ol>
                </div>`;
            document.body.appendChild(m);
            if (W().UI.watchDialog) W().UI.watchDialog(m);
            m.addEventListener('click', (e) => { if (e.target === m) this.close(); });
            $('le-close').addEventListener('click', () => this.close());
            $('le-shift-m').addEventListener('click', () => { window.WaveForgeLyrics.shiftAll(-0.1); this.commit(); });
            $('le-shift-p').addEventListener('click', () => { window.WaveForgeLyrics.shiftAll(0.1); this.commit(); });
            $('le-add').addEventListener('click', () => {
                const L = window.WaveForgeLyrics;
                const last = L.lines[L.lines.length - 1];
                const t = last ? last.end + 0.2 : lyricNow();
                L.setLines(L.lines.concat([{ start: t, end: t + 3, text: 'New line' }]));
                this.commit();
            });
            $('le-tap').addEventListener('click', () => this.startTap());
            $('le-tap-stop').addEventListener('click', () => this.stopTap());
            $('le-tap-hit').addEventListener('click', () => this.tapNow());
            document.addEventListener('keydown', (e) => {
                if (!this.open) return;
                if (e.key === 'Escape') { e.stopPropagation(); this.close(); }
                if (e.key === 'Enter' && this.tap >= 0 && !/INPUT|TEXTAREA/.test(e.target.tagName)) { e.preventDefault(); this.tapNow(); }
            }, true);
            const list = $('le-list');
            list.addEventListener('click', (e) => {
                const b = e.target.closest('button');
                const li = e.target.closest('li');
                if (!b || !li) return;
                const i = parseInt(li.dataset.i, 10);
                const L = window.WaveForgeLyrics;
                const a = W().audio;
                const line = L.lines[i];
                if (!line) return;
                if (b.dataset.act === 'play' && a && a.audioElement) {
                    a.audioElement.currentTime = Math.max(0, line.start + (Number(W().CONFIG.lyricOffset) || 0) - 0.3);
                    if (!W().APP_STATE.isPlaying) a.togglePlay();
                } else if (b.dataset.act === 'now') { L.setLineStart(i, lyricNow()); this.commit(); }
                else if (b.dataset.act === 'm') { L.setLineStart(i, line.start - 0.1); this.commit(); }
                else if (b.dataset.act === 'p') { L.setLineStart(i, line.start + 0.1); this.commit(); }
                else if (b.dataset.act === 'del') { L.setLines(L.lines.filter((_, k) => k !== i)); this.commit(); }
            });
            list.addEventListener('change', (e) => {
                const li = e.target.closest('li');
                if (!li) return;
                const i = parseInt(li.dataset.i, 10);
                const L = window.WaveForgeLyrics;
                const line = L.lines[i];
                if (!line) return;
                if (e.target.dataset.f === 'time') {
                    const mm = String(e.target.value).trim().match(/^(\d+):(\d{1,2}(?:\.\d+)?)$/) || String(e.target.value).trim().match(/^()(\d+(?:\.\d+)?)$/);
                    if (mm) L.setLineStart(i, (parseInt(mm[1] || '0', 10) * 60) + parseFloat(mm[2]));
                } else if (e.target.dataset.f === 'text') {
                    const t = e.target.value.trim();
                    if (t && t !== line.text) { line.text = t; line.words = undefined; line._est = null; }
                }
                this.commit();
            });
        },
        commit() {
            const L = window.WaveForgeLyrics;
            const ta = $('set-lyrics-text');
            if (ta) ta.value = L.toLrcString();
            const ls = $('lyrics-status');
            if (ls) ls.textContent = L.lines.length ? `${L.lines.length} lyric lines active${L.hasWordTiming ? ' (word timing kept)' : ''}` : 'No lyrics loaded';
            this.render();
        },
        render() {
            const L = window.WaveForgeLyrics;
            const list = $('le-list');
            if (!list) return;
            // Same number of lines: update the rows in place. Rebuilding them swallowed the click on a
            // row's button right after typing in one of its fields.
            const rows = list.querySelectorAll('li[data-i]');
            if (L.lines.length && rows.length === L.lines.length) {
                L.lines.forEach((l, i) => {
                    const t = rows[i].querySelector('.le-time'), x = rows[i].querySelector('.le-text');
                    if (t !== document.activeElement) t.value = L.formatLrcTime(l.start);
                    if (x !== document.activeElement) x.value = l.text;
                });
                this.highlight(true);
                return;
            }
            list.innerHTML = L.lines.length ? L.lines.map((l, i) => `
                <li data-i="${i}">
                    <button type="button" data-act="play" aria-label="Play from line ${i + 1}" title="Play from here">▶</button>
                    <input type="text" class="text-input le-time" data-f="time" value="${L.formatLrcTime(l.start)}" aria-label="Start time of line ${i + 1}">
                    <input type="text" class="text-input le-text" data-f="text" value="${esc(l.text)}" aria-label="Text of line ${i + 1}">
                    <button type="button" data-act="m" aria-label="Line ${i + 1} 0.1 seconds earlier" title="0.1 s earlier">−</button>
                    <button type="button" data-act="p" aria-label="Line ${i + 1} 0.1 seconds later" title="0.1 s later">+</button>
                    <button type="button" data-act="now" aria-label="Set line ${i + 1} to the current time" title="Start at the current song time">⏱</button>
                    <button type="button" data-act="del" class="ly-del" aria-label="Delete line ${i + 1}" title="Delete line">✕</button>
                </li>`).join('') : '<li class="le-empty">No lyrics yet. Paste lyrics in the Lyrics tab, import an .LRC / .SRT file or use Auto-Lyrics (AI).</li>';
            this.highlight(true);
        },
        highlight(force) {
            if (!this.open) return;
            const L = window.WaveForgeLyrics;
            const t = lyricNow();
            const idx = L.getActiveIndex(t);
            if (idx === this._hl && !force) return;
            this._hl = idx;
            const list = $('le-list');
            list.querySelectorAll('li.active').forEach((x) => x.classList.remove('active'));
            const li = list.querySelector(`li[data-i="${idx}"]`);
            if (li) { li.classList.add('active'); if (W().APP_STATE.isPlaying && this.tap < 0) li.scrollIntoView({ block: 'nearest' }); }
        },
        show() {
            if (!$('lyric-editor-modal')) this.build();
            this.open = true;
            this.render();
            $('lyric-editor-modal').classList.add('open');
            clearInterval(this._iv);
            this._iv = setInterval(() => this.highlight(), 200);
        },
        close() {
            this.stopTap();
            this.open = false;
            clearInterval(this._iv);
            const m = $('lyric-editor-modal');
            if (m) m.classList.remove('open');
        },
        startTap() {
            const L = window.WaveForgeLyrics;
            if (!L.lines.length) { toast('Add lyrics first (paste them in the Lyrics tab)', 'warning'); return; }
            const a = W().audio;
            if (!a || !a.hasAudio || !a.hasAudio()) { toast('Load your song first', 'warning'); return; }
            this.tap = 0;
            $('le-tapbar').classList.remove('hidden');
            $('le-tap-next').textContent = L.lines[0].text;
            if (!W().APP_STATE.isPlaying) a.togglePlay();
            $('le-tap-hit').focus();
        },
        tapNow() {
            const L = window.WaveForgeLyrics;
            if (this.tap < 0 || this.tap >= L.lines.length) return;
            // the line starts now (its words move with it); the lines still to come move along, spaced like before
            L.tapLine(this.tap, lyricNow());
            this.tap++;
            if (this.tap >= L.lines.length) { this.stopTap(); toast('✅ All lines synced', 'success'); }
            else $('le-tap-next').textContent = L.lines[this.tap].text;
            this.commit();
        },
        stopTap() {
            this.tap = -1;
            const b = $('le-tapbar');
            if (b) b.classList.add('hidden');
        }
    };

    function download(name, text) {
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob([text], { type: 'text/plain' }));
        a.download = name;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    }
    function toSrt(lines) {
        const ts = (s) => {
            const ms = Math.max(0, Math.round(s * 1000));
            const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, sec = Math.floor(ms / 1000) % 60, r = ms % 1000;
            return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')},${String(r).padStart(3, '0')}`;
        };
        return lines.map((l, i) => `${i + 1}\n${ts(l.start)} --> ${ts(l.end)}\n${l.text}\n`).join('\n');
    }
    function bindLyricExtras() {
        const ed = $('btn-lyric-editor');
        if (ed) ed.addEventListener('click', () => LyricEditor.show());
        const base = () => ((W().APP_STATE.audioName || W().CONFIG.overlayTitle || 'lyrics') + '').replace(/[^\w\- ]+/g, '').trim() || 'lyrics';
        const lrc = $('btn-download-lrc');
        if (lrc) lrc.addEventListener('click', () => {
            const L = window.WaveForgeLyrics;
            if (!L.lines.length) { toast('No lyrics to download yet', 'warning'); return; }
            download(base() + '.lrc', L.toLrcString(undefined, L.hasWordTiming) + '\n');
        });
        const srt = $('btn-download-srt');
        if (srt) srt.addEventListener('click', () => {
            const L = window.WaveForgeLyrics;
            if (!L.lines.length) { toast('No lyrics to download yet', 'warning'); return; }
            download(base() + '.srt', toSrt(L.lines));
        });
    }

    // =====================================================================
    // INIT
    // =====================================================================
    document.addEventListener('DOMContentLoaded', () => {
        if (!W()) return;
        try {
            const C = W().CONFIG;
            C.layers = Layers.sanitize(C.layers);
            Controls.bind();
            Controls.sync();
            UIL.bind();
            UIL.refresh();
            Layers.cleanAssets().then(() => Layers.loadImages());
            Projects.bind();
            bindLyricExtras();
            Layout.init();
            readShortLink();
            // refresh layer selection outline / list when switching tabs
            document.querySelectorAll('.settings-tab').forEach((b) => b.addEventListener('click', () => {
                if (b.dataset.tab === 'tab-system') Projects.refresh();
            }));
            // What's new (v12.9) buttons jump straight to the right tab
            document.querySelectorAll('[data-wn-tab]').forEach((b) => b.addEventListener('click', () => {
                const m = $('whatsnew-modal');
                if (m) m.classList.remove('open');
                W().UI.toggleSettings(true);
                const tab = document.querySelector(`.settings-tab[data-tab="${b.dataset.wnTab}"]`);
                if (tab) tab.click();
                let target = b.dataset.wnTarget && $(b.dataset.wnTarget);
                if (target && target.closest('.control-row')) target = target.closest('.control-row');
                if (target) setTimeout(() => { target.scrollIntoView({ block: 'start', behavior: 'smooth' }); target.classList.add('wn-highlight'); setTimeout(() => target.classList.remove('wn-highlight'), 2600); }, 300);
            }));
            document.querySelectorAll('[data-wn-mode]').forEach((b) => b.addEventListener('click', () => {
                const m = $('whatsnew-modal');
                if (m) m.classList.remove('open');
                const pill = document.querySelector(`.qmode-pill[data-mode="${b.dataset.wnMode}"]`);
                if (pill) pill.click();
            }));
            document.addEventListener('keydown', (e) => {
                const tag = e.target.tagName;
                if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA' || e.ctrlKey || e.metaKey || e.altKey || W().Exporter.busy() || W().UI.isAnyModalOpen()) return;
                if (e.code === 'KeyE' && Layout.fits()) Layout.toggleLayout();
                if ((e.code === 'Delete' || e.code === 'Backspace') && Layers.selected && UIL.isLayersTabVisible()) { e.preventDefault(); Layers.remove(Layers.selected); }
            });
        } catch (e) {
            console.warn('Studio Pro init error:', e);
        }
    });

    Pro._debug = { Layout, Layers, Projects, LyricEditor, DB };
})();
