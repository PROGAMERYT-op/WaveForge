/* ==========================================================================
   WaveForge homepage premium effects (v12.5.0) — music-themed, no audio.
   - The hero "stage" (wave ribbons + equalizer) is pure CSS/SVG, animated with
     transforms at a shared 96 BPM tempo, so the GPU runs it with no per-frame JS.
   - This file adds: mouse spotlight, the "Emotion AI" mood chip, count-up stats,
     card spotlight / tilt, and pauses every infinite animation while off-screen.
   - "Lite" devices (phones, <=4 GB RAM, <=4 cores) skip the grain texture.
   ========================================================================== */
(() => {
    'use strict';
    const root = document.documentElement;
    const mq = (q) => !!(window.matchMedia && matchMedia(q).matches);
    const reduce = mq('(prefers-reduced-motion: reduce)');
    const finePointer = mq('(hover: hover) and (pointer: fine)');
    const nav = navigator;
    let lite = mq('(max-width: 759px)') || (nav.deviceMemory && nav.deviceMemory <= 4) || (nav.hardwareConcurrency && nav.hardwareConcurrency <= 4);
    root.classList.add(lite ? 'fx-lite' : 'fx-rich');


    // Pause any element's infinite CSS animations while it's off-screen
    const pauseOffscreen = (el, onChange) => {
        if (!el || !('IntersectionObserver' in window)) return;
        new IntersectionObserver((es) => es.forEach((e) => {
            el.classList.toggle('fx-off', !e.isIntersecting);
            if (onChange) onChange(e.isIntersecting);
        }), { rootMargin: '80px 0px' }).observe(el);
    };

    // ---------------------------------------------------------------- hero stage
    // The waves / equalizer are pure CSS (GPU). JS only adds the mouse spotlight,
    // the "Emotion AI" mood chip and pauses everything while the hero is off-screen.
    const hero = document.querySelector('.fx-hero');
    if (hero) {
        let visible = true;
        pauseOffscreen(hero, (v) => { visible = v; });

        const spot = hero.querySelector('.fx-spotlight');
        if (spot && finePointer && !reduce) {
            let mx = 0, my = 0, pending = false;
            hero.addEventListener('pointermove', (e) => {
                const r = hero.getBoundingClientRect();
                mx = e.clientX - r.left; my = e.clientY - r.top;
                if (pending) return; pending = true;
                requestAnimationFrame(() => { pending = false; spot.style.transform = `translate3d(${mx}px,${my}px,0)`; });
                hero.classList.add('fx-pointer');
            }, { passive: true });
            hero.addEventListener('pointerleave', () => hero.classList.remove('fx-pointer'));
        }

        // Headline shimmer: one 1.7 s sweep every 7 s (no animation runs in between,
        // so the browser has nothing to tick on the main thread while it waits)
        const shim = hero.querySelector('.fx-shimmer');
        if (shim && !reduce) {
            shim.addEventListener('animationend', () => shim.classList.remove('fx-sweep'));
            const sweep = () => { if (visible && !document.hidden) shim.classList.add('fx-sweep'); };
            // first sweep only after the page has settled (keeps load-time paint work at zero)
            const startSweeps = () => setTimeout(() => { sweep(); setInterval(sweep, 8000); }, 3500);
            if (document.readyState === 'complete') startSweeps(); else addEventListener('load', startSweeps, { once: true });
        }

        const mood = hero.querySelector('[data-fx-mood]');
        if (mood && !reduce) {
            const moods = ['Dreamy · 82 BPM', 'Sad Piano · 72 BPM', 'Phonk · 130 BPM', 'Lo-Fi · 85 BPM', 'Party / Club · 126 BPM', 'Slowed + Reverb · 68 BPM'];
            let mi = 0;
            setInterval(() => {
                if (!visible || document.hidden) return;
                mood.classList.add('fx-swap');
                setTimeout(() => { mi = (mi + 1) % moods.length; mood.textContent = moods[mi]; mood.classList.remove('fx-swap'); }, 360);
            }, 3400);
        }
    }

    // ---------------------------------------------------------------- off-screen pausing
    document.querySelectorAll('.fx-marquee, .fx-divider').forEach((el) => pauseOffscreen(el));

    // ---------------------------------------------------------------- count-up stats
    const nums = Array.from(document.querySelectorAll('.fx-stat b[data-count]'));
    if (nums.length && 'IntersectionObserver' in window && !reduce) {
        const io = new IntersectionObserver((es) => es.forEach((e) => {
            if (!e.isIntersecting) return;
            io.unobserve(e.target);
            const b = e.target, to = +b.dataset.count, pre = b.dataset.pre || '', t0 = performance.now(), dur = 1100;
            const step = (now) => {
                const k = Math.min(1, (now - t0) / dur), v = Math.round(to * (1 - Math.pow(1 - k, 3)));
                b.textContent = pre + v;
                if (k < 1) requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
        }), { threshold: 0.6 });
        // Only count what starts below the fold. The first observer callback says where each
        // number is without a synchronous layout read during load (v12.8.0 forced-reflow fix).
        const first = new IntersectionObserver((es) => es.forEach((e) => {
            first.unobserve(e.target);
            if (!e.isIntersecting && e.boundingClientRect.top > 0) { e.target.textContent = (e.target.dataset.pre || '') + '0'; io.observe(e.target); }
        }));
        nums.forEach((b) => first.observe(b));
    }

    // ---------------------------------------------------------------- premium cards
    // Hover-only: the spotlight / spinning-border pseudo-elements are created the first
    // time the pointer reaches a card, so scrolling never pays for them (touch: never).
    if (finePointer && !reduce) {
        document.querySelectorAll('.tpl-landing-card, .mode-showcase-card, .bento-card').forEach((c) => {
            const maxDeg = c.classList.contains('bento-card') ? 0 : 5;
            let pending = false, px = 0, py = 0, rect = null;
            c.addEventListener('pointerenter', () => {
                rect = c.getBoundingClientRect();
                if (!c.classList.contains('fx-card')) c.classList.add('fx-card', ...(maxDeg ? ['fx-tilt'] : []));
            });
            c.addEventListener('pointermove', (e) => {
                if (!rect) rect = c.getBoundingClientRect();
                px = (e.clientX - rect.left) / rect.width; py = (e.clientY - rect.top) / rect.height;
                if (pending) return; pending = true;
                requestAnimationFrame(() => {
                    pending = false;
                    c.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
                    c.style.setProperty('--my', (py * 100).toFixed(1) + '%');
                    if (maxDeg) {
                        c.style.setProperty('--rx', ((0.5 - py) * maxDeg).toFixed(2) + 'deg');
                        c.style.setProperty('--ry', ((px - 0.5) * maxDeg).toFixed(2) + 'deg');
                    }
                });
            }, { passive: true });
            c.addEventListener('pointerleave', () => { rect = null; c.style.removeProperty('--rx'); c.style.removeProperty('--ry'); });
        });
    }
})();
