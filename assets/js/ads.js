/**
 * WaveForge Studio v12.0.1 — Lightweight Adsterra ad manager
 *
 * Design rules (keep the studio fast and Safe-Browsing-clean):
 *  - Ads only load when their slot scrolls into view or a modal holding it opens
 *    (no impact on first paint / Core Web Vitals, no hidden impressions).
 *  - Space is reserved for every slot (no layout shift); empty slots collapse when
 *    an ad blocker or no-fill leaves them blank.
 *  - Never an ad on top of the visualizer canvas, never during the first click,
 *    never forced pop-ups / redirects. Smartlink is only used on links that are
 *    clearly labelled "Sponsored" and that the visitor chooses to click.
 *  - Popunder / Social Bar is OFF by default (see socialBar below).
 *
 * Markup API:
 *   <div class="wf-ad" data-wf-ad="banner"></div>   320×50 banner (scales down on tiny screens)
 *   <div class="wf-ad" data-wf-ad="native"></div>   Native banner (first slot on a page only)
 *   <div data-wf-ad="banner" data-wf-ad-manual>      Mounted only via startModalAdRefresh(el)
 *   <a data-wf-smartlink>Sponsored</a>               Gets the Smartlink URL (rel="sponsored")
 *   <body data-wf-allow-social>                      Page allows the Social Bar if it is enabled
 */
