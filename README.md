# WaveForge Studio v12.12.0

**Free, browser-based, emotion-driven 4K music visualizer and video exporter for every genre. No watermarks, no sign-up, and everything runs in your browser.**

Live site: **[waveforgestudio.in](https://waveforgestudio.in/)**

---

## What's New in v12.12.0 — Keyframes, 98 presets by mood, a new studio, undo, 40+ fixes
- **Keyframes (`assets/js/timeline.js`):** a diamond next to almost every setting (Visualizer Pro, effects, sizes, colours, layer properties) adds a keyframe at the playhead. Once a setting is animated, moving its slider writes a keyframe. Curves: steady, start slow, end slow, smooth, jump, bounce, custom. Snapping to beats, drops and sections; ready-made animations (slow zoom, punch on drops, fade in, new colours per section, glitch on drops).
  - `CONFIG.anim = { "vzScale": [{ t, v, e }], "L:<layer id>:x": [...] }`. Before a frame is drawn `KF.enter(t)` puts every animated setting to its value at that song time and puts it back right after, in the preview and in the export, so both match and saved settings never hold a half-way value.
  - Saved in the browser, projects, preset files and short links (`ka`, packed).
  - Not animated: EQ, reverb, speed, and switching the visualizer.
- **Preset library (`assets/js/presets.js`):** 82 new looks + the 16 classic templates = 98, tagged by mood (12), genre (20) and platform. Browser in the studio: search, mood chips, filters, favourites, recent, Surprise me, live try with Keep / Undo. Links: `visualizer.html?presets=1`, `?presets=sad`, `?template=<id>`. Pictures: `assets/previews/p/<id>.webp`, rendered by the export engine without the WebGL shaders.
- **New studio (`visualizer.html`, `assets/js/studio-ui.js`, `app.css`):** one top bar, six sections named by task (Presets, Visualizer, Text & Lyrics, Media & Layers, Effects, Audio), essentials first, find a setting, a dot on changed settings (double-click the name to put it back), waveform timeline with sections, drops and export range. The preview is always the export frame. Phones get the same studio with the preview above a half-height panel. Projects and studio options are in the project window.
- **Undo / redo** (Ctrl Z, Ctrl Shift Z) for every change to the look, also the AI's.
- **Looks start clean:** a template or preset starts from the defaults; your texts, pictures, own layers and keyframes stay. The AI never overwrites a setting you changed by hand, and never re-tunes an opened project.
- **Export = preview:** same spectrum resolution (2048, was 1024), trails and motion measured in seconds instead of frames, glow scaled with the frame, slowed songs drop in pitch in the preview too. Seamless loops render the tail with its own visualizer memory and on the right canvas.
- **Fixes:** Tap Sync scrambled the lines; Tunnel, Laser and Synthwave jittered with the bass; keyboard shortcuts hijacked Ctrl+R / Ctrl+C and worked during a render; double-click started two exports; Escape threw a finished video away; the downloaded lyrics AI was deleted on every site update; image backgrounds did not replace video backgrounds; shared links undid later edits on reload; `?template=` ignored `&palette=` and `&mode=`; the microphone was played through the speakers; broken files failed silently; the realtime recorder froze the AI camera and never ended with Loop on; Night Storm broke after Rainy Window; dialogs did not take the keyboard focus; and more.
- Version, service-worker cache (`waveforge-v12.12.0`), asset query strings, JSON-LD `softwareVersion` and console banner moved to `12.12.0`.

## What's New in v12.11.0 — Auto-Lyrics rebuilt: no more freezing, much better models, Sync my lyrics
- **The page no longer freezes.** Whisper used to run on the page's main thread, so the whole studio locked up until it finished (148 s in a row on a 2:40 song in our test). It now runs in a background worker (`assets/js/lyrics-worker.js`): the longest pause in the same test is 0.1 s, a progress bar shows real progress (30-second windows), and the button turns into **Cancel**. The worker is closed when it finishes, so the model's memory is given back.
- **Whisper Tiny is gone.** It produced 195 lines for a 22-line song (stuck in loops; 620% word errors in our benchmark). New choices, all "_timestamped" exports so word-by-word timing works:
  - **Accurate: Whisper Small** (~240 MB; the default on phones and on computers without WebGPU)
  - **Best: Whisper Large-v3 Turbo** (~550–720 MB; the default on computers with WebGPU)
  - **Light: Whisper Base** (~75 MB, older phones)
  Models are downloaded once and cached by the browser. The graphics card (WebGPU, 4-bit weights) is used when available, otherwise the CPU; a failing GPU driver falls back to the CPU. The model and language choices are remembered.
- **Song language** setting (auto-detect, English, Hindi, Punjabi, Urdu, Spanish, Portuguese, French, German, Italian, Korean, Japanese, Indonesian, Turkish, Russian, Arabic).
- **Sync my lyrics (AI):** paste the real lyrics (plain text, one line per row) and the button changes to *Sync my lyrics*. The AI only works out *when* each word is sung: a global in-order alignment with fuzzy word matching, then interpolation for words it did not hear. Lone matches of short words (I, you, the) are ignored, because they are often matched in the wrong chorus. The words stay exactly as written, and word timing is kept for the karaoke styles.
- **Correct audio for the AI:** the song is converted to 16 kHz with the browser's own resampler (OfflineAudioContext). The old linear resampler aliased cymbals and hi-hats into the speech range; in our test that alone cut correctly timed lines from 76% to 56%. The fallback resampler now low-pass filters too.
- Quiet windows are skipped (Whisper invents words in silence), and phrases repeated 4+ times in a row by the model are dropped.
- **Benchmark** (full songs vs hand-checked lyrics; word errors from transcription, timing from Sync my lyrics):

  | Model | Djo – word errors | Heat Waves – word errors | Heat Waves – synced lines within 1 s |
  |---|---|---|---|
  | Tiny (old) | 620% | 298% | 0% |
  | Base | 47% | 63% | 47% |
  | Small | 30% | 53% | 76% (71% in Chromium) |
  | Large-v3 Turbo | 43% | 24% | 98% |

  Transcription alone is still far from perfect on sung, processed vocals; Sync my lyrics with the real lyrics is the recommended way and is what the Lyrics tab now says.
- Lyric guide pages and the Privacy Policy (model sizes, browser cache) updated. What's new window, homepage banner and version chip updated.
- Version, service-worker cache (`waveforge-v12.11.0`), asset query strings, JSON-LD `softwareVersion` and console banner moved to `12.11.0`.

## What's New in v12.10.1 — Text and layout fixes (phones, tablets, laptops)
- **Title, artist, lyrics, ending card and player card were hidden behind the control dock on phones.** In the full-screen studio the 9:16 frame fills the screen and these were drawn at ~84% of its height, right where the dock sits. Text overlays now use the frame minus the visible top bar and dock (`getTextSafeBounds`). Exports, the editor view and zen mode are unchanged.
- **Letterboxed export frame in the full-screen view** (e.g. 9:16 on a laptop or a landscape phone) is now fitted between the top bar and the dock. It was a fixed 84% of the height, so its lower part ran under the dock.
- **Landscape phones:** new compact layout for short screens (≤ 520 px tall). The header pills, template bar and quick-mode strip are hidden, and the bars are shorter. The welcome card no longer runs behind the dock.
- **Studio header on tablets and laptops:** the long AI badge ("Phonk / Hardtekk · 118 BPM · C major · 1 Drop") no longer squeezes the status pill to a bare dot and the mode pill to an empty sliver. The badge shrinks first and ends with "…", and lower-priority pills hide on narrower windows.
- **Bottom dock:** on tablets (769–959 px) and in the editor view up to ~1380 px the buttons ran under the Play button and the volume slider was cut off. The dock buttons are icon-only there; each keeps its label for screen readers and its tooltip.
- **Settings tabs on phones:** a 3 × 2 grid, so no tab label is cut off at the edge.
- **Studio header on 341–369 px phones** (360 px is a very common Android width): the buttons pushed over the name, which read "WaveForg". The buttons are slightly tighter there, and below 350 px only the logo is shown.
- **Settings button rows on narrow phones** ("Save .wfpreset", "Load Preset", …): labels may wrap instead of touching the button edges.
- **Small preview frames:** lyric and title minimum font sizes scale down with very small frames, so a line is not broken one word per row over the title.
- **Mode picker counts:** "12 EMOTION & PRO VISUAL ENGINES" and "All (13)" now read 15, and are computed from the mode list. The dock Templates tooltip says 16 templates (was 6).
- **Homepage on phones:**
  - The comparison table is a set of labelled cards. It scrolled sideways with no hint and looked cut mid-word.
  - The demo window title ends with "…".
  - The demo mode / palette chips wrap instead of being cut off.
- **Showcase page:** the numbers of the "Get your video featured" list hung off the left edge.
- **Privacy / Terms:** the header name and "Back to home" no longer break onto two lines on phones.
- Version, service-worker cache (`waveforge-v12.10.1`), asset query strings, JSON-LD `softwareVersion` and console banner moved to `12.10.1`.

## What's New in v12.10.0 — Radial Spectrum, Orb Field and cinematic FX
- **Mode 13, 🌀 Radial Spectrum (`Visualizers/radial.js`):** a mirrored circular spectrum around your logo or cover art (falls back to a drawn music-note disc), with four looks picked in Visuals & AI → Visualizer Pro: bars with peak caps, smooth wave, dots and LED blocks. Inner echo ring, per-bar auto-level so the whole ring moves (not only the bass at the top), beat flash ring and sparks thrown outward on hits. Glows are drawn once per path, so it stays fast on phones and software renderers.
- **Mode 14, 🔮 Orb Field (`Visualizers/orb.js`):** a turning 3D sphere of 900 glowing points (Fibonacci layout). Each latitude band follows its own part of the spectrum (bass at the poles, highs at the equator), with a shockwave ring on hits. Looks: glowing points, or points plus latitude rings.
- **Cinematic FX (Visuals & AI → Post-Processing):** Light Rays (bright parts stream out from the visualizer centre), Echo Trails (moving parts leave fading trails; still areas are untouched), Beat Lens (fisheye swell on every hit) and Film Grain (deterministic per frame, so exports are stable). All four are plain 2D canvas, so they work on every device, including those where the WebGL shaders are off, and they render into exports.
- 15 modes everywhere: studio mode grid and quick strip (new modes near the front, marked NEW), homepage mode cards with new preview posters and loops (`assets/previews/radial-spectrum.*`, `orb-field.*`), counts and copy on every page, manifest and JSON-LD.
- **How these were made:** the ideas (a circular spectrum, a 3D point sphere, rays, trails, lens, grain) are common music-visualizer features. Every line of code, every look and every name here is original WaveForge work. No other product's code, shaders, presets, images or names were used.
- What's new window, homepage banner and version chip updated. Version, service-worker cache (`waveforge-v12.10.0`), asset query strings, JSON-LD `softwareVersion` and console banner moved to `12.10.0`.

## What's New in v12.9.0 — Editor view, Layers, Visualizer Pro, word-synced lyrics, Projects
- **Editor view on laptops and desktops (≥1100 px wide):** the controls dock on the left with a vertical tab rail, and the live preview sits on the right in the exact export frame (16:9, 9:16, 1:1 or 4:5) with a frame switcher and a safe-zone toggle above it. The canvas is sized to the export aspect, so what you see is what you export. The Settings button now folds the panel away for a bigger preview; Escape no longer closes it. `E` or the new header button switches to the old full-screen view, and the choice is remembered. Phones and small windows keep the full-screen studio, and every feature works in both.
- **6 tabs:** Style & Text, **Lyrics** (moved to its own tab), Visuals & AI, **Layers** (new), Audio & EQ, **Projects** (was Presets). On phones the tabs scroll sideways.
- **Layers (`assets/js/studio-pro.js`):** add Text, Image, Shape (ring, circle, rectangle, frame, line, spectrum ring) and an extra Visualizer (any of the other 12 modes in its own box, with Screen blending so its dark background disappears). Every layer has position, scale, rotation, opacity and blend mode, reacts to beats / bass / mids / highs / loudness (pulse, flash, glow, shake or wobble), and can appear and disappear at set times with fade, slide, pop or typewriter animations. Drag a layer on the preview to move it, scroll to resize it, Delete removes it. Layers are part of the export, the thumbnail and presets. Layer images are kept in IndexedDB so they survive a reload.
- **Visualizer Pro rack (Visuals & AI tab):** for all 15 visualizers: size, position, rotation, auto-spin, beat bounce, opacity, mirror (left/right, top/bottom, 4-way) and 6- or 8-slice kaleidoscope, plus "reacts to" gains for bass, mids and highs, a frequency-range window and a fall-off smoother. Implemented as a wrapper around each mode's `render()` (`__wfPro.renderMode`) and a spectrum shaper (`__wfPro.shapeData`), so no visualizer file changed and exports match the preview.
- **Lyrics:** Auto-Lyrics asks Whisper for **word-level timestamps** and groups the words into lines (falls back to line timestamps), with an optional more accurate model (Whisper Base). Enhanced LRC `<mm:ss.xx>` word tags are imported and exported. Lines without word timing get a natural estimate. **5 new styles:** Karaoke Fill (each word fills with colour as it is sung), Pop-In Words, Typewriter, Scrolling Stack (previous / current / next) and Neon Sign. New **Lyric Size** and **Timing Offset** sliders. New **Timing Editor**: per-line ▶ play, time field, ±0.1 s, "set to now", delete, add line, shift all, and **Tap Sync** (play the song, tap or press Enter at each line). **Download .LRC / .SRT.**
- **My Projects (Projects tab):** save the whole project in this browser (IndexedDB): look, layers, lyrics with word timing, background image/video, logo and optionally the song file, with a thumbnail. Open, update ("Save changes"), "Save as new" and delete; storage use is shown. Nothing is uploaded.
- **Short share links:** the share link now carries only the settings that differ from the defaults, deflate-compressed (`#s=`), with an uncompressed fallback (`#j=`) for old browsers. Layers are sent without their default values; image layers are left out because the picture never leaves the device. Old `#p=` links still work.
- **"Made with WaveForge" showcase page (`made-with-waveforge.html`):** real YouTube videos whose creators credit WaveForge (Distilled Productions Limited's game soundtracks, D.K. Sonic Lab's original compositions, Neco arc 9000's covers) plus our own channel, with "get featured" and "remove my video" instructions. Lightweight players: only the thumbnail loads until play is pressed, then a youtube-nocookie player (`assets/js/showcase.js`). This page has no ads. Linked from the homepage nav, mobile menu, Free Tools section, the guide pages' top nav and every footer; added to the sitemap and the service-worker precache.
- **Privacy Policy:** describes saved projects and layer images (IndexedDB), says share links contain only visual settings, and lists YouTube (showcase thumbnails and player on press).
- **What's new window** lists the 12.9 features and jumps to the right tab. Homepage banner and JSON-LD `featureList` updated.
- Version, service-worker cache (`waveforge-v12.9.0`), asset query strings, JSON-LD `softwareVersion` and console banner moved to `12.9.0`.

## What's New in v12.8.3 — Full-line lyrics and the new ending card
- **New lyric style "🎬 Cinematic Soft, full line":** the same soft film-subtitle look as Cinematic Soft, but each whole line fades in together when it starts. The original style reveals words one by one on an estimated pace, which can run ahead of or behind the singer.
- **Ending card (export CTA):** now shows the real brand logo (`icon-512.png`, loaded only when an export uses the ending) and "WaveForge Studio". It was the old drawn bar icon and "WaveForge".
- Version, service-worker cache (`waveforge-v12.8.3`) and asset query strings moved to `12.8.3`.

## What's New in v12.8.2 — One logo, one name
- **One logo everywhere:** the diamond-and-waveform logo (from `logo.png`) is now:
  - the browser-tab icon (`favicon.ico`)
  - the app and home-screen icons (`icon-192`, `icon-512`, `icon-maskable-512`, `apple-touch-icon`)
  - the top-left mark on every page (`assets/img/logo-mark.png`)
- Each of these is a white diamond with the teal wave on the brand's navy-to-purple tile, without the small text, so it stays readable at 16 px.
- The old four-bar `favicon.svg` was removed. Google's Organization logo is now the full `logo.png`.
- **"WaveForge Studio" everywhere:** the header name on the homepage, the studio, all guide pages, About, Privacy and Terms now reads "WaveForge Studio" (it was "WaveForge").
- Version, service-worker cache (`waveforge-v12.8.2`) and asset query strings moved to `12.8.2`, so returning visitors get the new icons.

## What's New in v12.8.1 — Bug-log fixes (Dec 12 test pass)
- **BUG-01:** when a browser has no H.264 encoder and the export falls back to WebM, the Export window now says so before rendering and on the "ready" card. It also explains that YouTube and TikTok accept WebM and which browsers make MP4. The homepage export card says the same.
- **BUG-02:** the "Turbo" / "Zero-Suspend" wording is replaced by "fast frame-by-frame export, usually faster than real time". Speed depends on the device's encoder.
- **BUG-03:** in Retro Cassette, the deck and its VU meters are sized to the frame height and centred as one block, so they stay above the studio's bottom controls on laptop-height windows. The needles are clipped to their meter windows on phones.
- **BUG-04:** Play/Pause uses SVG icons (a triangle, or two pause bars). The ⏸ text glyph had rendered as a square on some systems and looked like Stop. The button's label also switches between "Play" and "Pause".
- **BUG-05:** the speed label shows "1.0×" (it was "1.×").
- **BUG-06:** the studio's hidden heading no longer says "12.0".
- **BUG-07:** the homepage "New in 12.8" banner opens a **What's new** window in the studio (`visualizer.html?whatsnew=1`). Its buttons jump to the Thumbnail Maker, Auto Shorts, Seamless Loop and Lite mode.
- **BUG-08:** only the newest mode (Edge Glow) is marked "NEW". The other homepage mode tags became genre tags.
- **BUG-09:** the Spotify Canvas page no longer claims 4K (Canvas is 1080×1920). The lyric-video watermark answer now mentions the optional badge and ending card.
- **BUG-10:**
  - The Privacy Policy now names Hugging Face as the source of the Auto-Lyrics model.
  - It describes the Google Analytics cookie accurately.
  - The "minimal data" sentence is replaced with what actually happens.
  - The Terms clarify the liability limit for a free service.
- **Contact:** `waveforgestudio@zohomail.in` is listed on the Privacy, Terms and About pages and in the homepage Organization JSON-LD.
- **BUG-11:** a link with an unknown `template` or `mode` shows a short notice instead of failing silently.
- Version, service-worker cache (`waveforge-v12.8.1`), asset query strings, JSON-LD and console banner moved to `12.8.1`.

## What's New in v12.8.0 — Creator Tools + PageSpeed fixes

### New in the studio
- **🖼️ Thumbnail Maker** (top bar image button, or press `B`):
  - Renders the frame at the playhead through the export renderer at full size, not as a screenshot.
  - Sizes: YouTube 1280×720, Shorts / Reels / TikTok cover 1080×1920, square 1080×1080.
  - Four text styles: **Bold**, **Cinematic**, **Neon glow**, **Clean**.
  - "Punchy colors" toggle, and the video's own title and lyrics can be hidden.
  - Saves a JPG under YouTube's 2 MB limit.
  - Also offered on the "video is ready" card after an export.
- **🎯 Auto Shorts** (Export window):
  - Uses the AI song analysis (energy timeline, drops, choruses) to find the best 10–60 s window.
  - Rewards a drop or chorus that lands in the first third and avoids starting in silence.
  - Then sets 9:16 and the start time, and lands the hook about 1.2 s into the clip.
- **🔁 Seamless Loop export** (Export window, fast engine):
  - Renders a short tail past the clip end, then crossfades it into the opening: equal-power for the audio, alpha for the video.
  - The last frame then flows into the first, so Spotify Canvases and lo-fi loops repeat without a jump.
  - 1-Click Spotify Canvas now turns it on.
  - The tail renders on its own canvas, with warmed-up motion trails, so neither history is disturbed.
- **⚡ Lite Preview Mode** (Settings → Performance):
  - Turns on by itself on phones and low-memory devices; it's a device setting, not saved in presets.
  - 30 FPS preview, at most 1.25× pixel density, and no backdrop blur.
  - Exports always render at full quality.
  - Any paused preview also runs at 30 FPS.

### New guide pages (SEO) and search appearance
- Eight guide pages: `slowed-reverb-video-maker.html`, `lyric-video-maker.html`, `youtube-music-visualizer.html`, `spotify-canvas-maker.html`, `album-cover-video-maker.html`, `lofi-video-maker.html`, `phonk-edit-maker.html`, `waveform-video-generator.html`.
- **About page** (`about.html`, AboutPage JSON-LD): what the studio does, privacy, funding and contact.
- **Homepage "Free Tools" section** (`#tools`, in the nav) links every guide and About. Strong internal links help Google choose sitelinks.
- **Site name:** "WaveForge Studio" is used everywhere:
  - the homepage `<title>`
  - `og:site_name` on every page
  - WebSite JSON-LD `name`, with `alternateName` "WaveForge" / "waveforgestudio.in"
  - breadcrumbs, and every guide title ends in "| WaveForge Studio"
- **Logo and favicon:** the Organization logo is now the square `icon-512.png`, and a root `favicon.ico` (48/32/16 px) is linked from every page.
- Each has a how-to, features, creator tips and an FAQ, plus WebPage + HowTo + FAQPage + BreadcrumbList JSON-LD.
- Each opens the matching template.
- Linked from every footer ("Free tools") and listed in `sitemap.xml`.
- Styles in `assets/css/seo.css`.

### PageSpeed / Lighthouse fixes
- **Desktop layout shift (CLS 0.48 → 0.004).**
  - Cause: the `async` AdSense tag measured the page before its CSS had arrived, so the browser recorded an unstyled layout.
  - Fix: the tag is now `defer` and placed after the stylesheets (index, privacy, terms). It is still a normal `<head>` tag, so AdSense review works as before.
- **Google Analytics** queues events immediately; the gtag library loads after the page has rendered (idle) or on the first interaction.
- **Self-hosted UI fonts** (Inter, Plus Jakarta Sans, JetBrains Mono, Space Grotesk; latin subset, SIL OFL in `assets/fonts/OFL.txt`).
  - The two above-the-fold fonts are preloaded.
  - The studio's canvas lyric and title fonts still come from Google Fonts, but no longer block the first paint.
- **Studio loading:**
  - All 17 scripts are `defer`red, in order.
  - The MP4 / WebM muxers download only when you export.
  - The live preview loop starts after `load`, and one frame is drawn immediately.
- **Back/forward cache:** the audio `MediaStreamDestination` is created only for realtime recording and released afterwards.
- **Main-thread work on the homepage:**
  - Fixed forced reflows in `landing.js` / `landing-fx.js`.
  - The hero preview canvas only animates while visible.
  - The headline shimmer starts after load.
- **Images:** 400 px template previews with `srcset` / `sizes`.
- **Accessibility:**
  - Contrast fixes: primary buttons `#4f46e5`, accent text `#818cf8`, muted text `#8e8e98`.
  - The closed mobile menu is `inert`, which fixes both "aria-hidden contains focusable" and Agentic Browsing's "accessibility tree".
  - Logo, dock button and file input names match their visible text.
  - The studio `<title>` no longer says "12.0".
- Version, service-worker cache (`waveforge-v12.8.0`), asset query strings, JSON-LD `softwareVersion` and console banner moved to `12.8.0`.

## What's New in v12.7.7
- **Google AdSense is live** (publisher `ca-pub-3069890543088675`):
  - **AdSense tag:** in the `<head>` of the landing, privacy and terms pages, so Auto ads can place in-page ads there.
  - **Studio:** gets only the `google-adsense-account` verification meta tag and no ad code. It is also an excluded page in the AdSense dashboard.
  - **`ads.txt`:** added at the site root, and `deploy.sh` now requires it.
  - **`assets/js/ads.js`:** has the publisher ID and reuses the `<head>` tag. The reserved manual ad spaces still collapse until a Display ad unit ID is set in `slot`.
- **Recommended AdSense dashboard settings:** overlay formats (anchor, vignette, side rail) off, in-page formats on, intent-driven formats off, `visualizer.html` excluded.
- Version, service-worker cache (`waveforge-v12.7.7`), asset query strings, JSON-LD `softwareVersion` and console banner moved to `12.7.7`.

## What's New in v12.7.6
- **Adsterra removed, Google AdSense ready.**
  - Removed every Adsterra banner, the native ad, both "Sponsored" smartlinks and the disabled Social Bar script.
  - `assets/js/ads.js` is now a small AdSense manager for manual ad units. It stays switched off, loading nothing and collapsing every ad space, until a publisher ID and an ad unit ID are added.
- **Ad spaces are AdSense-policy safe:** 3 on the landing page and 1 each on the privacy and terms pages. The ads in the export window and the studio welcome screen are gone, because AdSense doesn't allow ads in pop-ups or on screens without content.
- **Privacy Policy and Terms updated** with Google AdSense's required disclosures: third-party cookies, opt-out links to Ads Settings and aboutads.info, and how Google uses partner-site data.
- Version, service-worker cache (`waveforge-v12.7.6`), asset query strings, JSON-LD `softwareVersion` and console banner moved to `12.7.6`. Includes the v12.7.5 custom-domain switch.

## What's New in v12.7.5
- **New home: [waveforgestudio.in](https://waveforgestudio.in/).** The site now runs on its own domain through GitHub Pages.
  - Added a `CNAME` file (`waveforgestudio.in`). `deploy.sh` now refuses to deploy without it, so an update can't silently remove the custom domain.
  - Canonical links, Open Graph and Twitter tags, JSON-LD (Organization, WebSite, WebApplication, FAQ), `sitemap.xml`, `robots.txt` and the preset share links all point to `https://waveforgestudio.in/`.
  - The 8 s **Ending CTA** in exported videos now shows `waveforgestudio.in`.
  - Old `progameryt-op.github.io/WaveForge/` links keep working: GitHub Pages redirects them to the new domain.
- Version, service-worker cache (`waveforge-v12.7.5`), asset query strings, JSON-LD `softwareVersion` and console banner moved to `12.7.5`.

## What's New in v12.7.4
- **Official YouTube channel linked:** [@WaveForge_Official](https://www.youtube.com/@WaveForge_Official) now appears in:
  - the landing-page header (YouTube icon)
  - the mobile menu
  - the footer, with a clear "only official channel" note
  - the studio footer
  - a new FAQ entry
- Both pages' structured data now has a `WaveForge Studio` Organization with `sameAs` links to the YouTube channel and the GitHub repo. This helps search engines connect the channel and the site.
- **Fact refresh:**
  - The AirPods-intro FAQ now matches the app: it auto-syncs to the first drop, the slider runs 0–8 s, and the setting lives under Settings → Style & Text.
  - The hero copy lists all four export shapes (16:9, 9:16, 1:1, 4:5) up to 4K.
- Version, service-worker cache (`waveforge-v12.7.4`), asset query strings, JSON-LD `softwareVersion` and console banner moved to `12.7.4`.

## What's New in v12.7.3
- **Presets keep their look:** after you import a `.wfpreset.json` or open a shared `#p=` preset link, loading a song no longer lets the AI Auto-Director swap the template, colours or atmosphere. The AI still re-tunes timing and sensitivity to the new song. To hand control back, use *AI re-direct* in the AI Song Report.
- **Presets save playback speed:** a preset exported at 0.85× (slowed) comes back at 0.85×, from both files and links.
- Version, service-worker cache (`waveforge-v12.7.3`), asset query strings, JSON-LD `softwareVersion` and console banner moved to `12.7.3`.

## What's New in v12.7.2 — Sad-Edit Toolkit
- **Emotional lyric fonts:** new *Lyric Font* setting with Cormorant Italic (sad / emotional), Playfair Italic (cinematic) and Caveat (handwritten), each sized optically to match. A *Lyric Letter Case* option gives the all-lowercase aesthetic. The fonts are preloaded before every export, so the video never falls back to a default font.
- **🎬 Cinematic Soft lyric style:** words drift in one by one with a soft, dark film-subtitle shadow (no neon glow). Wrapped lines are balanced, so there's no lonely last word.
- **Bottom Third lyric position:** lyrics sit in the last third of the frame, just above the Shorts/Reels UI. Lower and Bottom lyrics automatically stay clear of the CTA.
- **"Full Song" arrow CTA (Style & Text):** a frosted *listen to the full song* pill with a glowing, bouncing double arrow pointing at the Shorts related-video link. The text is editable. It is hidden during the WaveForge outro.
- **⛈️ Night Storm atmosphere:**
  - Two depth layers of wind-driven rain.
  - Drops on the window that slide down with wet trails.
  - Cold mist.
  - Rare, soft lightning that is timed from the song, so the preview and the export flash on the same frames.
- **Colour Grade setting:** 💙 Sad Blue (cold, faded, 2am), 🖤 Noir and 🧡 Warm Fade. The grade applies under the text, so lyrics stay crisp white.
- Edge Glow's bottom title moves up when the CTA or bottom lyrics are on.
- Version, service-worker cache (`waveforge-v12.7.2`), asset query strings, JSON-LD `softwareVersion` and console banner moved to `12.7.2`.

## What's New in v12.7.1

### 🎤 Lyrics and titles no longer collide
- **New "Lyric Position" setting** (Lyrics panel): *Auto*, *Upper Third (open sky)*, *Center* or *Lower Third*. Upper and lower stay inside the vertical-video safe zone, clear of the Shorts, Reels and TikTok buttons and captions. *Auto* keeps the old behaviour: Kinetic in the centre, other styles in the lower third.
- **Edge Glow now follows Settings → Text Position** for its big italic title. *Top Center* puts it in the top sky. *Bottom Center* puts it in the lower part of the frame, above the Shorts UI.
- If the title is set to *Center* and lyrics would also appear in the centre, Edge Glow moves the title to the top automatically, so the two never overlap.
- Recommended for slowed + reverb Shorts: Edge Glow with title *Top Center*, lyric style *Kinetic Center Stage* and lyric position *Upper Third*.

### Housekeeping
- Version, service-worker cache (`waveforge-v12.7.1`), asset query strings, JSON-LD `softwareVersion` and console banner moved to `12.7.1`.

## What's New in v12.7.0

### 📱 Handheld phone camera in Hardtekk Phonk
The Hardtekk Phonk scene now moves all the time, as if someone is filming the screen with their phone. The motion follows the song:
- **Slow, floaty drift** in intros, breakdowns and outros.
- **Speeds up through build-ups.**
- **Fast and energetic in drops:** it rocks left and right on alternate beats, with a small dip on every hit.
- **Changes direction every few bars** (every 2 bars in drops and choruses, every 4 elsewhere, and on every new section), eased like a real hand.
- **A quick whip and re-centre on every drop.**
- A fine hand tremor on top, so it never looks computer-perfect. When paused, it breathes gently.

Speed and direction come from the AI song map (sections, beats, bars, drops and energy). The motion is calculated from song time, so the **exported video moves exactly like the preview.** A steady, slowly changing zoom keeps the frame edges hidden, and an automated check across whole songs found no frame where an edge showed.

New controls in Settings → Hardtekk Phonk Ring Controls: **📱 Handheld Phone Camera** (on/off) and **Handheld Motion Strength** (0–2×). The Hardtekk Mage template turns it on, and the AI Auto-Director sets the strength from the song's energy.

| Measured on a 140 BPM phonk track (9:16, 1080 px wide) | Intro / breakdown | Drop |
|---|---|---|
| Average camera speed | ~33 px/s | ~70 px/s |
| Rotation speed | ~0.1°/s | ~2.2°/s |

### 🎧 Intro reveal matches the real drop
- The AirPods intro can now last up to **8 s** (was 6 s), so songs whose drop lands at 6–8 s are timed correctly.
- The AI now times it to the first drop even when you picked the Hardtekk template yourself.
- The quick pre-analysis no longer sets a guessed intro time before the AI has finished.

### Housekeeping
- Version, service-worker cache (`waveforge-v12.7.0`), asset query strings, JSON-LD `softwareVersion` and console banner moved to `12.7.0`.
- Includes everything from v12.6.0 below. If you never deployed v12.6.0, this release brings the AI Song Director too.

## What's New in v12.6.0

### 🧠 AI Song Director: it hears the whole song and sets everything up
The old "auto-detect style" guessed a genre from a few loudness numbers. v12.6 replaces it with a real music-analysis engine that listens to the **entire song** before playback. It runs in a background Web Worker, so the page stays responsive. Everything happens on your device and nothing is uploaded.

**What it understands**
- **Every beat and bar.** Tempo comes from onset autocorrelation with a tempo prior. Beats are tracked with dynamic programming. Downbeats come from where the kick, chord changes, snare backbeat and energy jumps line up.
- **Key and tuning.** A high-resolution chroma with tuning correction is matched against Krumhansl and Temperley key profiles, plus a bass-root check. The result is the key, its Camelot code and the relative key when the two are close.
- **Loudness.** Real K-weighted LUFS and loudness range, the same measure streaming services use.
- **Song structure.** Intro, verse, build-up, drop, chorus, breakdown, bridge and outro. Boundaries come from a self-similarity "novelty" analysis snapped to the bar grid. Labels come from loudness, brightness and drum density.
- **Drops and build-ups,** each timed to the exact kick.
- **Mood** (energy × brightness) and **genre** across 10 families: Podcast, Ambient, Sad Piano, Lo-Fi, Hip-Hop/Pop, Party/Club, EDM/Techno, Synthwave, Phonk and Slowed + Reverb.

**What it sets up for you**
- **The look:** the best template for the genre and mood. If cover art is loaded, it picks looks that show your art (Edge Glow, Vinyl). Your aspect ratio and title text are never changed.
- **Every reactive setting, with a reason:**
  - sensitivity, matched to the song's loudness (quiet masters get more gain)
  - motion smoothing and beat trigger
  - choreography strength and camera-shake level
  - mastering-safe EQ (less bass boost on mixes that are already bass-heavy)
  - effect strength, colours and atmosphere
  - colour cycling for euphoric dance music
  - the Hardtekk intro timed to the real first drop
- **Your choices are respected.** If you pick a template, style or visualizer yourself, the AI keeps your look and only tunes timing and reactivity. You can re-direct with one click.

**Live section direction (new)**
- Intros and verses are calmer, build-ups rise, drops hit harder, and drops get a small colour lift.
- It scales the camera hits, zoom-blur, chromatic, glitch, bloom and atmosphere. Transitions are smooth.
- It is computed from the song map, so **the exported video matches the preview frame for frame.** It can be turned off in Settings → Visuals.

**AI Song Report (new)**
- Tap the badge at the top (or Settings → Visuals → *Open AI Song Report*).
- It shows the genre match, BPM, key with Camelot code, LUFS, a mood map and a clickable song-structure timeline with drops (click to jump).
- It also lists every setting the AI chose and why.
- The seek bar shows coloured section bands under the track, and a live chip shows the current section (Intro, Build-up, Drop…).

**Accuracy** (measured before release)

| Test | Result |
|---|---|
| Tempo on 13 real CC-BY songs with a published BPM | 13/13 exact (librosa's default beat tracker: about 6/13) |
| Genre on 15 real songs | top-1 10/15, top-3 15/15 |
| Synthetic songs with known answers (EDM, phonk, lo-fi, pop, piano, ambient, speech, slowed) | correct BPM on all; beat F-score 0.9–1.0; downbeats 92–100%; EDM and phonk structure and drops exact |
| Speed | ~1.5 s for a 4–5 minute song on a desktop, in the background |

### Housekeeping
- New file: `assets/js/song-analyzer.js`. It is in the service-worker precache and in `deploy.sh`'s required-files check. If Web Workers are blocked, it falls back to running on the main thread. If analysis fails, the previous quick analysis is used.
- The settings group "Music Style Adaptation" is now **🧠 AI Auto-Director**, with a new *Live section direction* toggle (`aiLiveDirection`, saved with your settings).
- The homepage "New" pill and feature list now describe the AI Song Director. The studio footer shows the current version.
- Version, service-worker cache (`waveforge-v12.6.0`), asset query strings, JSON-LD `softwareVersion` and console banner moved to `12.6.0`. Sitemap `lastmod` updated.

## What's New in v12.5.0

### ✨ A premium, music-themed homepage (effects only, no sound)
The homepage now looks and moves like music, with no audio and no extra waiting. Everything is decorative and the content is readable from the first frame.
- **Living wave stage behind the hero.** Three glowing waveform ribbons drift across the bottom of the hero, and a 9-band equalizer bounces under them. Bass, mids and highs move at different rates, all locked to one 96 BPM tempo, and the whole stage gives a small "kick" on every beat.
- **Floating glass chips** around the headline (large desktops only): "Emotion AI is listening" cycles through moods (Dreamy · 82 BPM, Phonk · 130 BPM, Slowed + Reverb · 68 BPM…), plus "Drop detected · 1:32", "4K · 60 FPS export" and "16 templates".
- **Headline shimmer:** a light sweep runs across "music visualizer" every few seconds.
- **Beat-pulse CTA:** "Launch Music Visualizer" glows on the beat, with a light sweep on hover.
- **Mouse spotlight** in the hero that follows the cursor.
- **Genre marquee** under the hero (Lo-Fi ✦ Phonk ✦ Slowed + Reverb ✦ Synthwave ✦ EDM ✦ Hip-Hop…) in alternating filled and outlined type.
- **Waveform dividers** between sections, with a colour sweep running through the bars.
- **Stats strip:** 15 visualizer engines · 16 genre & mood templates · 4K MP4 at 60 FPS · $0 (no watermark, no sign-up). The numbers count up as they scroll into view.
- **Premium cards:** on hover, template and mode cards get a cursor spotlight, a spinning gradient border and a gentle 3D tilt.
- Film-grain texture on capable devices, and the eyebrow pill now promotes the Edge Glow slowed + reverb template.

### ⚡ Built to stay smooth on 4 GB laptops and phones
- **The hero stage is pure CSS + SVG, with no canvas and no per-frame JavaScript.** Every looping animation uses only `transform`/`opacity`, so the GPU compositor runs it. A Chrome trace confirms all infinite animations are composited.
- **Paused when off-screen:** the hero, marquee and dividers stop animating when you scroll past them.
- **Card effects are created on first hover,** so scrolling never pays for them. They are never created on touch screens.
- **Lite mode** (phones, ≤ 4 GB RAM or ≤ 4 CPU cores) runs fewer simultaneous animations (static chips, two ribbons, no grain).
- CSS containment on the stage and chips. The mood text sits in a fixed-size box, so swapping it never re-lays-out the page.
- `prefers-reduced-motion` turns every effect off.
- The scroll-progress bar now animates with `transform` instead of `width` (no layout on scroll).

| Benchmark (CPU slowed 4×, full-page scroll) | v12.3.0 | v12.5.0 |
|---|---|---|
| 4 GB laptop (lite) | 59.2 fps | 58.0–59.2 fps |
| Desktop (rich) | 59.7 fps | 57.8–58.2 fps |
| Phone (Pixel-size) | 58.6 fps | 58.0–58.8 fps |

### 🧹 Text fixes
- Page title, Open Graph and Twitter titles no longer mention an old version number.
- The comparison table says "WaveForge Studio" and "16 one-click templates (Lo-Fi, Hip-Hop, EDM, Synthwave, Phonk, Slowed + Reverb…)" instead of the outdated "8 presets".
- The footer copyright says "WaveForge Studio". The nav version chip says 12.5.

### Housekeeping
- New files: `assets/css/landing-fx.css`, `assets/js/landing-fx.js`, `assets/img/wave-divider.svg`, `assets/img/eq-bars.svg`. They are in the service-worker precache and in `deploy.sh`'s required-files check.
- Version, service-worker cache (`waveforge-v12.5.0`), asset query strings, JSON-LD `softwareVersion` and console banner moved to `12.5.0`. Homepage sitemap `lastmod` updated.
- The studio, exports, presets, lyrics and ads are unchanged from v12.3.0. (v12.4.x were unreleased homepage experiments and were never published.)

## What's New in v12.3.0

### 🧹 Clean release: Google Colab renderer removed
- The **Google Colab cloud renderer** added in v12.2.0 has been **discontinued and removed**. Every export runs in your own browser again, as it always has: the fast WebCodecs exporter, with the realtime recorder as a fallback.
- Removed: the `colab/` folder (notebook, Flask render server, headless render script), the hidden **"☁️ Render on Colab"** export switch, and the `?colab=` link handling in the studio (about 160 lines of `app.js`).
- **Nothing changes for normal visitors.** The switch only ever appeared when the studio was opened through a Colab link. Exports, the Ending CTA, presets, lyrics, ads and all 15 visualizers and 16 templates work exactly as in v12.2.0.
- `deploy.sh` now deletes the old `colab/` folder from your repository when you deploy, so it disappears from GitHub as well.

### Housekeeping
- Version, service-worker cache (`waveforge-v12.3.0`), asset query strings, JSON-LD `softwareVersion` and console banner moved to `12.3.0`, so returning visitors get the new code straight away.
- Sitemap `lastmod` dates updated so Google re-crawls the pages.
- Fixed an outdated service-worker version in this README.

## What's New in v12.2.0

### 🎬 Ending CTA in exports
- New switch in the Export window: **"Add Ending CTA (+8s · link in the description)"**.
- Appends an 8-second WaveForge ending to the video: the visualizer keeps moving softly behind a card with the WaveForge logo, your website URL and "Link in the description 👇", plus a voice line: *"This visualizer was generated by WaveForge. The link is in the description."* (`assets/audio/outro-cta.mp3`).
- The song fades out smoothly into it; the song's title, lyrics and player card step aside during the ending.
- Works in every aspect ratio, in both the fast exporter and the realtime recorder (including Full Track exports). It's remembered between visits and can be saved in presets (`exportOutro`).

### ☁️ Google Colab rendering *(removed in v12.3.0)*
- Added an optional Google Colab renderer (notebook + render server, opened through a Cloudflare tunnel link). It was discontinued and removed in v12.3.0.

### Fixes
- The realtime recorder no longer stops before the ending CTA on Full Track exports.
- Importing a preset now also updates the Ending CTA switch.

## What's New in v12.1.1

- **Backdrop Framing (Settings → Backdrop):** *Auto* (default), *Fill frame*, or *Fit whole image*.
  - **Fixes cut-off faces in vertical videos:** a landscape picture in a 9:16 Short used to be cropped to its middle. *Auto* now notices when cropping would lose a big part of the image, then shows the **whole picture** over a soft blurred copy of itself. 16:9 videos keep filling the frame as before.
  - Works in every mode, including those that paint their own background (Rainy Window, Cassette, Lasers, Phonk, Vinyl, Edge Glow), in the preview and in exports.
- **Fixed:** long titles and artist names ran off the edge in 9:16 exports (e.g. "Sweater Weather (slowed + reverb)"). They now shrink to fit the frame.

## What's New in v12.1.0

### New Mode 7: 💫 Edge Glow (the "slowed + reverb edit" look)
- **Your artwork full-screen** (Settings → Backdrop: image or video), slowly drifting, punching in on every beat. With no upload it uses a built-in dusk-sky painting with a light beam, so it never looks empty.
- **Glowing waveforms down both edges** that bulge inward with the music (bass in the middle, highs toward the corners), curl in at the corners, and differ slightly left/right.
- **Radial zoom-blur on every kick and detected drop**, plus floating sparkles that twinkle with the high frequencies.
- **Big italic centered title**: your song title in heavy *Montserrat Italic* with glow, beat pulse, zoom-blur ghosts and a slight colour split on hits; the artist line (e.g. "SLOWED REVERB") sits underneath in spaced letters. The mode draws its own typography (`ownTitle`), so the usual bottom-left caption is skipped for it.
- **New template:** *Slowed + Reverb Edge Glow* (16 templates now).
- **New font option:** *Montserrat Italic (Slowed Edit)*.
- Shows first in the mode picker and quick strip; has its own **homepage mode card + template card with hover preview**; included in the offline cache. Version / cache bumped to `12.1.0`.

## What's New in v12.0.1

### Ads are back, without hurting the studio
- **Adsterra ads restored** through one lightweight manager (`assets/js/ads.js`). It loads each ad only when its slot is about to scroll into view, so page speed and Core Web Vitals aren't affected. Space is reserved for every slot (no layout jump), and slots collapse completely if an ad blocker or no-fill leaves them empty.
- **Placements:** the landing page has a 320×50 banner after the templates, a native banner after the mode gallery, a 320×50 banner after the FAQ, and a "Sponsored" footer link. The studio has a 320×50 banner on the welcome card and in the Export window (where people wait during renders), plus an optional "Keep WaveForge free: visit our sponsor" link on the download card. The Privacy and Terms pages each have one banner. **No ad ever covers the visualizer canvas or appears in exported videos.**
- **Not enabled:** the Popunder / Social Bar script (`/14/…`) is included but **switched off**, because these formats caused Google Safe Browsing warnings on this site before (see v10.3). The Smartlink is used only on clearly labelled links that people choose to click. It never opens automatically. See [Monetization](#monetization-adsterra).
- **Switch-off is clean:** with `enabled: false`, every ad slot and "Sponsored" link is hidden (a CSS rule previously kept the download-card sponsor link visible).
- **Privacy Policy and Terms** now disclose advertising (Adsterra), cookies and sponsored links. The FAQ says the site is ad-supported.

### Hover previews on the homepage
- Every **template card (now all 15)** and **mode card (12)** shows a real still of that look and **plays a pre-rendered clip when you hover it** (mouse, pen or keyboard focus). Hover playback works for everyone, including visitors with *reduce motion* turned on, because it only starts when they point at a card.
- **Phones / tablets:** the two cards nearest the middle of the screen auto-play while in view. With *reduce motion* or *Data Saver* on, nothing auto-plays; the badge says **"▶ Tap to preview"** instead.
- **Blocked autoplay** (iPhone Low Power Mode, "block autoplay" browser settings): the badge turns into **"▶ Tap / Click to play"**, which starts the clip with a real tap and doesn't leave the page.
- **v12.0.2 fix:** the first version switched previews off completely for anyone with reduced motion enabled (e.g. Windows "Animation effects" off), and touchscreen laptops lost hover playback. Both are fixed. The cache version moved to `12.0.2` so returning visitors get the new code straight away.
- The clips were rendered by WaveForge's own exporter from the built-in demo track: 640×360, ~6 s seamless loops, ~350 KB each. Nothing downloads until a preview plays (`preload="none"`), and stills lazy-load (~12 KB each).
- The 6 templates missing from the homepage (Rainy Window, Cozy Cassette, Aurora Dream Pop, Pop & R&B Vinyl, High-Bass Party, Podcast Studio) were added, so it now shows all 15.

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

## 15 Visualization Engines

| Mode | Name | Best For |
| :--- | :--- | :--- |
| `0` | **Bar Spectrum** | Hip-Hop, Type-Beats, Podcasts, Studio RTA |
| `1` | **Waveform** (neon ribbon) | Sad Lo-Fi, Piano, Chill Oscilloscope |
| `2` | **Vinyl Showcase** | Lo-Fi, Pop, R&B, Album / Single Releases |
| `3` | **Particles** | Indie, Acoustic, Ambient Constellations |
| `4` | **Rainy Window** *(v12)* | Sad Piano, Rainy Lo-Fi, Late-Night Melancholy |
| `5` | **Retro Cassette** *(v12)* | Cozy Lo-Fi, Chillhop, Study Beats, Vaporwave |
| `6` | **Club Laser Stage** *(v12)* | High-Bass Party, Festival EDM, Club Dance |
| `7` | **Edge Glow** *(v12.1)* | Slowed + Reverb edits, Sad / Romantic songs, Anime-art uploads |
| `8` | **3D Audio Terrain** | Melodic Techno, EDM, Electronic |
| `9` | **Cyber Tunnel** | Brazilian Funk, Club, High-Energy Drops |
| `10` | **Aurora Silk** | Dream Pop, Ambient, Vocals, Chill |
| `11` | **Synthwave Grid** | 80s Outrun, Retrowave, Vaporwave |
| `12` | **Hardtekk Phonk** | Phonk, Hardtekk, TikTok Viral Edits |

Open any mode directly with `visualizer.html?mode=<number>`.

## 16 Templates

| Template ID | Name | Mode |
| :--- | :--- | :---: |
| `edge-glow-slowed` | Slowed + Reverb Edge Glow | 7 |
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
- **Creator tools:** Thumbnail Maker, Auto Shorts and Seamless Loop export (v12.8.0).
- **Offline-ready PWA:** The service worker (`waveforge-v12.12.0`) caches the studio, all 15 visualizers and the muxer libraries for offline use.

## Keyboard Shortcuts

| Key | Action | Key | Action |
| :---: | :--- | :---: | :--- |
| `Space` | Play / Pause | `H` | Zen mode (hide UI) |
| `S` | Stop | `C` | Save PNG screenshot |
| `T` | Templates | `F` | Fullscreen |
| `M` | Choose mode | `←` / `→` | Seek ±5 s |
| `R` | Randomize mode & palette | `↑` / `↓` | Volume ±10% |
| `L` | Toggle loop | `?` / `Esc` | Shortcuts guide / close dialogs |
| `B` | Thumbnail Maker | | |

## URL Parameters

| Parameter | Example | Effect |
| :--- | :--- | :--- |
| `template` | `?template=hardtekk-mage` | Apply a template |
| `mode` | `?mode=4` | Start in a visualizer mode |
| `palette` | `?palette=vaporwave` | Color palette |
| `aspect` | `?aspect=9:16` | `16:9`, `9:16`, `1:1`, `4:5` |
| `sens` | `?sens=2.0` | Sensitivity (0.5–5.0) |
| `title` / `artist` | `?title=Midnight&artist=Me` | Overlay text (max 60 chars) |
| `#s=` / `#j=` | (from the Share button) | Short share link: the changed settings and layers, compressed |

---

## Project Structure

```
index.html            Landing page
visualizer.html       The studio app
privacy.html, terms.html, about.html
made-with-waveforge.html   Showcase of videos made with WaveForge (v12.9)
*-maker.html, youtube-music-visualizer.html,
waveform-video-generator.html   8 guide pages (SEO)
favicon.ico
sw.js                 Service worker (offline cache)
assets/
  js/app.js           Studio engine: audio, emotion AI, beat detection, export, UI
  js/studio-ui.js     Studio shell: sections, find a setting, preset browser, menu (v12.12)
  js/timeline.js      Keyframe engine, waveform timeline, lanes (v12.12)
  js/presets.js       82 presets with mood / genre / platform tags (v12.12)
  js/studio-pro.js    Layout, Layers, Visualizer Pro, cinematic FX, My Projects, short links, lyric Timing Editor (v12.9–12.10)
  js/lyrics.js        Synced lyrics (word timing, 10 styles), Auto-Lyrics and Sync my lyrics
  js/lyrics-worker.js Whisper speech recognition in a background worker (v12.11)
  js/showcase.js      Click-to-load YouTube players for the showcase page
  js/webgl-fx.js      WebGL2 post-FX shaders
  js/ads.js           Google AdSense manager (lazy manual ad units, off until IDs are set)
  js/landing.js, legal.js
  js/landing-fx.js    Homepage premium effects (spotlight, mood chip, count-up, card hover, off-screen pausing)
  css/                app.css, landing.css, landing-fx.css (homepage effects), legal.css, seo.css (guide pages)
  fonts/              Self-hosted UI fonts (woff2, latin) + OFL.txt
  manifest.json       PWA manifest
  audio/demo-track.wav
  audio/outro-cta.mp3 Voice + music for the export Ending CTA
  previews/           Hover-preview clips + stills for the homepage (<template-id>.mp4 / .webp); p/ = preset pictures
  img/                Icons, logo, social cards, wave-divider.svg + eq-bars.svg (homepage effect masks)
Visualizers/          One file per visualization mode (see Visualizers/README.md)
deploy.sh             1-command commit & push to GitHub Pages
```

## Monetization (Google AdSense)

All ad settings live at the top of `assets/js/ads.js`:

```js
var config = {
    client: 'ca-pub-3069890543088675',   // publisher ID
    slot: ''      // ad unit ID of a responsive Display ad, e.g. '1234567890'
};
```

- **Auto ads:** the AdSense tag is in the `<head>` of `index.html`, `privacy.html` and `terms.html`, never in `visualizer.html`. Ad formats are chosen in the AdSense dashboard.
- **Manual units:** while `slot` is empty, the reserved ad spaces collapse.
- **Ad spaces:**
  - landing page: 3 (between sections)
  - privacy and terms pages: 1 each
- **Add an ad space:** `<div class="wf-ad wf-ad-banner" data-wf-ad="responsive"></div>`. Add `data-wf-ad-slot="…"` to use a different ad unit there.
- `adsbygoogle.js` loads only when an ad space is about to scroll into view, and unfilled units collapse.
- **Policy rules this setup follows:**
  - No ads on the visualizer canvas, in exported videos, in pop-ups or modals (the export window and the welcome screen), or on screens without content.
  - No "Sponsored" links that ask people to click.
  - Never click your own ads.
- **Also needed:**
  - `ads.txt` at the site root, containing `google.com, pub-XXXXXXXXXXXXXXXX, DIRECT, f08c47fec0942fa0`
  - the `google-adsense-account` meta tag
  - AdSense's free consent message for EEA/UK visitors (AdSense → Privacy & messaging)

## Adding a hover preview for a new template or mode

1. In the studio, load `assets/audio/demo-track.wav` (renamed to "Your Song.wav" so on-screen labels read "Your Song"), apply the template, and export **16:9 · 720p · 30 fps · 8 seconds** starting at 2 s.
2. Turn the export into a seamless loop + still (replace `ID` with the template id):
   ```bash
   ffmpeg -i export.webm -filter_complex "[0:v]scale=640:360:flags=lanczos,fps=30,split[a][b];[a]trim=start=6.5:end=7.0,setpts=PTS-STARTPTS[t];[b]trim=start=0.5:end=6.5,setpts=PTS-STARTPTS[m];[t][m]xfade=transition=fade:duration=0.5:offset=0,format=yuv420p[v]" -map "[v]" -an -c:v libx264 -profile:v main -preset slow -crf 27 -movflags +faststart assets/previews/ID.mp4
   ```
   ```bash
   ffmpeg -ss 2.2 -i assets/previews/ID.mp4 -frames:v 1 -c:v libwebp -quality 78 assets/previews/ID.webp
   ```
3. Copy an existing card in `index.html` and point its `<img>` / `<video data-src>` at the new files. `landing.js` picks it up automatically.

## SEO Checklist

- Submit `https://waveforgestudio.in/sitemap.xml` in **Google Search Console** (the verification file `google03211852ec5dc6cc.html` is included).
- `robots.txt` and `sitemap.xml` are served from the domain root (`https://waveforgestudio.in/robots.txt`), so crawlers find the sitemap automatically. Submitting it in Search Console is still faster.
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
