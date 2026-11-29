# WaveForge Studio v12.0.1 — Emotion Studio

**Free, browser-based, emotion-driven 4K music visualizer and video exporter for every genre. No watermarks, no sign-up, and everything runs in your browser.**

Live demo: **[progameryt-op.github.io/WaveForge](https://progameryt-op.github.io/WaveForge/)**

---

## What's New in v12.0.1

### Ads are back, without hurting the studio
- **Adsterra ads restored** through one lightweight manager (`assets/js/ads.js`). It loads each ad only when its slot is about to scroll into view, so page speed and Core Web Vitals aren't affected. Space is reserved for every slot (no layout jump), and slots collapse completely if an ad blocker or no-fill leaves them empty.
- **Placements:** the landing page has a 320×50 banner after the templates, a native banner after the mode gallery, a 320×50 banner after the FAQ, and a "Sponsored" footer link. The studio has a 320×50 banner on the welcome card and in the Export window (where people wait during renders), plus an optional "Keep WaveForge free: visit our sponsor" link on the download card. The Privacy and Terms pages each have one banner. **No ad ever covers the visualizer canvas or appears in exported videos.**
- **Not enabled:** the Popunder / Social Bar script (`/14/…`) is included but **switched off**, because these formats caused Google Safe Browsing warnings on this site before (see v10.3). The Smartlink is used only on clearly labelled links that people choose to click. It never opens automatically. See [Monetization](#monetization-adsterra).
- **Privacy Policy and Terms** now disclose advertising (Adsterra), cookies and sponsored links. The FAQ says the site is ad-supported.

### SEO
- Structured data (JSON-LD): `WebSite` + `WebApplication` (features, requirements, screenshot) + `FAQPage` on the landing page, and `WebApplication` + `BreadcrumbList` on the studio.
- Open Graph / Twitter: image size and alt text and `og:locale` on the landing page, full Twitter card tags on the studio, `og:image` on the legal pages.
- Internal links to the studio no longer carry `?v=…` cache-busting parameters, which crawlers saw as duplicate URLs. Studio keywords are broader, and sitemap `lastmod` dates are updated.
- Sponsored links use `rel="sponsored nofollow"`, as Google requires for paid links.

### Bug fixes

- **Fixed: studio could freeze permanently from a bad setting.** A shared `#p=` link, an imported `.json` / `.wfpreset` file, or a corrupted saved config with an out-of-range value (for example `smoothing: 5`) stopped the audio engine from starting. The render loop then threw an error on every frame. Because the bad value was saved to `localStorage`, the studio stayed broken until browser storage was cleared. All loaded settings are now validated against their controls (allowed options, slider min/max, types, hex colors, FFT size), and invalid values fall back to defaults.
- **Fixed: render loop crash when audio is unavailable.** If the Web Audio engine can't start, the loop now skips analysis instead of throwing every frame. The "Test Muted" button and preset import no longer crash in that state.
- **Fixed: uncaught promise error on page load.** The version-check script in `index.html` and `visualizer.html` called `navigator.serviceWorker.getRegistrations()` without a `.catch`. That produced an uncaught error wherever service workers are unavailable (e.g. `file://`, private windows, insecure origins).
- **Fixed: `deploy.sh` always failed.** It checked for `Visualizers/spectrogram.js`, which was removed in an earlier version, so every deploy stopped with "Missing expected file". It now checks the current file set and exits cleanly when it isn't run inside a git repository.
- **Fixed: Google Search Console verification file was empty.** `google03211852ec5dc6cc.html` now contains the required `google-site-verification` line.
- **Fixed: wrong mode numbers on the landing page.** The "MODE NN" labels on the visualizer cards didn't match the modes they opened (e.g. Rainy Window said MODE 10 but opened mode 4). Each label now shows its real mode number.
- **Fixed: outdated counts and versions.** Meta/OG/Twitter descriptions, the JSON-LD schema, the PWA manifest, the nav links and the landing filter still said "9 visualizers / 8 genre presets / 6 templates". They now say 12 visualizers and 15 templates. `privacy.html` and `terms.html` still loaded assets with `?v=10.1.0`, which didn't match the service worker's precache list. The console banner still said v10.5.0.
- **Cache refresh:** all asset query strings, the in-page version check, and the service worker cache name moved to `12.0.1`, so returning visitors get the fixed code right away.
- **Docs:** `Visualizers/README.md` now lists the real v12 mode registry and has a checklist for adding a new mode.

## v12.0 Highlights

- **2D Arousal × Valence Emotion AI Auto-Director**
  - Analyzes each uploaded track in under a second: **3-band energy** (Sub-Bass <135 Hz, Mids 135–1800 Hz, Brightness >1800 Hz), **attack onset density**, **dynamic crest factor**, and **BPM**.
  - Sorts songs into **7 emotional profiles** (*Sad Piano*, *Cozy Lo-Fi*, *Dreamy / Indie*, *Hip-Hop / Pop*, *High-Bass Party / Club*, *3D Techno / EDM*, *Phonk / Hardtekk*). It then sets the matching visualizer, color palette, atmosphere layer and camera-shake settings.
  - Shows the detected mood, BPM and drop count in the top bar.
- **3 emotional visualizers:** Rainy Window, Retro Cassette and Club Laser Stage.
- **Stackable Mood Atmosphere layer:** add Rain & Glass Droplets, Warm Lo-Fi Dust, Rising Embers, Club Haze or Snowfall / Starlight on top of *any* visualizer. It appears in both the live preview and the exported video.
- **15 one-click emotion and genre templates** (see below).

---

## 12 Visualization Engines

| Mode | Name | Best For |
| :--- | :--- | :--- |
| `0` | **Bar Spectrum** | Hip-Hop, Type-Beats, Podcasts, Studio RTA |
| `1` | **Waveform** (neon ribbon) | Sad Lo-Fi, Piano, Chill Oscilloscope |
| `2` | **Vinyl Showcase** | Lo-Fi, Pop, R&B, Album / Single Releases |
| `3` | **Particles** | Indie, Acoustic, Ambient Constellations |
| `4` | **Rainy Window** *(v12)* | Sad Piano, Rainy Lo-Fi, Late-Night Melancholy |
| `5` | **Retro Cassette** *(v12)* | Cozy Lo-Fi, Chillhop, Study Beats, Vaporwave |
| `6` | **Club Laser Stage** *(v12)* | High-Bass Party, Festival EDM, Club Dance |
| `8` | **3D Audio Terrain** | Melodic Techno, EDM, Electronic |
| `9` | **Cyber Tunnel** | Brazilian Funk, Club, High-Energy Drops |
| `10` | **Aurora Silk** | Dream Pop, Ambient, Vocals, Chill |
| `11` | **Synthwave Grid** | 80s Outrun, Retrowave, Vaporwave |
| `12` | **Hardtekk Phonk** | Phonk, Hardtekk, TikTok Viral Edits |

Mode `7` is intentionally unused. Open any mode directly with `visualizer.html?mode=<number>`.

## 15 Templates

| Template ID | Name | Mode |
| :--- | :--- | :---: |
| `rainy-sad-piano` | Rainy Window Sad Piano | 4 |
| `cozy-cassette-lofi` | Cozy Cassette Lo-Fi | 5 |
| `midnight-vinyl-lofi` | Midnight Vinyl Lo-Fi | 2 |
| `sad-lofi-piano` | Sad Lo-Fi Waveform | 1 |
| `aurora-dream-pop` | Aurora Dream Pop | 10 |
| `lofi-chill-wave` | Lo-Fi Sunset Waveform | 1 |
| `ambient-constellation` | Ambient & Indie Stars | 3 |
| `youtube-type-beat` | Hip-Hop & Type-Beat 16:9 | 0 |
| `vinyl-pop-single` | Pop & R&B Vinyl Release | 2 |
| `party-club-lasers` | High-Bass Party & Club | 6 |
| `topographic-techno` | 3D Topographic Techno | 8 |
| `drift-phonk-crimson` | Synthwave Outrun 80s | 11 |
| `hardtekk-mage` | Phonk & Hardtekk Ring | 12 |
| `brazilian-funk` | Brazilian Funk Tunnel | 9 |
| `podcast-clean-studio` | Podcast & Spoken Studio | 0 |

Open a template directly with `visualizer.html?template=<template-id>`.

---

## Key Studio Features

- **Beat-drop and shake control:** Local-adaptive onset peak-picking with a ~160 ms cooldown, drop-to-kick snapping, and a **Camera Shake Preset** (`Off`, `Gentle`, `Punchy`, `Extreme`).
- **Frame-accurate 4K MP4 / WebM export:** Hardware-accelerated WebCodecs (`mp4-muxer` / `webm-muxer`) with deterministic offline FFT rendering. Falls back to realtime MediaRecorder when WebCodecs isn't available. Includes a 1-click **Spotify Canvas (8 s, silent, 9:16)** preset. Output is 720p–4K in 16:9, 9:16, 1:1 or 4:5, at 30 or 60 FPS.
- **Audio mastering FX in the export:** 3-band EQ, 1-click **Slowed + Hall Reverb**, bass saturation, and audio fade-in / fade-out.
- **Synced and AI lyrics:** On-demand in-browser Whisper Tiny transcription, `.LRC` / `.SRT` import, tap-to-stamp timing, and 3 karaoke styles.
- **Branding:** Title/artist overlay with trending fonts, custom background image/video, logo, and an album-art player card.
- **Shareable presets:** Share links (`#p=…`) and `.json` / `.wfpreset` export/import. Every loaded preset is validated before it's applied.
- **Offline-ready PWA:** The service worker (`waveforge-v12.0.1`) caches the studio, all 12 visualizers and the muxer libraries for offline use.

## Keyboard Shortcuts

| Key | Action | Key | Action |
| :---: | :--- | :---: | :--- |
| `Space` | Play / Pause | `H` | Zen mode (hide UI) |
| `S` | Stop | `C` | Save PNG screenshot |
| `T` | Templates | `F` | Fullscreen |
| `M` | Choose mode | `←` / `→` | Seek ±5 s |
| `R` | Randomize mode & palette | `↑` / `↓` | Volume ±10% |
| `L` | Toggle loop | `?` / `Esc` | Shortcuts guide / close dialogs |

## URL Parameters

| Parameter | Example | Effect |
| :--- | :--- | :--- |
| `template` | `?template=hardtekk-mage` | Apply a template |
| `mode` | `?mode=4` | Start in a visualizer mode |
| `palette` | `?palette=vaporwave` | Color palette |
| `aspect` | `?aspect=9:16` | `16:9`, `9:16`, `1:1`, `4:5` |
| `sens` | `?sens=2.0` | Sensitivity (0.5–5.0) |
| `title` / `artist` | `?title=Midnight&artist=Me` | Overlay text (max 60 chars) |

---

## Project Structure

```
index.html            Landing page
visualizer.html       The studio app
privacy.html, terms.html
sw.js                 Service worker (offline cache)
assets/
  js/app.js           Studio engine: audio, emotion AI, beat detection, export, UI
  js/lyrics.js        Synced lyrics + Whisper auto-lyrics
  js/webgl-fx.js      WebGL2 post-FX shaders
  js/ads.js           Adsterra ad manager (lazy slots, Smartlink, Social Bar switch)
  js/landing.js, legal.js
  css/                app.css, landing.css, legal.css
  manifest.json       PWA manifest
  audio/demo-track.wav
  img/                Icons, logo, social cards
Visualizers/          One file per visualization mode (see Visualizers/README.md)
deploy.sh             1-command commit & push to GitHub Pages
```

## Monetization (Adsterra)

All ad settings live at the top of `assets/js/ads.js`:

```js
var config = {
    enabled: true,                      // master switch for every ad
    banner:    { key: '369c…', src: 'https://bauval.org/22/369c…', width: 320, height: 50 },
    native:    { key: '7d56…', src: 'https://bauval.org/21/7d56…' },
    smartlink: 'https://araplhn.org/4/f28b…',
    socialBar: { enabled: false, src: 'https://bauval.org/14/8bb5…' }  // Popunder / Social Bar
};
```

- **Add an ad slot anywhere:** `<div class="wf-ad wf-ad-banner" data-wf-ad="banner"></div>` (or `data-wf-ad="native"`; only one native slot per page). Add `data-wf-ad-manual` to a slot inside a hidden modal, and mount it when the modal opens with `WaveForgeAds.startModalAdRefresh(el)`.
- **Sponsored link:** `<a class="wf-sponsor-link" data-wf-smartlink hidden>Our sponsor</a>`. It gets the Smartlink URL and is shown automatically.
- **Popunder / Social Bar:** set `socialBar.enabled: true` to opt in. It then loads only on pages whose `<body>` has `data-wf-allow-social` (landing, privacy and terms; never the studio), 4 seconds after load. Turning it on may bring back the Safe Browsing warnings, which would hurt traffic and SEO more than the extra earnings.
- Ads never refresh on a timer, because most ad networks don't allow that.

## SEO Checklist

- Submit `https://progameryt-op.github.io/WaveForge/sitemap.xml` in **Google Search Console** (the verification file `google03211852ec5dc6cc.html` is included).
- `robots.txt` only works at the root of a domain. On a GitHub *project* site (`/WaveForge/`), crawlers read `progameryt-op.github.io/robots.txt` instead, so submit the sitemap in Search Console directly.
- Check the structured data with Google's [Rich Results Test](https://search.google.com/test/rich-results) after deploying.

---

## Local Development & Deployment

WaveForge is a static HTML/CSS/JS site with no build step:

1. Serve the root folder with any static server, for example:
   ```bash
   python3 -m http.server 8080
   ```
   Then open `http://localhost:8080/` in Chrome, Edge, Brave or Safari. The service worker and fast export need `http://localhost` or HTTPS, not `file://`.
2. To publish, push the folder to a GitHub repo with **GitHub Pages** enabled, or run `deploy.sh` from inside your cloned repo:
   ```bash
   bash deploy.sh
   ```

### Browser notes

- **Fast WebCodecs export** needs Chrome / Edge 94+ (or another browser with `VideoEncoder`). Other browsers automatically use realtime MediaRecorder recording.
- MP4 (H.264) output depends on the browser's codecs. When H.264 isn't available, the exporter produces WebM (VP9/VP8 + Opus).
- The muxer libraries, Google Fonts and Whisper model load from CDNs on first use. After that, the PWA cache keeps export working offline.

### Troubleshooting

- **Studio looks stuck after an update:** hard-reload (`Ctrl/Cmd + Shift + R`). The in-page version check clears old caches automatically when the version changes.
- **Settings look wrong:** *Settings → System → Reset* restores defaults. Invalid saved values are also repaired automatically on load.

---

## License

Copyright © 2024–2026 WaveForge (PROGAMERYT-op). All rights reserved. See [`LICENSE`](LICENSE), [`terms.html`](terms.html) and [`privacy.html`](privacy.html).