(function () {
    'use strict';

    var config = {
        enabled: true,
        banner: {
            key: '369cf7e8ac90c123416f83594ae3d7bf',
            src: 'https://bauval.org/22/369cf7e8ac90c123416f83594ae3d7bf',
            width: 320,
            height: 50
        },
        native: {
            key: '7d5620353411eac086d1a38c87043739',
            src: 'https://bauval.org/21/7d5620353411eac086d1a38c87043739'
        },
        smartlink: 'https://araplhn.org/4/f28b978e066eac35ed88538faa37500f',
        // Popunder / Social Bar script. Disabled: these formats caused Google Safe Browsing
        // warnings on this site before (see v10.3 notes). Set enabled:true to opt in — it then
        // loads only on pages whose <body> has data-wf-allow-social (landing + legal pages,
        // never the studio), 4 s after load so it cannot hijack the visitor's first click.
        socialBar: {
            enabled: false,
            src: 'https://bauval.org/14/8bb5714d83e974564958f3578034c290'
        }
    };

    var nativeMounted = false;
    var socialInjected = false;
    var observer = null;

    function markEmpty(slot) {
        slot.classList.add('wf-ad-empty');
    }

    function scaleBanner(slot, frame) {
        var w = config.banner.width;
        var avail = slot.clientWidth || w;
        var s = Math.min(1, avail / w);
        frame.style.transform = s < 1 ? 'scale(' + s + ')' : '';
        frame.style.transformOrigin = 'top left';
        frame.parentNode.style.width = Math.round(w * s) + 'px';
        frame.parentNode.style.height = Math.round(config.banner.height * s) + 'px';
    }

    // Each banner runs inside its own same-origin srcdoc iframe: the global `atOptions`
    // object can't clash between several banners on one page, and document.write-style
    // ad code works even though we load it lazily after the page has finished parsing.
    function mountBanner(slot) {
        var b = config.banner;
        var holder = document.createElement('div');
        holder.className = 'wf-ad-frame';
        var frame = document.createElement('iframe');
        frame.title = 'Advertisement';
        frame.width = String(b.width);
        frame.height = String(b.height);
        frame.setAttribute('scrolling', 'no');
        frame.setAttribute('frameborder', '0');
        frame.setAttribute('loading', 'lazy');
        frame.srcdoc =
            '<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;overflow:hidden;background:transparent}</style></head><body>' +
            '<script>atOptions={"key":"' + b.key + '","format":"iframe","height":' + b.height + ',"width":' + b.width + ',"params":{}};<\/script>' +
            '<script data-cfasync="false" src="' + b.src + '" onerror="try{frameElement.parentNode.parentNode.classList.add(\'wf-ad-empty\')}catch(e){}"><\/script>' +
            '<script>setTimeout(function(){try{if(!document.querySelector("iframe,img,a")){frameElement.parentNode.parentNode.classList.add("wf-ad-empty")}}catch(e){}},8000);<\/script>' +
            '</body></html>';
        holder.appendChild(frame);
        slot.appendChild(holder);
        scaleBanner(slot, frame);
        if ('ResizeObserver' in window) {
            new ResizeObserver(function () { scaleBanner(slot, frame); }).observe(slot);
        }
    }

    function mountNative(slot) {
        if (nativeMounted) { markEmpty(slot); return; }
        nativeMounted = true;
        var container = document.createElement('div');
        container.id = 'container-' + config.native.key;
        slot.appendChild(container);
        var s = document.createElement('script');
        s.async = true;
        s.setAttribute('data-cfasync', 'false');
        s.src = config.native.src;
        s.onerror = function () { markEmpty(slot); };
        slot.appendChild(s);
        setTimeout(function () {
            if (!container.children.length) markEmpty(slot);
        }, 9000);
    }

    function mount(slot) {
        if (!slot || slot.dataset.wfAdMounted) return;
        slot.dataset.wfAdMounted = '1';
        if (!config.enabled) { markEmpty(slot); return; }
        var type = slot.getAttribute('data-wf-ad');
        if (type === 'native') mountNative(slot);
        else mountBanner(slot); // 'banner' and legacy 'responsive'
    }

    function isShown(el) {
        return !!(el.offsetWidth || el.offsetHeight || el.getClientRects().length);
    }

    function initDeclarativeSlots(root) {
        var slots = (root || document).querySelectorAll('[data-wf-ad]');
        Array.prototype.forEach.call(slots, function (slot) {
            if (slot.dataset.wfAdMounted || slot.dataset.wfAdWatched) return;
            if (!config.enabled) { markEmpty(slot); return; }
            // Slots inside modals that are hidden with opacity/visibility would count as
            // "visible" to IntersectionObserver; they are mounted by their modal instead.
            if (slot.hasAttribute('data-wf-ad-manual')) return;
            if (observer) {
                slot.dataset.wfAdWatched = '1';
                observer.observe(slot);
            } else if (isShown(slot)) {
                mount(slot);
            }
        });
    }

    function initSmartlinks() {
        var links = document.querySelectorAll('[data-wf-smartlink]');
        Array.prototype.forEach.call(links, function (a) {
            if (!config.enabled || !config.smartlink) {
                a.hidden = true;
                return;
            }
            a.hidden = false;
            a.href = config.smartlink;
            a.target = '_blank';
            a.rel = 'sponsored nofollow noopener noreferrer';
        });
    }

    function injectSocialBar(delayMs) {
        var sb = config.socialBar;
        if (!config.enabled || !sb.enabled || socialInjected) return;
        if (!document.body || !document.body.hasAttribute('data-wf-allow-social')) return;
        socialInjected = true;
        setTimeout(function () {
            var s = document.createElement('script');
            s.setAttribute('data-cfasync', 'false');
            s.src = sb.src;
            document.body.appendChild(s);
        }, typeof delayMs === 'number' ? delayMs : 4000);
    }

    function init() {
        if ('IntersectionObserver' in window) {
            observer = new IntersectionObserver(function (entries) {
                entries.forEach(function (entry) {
                    if (entry.isIntersecting) {
                        observer.unobserve(entry.target);
                        mount(entry.target);
                    }
                });
            }, { rootMargin: '250px 0px' });
        }
        initDeclarativeSlots();
        initSmartlinks();
        injectSocialBar(4000);
    }

    window.WaveForgeAds = {
        config: config,
        initDeclarativeSlots: initDeclarativeSlots,
        mountResponsiveBanner: function (el) { if (el) mount(el); },
        // Called by the studio when the export modal opens; mounts its banner once.
        // (No auto-refresh: refreshing ads on a timer breaks most networks' policies.)
        startModalAdRefresh: function (id) {
            var el = typeof id === 'string' ? document.getElementById(id) : id;
            if (el) mount(el);
        },
        stopModalAdRefresh: function () {},
        injectSocialBar: injectSocialBar
    };

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
