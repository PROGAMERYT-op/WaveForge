/* WaveForge Service Worker v12.12.0 */
const CACHE_VERSION = 'waveforge-v12.12.0';
const MUXER_CACHE = 'waveforge-muxers-v1';
const PRECACHE = [
    './',
    'index.html',
    'visualizer.html',
    'privacy.html',
    'terms.html',
    'assets/manifest.json',
    'assets/css/app.css?v=12.12.0',
    'assets/css/landing.css?v=12.12.0',
    'assets/css/legal.css?v=12.12.0',
    'assets/js/ads.js?v=12.12.0',
    'assets/js/webgl-fx.js?v=12.12.0',
    'assets/js/lyrics.js?v=12.12.0',
    'assets/js/lyrics-worker.js?v=12.12.0',
    'assets/js/app.js?v=12.12.0',
    'assets/js/studio-pro.js?v=12.12.0',
    'assets/js/presets.js?v=12.12.0',
    'assets/js/timeline.js?v=12.12.0',
    'assets/js/studio-ui.js?v=12.12.0',
    'assets/js/showcase.js?v=12.12.0',
    'assets/js/song-analyzer.js?v=12.12.0',
    'assets/js/landing.js?v=12.12.0',
    'assets/css/landing-fx.css?v=12.12.0',
    'assets/js/landing-fx.js?v=12.12.0',
    'assets/img/wave-divider.svg',
    'assets/img/eq-bars.svg',
    'assets/js/legal.js?v=12.12.0',
    'slowed-reverb-video-maker.html',
    'lyric-video-maker.html',
    'youtube-music-visualizer.html',
    'spotify-canvas-maker.html',
    'album-cover-video-maker.html',
    'lofi-video-maker.html',
    'phonk-edit-maker.html',
    'waveform-video-generator.html',
    'about.html',
    'made-with-waveforge.html',
    'favicon.ico',
    'assets/css/seo.css?v=12.12.0',
    'assets/fonts/inter-latin-400-normal.woff2',
    'assets/fonts/inter-latin-500-normal.woff2',
    'assets/fonts/inter-latin-600-normal.woff2',
    'assets/fonts/inter-latin-700-normal.woff2',
    'assets/fonts/jetbrains-mono-latin-500-normal.woff2',
    'assets/fonts/jetbrains-mono-latin-600-normal.woff2',
    'assets/fonts/plus-jakarta-sans-latin-600-normal.woff2',
    'assets/fonts/plus-jakarta-sans-latin-700-normal.woff2',
    'assets/fonts/plus-jakarta-sans-latin-800-normal.woff2',
    'assets/fonts/space-grotesk-latin-500-normal.woff2',
    'assets/fonts/space-grotesk-latin-600-normal.woff2',
    'assets/fonts/space-grotesk-latin-700-normal.woff2',
    'Visualizers/bars.js?v=12.12.0',
    'Visualizers/wave.js?v=12.12.0',
    'Visualizers/vinyl.js?v=12.12.0',
    'Visualizers/particles.js?v=12.12.0',
    'Visualizers/edge.js?v=12.12.0',
    'Visualizers/rainy.js?v=12.12.0',
    'Visualizers/cassette.js?v=12.12.0',
    'Visualizers/lasers.js?v=12.12.0',
    'Visualizers/terrain.js?v=12.12.0',
    'Visualizers/tunnel.js?v=12.12.0',
    'Visualizers/aurora.js?v=12.12.0',
    'Visualizers/synthwave.js?v=12.12.0',
    'Visualizers/phonk.js?v=12.12.0',
    'Visualizers/radial.js?v=12.12.0',
    'Visualizers/orb.js?v=12.12.0',
    'assets/audio/demo-track.wav',
    'assets/audio/outro-cta.mp3',
    'assets/img/logo-mark.png',
    'assets/img/icon-192.png',
    'assets/img/icon-512.png',
    'assets/img/icon-maskable-512.png',
    'assets/img/apple-touch-icon.png',
    'assets/img/logo.png'
];

self.addEventListener('install', (event) => {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_VERSION)
            .then((cache) => Promise.all(PRECACHE.map((url) => cache.add(new Request(url, { cache: 'reload' })).catch(() => {}))))
    );
});

// Only our own old versions are deleted: the lyrics AI (75-720 MB) and the video muxers stay on the device
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then((keys) => Promise.all(keys.filter((k) => /^waveforge-v/.test(k) && k !== CACHE_VERSION).map((k) => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', (event) => {
    const req = event.request;
    if (req.method !== 'GET') return;
    if (req.headers.has('range')) return;

    const url = new URL(req.url);

    // Cache WebCodecs muxer libraries from jsDelivr so installed PWAs can export offline
    if (url.hostname === 'cdn.jsdelivr.net' && /mp4-muxer|webm-muxer/i.test(url.pathname)) {
        event.respondWith(
            caches.open(MUXER_CACHE).then((cache) =>
                cache.match(req).then((hit) => {
                    if (hit) return hit;
                    return fetch(req).then((resp) => {
                        if (resp && resp.ok) cache.put(req, resp.clone()).catch(() => {});
                        return resp;
                    }).catch(() => hit || new Response('', { status: 503 }));
                })
            )
        );
        return;
    }

    if (url.origin !== self.location.origin) return;

    const isNavigate = req.mode === 'navigate';
    const isCodeOrHtml = isNavigate || /\.(html|css|js)$/i.test(url.pathname);

    if (isCodeOrHtml) {
        event.respondWith(
            fetch(req, { cache: 'no-cache' })
                .then((resp) => {
                    if (resp && resp.ok) {
                        const copy = resp.clone();
                        caches.open(CACHE_VERSION).then((c) => c.put(req, copy)).catch(() => {});
                    }
                    return resp;
                })
                .catch(() =>
                    caches.match(req, { ignoreSearch: true }).then((hit) => {
                        if (hit) return hit;
                        if (isNavigate) {
                            if (url.pathname.endsWith('visualizer.html')) {
                                return caches.match('visualizer.html', { ignoreSearch: true })
                                    .then((page) => page || caches.match('index.html', { ignoreSearch: true }));
                            }
                            return caches.match('index.html', { ignoreSearch: true });
                        }
                        return new Response('', { status: 503, statusText: 'Offline' });
                    })
                )
        );
        return;
    }

    event.respondWith(
        caches.match(req, { ignoreSearch: true }).then((hit) => {
            const network = fetch(req).then((resp) => {
                if (resp && resp.ok && resp.type === 'basic') {
                    const copy = resp.clone();
                    caches.open(CACHE_VERSION).then((c) => c.put(req, copy)).catch(() => {});
                }
                return resp;
            }).catch(() => hit);
            return hit || network;
        })
    );
});
