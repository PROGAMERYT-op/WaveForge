/* WaveForge Studio v12.9 — "Made with WaveForge" page: lightweight YouTube players.
   Only a thumbnail loads at first; the youtube-nocookie player loads when a visitor presses play. */
(function () {
    'use strict';
    document.addEventListener('click', function (e) {
        var btn = e.target.closest && e.target.closest('.yt-lite');
        if (!btn) return;
        var id = btn.getAttribute('data-yt');
        if (!/^[\w-]{11}$/.test(id)) return;
        var f = document.createElement('iframe');
        f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&modestbranding=1&playsinline=1';
        f.title = btn.getAttribute('data-title') || 'YouTube video';
        f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        f.allowFullscreen = true;
        f.referrerPolicy = 'strict-origin-when-cross-origin';
        f.className = 'yt-lite-frame';
        btn.replaceWith(f);
        f.focus();
    });
})();
