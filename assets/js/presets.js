/**
 * WaveForge Studio v12.12 — Preset library
 * 80 original looks built from the studio's own visualizers, palettes, effects, fonts, lyric styles and
 * layers, tagged by mood, genre and platform. The 16 classic templates live in app.js; their tags are here.
 * Every look only lists what differs from BASE. Previews: assets/previews/p/<id>.webp
 */
(function () {
    'use strict';

    window.WaveForgeMoods = { sad: 'Sad', calm: 'Calm', dreamy: 'Dreamy', romantic: 'Romantic', nostalgic: 'Nostalgic', dark: 'Dark', aggressive: 'Aggressive', energetic: 'Energetic', uplifting: 'Uplifting', cinematic: 'Cinematic', eerie: 'Eerie', focus: 'Focus' };
    window.WaveForgeGenres = { lofi: 'Lo-Fi', slowed: 'Slowed + Reverb', phonk: 'Phonk', funk: 'Funk', hiphop: 'Hip-Hop and Beats', drill: 'Drill and Trap', edm: 'EDM', techno: 'Techno', house: 'House', dnb: 'Drum and Bass', synthwave: 'Synthwave', pop: 'Pop', rnb: 'R&B', indie: 'Indie', rock: 'Rock and Metal', ambient: 'Ambient', piano: 'Piano and Classical', jazz: 'Jazz', hindi: 'Hindi and Bollywood', podcast: 'Podcast' };

    const BASE = {
        phonkIntroEnabled: false, phonkIntroDuration: 0, handheldCam: false, eqBass: 0, eqMid: 0, eqTreble: 0,
        fxChromatic: 0, fxZoomBlur: 0, shakeMode: 'gentle', logoShakeIntensity: 0, predictiveIntensity: 0.8,
        sensitivity: 1.5, smoothing: 0.82, bloomIntensity: 55, overlayFont: 'Space Grotesk', lyricStyle: 'karaoke'
    };
    const STILL = { shakeMode: 'off', predictiveIntensity: 0, beatEnabled: false, smoothing: 0.9 };
    const HARD = { shakeMode: 'extreme', predictiveIntensity: 1.3, smoothing: 0.72, eqBass: 7, eqTreble: 2 };
    const W = '16:9', V = '9:16', S = '1:1', P = '4:5';
    const ring = (color, w, o) => Object.assign({ type: 'shape', shape: 'spectrum-ring', name: 'Spectrum ring', color, w, glow: 50 }, o);
    const frame = (color, o) => Object.assign({ type: 'shape', shape: 'frame', name: 'Frame', color, w: 0.92, h: 0.92, thick: 2, glow: 20, opacity: 0.7, anim: 'none' }, o);
    const viz = (mode, o) => Object.assign({ type: 'viz', name: 'Second visualizer', mode, w: 1, h: 0.4, y: 0.8, blend: 'screen', anim: 'none' }, o);
    const label = (text, o) => Object.assign({ type: 'text', name: 'Label', text, font: 'Space Grotesk', size: 3, y: 0.07, weight: '600', glow: 0, opacity: 0.75, anim: 'fade' }, o);

    const out = [];
    // id, name, moods, genres, card colour, frame, visualizer, palette, the rest
    const add = (id, name, moods, genres, color, aspect, mode, palette, more, extra) => {
        out.push(Object.assign({ id, name, moods: moods.split(' '), genres: genres.split(' '), color, settings: Object.assign({}, BASE, { mode, palette, aspectRatio: aspect, waveColor: color }, more) }, extra));
    };

    // ---- sad ----
    add('last-train-home', 'Last Train Home', 'sad cinematic', 'slowed indie piano', '#60a5fa', V, 4, 'melancholy', { ...STILL, bloomIntensity: 70, sensitivity: 2.3, colorGrade: 'sad-blue', overlayFont: 'Cormorant Garamond', overlayPosition: 'top-center', lyricStyle: 'cinematic', lyricFont: 'Cormorant Garamond', fxGrain: 25 });
    add('unsent-letters', 'Unsent Letters', 'sad romantic', 'piano indie hindi', '#cbd5e1', V, 1, 'noir', { ...STILL, colorGrade: 'noir', overlayFont: 'Caveat', overlayPosition: 'center', lyricStyle: 'typewriter', lyricFont: 'Caveat', vzY: 22, vzOpacity: 70, fxGrain: 35 });
    add('blue-hour', 'Blue Hour', 'sad calm', 'slowed lofi rnb', '#818cf8', W, 7, 'melancholy', { ...STILL, colorGrade: 'sad-blue', overlayFont: 'Montserrat', overlayPosition: 'center', lyricStyle: 'cinematic-line', atmosphere: 'snow', fxVhs: 10 });
    add('cracked-voice', 'Cracked Voice', 'sad dark', 'hiphop rnb rock', '#94a3b8', V, 0, 'noir', { shakeMode: 'gentle', colorGrade: 'noir', overlayFont: 'Bebas Neue', overlayPosition: 'top-center', lyricStyle: 'pop', atmosphere: 'rain', vzY: 18, fxGrain: 30 });
    add('rain-on-vinyl', 'Rain on Vinyl', 'sad nostalgic', 'lofi jazz', '#60a5fa', S, 2, 'melancholy', { ...STILL, vzScale: 84, vzY: -7, atmosphere: 'rain', overlayFont: 'Playfair Display', overlayPosition: 'bottom-center', lyricStyle: 'subtitle', fxGrain: 20 });
    add('goodbye-in-december', 'Goodbye in December', 'sad dreamy', 'pop indie hindi', '#a8dadc', V, 10, 'arctic', { ...STILL, atmosphere: 'snow', colorGrade: 'sad-blue', overlayFont: 'Cormorant Garamond', overlayPosition: 'center', lyricStyle: 'cinematic', lyricFont: 'Playfair Display' });
    add('empty-room', 'Empty Room', 'sad focus', 'piano ambient', '#64748b', W, 3, 'noir', { ...STILL, colorGrade: 'sad-blue', overlayFont: 'Cinzel', vzOpacity: 60, fxGrain: 25, bloomIntensity: 35 });

    // ---- calm ----
    add('morning-tea', 'Morning Tea', 'calm uplifting', 'lofi jazz indie', '#fbbf24', W, 5, 'gold', { ...STILL, atmosphere: 'dust', colorGrade: 'warm-fade', overlayFont: 'Syne' });
    add('tide-pool', 'Tide Pool', 'calm dreamy', 'ambient lofi', '#00ccff', W, 10, 'ocean', { ...STILL, vzScale: 118, overlayFont: 'Syne', lyricStyle: 'cinematic', fxTrails: 25 });
    add('slow-breath', 'Slow Breath', 'calm focus', 'ambient piano', '#a8dadc', S, 14, 'arctic', { ...STILL, vzY: -7, vzScale: 84, sensitivity: 1.1, overlayFont: 'Space Grotesk', overlayPosition: 'bottom-center' });
    add('paper-lanterns', 'Paper Lanterns', 'calm romantic', 'lofi jazz hindi', '#fb923c', V, 3, 'sunset', { ...STILL, atmosphere: 'embers', colorGrade: 'warm-fade', overlayFont: 'Caveat', overlayPosition: 'top-center', lyricStyle: 'cinematic', lyricFont: 'Caveat' });
    add('desk-by-the-window', 'Desk by the Window', 'calm focus', 'lofi', '#93c5fd', W, 4, 'arctic', { ...STILL, bloomIntensity: 70, overlayFont: 'Space Grotesk', sensitivity: 2.3, layers: [label('study beats', { x: 0.1 })] });
    add('soft-landing', 'Soft Landing', 'calm uplifting', 'ambient pop podcast', '#b967ff', S, 1, 'vaporwave', { ...STILL, vzScale: 80, overlayFont: 'Syne', overlayPosition: 'center', vzY: 20 });

    // ---- dreamy ----
    add('cloud-nine', 'Cloud Nine', 'dreamy uplifting', 'pop indie edm', '#ff71ce', V, 10, 'vaporwave', { shakeMode: 'off', fxRays: 35, overlayFont: 'Syne', overlayPosition: 'center', lyricStyle: 'stack', atmosphere: 'dust' });
    add('sleepwalker', 'Sleepwalker', 'dreamy eerie', 'slowed ambient', '#818cf8', V, 14, 'melancholy', { ...STILL, fxTrails: 65, vzSpin: 6, overlayFont: 'Cormorant Garamond', overlayPosition: 'top-center', lyricStyle: 'cinematic' });
    add('glass-petals', 'Glass Petals', 'dreamy romantic', 'rnb pop', '#ff71ce', S, 13, 'vaporwave', { vzScale: 84, vzY: -7, radialStyle: 'wave', shakeMode: 'off', vzMirror: 'k6', overlayFont: 'Playfair Display', overlayPosition: 'bottom-center', lyricStyle: 'cinematic-line' });
    add('milky-way-radio', 'Milky Way Radio', 'dreamy calm', 'ambient lofi synthwave', '#a855f7', W, 3, 'synthwave', { ...STILL, fxTrails: 45, atmosphere: 'snow', overlayFont: 'Orbitron', layers: [ring('#c4b5fd', 0.2, { y: 0.45 })] });
    add('underwater-ballroom', 'Underwater Ballroom', 'dreamy cinematic', 'piano ambient', '#00ccff', W, 1, 'ocean', { ...STILL, vzMirror: 'v', fxRays: 40, overlayFont: 'Cinzel', overlayPosition: 'top-center' });
    add('cotton-sky', 'Cotton Sky', 'dreamy nostalgic', 'indie pop', '#fb7185', V, 7, 'sunset', { shakeMode: 'off', overlayFont: 'Montserrat', overlayPosition: 'center', lyricStyle: 'cinematic', colorGrade: 'warm-fade', atmosphere: 'dust' });
    add('moon-garden', 'Moon Garden', 'dreamy calm', 'jazz lofi rnb', '#cbd5e1', P, 14, 'noir', { ...STILL, vzScale: 84, vzY: -7, orbStyle: 'rings', atmosphere: 'snow', overlayFont: 'Playfair Display', overlayPosition: 'bottom-center' });

    // ---- romantic ----
    add('candlelight', 'Candlelight', 'romantic calm', 'rnb jazz hindi', '#fcd34d', V, 2, 'gold', { ...STILL, atmosphere: 'embers', colorGrade: 'warm-fade', overlayFont: 'Playfair Display', overlayPosition: 'top-center', lyricStyle: 'cinematic', lyricFont: 'Playfair Display' });
    add('red-dress', 'Red Dress', 'romantic dark', 'rnb pop', '#ff2d55', V, 13, 'fire', { radialStyle: 'wave', overlayFont: 'Cinzel', overlayPosition: 'top-center', lyricStyle: 'neon', shakeMode: 'gentle', bloomIntensity: 75 });
    add('monsoon-love', 'Monsoon Love', 'romantic sad', 'hindi indie', '#34d399', V, 4, 'trapneon', { ...STILL, bloomIntensity: 70, sensitivity: 2.3, overlayFont: 'Caveat', overlayPosition: 'center', lyricStyle: 'karaoke-fill', lyricFont: 'Playfair Display' });
    add('first-dance', 'First Dance', 'romantic uplifting', 'piano pop hindi', '#f8fafc', W, 10, 'gold', { ...STILL, fxRays: 25, overlayFont: 'Cormorant Garamond', overlayPosition: 'center', lyricStyle: 'cinematic-line', lyricFont: 'Cormorant Garamond' });
    add('polaroid-summer', 'Polaroid Summer', 'romantic nostalgic', 'indie pop', '#fb923c', P, 1, 'sunset', { shakeMode: 'off', colorGrade: 'warm-fade', overlayFont: 'Caveat', overlayPosition: 'bottom-center', vzScale: 85, fxGrain: 30, layers: [frame('#fff7ed', { thick: 10, glow: 0, opacity: 0.92 })] });
    add('velvet-lounge', 'Velvet Lounge', 'romantic dark', 'jazz rnb', '#b967ff', W, 2, 'synthwave', { ...STILL, atmosphere: 'haze', overlayFont: 'Playfair Display' });

    // ---- nostalgic ----
    add('mixtape-97', "Mixtape '97", 'nostalgic calm', 'lofi hiphop', '#ff71ce', V, 5, 'vaporwave', { shakeMode: 'off', fxVhs: 35, fxScanlines: true, overlayFont: 'Bebas Neue', overlayPosition: 'top-center', lyricStyle: 'typewriter' });
    add('arcade-after-dark', 'Arcade After Dark', 'nostalgic energetic', 'synthwave edm', '#00f2ff', W, 11, 'cyberpunk', { fxScanlines: true, fxChromatic: 25, overlayFont: 'Orbitron', overlayPosition: 'top-center', lyricStyle: 'neon' });
    add('sunday-drive', 'Sunday Drive', 'nostalgic uplifting', 'synthwave indie rock', '#ffbe0b', W, 11, 'sunset', { shakeMode: 'off', colorGrade: 'warm-fade', overlayFont: 'Montserrat', overlayPosition: 'top-center', fxGrain: 20 });
    add('home-video', 'Home Video', 'nostalgic sad', 'indie slowed lofi', '#fde68a', W, 7, 'gold', { ...STILL, fxVhs: 55, colorGrade: 'warm-fade', overlayFont: 'Bebas Neue', overlayPosition: 'center', fxGrain: 40 });
    add('old-school-cypher', 'Old School Cypher', 'nostalgic energetic', 'hiphop jazz', '#fbbf24', S, 2, 'fire', { vzScale: 84, vzY: -7, overlayFont: 'Anton', overlayPosition: 'bottom-center', lyricStyle: 'pop', fxGrain: 35, eqBass: 4 });
    add('channel-3', 'Channel 3', 'nostalgic eerie', 'synthwave ambient', '#66ff66', W, 0, 'matrix', { fxVhs: 60, fxScanlines: true, overlayFont: 'Orbitron', shakeMode: 'off', vzMirror: 'h' });
    add('faded-denim', 'Faded Denim', 'nostalgic calm', 'indie rock', '#457b9d', P, 1, 'arctic', { shakeMode: 'gentle', colorGrade: 'warm-fade', fxGrain: 45, overlayFont: 'Bebas Neue', vzY: 12 });

    // ---- dark ----
    add('black-ice', 'Black Ice', 'dark aggressive', 'phonk drill', '#a8dadc', V, 12, 'arctic', { ...HARD, phonkBgTheme: 'none', overlayFont: 'New Rocker', overlayPosition: 'top-center', lyricStyle: 'kinetic', fxGrain: 20 });
    add('crimson-ritual', 'Crimson Ritual', 'dark eerie', 'phonk rock', '#ff0033', V, 12, 'fire', { ...HARD, phonkBgTheme: 'mage', atmosphere: 'embers', overlayFont: 'New Rocker', overlayPosition: 'bottom-center', phonkIntroEnabled: true, phonkIntroDuration: 3.5 });
    add('night-shift', 'Night Shift', 'dark focus', 'techno hiphop', '#64748b', W, 8, 'noir', { predictiveIntensity: 1, colorGrade: 'noir', overlayFont: 'Space Grotesk', smoothing: 0.78 });
    add('concrete-jungle', 'Concrete Jungle', 'dark energetic', 'drill hiphop', '#e2e8f0', V, 0, 'noir', { shakeMode: 'punchy', eqBass: 6, overlayFont: 'Anton', overlayPosition: 'top-center', lyricStyle: 'pop', fxZoomBlur: 25, vzY: 16, fxGrain: 40, layers: [frame('#ffffff', { opacity: 0.35 })] });
    add('deep-current', 'Deep Current', 'dark calm', 'techno ambient house', '#0066ff', W, 14, 'ocean', { fxTrails: 55, shakeMode: 'gentle', overlayFont: 'Syne', orbStyle: 'rings', vzScale: 115 });
    add('smoke-and-mirrors', 'Smoke and Mirrors', 'dark cinematic', 'rnb hiphop', '#a855f7', V, 1, 'synthwave', { vzMirror: 'quad', atmosphere: 'haze', overlayFont: 'Cinzel', overlayPosition: 'top-center', lyricStyle: 'neon', fxTrails: 40 });
    add('oil-slick', 'Oil Slick', 'dark dreamy', 'slowed phonk', '#00ff88', V, 7, 'trapneon', { shakeMode: 'gentle', overlayFont: 'Syne', overlayPosition: 'center', colorGrade: 'sad-blue', fxChromatic: 35, lyricStyle: 'cinematic' });

    // ---- aggressive ----
    add('redline', 'Redline', 'aggressive energetic', 'phonk dnb', '#ff0055', V, 12, 'cyberpunk', { ...HARD, phonkBgTheme: 'drift', overlayFont: 'Orbitron', overlayPosition: 'bottom-center', fxZoomBlur: 50, fxChromatic: 45, handheldCam: true });
    add('gym-demon', 'Gym Demon', 'aggressive dark', 'phonk rock drill', '#ff6600', V, 13, 'fire', { ...HARD, radialStyle: 'blocks', overlayFont: 'Anton', overlayPosition: 'top-center', lyricStyle: 'kinetic', atmosphere: 'embers', fxLens: 60, fxZoomBlur: 30 });
    add('toxic-spill', 'Toxic Spill', 'aggressive eerie', 'phonk funk edm', '#39ff14', V, 9, 'matrix', { ...HARD, fxGlitch: 35, overlayFont: 'Anton', overlayPosition: 'bottom-center', lyricStyle: 'pop' });
    add('steel-factory', 'Steel Factory', 'aggressive dark', 'techno dnb', '#94a3b8', W, 9, 'noir', { ...HARD, overlayFont: 'Bebas Neue', fxScanlines: true, fxGrain: 35, fxLens: 40 });
    add('mosh-pit', 'Mosh Pit', 'aggressive energetic', 'rock dnb', '#ff0000', W, 6, 'fire', { ...HARD, overlayFont: 'New Rocker', overlayPosition: 'top-center', lyricStyle: 'kinetic', atmosphere: 'haze', fxZoomBlur: 45 });
    add('knockout', 'Knockout', 'aggressive uplifting', 'hiphop drill', '#fbbf24', V, 0, 'gold', { ...HARD, overlayFont: 'Anton', overlayPosition: 'top-center', lyricStyle: 'pop', vzBounce: 45, vzY: 14, fxLens: 35 });
    add('volt', 'Volt', 'aggressive energetic', 'edm dnb funk', '#00f2ff', V, 14, 'cyberpunk', { ...HARD, vzBounce: 60, fxTrails: 40, overlayFont: 'Orbitron', overlayPosition: 'bottom-center', fxChromatic: 40 });

    // ---- energetic ----
    add('main-stage', 'Main Stage', 'energetic uplifting', 'edm house', '#ff00ff', W, 6, 'rainbow', { shakeMode: 'punchy', predictiveIntensity: 1.2, overlayFont: 'Bebas Neue', overlayPosition: 'top-center', atmosphere: 'haze', eqBass: 5 });
    add('neon-rush', 'Neon Rush', 'energetic aggressive', 'edm funk pop', '#ff0099', V, 9, 'cyberpunk', { shakeMode: 'punchy', predictiveIntensity: 1.2, fxRays: 45, overlayFont: 'Orbitron', overlayPosition: 'top-center', lyricStyle: 'neon', eqBass: 5 });
    add('carnival', 'Carnival', 'energetic uplifting', 'funk house pop hindi', '#ffff00', V, 13, 'rainbow', { radialStyle: 'dots', shakeMode: 'punchy', hueCycle: true, hueCycleSpeed: 18, overlayFont: 'Anton', overlayPosition: 'bottom-center', lyricStyle: 'pop', vzBounce: 35 });
    add('subwoofer', 'Subwoofer', 'energetic dark', 'house techno drill', '#00c4ff', S, 13, 'trapneon', { vzScale: 84, vzY: -7, radialStyle: 'bars', shakeMode: 'punchy', vzBass: 170, fxLens: 70, overlayFont: 'Bebas Neue', overlayPosition: 'bottom-center', eqBass: 7 });
    add('pixel-party', 'Pixel Party', 'energetic nostalgic', 'pop edm', '#05ffa1', W, 0, 'rainbow', { shakeMode: 'gentle', fxScanlines: true, overlayFont: 'Orbitron', overlayPosition: 'top-center', vzMirror: 'v', bloomIntensity: 70 });
    add('jump-cut', 'Jump Cut', 'energetic aggressive', 'hiphop funk dnb', '#ff2a85', V, 6, 'cyberpunk', { ...HARD, fxGlitch: 25, overlayFont: 'Anton', overlayPosition: 'top-center', lyricStyle: 'kinetic', fxZoomBlur: 40 });
    add('hyperdrive', 'Hyperdrive', 'energetic cinematic', 'techno edm synthwave', '#a855f7', W, 9, 'synthwave', { shakeMode: 'punchy', predictiveIntensity: 1.2, fxTrails: 50, vzSpin: 12, overlayFont: 'Orbitron' });

    // ---- uplifting ----
    add('golden-hour', 'Golden Hour', 'uplifting romantic', 'pop indie hindi', '#ffbe0b', V, 10, 'sunset', { shakeMode: 'off', fxRays: 50, colorGrade: 'warm-fade', overlayFont: 'Montserrat', overlayPosition: 'top-center', lyricStyle: 'karaoke-fill', atmosphere: 'dust' });
    add('sunrise-run', 'Sunrise Run', 'uplifting energetic', 'edm house pop', '#fb5607', W, 8, 'sunset', { shakeMode: 'gentle', fxRays: 30, overlayFont: 'Bebas Neue', overlayPosition: 'top-center', predictiveIntensity: 1 });
    add('confetti', 'Confetti', 'uplifting energetic', 'pop house hindi', '#ff71ce', S, 3, 'rainbow', { shakeMode: 'gentle', vzBounce: 40, overlayFont: 'Syne', overlayPosition: 'center', lyricStyle: 'pop', bloomIntensity: 70 });
    add('victory-lap', 'Victory Lap', 'uplifting cinematic', 'hiphop pop', '#fcf6ba', W, 13, 'gold', { radialStyle: 'bars', shakeMode: 'gentle', fxRays: 40, overlayFont: 'Cinzel', overlayPosition: 'bottom-left' });
    add('lemonade', 'Lemonade', 'uplifting calm', 'indie pop jazz', '#fee440', P, 5, 'rainbow', { shakeMode: 'off', overlayFont: 'Syne', overlayPosition: 'bottom-center', colorGrade: 'warm-fade' });
    add('open-road', 'Open Road', 'uplifting nostalgic', 'rock indie synthwave', '#00f5d4', W, 11, 'synthwave', { shakeMode: 'gentle', fxRays: 20, overlayFont: 'Montserrat', overlayPosition: 'top-center', lyricStyle: 'stack' });
    add('choir-of-light', 'Choir of Light', 'uplifting cinematic', 'piano ambient', '#f1faee', W, 14, 'gold', { ...STILL, fxRays: 60, overlayFont: 'Cinzel', overlayPosition: 'bottom-left' });

    // ---- cinematic ----
    add('end-credits', 'End Credits', 'cinematic sad', 'piano indie', '#cbd5e1', W, 1, 'melancholy', { ...STILL, overlayFont: 'Cinzel', overlayPosition: 'center', vzScale: 70, vzY: 28, fxGrain: 25, lyricStyle: 'cinematic-line', layers: [{ type: 'shape', shape: 'rect', name: 'Top bar', color: '#000000', filled: true, w: 1.02, h: 0.11, y: 0.05, glow: 0, anim: 'none' }, { type: 'shape', shape: 'rect', name: 'Bottom bar', color: '#000000', filled: true, w: 1.02, h: 0.11, y: 0.95, glow: 0, anim: 'none' }] });
    add('blade-city', 'Blade City', 'cinematic dark', 'synthwave techno', '#ff6600', W, 4, 'fire', { bloomIntensity: 70, sensitivity: 2.3, shakeMode: 'off', atmosphere: 'haze', overlayFont: 'Orbitron', fxGrain: 20, fxChromatic: 20 });
    add('titan', 'Titan', 'cinematic aggressive', 'rock edm piano', '#60a5fa', W, 8, 'ocean', { shakeMode: 'punchy', atmosphere: 'storm', overlayFont: 'Cinzel', overlayPosition: 'top-center', predictiveIntensity: 1.2, eqBass: 5 });
    add('desert-mirage', 'Desert Mirage', 'cinematic dreamy', 'house ambient hindi', '#fbbf24', W, 8, 'gold', { shakeMode: 'off', atmosphere: 'dust', colorGrade: 'warm-fade', overlayFont: 'Cinzel', overlayPosition: 'top-center', smoothing: 0.9 });
    add('northern-epic', 'Northern Epic', 'cinematic uplifting', 'ambient rock piano', '#00f5d4', W, 10, 'trapneon', { shakeMode: 'gentle', atmosphere: 'snow', overlayFont: 'Cinzel', overlayPosition: 'top-center', fxRays: 30, vzScale: 125 });
    add('noir-detective', 'Noir Detective', 'cinematic dark', 'jazz hiphop', '#e2e8f0', W, 2, 'noir', { ...STILL, colorGrade: 'noir', atmosphere: 'rain', overlayFont: 'Playfair Display', fxGrain: 45 });

    // ---- eerie ----
    add('hollow', 'Hollow', 'eerie dark', 'ambient slowed', '#94a3b8', V, 14, 'arctic', { ...STILL, fxTrails: 75, colorGrade: 'noir', overlayFont: 'New Rocker', overlayPosition: 'top-center', lyricStyle: 'cinematic', fxGrain: 45 });
    add('kaleido-crypt', 'Kaleido Crypt', 'eerie aggressive', 'phonk techno', '#8338ec', S, 9, 'melancholy', { vzScale: 84, vzY: -7, shakeMode: 'punchy', vzMirror: 'k8', overlayFont: 'New Rocker', overlayPosition: 'bottom-center', fxTrails: 35 });
    add('witching-hour', 'Witching Hour', 'eerie dark', 'phonk rock slowed', '#22c55e', V, 12, 'matrix', { shakeMode: 'punchy', phonkBgTheme: 'mage', atmosphere: 'storm', overlayFont: 'New Rocker', overlayPosition: 'top-center', eqBass: 6, handheldCam: true });
    add('static-ghost', 'Static Ghost', 'eerie nostalgic', 'ambient techno', '#cbd5e1', W, 1, 'cyberpunk', { shakeMode: 'off', fxVhs: 70, fxGlitch: 20, fxGrain: 60, colorGrade: 'noir', overlayFont: 'Bebas Neue', overlayPosition: 'bottom-center' });
    add('spider-silk', 'Spider Silk', 'eerie dreamy', 'ambient piano', '#f8fafc', S, 3, 'arctic', { ...STILL, vzScale: 84, vzY: -7, vzMirror: 'k6', fxTrails: 50, overlayFont: 'Cinzel', overlayPosition: 'bottom-center' });
    add('red-moon', 'Red Moon', 'eerie cinematic', 'phonk drill', '#ff0055', V, 11, 'fire', { shakeMode: 'gentle', atmosphere: 'storm', overlayFont: 'New Rocker', overlayPosition: 'top-center', lyricStyle: 'neon', fxGrain: 25 });

    // ---- focus ----
    add('deep-work', 'Deep Work', 'focus calm', 'lofi techno ambient', '#64748b', W, 0, 'arctic', { ...STILL, sensitivity: 1.1, bloomIntensity: 30, vzScale: 80, vzY: 14, fxProgressBar: true });
    add('night-library', 'Night Library', 'focus nostalgic', 'jazz piano lofi', '#bf953f', W, 5, 'sunset', { ...STILL, atmosphere: 'rain', overlayFont: 'Playfair Display' });
    add('clean-voice', 'Clean Voice', 'focus calm', 'podcast', '#6366f1', V, 1, 'synthwave', { ...STILL, eqMid: 4, eqTreble: 2, overlayFont: 'Space Grotesk', overlayPosition: 'top-center', lyricStyle: 'karaoke-fill', vzY: 8, vzScale: 90, bloomIntensity: 35 });
    add('interview', 'Interview', 'focus uplifting', 'podcast', '#0066ff', S, 13, 'ocean', { ...STILL, vzY: -7, radialStyle: 'wave', eqMid: 4, overlayPosition: 'bottom-center', lyricStyle: 'subtitle', vzScale: 84 });
    add('code-session', 'Code Session', 'focus dark', 'techno lofi synthwave', '#00ff00', W, 3, 'matrix', { ...STILL, fxScanlines: true, overlayFont: 'Orbitron', vzOpacity: 80, layers: [viz(0, { h: 0.22, y: 0.88, opacity: 0.8 })] });
    add('minimal-line', 'Minimal Line', 'focus calm', 'podcast ambient house', '#f8fafc', W, 1, 'arctic', { ...STILL, vzScale: 62, bloomIntensity: 20, fxVignette: false, overlayPosition: 'bottom-center' });

    // ---- Spotify Canvas (short, silent, vertical loops: no text) ----
    add('canvas-orbit', 'Canvas: Orbit', 'dreamy focus', 'pop edm rnb', '#8338ec', V, 14, 'sunset', { shakeMode: 'off', vzSpin: 0, fxTrails: 35, lyricStyle: 'off', fxProgressBar: false }, { plats: 1, words: 'spotify canvas loop' });
    add('canvas-ink', 'Canvas: Ink', 'dark calm', 'hiphop rnb indie', '#e2e8f0', V, 10, 'noir', { shakeMode: 'off', lyricStyle: 'off', fxProgressBar: false, fxGrain: 30 }, { plats: 1, words: 'spotify canvas loop' });
    add('canvas-ember', 'Canvas: Ember', 'romantic cinematic', 'rock rnb pop', '#ff6600', V, 3, 'fire', { shakeMode: 'off', atmosphere: 'embers', lyricStyle: 'off', fxProgressBar: false, fxRays: 30 }, { plats: 1, words: 'spotify canvas loop' });

    out.forEach((p) => { if (p.plats) { p.for = ['canvas', 'shorts']; delete p.plats; } });
    window.WaveForgePresets = out;

    window.WaveForgeTemplateTags = {
        'edge-glow-slowed': { moods: ['dreamy', 'sad'], genres: ['slowed', 'pop', 'hindi'] },
        'rainy-sad-piano': { moods: ['sad', 'calm'], genres: ['piano', 'lofi'] },
        'cozy-cassette-lofi': { moods: ['calm', 'nostalgic'], genres: ['lofi'] },
        'midnight-vinyl-lofi': { moods: ['calm', 'dark'], genres: ['lofi', 'jazz'] },
        'sad-lofi-piano': { moods: ['sad', 'focus'], genres: ['lofi', 'piano'] },
        'aurora-dream-pop': { moods: ['dreamy', 'uplifting'], genres: ['pop', 'indie', 'ambient'] },
        'lofi-chill-wave': { moods: ['calm', 'focus'], genres: ['lofi'] },
        'ambient-constellation': { moods: ['dreamy', 'focus'], genres: ['ambient', 'indie'] },
        'youtube-type-beat': { moods: ['energetic', 'dark'], genres: ['hiphop', 'drill'] },
        'vinyl-pop-single': { moods: ['romantic', 'uplifting'], genres: ['pop', 'rnb'] },
        'party-club-lasers': { moods: ['energetic', 'uplifting'], genres: ['edm', 'house', 'hindi'] },
        'topographic-techno': { moods: ['energetic', 'cinematic'], genres: ['techno', 'edm'] },
        'hardtekk-mage': { moods: ['aggressive', 'dark'], genres: ['phonk', 'techno'] },
        'drift-phonk-crimson': { moods: ['aggressive', 'nostalgic'], genres: ['phonk', 'synthwave'] },
        'brazilian-funk': { moods: ['aggressive', 'energetic'], genres: ['funk', 'phonk'] },
        'podcast-clean-studio': { moods: ['focus', 'calm'], genres: ['podcast'] }
    };
})();
