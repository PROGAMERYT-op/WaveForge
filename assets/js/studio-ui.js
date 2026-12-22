/**
 * WaveForge Studio v12.12 — Studio shell
 *  - sections of the panel, "find a setting", the More menu, project window, first-run card
 *  - marks settings you changed (double-click a name to put it back)
 *  - preset browser: search, moods, genres, platforms, favourites, try a preset live and keep or undo it
 */
(function () {
    'use strict';

    const W = () => window.__wf;
    const $ = (id) => document.getElementById(id);
    const all = (s, r) => Array.from((r || document).querySelectorAll(s));
    const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const icon = (n, s) => `<svg class="ic" width="${s || 16}" height="${s || 16}" aria-hidden="true"><use href="#i-${n}"/></svg>`;

    // =====================================================================
    // PANEL SECTIONS
    // =====================================================================
    const Panel = {
        cur: 'tab-presets',
        select(id) {
            const tab = document.querySelector(`.settings-tab[data-tab="${id}"]`);
            if (!tab) return;
            const same = this.cur === id;
            this.cur = id;
            Find.close();
            all('.settings-tab').forEach((b) => { const on = b === tab; b.classList.toggle('active', on); b.setAttribute('aria-selected', on ? 'true' : 'false'); b.tabIndex = on ? 0 : -1; });
            all('.settings-pane').forEach((p) => p.classList.toggle('active', p.id === id));
            $('settings-title').textContent = tab.querySelector('.tab-txt').textContent;
            if (!same) document.querySelector('.st-panel-body').scrollTop = 0;
            W().UI.syncAllRangeTracks();
        },
        show(id, target) {
            this.select(id);
            window.__wfPro.togglePanel(true);
            if (target) this.flash(target);
        },
        flash(el) {
            if (typeof el === 'string') el = $(el);
            if (!el) return;
            const row = el.closest('.control-row') || el;
            const d = row.closest('details');
            if (d) d.open = true;
            setTimeout(() => { row.scrollIntoView({ block: 'center', behavior: 'smooth' }); row.classList.add('wn-highlight'); setTimeout(() => row.classList.remove('wn-highlight'), 1800); }, 60);
        },
        // Shows the control of a timeline lane
        reveal(key) {
            const m = /^L:([\w-]+):(\w+)$/.exec(key);
            if (m) {
                const P = window.__wfPro._debug;
                this.show('tab-layers');
                if (P.Layers.selected !== m[1]) { P.Layers.selected = m[1]; P.UIL.refresh(); }
                this.flash($('lp-' + m[2]));
                return;
            }
            const el = document.querySelector(`#settings-modal [data-key="${key}"]`);
            const pane = el && el.closest('.settings-pane');
            if (pane) { this.show(pane.id); this.flash(el); }
        },
        bind() {
            all('.settings-tab').forEach((b) => b.addEventListener('click', () => {
                const p = window.__wfPro.panel();
                if (p.open && b.dataset.tab === this.cur) window.__wfPro.togglePanel(false);   // a second tap closes the section
                else this.show(b.dataset.tab);
            }));
            document.querySelector('.settings-tabs').addEventListener('keydown', (e) => {
                const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
                if (!d) return;
                e.preventDefault(); e.stopPropagation();
                const t = all('.settings-tab'), i = (t.findIndex((x) => x.dataset.tab === this.cur) + d + t.length) % t.length;
                this.show(t[i].dataset.tab);
                t[i].focus();
            });
            const pressed = () => { const o = window.__wfPro.panel().open; all('.settings-tab').forEach((b) => b.classList.toggle('panel-closed', !o)); };
            document.addEventListener('wf-panel', pressed);
            pressed();
        }
    };

    // =====================================================================
    // FIND A SETTING
    // =====================================================================
    const Find = {
        on: false,
        words: { set_shake: 'camera kick', 'set-sensitivity': 'gain reactivity', 'set-bloom': 'neon light', 'set-smoothing': 'soft steady', 'set-atmosphere': 'rain snow dust storm embers fog', 'set-color-grade': 'filter black white blue sad', 'set-vz-mirror': 'kaleidoscope symmetry', 'set-fx-chromatic': 'rgb chromatic aberration', 'set-fx-scanlines': 'crt', 'set-overlay-title': 'song name', 'set-playback-speed': 'slowed sped up nightcore', 'set-fx-reverb': 'hall echo slowed', 'set-eq-bass': 'low equalizer', 'set-fx-saturation': 'distortion drive warm', 'set-bg-opacity': 'image picture video dark', 'set-fx-vignette': 'vignette', 'set-hue-cycle': 'rainbow', 'set-lyric-offset': 'delay sync timing', 'set-fx-rays': 'god rays glow', 'set-fx-lens': 'fisheye bulge' },
        open() { this.on = true; $('find-box').classList.remove('hidden'); $('btn-find').setAttribute('aria-expanded', 'true'); $('find-setting').value = ''; $('find-setting').focus(); this.run(''); },
        close() {
            if (!this.on) return;
            this.on = false;
            $('find-box').classList.add('hidden');
            $('btn-find').setAttribute('aria-expanded', 'false');
            this.run('');
        },
        run(q) {
            const body = document.querySelector('.st-panel-body');
            const words = q.toLowerCase().split(/\s+/).filter(Boolean);
            const active = this.on && words.length > 0;
            body.classList.toggle('is-finding', active);
            all('.find-hide', body).forEach((x) => x.classList.remove('find-hide'));
            if (this._opened) this._opened.forEach((d) => { d.open = false; });
            this._opened = [];
            let n = 0;
            if (active) {
                all('.settings-pane:not(#tab-presets) .control-row', body).forEach((r) => {
                    const el = r.querySelector('input,select,textarea');
                    const hay = (r.textContent + ' ' + ((el && this.words[el.id]) || '') + ' ' + (r.closest('.settings-group') ? (r.closest('.settings-group').querySelector('h3') || {}).textContent || '' : '')).toLowerCase();
                    const hit = words.every((w) => hay.includes(w));
                    r.classList.toggle('find-hide', !hit);
                    if (hit) { n++; const d = r.closest('details'); if (d && !d.open) { d.open = true; this._opened.push(d); } }
                });
                all('.settings-group, details.more, .settings-pane', body).forEach((g) => { if (!g.querySelector('.control-row:not(.find-hide)')) g.classList.add('find-hide'); });
            }
            $('find-empty').classList.toggle('hidden', !active || n > 0);
        },
        bind() {
            $('btn-find').addEventListener('click', () => { if (this.on) this.close(); else this.open(); });
            $('find-setting').addEventListener('input', (e) => this.run(e.target.value));
            $('find-setting').addEventListener('keydown', (e) => { if (e.key === 'Escape') { e.stopPropagation(); this.close(); $('btn-find').focus(); } });
        }
    };

    // =====================================================================
    // CHANGED SETTINGS: a dot, and double-click to put one back
    // =====================================================================
    const Changed = {
        base(key) {
            const st = W().APP_STATE, look = W().findLook(st.activeTemplateId);
            if (look && look.settings[key] !== undefined) return look.settings[key];
            return W().DEFAULT_CONFIG[key];
        },
        sync() {
            const st = W().APP_STATE, C = W().CONFIG;
            all('#settings-modal [data-key]').forEach((el) => {
                const row = el.closest('.control-row');
                if (!row || /text|search/.test(el.type)) return;
                const on = st.touched.has(el.dataset.key) && C[el.dataset.key] !== this.base(el.dataset.key);
                row.classList.toggle('is-changed', on);
            });
            Palette.sync();
        },
        reset(row) {
            const el = row.querySelector('[data-key]');
            if (!el || !row.classList.contains('is-changed')) return;
            W().CONFIG[el.dataset.key] = this.base(el.dataset.key);
            W().APP_STATE.touched.delete(el.dataset.key);
            W().UI.syncAll();
            W().persistConfig();
        },
        bind() {
            const p = $('settings-modal');
            ['input', 'change', 'click'].forEach((t) => p.addEventListener(t, () => { clearTimeout(this._t); this._t = setTimeout(() => this.sync(), 60); }));
            p.addEventListener('dblclick', (e) => { const l = e.target.closest('.control-row > label'); if (l) this.reset(l.parentElement); });
            document.addEventListener('wf-look', () => this.sync());
        }
    };

    const Palette = {
        build() {
            const box = $('palette-chips'), sel = $('set-palette');
            if (!box || !sel) return;
            box.innerHTML = [...sel.options].map((o) => {
                const c = W().PALETTES[o.value] || [];
                return `<button type="button" class="pal" data-pal="${o.value}" title="${esc(o.textContent)}" aria-label="${esc(o.textContent)}" style="background:linear-gradient(135deg, ${c.slice(0, 4).map((x, i, a) => `${x} ${Math.round(i / a.length * 100)}% ${Math.round((i + 1) / a.length * 100)}%`).join(', ')})"></button>`;
            }).join('');
            box.addEventListener('click', (e) => {
                const b = e.target.closest('[data-pal]');
                if (!b) return;
                sel.value = b.dataset.pal;
                sel.dispatchEvent(new Event('input', { bubbles: true }));
                sel.dispatchEvent(new Event('change', { bubbles: true }));
                this.sync();
            });
        },
        sync() { all('#palette-chips [data-pal]').forEach((b) => { const on = b.dataset.pal === W().CONFIG.palette; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); }); }
    };

    // =====================================================================
    // PRESET BROWSER
    // =====================================================================
    const FAV = 'wf-favs', RECENT = 'wf-recent';
    const read = (k) => { try { return JSON.parse(localStorage.getItem(k) || '[]'); } catch (e) { return []; } };
    const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
    const SYN = { slowed: 'reverb', cry: 'sad', heartbreak: 'sad', depressed: 'sad', happy: 'uplifting', gym: 'aggressive', workout: 'aggressive', angry: 'aggressive', study: 'focus', sleep: 'calm', relax: 'calm', love: 'romantic', night: 'dark', horror: 'eerie', scary: 'eerie', halloween: 'eerie', party: 'energetic', club: 'energetic', retro: 'nostalgic', anime: 'edit', tiktok: 'shorts', reels: 'shorts', instagram: 'shorts', vertical: 'shorts', youtube: 'youtube', beat: 'beats', rap: 'hiphop', trap: 'hiphop', lofi: 'lofi', 'lo-fi': 'lofi', piano: 'piano', bollywood: 'romantic', hindi: 'romantic' };

    const Presets = {
        items: [],
        mood: 'all', genre: '', plat: '', fav: false, q: '',
        before: null,
        favs: new Set(),
        load() {
            const T = window.WaveForgeTemplateTags || {};
            const mk = (p, tags, pic) => {
                const s = p.settings || {}, mod = W().VIS_MODS[s.mode];
                const plats = tags.for || (s.aspectRatio === '9:16' ? ['shorts'] : s.aspectRatio === '16:9' ? ['youtube'] : ['square']);
                const it = { id: p.id, name: p.name, moods: tags.moods || [], genres: tags.genres || [], plats, color: p.color || '#6366f1', pic, mode: mod ? mod.name : '' };
                it.hay = [p.name, it.moods.join(' '), it.genres.join(' '), it.genres.map((g) => (window.WaveForgeGenres || {})[g] || '').join(' '), plats.join(' '), it.mode, s.palette, s.atmosphere, s.lyricStyle, tags.words || '', p.words || ''].join(' ').toLowerCase();
                return it;
            };
            const own = (window.WaveForgePresets || []).map((p) => mk(p, p, `assets/previews/p/${p.id}.webp`));
            const old = W().TRENDING_TEMPLATES.map((p) => mk(p, T[p.id] || { moods: [], genres: [p.genre] }, `assets/previews/${p.id}-400.webp`));
            // mix the classics in between, so every mood starts with something different
            this.items = [];
            const n = Math.max(1, Math.round(own.length / Math.max(1, old.length)));
            own.forEach((p, i) => { if (i % n === 0 && old.length) this.items.push(old.shift()); this.items.push(p); });
            this.items.push(...old);
            this.favs = new Set(read(FAV));
        },
        moods() { return window.WaveForgeMoods || {}; },
        match(it) {
            if (this.fav && !this.favs.has(it.id)) return false;
            if (this.mood === 'recent') { if (!read(RECENT).includes(it.id)) return false; } else if (this.mood !== 'all' && !it.moods.includes(this.mood)) return false;
            if (this.genre && !it.genres.includes(this.genre)) return false;
            if (this.plat && !it.plats.includes(this.plat)) return false;
            return this.q.toLowerCase().split(/[\s,]+/).filter((w) => w.length > 1 && !['and', 'the', 'for', 'with', 'music', 'preset', 'song', 'video'].includes(w)).every((w) => it.hay.includes(w) || (SYN[w] && it.hay.includes(SYN[w])));
        },
        render() {
            const grid = $('pb-grid');
            const list = this.items.filter((x) => this.match(x));
            const act = W().APP_STATE.activeTemplateId;
            if (this.mood === 'recent') { const r = read(RECENT); list.sort((a, b) => r.indexOf(a.id) - r.indexOf(b.id)); }
            grid.innerHTML = list.map((p) => `<div class="pb-card${p.id === act ? ' active' : ''}" data-id="${p.id}"><button type="button" class="pb-use" aria-pressed="${p.id === act}" title="${esc(p.name)}"><span class="pb-pic" style="--c:${p.color}"><img src="${p.pic}" alt="" loading="lazy" decoding="async" width="400" height="225"></span><span class="pb-name">${esc(p.name)}</span><span class="pb-tags">${esc(p.moods.slice(0, 2).map((m) => this.moods()[m] || m).join(', '))}</span></button><button type="button" class="pb-heart${this.favs.has(p.id) ? ' on' : ''}" aria-pressed="${this.favs.has(p.id)}" aria-label="Favourite: ${esc(p.name)}" title="Favourite">${icon('heart', 15)}</button></div>`).join('');
            all('img', grid).forEach((im) => { im.onerror = () => im.remove(); });
            $('pb-count').textContent = list.length ? `${list.length} preset${list.length === 1 ? '' : 's'}` : (this.fav ? 'No favourites here yet. Tap a heart to add one.' : 'Nothing found. Try another word or mood.');
            all('#pb-moods .chip').forEach((b) => { const on = b.dataset.mood === this.mood; b.classList.toggle('active', on); b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
            $('pb-fav').setAttribute('aria-pressed', this.fav ? 'true' : 'false');
            $('pb-fav').classList.toggle('active', this.fav);
        },
        syncActive() {
            const act = W().APP_STATE.activeTemplateId;
            all('.pb-card').forEach((c) => { const on = c.dataset.id === act; c.classList.toggle('active', on); c.firstElementChild.setAttribute('aria-pressed', on ? 'true' : 'false'); });
        },
        // Applies a preset at once; the look from before stays one tap away
        try(id) {
            const it = this.items.find((x) => x.id === id);
            if (!it) return;
            W().UI.clearActions();
            if (!this.before) this.before = W().History.now();
            W().UI.applyTemplate(id, { keepOpen: true, quiet: true });
            write(RECENT, [id].concat(read(RECENT).filter((x) => x !== id)).slice(0, 12));
            $('pb-try').classList.remove('hidden');
            $('pb-try-name').textContent = it.name;
            this.syncActive();
        },
        done(undo) {
            if (undo && this.before) { W().History.apply(this.before); W().APP_STATE.userLockedLook = true; W().persistConfig(); }   // you want this look: the AI leaves it
            this.before = null;
            $('pb-try').classList.add('hidden');
        },
        surprise() {
            const pool = this.items.filter((x) => this.match(x) && x.id !== W().APP_STATE.activeTemplateId);
            const from = pool.length ? pool : this.items;
            if (!from.length) return false;
            const it = from[Math.floor(Math.random() * from.length)];
            this.try(it.id);
            W().UI.showToast(it.name, 'success', { label: 'Undo', run: () => this.done(true) });
            return true;
        },
        open(q) {
            if (q && this.moods()[q]) { this.mood = q; this.q = ''; } else if (q) { this.mood = 'all'; this.q = q; }
            this.genre = this.plat = ''; this.fav = false;
            $('pb-search').value = this.q; $('pb-genre').value = ''; $('pb-platform').value = '';
            this.render();
            Panel.show('tab-presets');
        },
        bind() {
            this.load();
            const m = this.moods();
            const chips = ['all'].concat(read(RECENT).length ? ['recent'] : [], Object.keys(m));
            $('pb-moods').innerHTML = chips.map((k) => `<button type="button" class="chip" data-mood="${k}">${k === 'all' ? 'All' : k === 'recent' ? 'Recent' : esc(m[k])}</button>`).join('');
            const G = window.WaveForgeGenres || {};
            $('pb-genre').innerHTML = '<option value="">Any genre</option>' + Object.keys(G).map((g) => `<option value="${g}">${esc(G[g])}</option>`).join('');
            $('pb-platform').innerHTML = '<option value="">Any platform</option><option value="youtube">YouTube (wide)</option><option value="shorts">TikTok, Reels, Shorts</option><option value="canvas">Spotify Canvas</option><option value="square">Square</option>';
            $('pb-moods').addEventListener('click', (e) => { const b = e.target.closest('[data-mood]'); if (b) { this.mood = b.dataset.mood; this.render(); } });
            $('pb-search').addEventListener('input', (e) => { this.q = e.target.value; if (this.q) this.mood = this.mood === 'recent' ? 'all' : this.mood; this.render(); });
            $('pb-genre').addEventListener('change', (e) => { this.genre = e.target.value; this.render(); });
            $('pb-platform').addEventListener('change', (e) => { this.plat = e.target.value; this.render(); });
            $('pb-fav').addEventListener('click', () => { this.fav = !this.fav; this.render(); });
            $('pb-grid').addEventListener('click', (e) => {
                const c = e.target.closest('.pb-card');
                if (!c) return;
                if (e.target.closest('.pb-heart')) {
                    const on = !this.favs.has(c.dataset.id);
                    if (on) this.favs.add(c.dataset.id); else this.favs.delete(c.dataset.id);
                    write(FAV, [...this.favs]);
                    const h = c.querySelector('.pb-heart'); h.classList.toggle('on', on); h.setAttribute('aria-pressed', on ? 'true' : 'false');
                    if (this.fav) this.render();
                } else this.try(c.dataset.id);
            });
            $('pb-undo').addEventListener('click', () => this.done(true));
            $('pb-keep').addEventListener('click', () => this.done(false));
            document.addEventListener('wf-look', () => this.syncActive());
            this.render();
            // first-run card: a mood opens the browser on it
            $('ob-moods').innerHTML = ['sad', 'dreamy', 'dark', 'aggressive', 'energetic', 'nostalgic'].filter((k) => m[k]).map((k) => `<button type="button" class="chip" data-mood="${k}">${esc(m[k])}</button>`).join('');
            $('ob-moods').addEventListener('click', (e) => { const b = e.target.closest('[data-mood]'); if (b) { $('studio-onboarding').classList.add('hidden-card'); this.open(b.dataset.mood); } });
        }
    };

    // =====================================================================
    // MENU, PROJECT WINDOW, WHAT'S NEW
    // =====================================================================
    const Menu = {
        bind() {
            const btn = $('btn-more'), menu = $('st-menu');
            const items = () => all('[role="menuitem"]', menu);
            const set = (on) => { menu.hidden = !on; btn.setAttribute('aria-expanded', on ? 'true' : 'false'); };
            btn.addEventListener('click', () => { const on = menu.hidden; set(on); if (on) items()[0].focus(); });
            menu.addEventListener('click', (e) => { if (e.target.closest('[role="menuitem"]')) set(false); });
            menu.addEventListener('keydown', (e) => {
                const it = items(), i = it.indexOf(document.activeElement);
                if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); it[(i + (e.key === 'ArrowDown' ? 1 : -1) + it.length) % it.length].focus(); }
                if (e.key === 'Escape') { e.stopPropagation(); set(false); btn.focus(); }
            });
            document.addEventListener('pointerdown', (e) => { if (!menu.hidden && !e.target.closest('.st-menu-wrap')) set(false); });

            const open = (id) => $(id).classList.add('open'), close = (id) => $(id).classList.remove('open');
            $('btn-project').addEventListener('click', () => { open('projects-modal'); try { window.__wfPro._debug.Projects.refresh(); } catch (e) {} });
            $('btn-close-projects').addEventListener('click', () => close('projects-modal'));
            $('projects-modal').addEventListener('click', (e) => { if (e.target.id === 'projects-modal') close('projects-modal'); });
            document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close('projects-modal'); });
            $('btn-whatsnew').addEventListener('click', () => open('whatsnew-modal'));
            all('[data-wn-tab]').forEach((b) => b.addEventListener('click', () => { close('whatsnew-modal'); Panel.show(b.dataset.wnTab); }));
            all('[data-wn-timeline]').forEach((b) => b.addEventListener('click', () => { close('whatsnew-modal'); window.__wfTL.toggle(true); }));
            $('btn-undo').addEventListener('click', () => W().History.undo());
            $('btn-redo').addEventListener('click', () => W().History.redo());
            // the song's details open its report
            const badge = $('bpm-badge');
            badge.addEventListener('click', (e) => { if (W().APP_STATE.songAI) { e.stopPropagation(); W().UI.openSongReport(); } });
        }
    };

    window.__wfUI = {
        showTab: (id, target) => Panel.show(id, target),
        reveal: (key) => Panel.reveal(key),
        surprise: () => Presets.surprise(),
        openPresets: (q) => Presets.open(q),
        _debug: { Panel, Find, Presets, Changed }
    };

    document.addEventListener('DOMContentLoaded', () => {
        if (!W()) return;
        try {
            Panel.bind();
            Find.bind();
            Palette.build();
            Changed.bind();
            Presets.bind();
            Menu.bind();
            Changed.sync();
            W().History.sync();
            const q = new URLSearchParams(window.__wfQuery || '');
            if (q.has('presets')) { const v = q.get('presets'); $('studio-onboarding').classList.add('hidden-card'); Presets.open(v && v !== '1' ? v.slice(0, 40) : ''); }
        } catch (e) { console.warn('Studio UI init error:', e); }
    });
})();
