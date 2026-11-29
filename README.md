# WaveForge Studio v11.0

**Free, browser-based 4K music visualizer & video exporter for every genre — zero watermarks, zero sign-up, 100% client-side.**

Live demo: **[progameryt-op.github.io/WaveForge](https://progameryt-op.github.io/WaveForge/)**

---

## What's New in v11.0

- **3 Brand-New Visualizer Engines** (replacing redundant ring clones):
  - **Vinyl Showcase (`mode 2`)** — Spinning 12-inch vinyl record with realistic micro-grooves, specular light sheen, custom cover-art center label, animated tonearm, and reactive groove halo.
  - **3D Audio Terrain (`mode 8`)** — Perspective 3D scrolling topographic sound mountains driven by rolling spectrum history with depth occlusion and neon crest highlights.
  - **Aurora Silk (`mode 10`)** — Organic Northern Lights fluid silk ribbons and soft bokeh orbs designed for Lo-Fi, Dream Pop, Indie, and Ambient.
- **Precision Beat-Drop & Shake AI Overhaul (`PredictiveChoreographer`):**
  - 2nd-order sub-bass lowpass + 3-frame (~50 ms) attack-window onset flux so 808 kicks never split across frames.
  - Local-window adaptive mean + standard-deviation peak-picking with ~160 ms refractory cooldown — completely eliminates random shake on quiet, melodic, or sustained-bass passages.
  - Drop markers automatically snap to the exact kick peak within ±400 ms so drop shake and flash land on the exact beat.
  - New **Camera Shake Preset** selector in Settings (`Off`, `Gentle`, `Punchy`, `Extreme`).
- **Bar Spectrum Center-Bars Fix:** Skips DC / sub-20 Hz rumble bins (`0..2`), applies perceptual log-hybrid bin mapping with gentle low-end tapering, and decays cleanly to a flat baseline when paused or silent.
- **Hardtekk Phonk Overhaul:** Eliminated idle/sustained-bass shake misfires, removed the permanent 12-o'clock DC spike on the plasma ring, and wired full Shake Mode support.
- **12 Genre-Matched Templates:** Expanded from 9 to 12 one-click presets covering Lo-Fi Vinyl, Sad Lo-Fi & Piano, Aurora Dream Pop, Chill Waveform, Ambient Stars, Hip-Hop Type-Beat, Pop & R&B Vinyl, 3D Topographic Techno, Synthwave Outrun 80s, Phonk & Hardtekk, Brazilian Funk Tunnel, and Podcast Studio.

---

## 9 Distinct Visualization Engines

| Mode | Name | Best For |
| :--- | :--- | :--- |
| `0` | **Bar Spectrum** | Hip-Hop, Type-Beats, Podcasts, Studio RTA |
| `1` | **Neon Waveform** | Sad Lo-Fi, Piano, Chill Oscilloscope |
| `2` | **Vinyl Showcase** *(New v11)* | Lo-Fi, Pop, R&B, Album / Single Releases |
| `3` | **Particles** | Indie, Acoustic, Ambient Constellations |
| `8` | **3D Audio Terrain** *(New v11)* | EDM, Melodic Techno, Electronic |
| `9` | **Cyber Tunnel** | Brazilian Funk, Club, High-Energy Drops |
| `10` | **Aurora Silk** *(New v11)* | Dream Pop, Ambient, Lo-Fi, Vocals |
| `11` | **Synthwave Grid** | 80s Outrun, Retrowave, Vaporwave |
| `12` | **Hardtekk Phonk** | Phonk, Hardtekk, TikTok Viral Edits |

---

## Key Studio Features

- **Adaptive Music Style Detection:** Automatically classifies uploaded tracks (Sad Lo-Fi/Piano, Vinyl Lo-Fi, Aurora/Indie, Hip-Hop/Pop, 3D Techno/EDM, Phonk/Hardtekk) and tunes smoothing, shake, and palette — or pick any of the **12 genre templates** manually.
- **Frame-Accurate 4K MP4 / WebM Export:** Hardware-accelerated WebCodecs (`mp4-muxer` / `webm-muxer`) with deterministic offline Radix-2 FFT rendering, real-time MediaRecorder fallback, and 1-click **Spotify Canvas (8s Silent 9:16)** preset.
- **Exportable Audio Mastering FX:** 3-Band EQ, 1-click **Slowed + Hall Reverb** (`ConvolverNode`), Bass Saturation (`WaveShaperNode`), and Export Audio Fade-In / Fade-Out.
- **Synced & AI Auto-Lyrics:** On-demand Whisper Tiny in-browser auto-transcription (`@huggingface/transformers`), `.LRC` / `.SRT` import, live Tap-to-Stamp timing, and 3 lyric styles (Karaoke Glow, Minimal Subtitle, Kinetic Center Stage).
- **Creator Polish:** Custom MP4/WebM video loop or image backgrounds, Auto-Color extraction from cover art, Glassmorphism Player Card overlay, preview-only 9:16 TikTok/Reels Safe-Zone Guide, and 4 WebGL2 GPU shaders (Chromatic Aberration, Glitch, VHS Tape, Radial Zoom-Blur).
- **Offline-Ready PWA:** Service Worker caches the studio, visualizers, and muxer libraries for fast repeat loads and offline use.

---

## Project Structure

```text
├── index.html                  # Landing page & mode showcase
├── visualizer.html             # Studio workspace & modals
├── sw.js                       # PWA Service Worker (v11.0.0)
├── assets/
│   ├── manifest.json           # PWA manifest
│   ├── css/                    # app.css, landing.css, legal.css
│   ├── js/                     # app.js, webgl-fx.js, lyrics.js, ads.js, landing.js
│   └── audio/demo-track.wav    # Built-in demo track
└── Visualizers/
    ├── bars.js                 # Mode 0: Bar Spectrum
    ├── wave.js                 # Mode 1: Neon Waveform
    ├── vinyl.js                # Mode 2: Vinyl Showcase (New v11)
    ├── particles.js            # Mode 3: Particles
    ├── terrain.js              # Mode 8: 3D Audio Terrain (New v11)
    ├── tunnel.js               # Mode 9: Cyber Tunnel
    ├── aurora.js               # Mode 10: Aurora Silk (New v11)
    ├── synthwave.js            # Mode 11: Synthwave Grid
    └── phonk.js                # Mode 12: Hardtekk Phonk
```

---

## Local Development & Deployment

WaveForge is a 100% static HTML/CSS/JS site with zero build step required:

1. Serve the root folder with any static server (e.g., `python3 -m http.server 8080` or VS Code Live Server), or upload directly to **GitHub Pages**.
2. Open `index.html` or `visualizer.html` in Chrome, Edge, Brave, or Safari.