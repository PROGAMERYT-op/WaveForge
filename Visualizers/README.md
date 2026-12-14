# WaveForge Visualizers — Mode Registry (v12.10.0)

Each file in this folder implements **one** visualization mode and registers it
into the shared `window.WaveForgeVisualizers` registry, keyed by mode number.

| Mode # | File            | Mode Name        | Paints own background |
|--------|-----------------|------------------|:---------------------:|
| 0      | `bars.js`       | Bar Spectrum     |                       |
| 1      | `wave.js`       | Waveform         |                       |
| 2      | `vinyl.js`      | Vinyl Showcase   | ✅                    |
| 3      | `particles.js`  | Particles        |                       |
| 4      | `rainy.js`      | Rainy Window     | ✅                    |
| 5      | `cassette.js`   | Retro Cassette   | ✅                    |
| 6      | `lasers.js`     | Club Laser Stage | ✅                    |
| 7      | `edge.js`       | Edge Glow        | ✅                    |
| 8      | `terrain.js`    | 3D Audio Terrain |                       |
| 9      | `tunnel.js`     | Cyber Tunnel     |                       |
| 10     | `aurora.js`     | Aurora Silk      |                       |
| 11     | `synthwave.js`  | Synthwave Grid   | ✅                    |
| 12     | `phonk.js`      | Hardtekk Phonk   | ✅                    |
| 13     | `radial.js`     | Radial Spectrum  |                       |
| 14     | `orb.js`        | Orb Field        |                       |

## Adding a new mode

1. Create `Visualizers/<name>.js` using the contract below and a free mode number.
2. Add a `<script src="Visualizers/<name>.js?v=…">` tag in `visualizer.html` **before** `assets/js/app.js`.
3. Add the file to the `PRECACHE` list in `sw.js` so it works offline.
4. Add the mode to the `order` array in `UI.buildModeGrid()` and to `MODE_CATEGORIES` in `assets/js/app.js`.
5. Add it to the `REQUIRED` list in `deploy.sh`.

## Registry Contract

```js
window.WaveForgeVisualizers = window.WaveForgeVisualizers || {};
window.WaveForgeVisualizers[MODE_NUMBER] = {
    name: 'Mode Name',          // shown in the UI + export dropdown
    icon: '🔊',                 // emoji shown on the mode card
    desc: 'Short description.', // shown on the mode card
    newBadge: false,            // optional — shows the "NEW" pill
    ownBackground: false,       // optional — true if the mode paints its own background
    ownTitle: false,            // optional — true if the mode draws the song title itself (skips the default caption)
    render(engine, ctx, w, h, cx, cy, data, isBeat) { ... },
    renderExport(engine, ctx, w, h, cx, cy, data, isBeat) { ... } // optional, falls back to render()
};
```
