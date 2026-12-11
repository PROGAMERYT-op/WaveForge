/**
 * WaveForge Studio v12.8.0 — Google AdSense manager (Auto ads + optional manual units)
 *
 * Auto ads: the AdSense tag is in the <head> of index, privacy and terms (never the
 * studio). Google places in-page ads there automatically (overlay formats are off
 * in the AdSense dashboard and visualizer.html is an excluded page).
 * Manual units: the reserved ad spaces below only fill once `slot` is set; until
 * then they collapse (no empty boxes).
 *
 * Design rules (AdSense-policy safe and fast):
 *  - Ads only on content pages (landing page sections, privacy, terms), labelled
 *    "Advertisement".
 *  - Never on or over the visualizer canvas, never inside exported videos,
 *    never in pop-ups / modals (export window, welcome screen) — AdSense forbids ads
 *    in pop-ups and on screens without publisher content.
 *  - adsbygoogle.js loads lazily, only when an ad space is about to scroll into
 *    view (no impact on first paint / Core Web Vitals).
 *  - Unfilled or blocked units collapse instead of leaving a gap.
 *
 * Markup API:
 *   <div class="wf-ad" data-wf-ad="responsive"></div>                 uses config.slot
 *   <div class="wf-ad" data-wf-ad="responsive" data-wf-ad-slot="123"> uses its own ad unit
 */
(function () {
    'use strict';

    var config = {
        // Your AdSense publisher ID, e.g. 'ca-pub-1234567890123456'
        // (AdSense → Account → Account information → Publisher ID, add the "ca-" prefix).
        client: 'ca-pub-3069890543088675',
        // Ad unit ID of a responsive Display ad (AdSense → Ads → By ad unit → Display ads),
        // the number shown as data-ad-slot="…" in the unit's code.
        slot: ''
    };

    var scriptPromise = null;
    var observer = null;

    function isConfigured() {
        return /^ca-pub-\d{10,20}$/.test(config.client);
    }

    function collapse(el) {
        el.classList.add('wf-ad-empty');
    }

    function loadScript() {
        if (scriptPromise) return scriptPromise;
        var existing = document.querySelector('script[src*="adsbygoogle.js"]');
        if (existing) {                  // Auto ads tag already in <head>: reuse it
            scriptPromise = new Promise(function (resolve, reject) {
                var loaded = function () { return !!(window.adsbygoogle && window.adsbygoogle.loaded); };
                if (loaded()) { resolve(); return; }
                existing.addEventListener('load', resolve);
                existing.addEventListener('error', reject);   // ad blocker or offline
                setTimeout(function () { if (loaded()) resolve(); else reject(); }, 5000);
            });
            return scriptPromise;
        }
        scriptPromise = new Promise(function (resolve, reject) {
            var s = document.createElement('script');
            s.async = true;
            s.crossOrigin = 'anonymous';
            s.src = 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + encodeURIComponent(config.client);
            s.onload = resolve;
            s.onerror = reject;          // ad blocker or offline
            document.head.appendChild(s);
        });
        return scriptPromise;
    }

    function mount(el) {
        if (el.getAttribute('data-wf-ad-mounted')) return;
        el.setAttribute('data-wf-ad-mounted', '1');
        var slot = el.getAttribute('data-wf-ad-slot') || config.slot;
        if (!/^\d{6,20}$/.test(slot)) { collapse(el); return; }

        var ins = document.createElement('ins');
        ins.className = 'adsbygoogle';
        ins.style.display = 'block';
        ins.setAttribute('data-ad-client', config.client);
        ins.setAttribute('data-ad-slot', slot);
        ins.setAttribute('data-ad-format', 'auto');
        ins.setAttribute('data-full-width-responsive', 'true');
        el.appendChild(ins);

        loadScript().then(function () {
            try { (window.adsbygoogle = window.adsbygoogle || []).push({}); }
            catch (e) { collapse(el); return; }
            // AdSense marks units it could not fill with data-ad-status="unfilled".
            if ('MutationObserver' in window) {
                var mo = new MutationObserver(function () {
                    if (ins.getAttribute('data-ad-status') === 'unfilled') { collapse(el); mo.disconnect(); }
                    else if (ins.getAttribute('data-ad-status') === 'filled') mo.disconnect();
                });
                mo.observe(ins, { attributes: true, attributeFilter: ['data-ad-status'] });
            }
        }).catch(function () { collapse(el); });
    }

    function init() {
        var slots = Array.prototype.slice.call(document.querySelectorAll('[data-wf-ad]'));
        if (!slots.length) return;
        if (!isConfigured()) { slots.forEach(collapse); return; }
        // Without a manual ad unit ID, reserved spaces collapse at once (Auto ads fills the page).
        slots = slots.filter(function (el) {
            if (/^\d{6,20}$/.test(el.getAttribute('data-wf-ad-slot') || config.slot)) return true;
            collapse(el); return false;
        });
        if (!slots.length) return;

        if (!('IntersectionObserver' in window)) { slots.forEach(mount); return; }
        observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (en.isIntersecting) { observer.unobserve(en.target); mount(en.target); }
            });
        }, { rootMargin: '300px 0px' });
        slots.forEach(function (el) { observer.observe(el); });
    }

    window.WaveForgeAds = { configured: isConfigured };

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
    else init();
})();
