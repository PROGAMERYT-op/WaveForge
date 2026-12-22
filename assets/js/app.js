/**
 * WaveForge Music Visualizer Studio v12.11.0
 * Features:
 *  - 15 Visualization Modes + Emotion AI Auto-Director & Mood Atmosphere layers
 *  - 1-Click Templates Hub (15 emotion & genre presets + 3-step guided workflow bar)
 *  - 3-Band Hardware Equalizer, On-Canvas Typography, Post-FX & 4 Aspect Ratios
 *  - Zero-Suspend Radix-2 FFT Turbo MP4 Export Engine (with automatic mobile codec/resolution negotiation & neon glow preservation)
 *  - Instant, watermark-free download (no ad timer)
 */
(function () {
    'use strict';

    // ============================================
    // TRENDING TEMPLATES REGISTRY (v12.1 — 16 Emotion & Genre Presets)
    // ============================================
    const TRENDING_TEMPLATES = [
        {
            id: 'edge-glow-slowed',
            genre: 'lofi',
            styleKey: 'sad-lofi',
            name: 'Slowed + Reverb Edge Glow',
            tag: 'SLOWED + REVERB EDIT',
            fontLabel: 'Font: Montserrat Italic (Edit)',
            desc: '16:9 Widescreen • Your Artwork Framed by Glowing Edge Waveforms • Beat Zoom-Blur Punch & Big Italic Title for Slowed + Reverb Edits',
            color: '#f9a8d4',
            speed: 1,
            settings: {
                mode: 7,
                aspectRatio: '16:9',
                waveColor: '#f9a8d4',
                palette: 'sunset',
                overlayFont: 'Montserrat',
                overlayPosition: 'center',
                atmosphere: 'off',
                phonkIntroEnabled: false,
                phonkIntroDuration: 0,
                shakeMode: 'gentle',
                logoShakeIntensity: 0,
                beatEnabled: true,
                smoothing: 0.8,
                eqBass: 2,
                eqMid: 0,
                eqTreble: 1,
                sensitivity: 1.5,
                bloomIntensity: 45,
                predictiveIntensity: 0.6,
                fxVignette: true,
                fxScanlines: false,
                mirror: false,
                fxChromatic: 0,
                fxGlitch: 0,
                fxVhs: 0,
                fxZoomBlur: 0
            }
        },
        {
            id: 'rainy-sad-piano',
            genre: 'lofi',
            styleKey: 'sad-lofi',
            name: 'Rainy Window Sad Piano',
            tag: 'SAD & MELANCHOLY',
            fontLabel: 'Font: Cinzel (Emotional)',
            desc: '16:9 Widescreen • Rain on Night Glass, Blurred Streetlamps & Soft Water Ripples • Zero Shake for Sad Piano & Late-Night Beats',
            color: '#60a5fa',
            speed: 1,
            settings: {
                mode: 4,
                aspectRatio: '16:9',
                waveColor: '#60a5fa',
                palette: 'melancholy',
                overlayFont: 'Cinzel',
                atmosphere: 'off',
                phonkIntroEnabled: false,
                phonkIntroDuration: 0,
                shakeMode: 'off',
                logoShakeIntensity: 0,
                beatEnabled: false,
                smoothing: 0.92,
                eqBass: 0,
                eqMid: 1,
                eqTreble: -1,
                sensitivity: 1.3,
                bloomIntensity: 50,
                predictiveIntensity: 0,
                fxVignette: true,
                fxScanlines: false,
                mirror: false,
                fxChromatic: 0,
                fxGlitch: 0,
                fxVhs: 14,
                fxZoomBlur: 0
            }
        },
        {
            id: 'cozy-cassette-lofi',
            genre: 'lofi',
            styleKey: 'lofi',
            name: 'Cozy Cassette Lo-Fi',
            tag: 'COZY LO-FI TAPE',
            fontLabel: 'Font: Syne (Warm)',
            desc: '16:9 Widescreen • Retro Analog Cassette Deck with Spinning Reels, Dual Backlit VU Meters & Warm Dust • Zero Screen Shake',
            color: '#f59e0b',
            speed: 1,
            settings: {
                mode: 5,
                aspectRatio: '16:9',
                waveColor: '#f59e0b',
                palette: 'sunset',
                overlayFont: 'Syne',
                atmosphere: 'dust',
                phonkIntroEnabled: false,
                phonkIntroDuration: 0,
                shakeMode: 'off',
                logoShakeIntensity: 0,
                beatEnabled: false,
                smoothing: 0.90,
                eqBass: 2,
                eqMid: 1,
                eqTreble: -1,
                sensitivity: 1.35,
                bloomIntensity: 48,
                predictiveIntensity: 0,
                fxVignette: true,
                fxScanlines: false,
                mirror: false,
                fxChromatic: 0,
                fxGlitch: 0,
                fxVhs: 22,
                fxZoomBlur: 0
            }
        },
        {
            id: 'midnight-vinyl-lofi',
            genre: 'lofi',
            name: 'Midnight Vinyl Lo-Fi',
            tag: 'VINYL & LO-FI',
            fontLabel: 'Font: Cinzel (Warm)',
            desc: '1:1 Square • Spinning 12" Vinyl Record with Cover-Art Label & Tonearm • Warm Lo-Fi Dust & Zero Screen Shake',
            color: '#f59e0b',
            speed: 1,
            settings: {
                mode: 2,
                aspectRatio: '1:1',
                waveColor: '#f59e0b',
                palette: 'sunset',
                overlayFont: 'Cinzel',
                atmosphere: 'dust',
                phonkIntroEnabled: false,
                phonkIntroDuration: 0,
                shakeMode: 'off',
                logoShakeIntensity: 0,
                beatEnabled: false,
                smoothing: 0.90,
                eqBass: 1,
                eqMid: 1,
                eqTreble: -1,
                sensitivity: 1.35,
                bloomIntensity: 52,
                predictiveIntensity: 0,
                fxVignette: true,
                fxScanlines: false,
                mirror: false,
                fxChromatic: 0,
                fxGlitch: 0,
                fxVhs: 18,
                fxZoomBlur: 0
            }
        },
        {
            id: 'sad-lofi-piano',
            genre: 'lofi',
            name: 'Sad Lo-Fi Waveform',
            tag: 'SAD WAVEFORM',
            fontLabel: 'Font: Cinzel (Emotional)',
            desc: '16:9 Widescreen • Melancholic Rain-Blue Oscilloscope + Falling Rain Overlay • Zero Shake & Soft Nostalgic VHS Grain',
            color: '#60a5fa',
            speed: 1,
            settings: {
                mode: 1,
                aspectRatio: '16:9',
                waveColor: '#60a5fa',
                palette: 'melancholy',
                overlayFont: 'Cinzel',
                atmosphere: 'rain',
                phonkIntroEnabled: false,
                phonkIntroDuration: 0,
                shakeMode: 'off',
                logoShakeIntensity: 0,
                beatEnabled: false,
                smoothing: 0.91,
                eqBass: 0,
                eqMid: 1,
                eqTreble: -1,
                sensitivity: 1.25,
                bloomIntensity: 52,
                predictiveIntensity: 0,
                fxVignette: true,
                fxScanlines: false,
                mirror: false,
                fxChromatic: 0,
                fxGlitch: 0,
                fxVhs: 20,
                fxZoomBlur: 0
            }
        },
        {
            id: 'aurora-dream-pop',
            genre: 'lofi',
            styleKey: 'ambient',
            name: 'Aurora Dream Pop',
            tag: 'DREAM POP & INDIE',
            fontLabel: 'Font: Syne (Ethereal)',
            desc: '16:9 Widescreen • Flowing Northern Lights Silk Ribbons & Starlight Snow • Zero Shake for Vocals, Indie & Ambient',
            color: '#38bdf8',
            speed: 1,
            settings: {
                mode: 10,
                aspectRatio: '16:9',
                waveColor: '#38bdf8',
                palette: 'ocean',
                overlayFont: 'Syne',
                atmosphere: 'snow',
                phonkIntroEnabled: false,
                phonkIntroDuration: 0,
                shakeMode: 'off',
                logoShakeIntensity: 0,
                beatEnabled: false,
                smoothing: 0.90,
                eqBass: 1,
                eqMid: 2,
                eqTreble: 2,
                sensitivity: 1.4,
                bloomIntensity: 62,
                predictiveIntensity: 0,
                fxVignette: true,
                fxScanlines: false,
                mirror: false,
                fxChromatic: 0,
                fxGlitch: 0,
                fxVhs: 0,
                fxZoomBlur: 0
            }
        },
        {
            id: 'lofi-chill-wave',
            genre: 'lofi',
            name: 'Lo-Fi Sunset Waveform',
            tag: 'LO-FI & CHILL',
            fontLabel: 'Font: Syne (Clean Wide)',
            desc: '16:9 Widescreen • Smooth Oscilloscope Ribbons • Warm Sunset Palette • Floating Dust & Subtle Analog VHS Grain',
            color: '#f59e0b',
            speed: 1,
            settings: {
                mode: 1,
                aspectRatio: '16:9',
                waveColor: '#f59e0b',
                palette: 'sunset',
                overlayFont: 'Syne',
                atmosphere: 'dust',
                phonkIntroEnabled: false,
                phonkIntroDuration: 0,
                eqBass: 2,
                eqMid: 1,
                eqTreble: -1,
                shakeMode: 'off',
                logoShakeIntensity: 0,
                beatEnabled: false,
                smoothing: 0.89,
                sensitivity: 1.35,
                bloomIntensity: 55,
                predictiveIntensity: 0,
                fxVignette: true,
                fxScanlines: false,
                mirror: false,
                fxChromatic: 8,
                fxGlitch: 0,
                fxVhs: 24,
                fxZoomBlur: 0
            }
        },
        {
            id: 'ambient-constellation',
            genre: 'lofi',
            name: 'Ambient & Indie Stars',
            tag: 'INDIE & AMBIENT',
            fontLabel: 'Font: Space Grotesk',
            desc: '16:9 Widescreen • Quantum Particle Constellation • Arctic Palette & Soft Snowfall for Acoustic & Meditation',
            color: '#38bdf8',
            speed: 1,
            settings: {
                mode: 3,
                aspectRatio: '16:9',
                waveColor: '#38bdf8',
                palette: 'arctic',
                overlayFont: 'Space Grotesk',
                atmosphere: 'snow',
                phonkIntroEnabled: false,
                phonkIntroDuration: 0,
                eqBass: 1,
                eqMid: 2,
                eqTreble: 2,
                shakeMode: 'off',
                logoShakeIntensity: 0,
                beatEnabled: false,
                smoothing: 0.90,
                sensitivity: 1.4,
                bloomIntensity: 58,
                predictiveIntensity: 0,
                fxVignette: true,
                fxScanlines: false,
                mirror: false,
                fxChromatic: 0,
                fxGlitch: 0,
                fxVhs: 0,
                fxZoomBlur: 0
            }
        },
        {
            id: 'youtube-type-beat',
            genre: 'hiphop',
            name: 'Hip-Hop & Type-Beat 16:9',
            tag: 'HIP-HOP & BEATS',
            fontLabel: 'Font: Bebas Neue (Clean)',
            desc: '16:9 Widescreen • Studio Bar Spectrum Analyzer • Glossy Floor Reflection • Peak LEDs & Gentle Kick Bounce',
            color: '#6366f1',
            speed: 1,
            settings: {
                mode: 0,
                aspectRatio: '16:9',
                waveColor: '#6366f1',
                palette: 'cyberpunk',
                overlayFont: 'Bebas Neue',
                atmosphere: 'off',
                phonkIntroEnabled: false,
                phonkIntroDuration: 0,
                shakeMode: 'gentle',
                logoShakeIntensity: 8,
                eqBass: 5,
                eqMid: 1,
                eqTreble: 2,
                sensitivity: 1.55,
                bloomIntensity: 62,
                predictiveIntensity: 0.85,
                fxVignette: true,
                fxScanlines: false,
                mirror: false,
                fxChromatic: 10,
                fxGlitch: 0,
                fxVhs: 0,
                fxZoomBlur: 10
            }
        },
        {
            id: 'vinyl-pop-single',
            genre: 'hiphop',
            name: 'Pop & R&B Vinyl Release',
            tag: 'POP & R&B SINGLE',
            fontLabel: 'Font: Cinzel (Luxury)',
            desc: '9:16 Vertical • 24K Gold Spinning Vinyl Showcase with Cover-Art Center Label & Glassmorphism Player Card',
            color: '#fbbf24',
            speed: 1,
            settings: {
                mode: 2,
                aspectRatio: '9:16',
                waveColor: '#fbbf24',
                palette: 'gold',
                overlayFont: 'Cinzel',
                atmosphere: 'dust',
                phonkIntroEnabled: false,
                phonkIntroDuration: 0,
                shakeMode: 'gentle',
                logoShakeIntensity: 6,
                fxPlayerCard: true,
                eqBass: 4,
                eqMid: 2,
                eqTreble: 2,
                sensitivity: 1.45,
                bloomIntensity: 60,
                predictiveIntensity: 0.6,
                fxVignette: true,
                fxScanlines: false,
                mirror: false,
                fxChromatic: 0,
                fxGlitch: 0,
                fxVhs: 0,
                fxZoomBlur: 0
            }
        },
        {
            id: 'party-club-lasers',
            genre: 'edm',
            styleKey: 'party',
            name: 'High-Bass Party & Club',
            tag: 'PARTY & FESTIVAL',
            fontLabel: 'Font: Anton (High Energy)',
            desc: '16:9 Widescreen • Sweeping Volumetric Club Laser Beams, Beat Strobes, Floor Shockwaves & High-Bass Drop Shake',
            color: '#00f2ff',
            speed: 1,
            settings: {
                mode: 6,
                aspectRatio: '16:9',
                waveColor: '#00f2ff',
                palette: 'cyberpunk',
                overlayFont: 'Anton',
                atmosphere: 'haze',
                phonkIntroEnabled: false,
                phonkIntroDuration: 0,
                shakeMode: 'extreme',
                logoShakeIntensity: 18,
                eqBass: 8,
                eqMid: 0,
                eqTreble: 3,
                sensitivity: 1.75,
                bloomIntensity: 78,
                predictiveIntensity: 1.3,
                fxVignette: true,
                fxScanlines: false,
                mirror: false,
                fxChromatic: 22,
                fxGlitch: 8,
                fxVhs: 0,
                fxZoomBlur: 28
            }
        },
        {
            id: 'topographic-techno',
            genre: 'edm',
            name: '3D Topographic Techno',
            tag: 'EDM & TECHNO',
            fontLabel: 'Font: Space Grotesk',
            desc: '16:9 Widescreen • 3D Scrolling Audio Terrain Mountains • Glacier Cyan Ridge Crests & Precision Drop Shake',
            color: '#00f2ff',
            speed: 1,
            settings: {
                mode: 8,
                aspectRatio: '16:9',
                waveColor: '#00f2ff',
                palette: 'cyberpunk',
                overlayFont: 'Space Grotesk',
                atmosphere: 'haze',
                phonkIntroEnabled: false,
                phonkIntroDuration: 0,
                shakeMode: 'punchy',
                logoShakeIntensity: 14,
                eqBass: 7,
                eqMid: 0,
                eqTreble: 3,
                sensitivity: 1.65,
                bloomIntensity: 70,
                predictiveIntensity: 1.05,
                fxVignette: true,
                fxScanlines: false,
                mirror: false,
                fxChromatic: 18,
                fxGlitch: 0,
                fxVhs: 0,
                fxZoomBlur: 20
            }
        },
        {
            id: 'drift-phonk-crimson',
            genre: 'synthwave',
            name: 'Synthwave Outrun 80s',
            tag: 'SYNTHWAVE & RETRO',
            fontLabel: 'Font: Orbitron (Retro)',
            desc: '9:16 Vertical • 80s Outrun Sun, Laser Grid Horizon & Audio Mountains • CRT Scanlines & Analog Tape Drift',
            color: '#ff0055',
            speed: 1,
            settings: {
                mode: 11,
                aspectRatio: '9:16',
                waveColor: '#ff0055',
                palette: 'fire',
                overlayFont: 'Orbitron',
                atmosphere: 'off',
                phonkIntroEnabled: false,
                phonkIntroDuration: 0,
                shakeMode: 'punchy',
                logoShakeIntensity: 12,
                eqBass: 6,
                eqMid: 2,
                eqTreble: 2,
                sensitivity: 1.7,
                bloomIntensity: 72,
                predictiveIntensity: 1.0,
                fxVignette: true,
                fxScanlines: true,
                mirror: false,
                fxChromatic: 25,
                fxGlitch: 10,
                fxVhs: 32,
                fxZoomBlur: 18
            }
        },
        {
            id: 'hardtekk-mage',
            genre: 'phonk',
            name: 'Phonk & Hardtekk Ring',
            tag: 'PHONK & HARDTEKK',
            fontLabel: 'Font: New Rocker',
            desc: '9:16 Vertical • Liquid Neon Plasma Ring • Optional 3.5s AirPods Volume Intro • Rising Embers & Drop-Locked Shake',
            color: '#a855f7',
            speed: 1,
            settings: {
                mode: 12,
                aspectRatio: '9:16',
                waveColor: '#a855f7',
                palette: 'synthwave',
                overlayFont: 'New Rocker',
                atmosphere: 'embers',
                phonkIntroEnabled: true,
                phonkIntroDuration: 3.5,
                phonkBgTheme: 'mage',
                shakeMode: 'extreme',
                logoShakeIntensity: 18,
                handheldCam: true,
                handheldIntensity: 1,
                logoGlowSize: 42,
                logoParticles: true,
                eqBass: 8,
                eqMid: 1,
                eqTreble: 3,
                sensitivity: 1.65,
                bloomIntensity: 68,
                predictiveIntensity: 1.25,
                fxVignette: true,
                fxScanlines: false,
                mirror: false,
                fxChromatic: 25,
                fxGlitch: 10,
                fxVhs: 0,
                fxZoomBlur: 35
            }
        },
        {
            id: 'brazilian-funk',
            genre: 'phonk',
            name: 'Brazilian Funk Tunnel',
            tag: 'FUNK & CLUB',
            fontLabel: 'Font: Anton (Bold)',
            desc: '9:16 Vertical • Emerald 3D Hyperspace Octagon Tunnel • +9dB Sub-Bass EQ & Extreme Kick-Locked Shake',
            color: '#00ff88',
            speed: 1,
            settings: {
                mode: 9,
                aspectRatio: '9:16',
                waveColor: '#00ff88',
                palette: 'trapneon',
                overlayFont: 'Anton',
                atmosphere: 'embers',
                phonkIntroEnabled: false,
                phonkIntroDuration: 0,
                shakeMode: 'extreme',
                logoShakeIntensity: 20,
                eqBass: 9,
                eqMid: 0,
                eqTreble: 4,
                sensitivity: 1.85,
                bloomIntensity: 74,
                predictiveIntensity: 1.35,
                fxVignette: true,
                fxScanlines: false,
                mirror: false,
                fxChromatic: 30,
                fxGlitch: 20,
                fxVhs: 0,
                fxZoomBlur: 30
            }
        },
        {
            id: 'podcast-clean-studio',
            genre: 'podcast',
            name: 'Podcast & Spoken Studio',
            tag: 'PODCAST & VOICE',
            fontLabel: 'Font: Space Grotesk',
            desc: '16:9 Widescreen • Minimalist Noir Bar Spectrum • Vocal Clarity EQ (+4dB Mid) • Zero Shake & Clean Typography',
            color: '#e4e4e7',
            speed: 1,
            settings: {
                mode: 0,
                aspectRatio: '16:9',
                waveColor: '#e4e4e7',
                palette: 'noir',
                overlayFont: 'Space Grotesk',
                atmosphere: 'off',
                phonkIntroEnabled: false,
                phonkIntroDuration: 0,
                shakeMode: 'off',
                logoShakeIntensity: 0,
                beatEnabled: false,
                smoothing: 0.86,
                eqBass: 2,
                eqMid: 4,
                eqTreble: 3,
                sensitivity: 1.45,
                bloomIntensity: 30,
                predictiveIntensity: 0,
                fxVignette: true,
                fxScanlines: false,
                mirror: false,
                fxChromatic: 0,
                fxGlitch: 0,
                fxVhs: 0,
                fxZoomBlur: 0
            }
        }
    ];


    const MUSIC_STYLES = [
        { id: 'sad-lofi', label: '🌧️ Sad Piano', templateId: 'rainy-sad-piano' },
        { id: 'lofi', label: '📼 Cozy Lo-Fi', templateId: 'cozy-cassette-lofi' },
        { id: 'ambient', label: '🌌 Dream / Indie', templateId: 'aurora-dream-pop' },
        { id: 'hiphop', label: '📊 Hip-Hop / Pop', templateId: 'youtube-type-beat' },
        { id: 'party', label: '🎆 Party / Club', templateId: 'party-club-lasers' },
        { id: 'edm', label: '🏔️ 3D Techno', templateId: 'topographic-techno' },
        { id: 'synthwave', label: '🌆 Synthwave', templateId: 'drift-phonk-crimson' },
        { id: 'phonk', label: '😈 Phonk / Funk', templateId: 'hardtekk-mage' },
        { id: 'podcast', label: '🎙️ Podcast', templateId: 'podcast-clean-studio' }
    ];

    // ============================================
    // GLOBAL STATE & CONFIGURATION
    // ============================================

    const APP_STATE = {
        isPlaying: false,
        mode: 12,
        lastTime: 0,
        fps: 0,
        frames: 0,
        showStats: true,
        beatDetected: false,
        beatTimer: 0,
        isRecording: false,
        recordedChunks: [],
        mediaRecorder: null,
        exportCanvas: null,
        exportCtx: null,
        spectrogramData: [],
        helixAngle: 0,
        galaxyAngle: 0,
        shakeX: 0,
        shakeY: 0,
        shakeTrauma: 0,
        lastLogoT: 0,
        lastPhonkT: 0,
        lastPartT: 0,
        lastDnaT: 0,
        lastGalT: 0,
        lastTrapT: 0,
        phonkKickEnv: 0,
        phonkSparks: null,
        bgImg: null,
        bgVideo: null,
        bgVideoUrl: null,
        logoImg: null,
        logoAngle: 0,
        shockwaves: [],
        exportTime: null,
        isFastExporting: false,
        decodedAudioBuffer: null,
        decodedAudioSrc: null,
        activeTemplateId: 'hardtekk-mage',
        lookBase: null,          // the values the current look was applied with (the AI tunes around them)
        touched: new Set(),      // settings changed by hand since the look was applied: the AI and presets leave them alone
        skipDirectorOnce: false, // set while a saved project opens: its settings are used exactly as saved
        presetLoaded: false,
        audioFile: null,
        audioName: null,
        bgFile: null,
        logoFile: null,
        recordingStartTime: 0,
        recordingDuration: 0,
        pendingExportBlobUrl: null,
        pendingExportFilename: null,
        unlockTimerId: null,
        trackTitleLabel: '',
        isLooping: false,
        isMuted: false,
        prevVolume: 0.8,
        playbackSpeed: 1,
        isZenMode: false,
        isSeeking: false,
        hasPredictiveMap: false,
        predShake: 0,
        predZoom: 0,
        predBuildup: 0,
        predFlash: 0,
        predEnergy: 0,
        predBpm: 0,
        predDrops: [],
        detectedStyle: null,
        detectedStyleLabel: '',
        predArousal: 0.5,
        predValence: 0.5,
        userLockedStyle: false,
        userLockedLook: false,
        songAI: null,
        aiDirected: false,
        dirI: 1,
        dirHue: 0,
        dirSection: '',
        outroT: null
    };

    const VIS_MODS = window.WaveForgeVisualizers || {};

    // Everything a visualizer remembers between frames (dust, rings, reel angles, beat envelopes) lives in
    // a "slot". The preview, an export, and the overlapping tail of a seamless loop each get their own slot,
    // so they never speed each other up or leak particles into one another (v12.12).
    const VIZ_BASE_KEYS = ['beatDetected', 'beatTimer', 'spectrogramData', 'helixAngle', 'galaxyAngle', 'shakeX', 'shakeY',
        'shakeTrauma', 'lastLogoT', 'lastPhonkT', 'lastPartT', 'lastDnaT', 'lastGalT', 'lastTrapT', 'phonkKickEnv', 'phonkSparks',
        'logoAngle', 'shockwaves'];
    const APP_BASE_KEYS = new Set(Object.keys(APP_STATE).filter((k) => !VIZ_BASE_KEYS.includes(k)));
    const VIZ_INITIAL = JSON.stringify(VIZ_BASE_KEYS.reduce((o, k) => { o[k] = APP_STATE[k]; return o; }, {}));
    const VizSlot = {
        fresh() {
            return {
                state: JSON.parse(VIZ_INITIAL),
                beat: { history: [], prevEnergy: 0 },
                particles: viz ? viz.particles.map((p) => Object.assign({}, p)) : [],
                pro: window.__wfPro && window.__wfPro.freshSlot ? window.__wfPro.freshSlot() : null
            };
        },
        // Makes `slot` the active one and returns the slot that was active before
        swap(slot) {
            const prev = {
                state: {}, beat: { history: BeatDetector.history, prevEnergy: BeatDetector.prevEnergy },
                particles: viz ? viz.particles : [],
                pro: null
            };
            Object.keys(APP_STATE).forEach((k) => {
                if (APP_BASE_KEYS.has(k)) return;
                prev.state[k] = APP_STATE[k];
                delete APP_STATE[k];
            });
            Object.assign(APP_STATE, slot.state);
            BeatDetector.history = slot.beat.history;
            BeatDetector.prevEnergy = slot.beat.prevEnergy;
            if (viz) viz.particles = slot.particles;
            if (window.__wfPro && window.__wfPro.swapSlot) prev.pro = window.__wfPro.swapSlot(slot.pro);
            return prev;
        }
    };

    function nowSec() {
        return APP_STATE.exportTime !== null
            ? APP_STATE.exportTime
            : performance.now() * 0.001;
    }

    // Canvas text only uses a web font once it is loaded, so warm up the lyric / CTA faces up front.
    const LYRIC_FONT_LOAD = {
        'Cormorant Garamond': "italic 600 40px 'Cormorant Garamond'",
        'Playfair Display': "italic 500 40px 'Playfair Display'",
        'Caveat': "600 40px 'Caveat'"
    };
    function preloadLyricFont() {
        if (!document.fonts || !document.fonts.load) return Promise.resolve();
        const jobs = [document.fonts.load("600 40px 'Plus Jakarta Sans'")];
        const f = typeof CONFIG !== 'undefined' ? CONFIG.lyricFont : null;
        if (f && LYRIC_FONT_LOAD[f]) jobs.push(document.fonts.load(LYRIC_FONT_LOAD[f]));
        return Promise.all(jobs).catch(() => {});
    }

    const CONFIG = {
        fftSize: 2048,
        smoothing: 0.85,
        minDecibels: -90,
        maxDecibels: -10,
        sensitivity: 1.65,
        bloomIntensity: 60,
        beatThreshold: 1.3,
        beatEnabled: true,
        palette: 'synthwave',
        highContrast: false,
        mirror: false,
        showFps: true,
        waveColor: '#a855f7',
        logoShakeIntensity: 16,
        logoRayCount: 128,
        logoLineThickness: 2,
        logoGlowSize: 40,
        logoParticles: true,
        logoRotateRing: false,
        phonkIntroEnabled: true,
        phonkIntroDuration: 3.5,
        phonkBgTheme: 'mage',
        watermark: false,
        freqScale: 'log',
        hueCycle: false,
        hueCycleSpeed: 15,
        eqBass: 6,
        eqMid: 0,
        eqTreble: 2,
        overlayTitle: '',
        overlayArtist: '',
        overlayFont: 'New Rocker',
        overlayPosition: 'bottom-left',
        predictiveEnabled: true,
        predictiveIntensity: 1.1,
        autoStyleMatch: true,
        overlayBeatPulse: true,
        fxScanlines: false,
        fxVignette: true,
        fxProgressBar: true,
        fxChromatic: 25,
        fxGlitch: 0,
        fxVhs: 0,
        fxZoomBlur: 30,
        bgOpacity: 80,
        bgVideoSpeed: 1.0,
        bgFit: 'auto',
        exportOutro: false,
        aspectRatio: '9:16',
        fxReverb: 0,
        fxSaturation: 0,
        audioFadeIn: 0,
        audioFadeOut: 0,
        fxPlayerCard: false,
        autoColorFromArt: true,
        showSafeZones: false,
        lyricStyle: 'karaoke',
        shakeMode: 'punchy',
        atmosphere: 'off',
        aiLiveDirection: true,
        handheldCam: true,
        handheldIntensity: 1,
        lyricPosition: 'auto',
        lyricFont: 'match',
        lyricCase: 'normal',
        colorGrade: 'off',
        ctaEnabled: false,
        ctaText: 'listen to the full song',
        // v12.9 Visualizer Pro rack (applies to every mode)
        vzScale: 100, vzX: 0, vzY: 0, vzRotate: 0, vzSpin: 0, vzBounce: 0, vzOpacity: 100,
        vzMirror: 'off', vzBass: 100, vzMid: 100, vzTreble: 100, vzRangeLo: 0, vzRangeHi: 100, vzRelease: 0,
        // v12.9 lyric extras
        lyricOffset: 0, lyricSize: 100,
        // v12.10 extra post-FX and styles for the new modes
        fxRays: 0, fxTrails: 0, fxLens: 0, fxGrain: 0, radialStyle: 'bars', orbStyle: 'points',
        // v12.9 layers (text / image / shape / visualizer), edited in the Layers tab
        layers: []
    };

    const DEFAULT_CONFIG = JSON.parse(JSON.stringify(CONFIG));

    function hexToHsl(hex) {
        const r = parseInt(hex.slice(1, 3), 16) / 255;
        const g = parseInt(hex.slice(3, 5), 16) / 255;
        const b = parseInt(hex.slice(5, 7), 16) / 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        let h = 0, s = 0;
        const l = (max + min) / 2;
        if (max !== min) {
            const d = max - min;
            s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
            switch (max) {
                case r: h = (g - b) / d + (g < b ? 6 : 0); break;
                case g: h = (b - r) / d + 2; break;
                default: h = (r - g) / d + 4;
            }
            h *= 60;
        }
        return [h, s, l];
    }

    function hslToHex(h, s, l) {
        h = ((h % 360) + 360) % 360;
        const c = (1 - Math.abs(2 * l - 1)) * s;
        const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
        const m = l - c / 2;
        let r = 0, g = 0, b = 0;
        if (h < 60) [r, g, b] = [c, x, 0];
        else if (h < 120) [r, g, b] = [x, c, 0];
        else if (h < 180) [r, g, b] = [0, c, x];
        else if (h < 240) [r, g, b] = [0, x, c];
        else if (h < 300) [r, g, b] = [x, 0, c];
        else [r, g, b] = [c, 0, x];
        const to = (v) => Math.round((v + m) * 255).toString(16).padStart(2, '0');
        return '#' + to(r) + to(g) + to(b);
    }

    function rotateHue(hex, deg) {
        const [h, s, l] = hexToHsl(hex);
        return hslToHex(h + deg, s, l);
    }

    const PALETTES = {
        cyberpunk: ['#00f2ff', '#ff0099', '#ffffff', '#7b2dff'],
        fire: ['#ff0000', '#ff6600', '#ffaa00', '#ffff00'],
        ocean: ['#001144', '#0066ff', '#00ccff', '#00ffff'],
        matrix: ['#001100', '#00ff00', '#66ff66', '#ccffcc'],
        rainbow: ['#ff0000', '#ff8800', '#ffff00', '#00ff00', '#00ffff', '#0000ff', '#ff00ff'],
        gold: ['#bf953f', '#fcf6ba', '#b38728', '#aa771c'],
        sunset: ['#ff006e', '#fb5607', '#ffbe0b', '#8338ec'],
        arctic: ['#a8dadc', '#457b9d', '#1d3557', '#f1faee'],
        synthwave: ['#a855f7', '#00f5d4', '#ff2a85', '#fee440'],
        trapneon: ['#00ff88', '#00c4ff', '#ff0055', '#ffffff'],
        vaporwave: ['#ff71ce', '#01cdfe', '#05ffa1', '#b967ff'],
        noir: ['#ffffff', '#cbd5e1', '#64748b', '#94a3b8'],
        melancholy: ['#60a5fa', '#818cf8', '#cbd5e1', '#1e3a8a']
    };

    const CONFIG_KEY = 'wf-config-v7';

    // ============================================
    // LITE PREVIEW MODE (v12.8.3): smoother live preview on phones / low-end devices.
    // Device setting (not part of presets or shared links). Exports always render at
    // full resolution and frame rate.
    // ============================================
    const LitePreview = {
        KEY: 'wf-lite-preview',
        on: false,
        auto: false,
        pref: null,
        init() {
            const nav = navigator;
            const mq = (q) => !!(window.matchMedia && window.matchMedia(q).matches);
            this.auto = Boolean((mq('(pointer: coarse)') && mq('(max-width: 1024px)'))
                || (nav.deviceMemory && nav.deviceMemory <= 4)
                || (nav.hardwareConcurrency && nav.hardwareConcurrency <= 2)
                || (nav.connection && nav.connection.saveData));
            try { this.pref = localStorage.getItem(this.KEY); } catch (e) { this.pref = null; }
            this.on = this.pref === 'on' ? true : this.pref === 'off' ? false : this.auto;
            document.documentElement.classList.toggle('wf-lite', this.on);
        },
        set(on) {
            this.on = Boolean(on);
            this.pref = this.on ? 'on' : 'off';
            try { localStorage.setItem(this.KEY, this.pref); } catch (e) {}
            document.documentElement.classList.toggle('wf-lite', this.on);
            if (typeof viz !== 'undefined' && viz) viz.resize();
        },
        label() {
            return this.pref ? (this.on ? 'On' : 'Off') : (this.on ? 'On (auto)' : 'Off (auto)');
        }
    };

    function persistConfig() {
        try {
            localStorage.setItem(CONFIG_KEY, JSON.stringify({ config: CONFIG, mode: APP_STATE.mode, look: APP_STATE.activeTemplateId, lookBase: APP_STATE.lookBase }));
        } catch (e) {}
        // Hand-made changes and the look lock last for this visit (they survive a reload, not a new day)
        try {
            sessionStorage.setItem('wf-session', JSON.stringify({ touched: [...APP_STATE.touched], lockedLook: APP_STATE.userLockedLook, lockedStyle: APP_STATE.userLockedStyle }));
        } catch (e) {}
        History.note();
    }

    // ============================================
    // UNDO / REDO (v12.12): every change to the look, by you, a preset or the AI, is one step
    // ============================================
    const History = {
        steps: [],
        at: -1,
        MAX: 80,
        _timer: 0,
        _look() { return JSON.stringify([CONFIG, APP_STATE.mode, APP_STATE.playbackSpeed || 1, APP_STATE.activeTemplateId]); },
        _meta() { return { lookBase: APP_STATE.lookBase, touched: [...APP_STATE.touched], look: APP_STATE.userLockedLook, style: APP_STATE.userLockedStyle }; },
        // Called on every change; a burst of changes (dragging a slider) becomes one step
        note() {
            clearTimeout(this._timer);
            this._timer = setTimeout(() => this.commit(), 350);
        },
        commit() {
            clearTimeout(this._timer);
            if (APP_STATE.isRecording) return;
            const look = this._look();
            const cur = this.steps[this.at];
            if (cur && cur.look === look) { cur.meta = this._meta(); return; }
            this.steps.length = this.at + 1;
            this.steps.push({ look, meta: this._meta() });
            if (this.steps.length > this.MAX) this.steps.shift();
            this.at = this.steps.length - 1;
            this.sync();
        },
        canUndo() { return this.at > 0; },
        canRedo() { return this.at < this.steps.length - 1; },
        undo() { this.commit(); if (this.canUndo()) { this.at--; this._restore(); return true; } return false; },
        redo() { this.commit(); if (this.canRedo()) { this.at++; this._restore(); return true; } return false; },
        _restore() {
            const s = this.steps[this.at];
            const [cfg, mode, speed, tpl] = JSON.parse(s.look);
            Object.keys(CONFIG).forEach((k) => { CONFIG[k] = cfg[k] !== undefined ? cfg[k] : JSON.parse(JSON.stringify(DEFAULT_CONFIG[k])); });
            APP_STATE.mode = mode;
            APP_STATE.activeTemplateId = tpl;
            APP_STATE.lookBase = s.meta.lookBase;
            APP_STATE.touched = new Set(s.meta.touched);
            APP_STATE.userLockedLook = s.meta.look;
            APP_STATE.userLockedStyle = s.meta.style;
            UI.setPlaybackSpeed(speed);
            UI.syncAll();
            persistConfig();
            this.sync();
        },
        sync() {
            const u = document.getElementById('btn-undo'), r = document.getElementById('btn-redo');
            if (u) u.disabled = !this.canUndo();
            if (r) r.disabled = !this.canRedo();
        }
    };

    // ============================================
    // LOOKS (v12.12): one way to apply a template, preset, music style or AI pick
    // Every look starts from the studio defaults, so nothing is left over from the look before it.
    // Your own content and preferences are never part of a look, and settings you changed by hand
    // that describe your video (lyrics style, frame, sound) stay as you set them.
    // ============================================
    const KEEP_ALWAYS = new Set(['fftSize', 'minDecibels', 'maxDecibels', 'freqScale', 'showFps', 'highContrast', 'watermark',
        'overlayTitle', 'overlayArtist', 'ctaEnabled', 'ctaText', 'exportOutro', 'audioFadeIn', 'audioFadeOut', 'autoStyleMatch',
        'aiLiveDirection', 'autoColorFromArt', 'showSafeZones', 'lyricOffset', 'bgFit', 'bgVideoSpeed', 'predictiveEnabled']);
    const KEEP_IF_TOUCHED = new Set(['aspectRatio', 'lyricStyle', 'lyricPosition', 'lyricFont', 'lyricCase', 'lyricSize', 'bgOpacity',
        'fxReverb', 'fxSaturation', 'eqBass', 'eqMid', 'eqTreble', 'fxProgressBar']);

    function resolveLook(settings, opts) {
        const o = opts || {};
        const next = JSON.parse(JSON.stringify(DEFAULT_CONFIG));
        const kept = (k) => KEEP_ALWAYS.has(k) || (KEEP_IF_TOUCHED.has(k) && APP_STATE.touched.has(k)) || (o.keepAspect && k === 'aspectRatio');
        const src = settings || {};
        Object.keys(next).forEach((k) => {
            if (k === 'layers') return;
            if (kept(k)) next[k] = CONFIG[k];
            else if (src[k] !== undefined) next[k] = JSON.parse(JSON.stringify(src[k]));
        });
        // your own layers stay; layers that came with the previous preset are replaced
        const mine = (CONFIG.layers || []).filter((l) => !l.preset);
        const theirs = (src.layers || []).map((l) => Object.assign({}, JSON.parse(JSON.stringify(l)), { preset: true }));
        next.layers = mine.concat(theirs);
        return next;
    }

    // Writes a look into CONFIG (no UI work). `look` = { id, settings, speed }
    function putLook(look, opts) {
        const next = resolveLook(look.settings, opts);
        Object.keys(next).forEach((k) => { CONFIG[k] = next[k]; });
        sanitizeConfig();
        if (VIS_MODS[look.settings.mode]) APP_STATE.mode = look.settings.mode;
        APP_STATE.activeTemplateId = look.id || null;
        APP_STATE.lookBase = lookBaseOf(CONFIG);
        APP_STATE.touched.forEach((k) => { if (k !== 'speed' && !KEEP_IF_TOUCHED.has(k)) APP_STATE.touched.delete(k); });
    }
    function lookBaseOf(c) {
        const o = {};
        ['sensitivity', 'smoothing', 'beatThreshold', 'beatEnabled', 'predictiveIntensity', 'shakeMode', 'eqBass', 'eqTreble',
            'fxZoomBlur', 'fxChromatic', 'bloomIntensity', 'logoShakeIntensity'].forEach((k) => { o[k] = c[k]; });
        return o;
    }
    const findLook = (id) => (id && (TRENDING_TEMPLATES.find((t) => t.id === id) || (window.WaveForgePresets || []).find((t) => t.id === id))) || null;

    // ?mode= &palette= &sens= &aspect= &title= &artist= refine whatever look is loaded
    function applyUrlParams(params) {
        if (params.has('mode')) {
            const m = parseInt(params.get('mode'), 10);
            if (VIS_MODS[m]) APP_STATE.mode = m;
        }
        if (params.has('palette') && PALETTES[params.get('palette')]) {
            CONFIG.palette = params.get('palette');
        }
        if (params.has('sens')) {
            const s = parseFloat(params.get('sens'));
            if (!isNaN(s) && s >= 0.5 && s <= 5.0) CONFIG.sensitivity = s;
        }
        if (params.has('aspect') && ['16:9', '9:16', '1:1', '4:5'].includes(params.get('aspect'))) {
            CONFIG.aspectRatio = params.get('aspect');
        }
        if (params.has('title')) {
            CONFIG.overlayTitle = params.get('title').slice(0, 60);
        }
        if (params.has('artist')) {
            CONFIG.overlayArtist = params.get('artist').slice(0, 60);
        }
    }

    function hydrateConfig() {
        try {
            const raw = localStorage.getItem(CONFIG_KEY);
            if (raw) {
                const data = JSON.parse(raw);
                if (data.config && typeof data.config === 'object') {
                    Object.keys(CONFIG).forEach((k) => {
                        if (data.config[k] !== undefined) CONFIG[k] = data.config[k];
                    });
                }
                if (typeof data.mode === 'number' && VIS_MODS[data.mode]) APP_STATE.mode = data.mode;
                if (data.look !== undefined) APP_STATE.activeTemplateId = findLook(data.look) ? data.look : null;
                if (data.lookBase && typeof data.lookBase === 'object') APP_STATE.lookBase = data.lookBase;
            }
        } catch (e) {}
        try {
            const s = JSON.parse(sessionStorage.getItem('wf-session') || 'null');
            if (s) {
                APP_STATE.touched = new Set((s.touched || []).filter((k) => k === 'speed' || DEFAULT_CONFIG[k] !== undefined));
                APP_STATE.userLockedLook = Boolean(s.lockedLook);
                APP_STATE.userLockedStyle = Boolean(s.lockedStyle);
            }
        } catch (e) {}

        try {
            const params = new URLSearchParams(window.location.search);
            const tpl = findLook(params.get('template') || params.get('preset'));
            if (tpl) putLook(tpl);
            applyUrlParams(params);
            if (window.location.hash && window.location.hash.startsWith('#p=')) {
                try {
                    const b64 = window.location.hash.slice(3).replace(/-/g, '+').replace(/_/g, '/');
                    const jsonStr = decodeURIComponent(escape(atob(b64)));
                    const parsed = JSON.parse(jsonStr);
                    if (parsed && typeof parsed === 'object') {
                        Object.keys(CONFIG).forEach((k) => {
                            if (parsed[k] !== undefined) CONFIG[k] = parsed[k];
                        });
                        if (typeof parsed.mode === 'number' && VIS_MODS[parsed.mode]) {
                            APP_STATE.mode = parsed.mode;
                        }
                        // A shared preset is a deliberate look: keep it when a song is loaded (the AI
                        // still tunes timing/sensitivity), and restore its playback speed.
                        APP_STATE.userLockedLook = true;
                        APP_STATE.presetLoaded = true;
                        if ([0.75, 0.85, 1, 1.15, 1.25].includes(parsed.playbackSpeed)) APP_STATE.playbackSpeed = parsed.playbackSpeed;
                    }
                } catch (e) {}
            }
        } catch (e) {}

        sanitizeConfig();
    }

    // Settings that are driven by a form control: values coming from localStorage, shared
    // #p= links or imported .json presets are checked against that control's options/range.
    const CONFIG_CONTROL_IDS = {
        smoothing: 'set-smoothing', sensitivity: 'set-sensitivity', bloomIntensity: 'set-bloom',
        beatThreshold: 'set-beat-thresh', palette: 'set-palette', overlayFont: 'set-overlay-font',
        predictiveIntensity: 'set-pred-intensity', bgOpacity: 'set-bg-opacity', bgVideoSpeed: 'set-bg-speed', bgFit: 'set-bg-fit',
        fxChromatic: 'set-fx-chromatic', fxGlitch: 'set-fx-glitch', fxVhs: 'set-fx-vhs', fxZoomBlur: 'set-fx-zoomblur',
        fxReverb: 'set-fx-reverb', fxSaturation: 'set-fx-saturation', audioFadeIn: 'set-audio-fadein',
        audioFadeOut: 'set-audio-fadeout', lyricStyle: 'set-lyric-style', hueCycleSpeed: 'set-hue-speed',
        eqBass: 'set-eq-bass', eqMid: 'set-eq-mid', eqTreble: 'set-eq-treble', overlayPosition: 'set-overlay-pos',
        aspectRatio: 'set-aspect', phonkIntroDuration: 'set-phonk-intro-dur', phonkBgTheme: 'set-phonk-bg',
        logoShakeIntensity: 'set-shake', logoGlowSize: 'set-glow-size', logoRayCount: 'set-ray-count',
        logoLineThickness: 'set-line-thick', shakeMode: 'set-shake-mode', atmosphere: 'set-atmosphere',
        handheldIntensity: 'set-handheld-int', lyricPosition: 'set-lyric-pos',
        lyricFont: 'set-lyric-font', lyricCase: 'set-lyric-case', colorGrade: 'set-color-grade',
        vzScale: 'set-vz-scale', vzX: 'set-vz-x', vzY: 'set-vz-y', vzRotate: 'set-vz-rotate', vzSpin: 'set-vz-spin',
        vzBounce: 'set-vz-bounce', vzOpacity: 'set-vz-opacity', vzMirror: 'set-vz-mirror', vzBass: 'set-vz-bass',
        vzMid: 'set-vz-mid', vzTreble: 'set-vz-treble', vzRangeLo: 'set-vz-lo', vzRangeHi: 'set-vz-hi',
        vzRelease: 'set-vz-release', lyricOffset: 'set-lyric-offset', lyricSize: 'set-lyric-size',
        fxRays: 'set-fx-rays', fxTrails: 'set-fx-trails', fxLens: 'set-fx-lens', fxGrain: 'set-fx-grain',
        radialStyle: 'set-radial-style', orbStyle: 'set-orb-style'
    };

    // Repairs invalid or out-of-range values so a bad preset can never stop the audio engine
    // from starting (e.g. smoothing > 1 throws in AnalyserNode and froze the whole studio).
    function sanitizeConfig() {
        Object.keys(DEFAULT_CONFIG).forEach((k) => {
            const def = DEFAULT_CONFIG[k];
            let v = CONFIG[k];
            if (typeof def === 'number') {
                if (typeof v === 'string' && v.trim() !== '') v = Number(v);
                if (typeof v !== 'number' || !Number.isFinite(v)) v = def;
            } else if (typeof def === 'boolean') {
                if (typeof v !== 'boolean') v = def;
            } else if (typeof def === 'string') {
                if (typeof v !== 'string') v = def;
            }
            const el = CONFIG_CONTROL_IDS[k] ? document.getElementById(CONFIG_CONTROL_IDS[k]) : null;
            if (el && el.tagName === 'SELECT') {
                if (!Array.from(el.options).some((o) => o.value === String(v))) v = def;
            } else if (el && el.type === 'range' && typeof v === 'number') {
                const min = parseFloat(el.min), max = parseFloat(el.max);
                if (!isNaN(min)) v = Math.max(min, v);
                if (!isNaN(max)) v = Math.min(max, v);
            }
            CONFIG[k] = v;
        });
        if (!PALETTES[CONFIG.palette]) CONFIG.palette = DEFAULT_CONFIG.palette;
        if (!['16:9', '9:16', '1:1', '4:5'].includes(CONFIG.aspectRatio)) CONFIG.aspectRatio = DEFAULT_CONFIG.aspectRatio;
        if (!/^#[0-9a-f]{6}$/i.test(CONFIG.waveColor)) CONFIG.waveColor = DEFAULT_CONFIG.waveColor;
        if (![32, 64, 128, 256, 512, 1024, 2048, 4096, 8192, 16384, 32768].includes(CONFIG.fftSize)) CONFIG.fftSize = DEFAULT_CONFIG.fftSize;
        CONFIG.smoothing = Math.min(0.99, Math.max(0, CONFIG.smoothing));
        if (!(CONFIG.minDecibels < CONFIG.maxDecibels) || CONFIG.maxDecibels > 0) {
            CONFIG.minDecibels = DEFAULT_CONFIG.minDecibels;
            CONFIG.maxDecibels = DEFAULT_CONFIG.maxDecibels;
        }
        CONFIG.overlayTitle = CONFIG.overlayTitle.slice(0, 60);
        CONFIG.overlayArtist = CONFIG.overlayArtist.slice(0, 60);
        CONFIG.ctaText = CONFIG.ctaText.slice(0, 40);
        if (!Array.isArray(CONFIG.layers)) CONFIG.layers = [];
        if (window.__wfPro && window.__wfPro.sanitizeLayers) CONFIG.layers = window.__wfPro.sanitizeLayers(CONFIG.layers);
    }

    // ============================================
    // BACKDROP FRAMING (v12.1.1) — shared by the engine and every mode that paints its own background.
    //  'cover' : fill the frame (crops)            'fit'  : whole image + soft blurred fill behind it
    //  'auto'  : 'fit' when cover would crop away a big part of the image (e.g. landscape art in a
    //            9:16 Short), otherwise 'cover'. Uses the caller's current globalAlpha.
    // ============================================
    const _bgBlur = { c: null, g: null };
    function drawBackdropMedia(ctx, media, w, h, opts) {
        if (!media) return;
        const o = opts || {};
        const mw = media.videoWidth || media.width || 1;
        const mh = media.videoHeight || media.height || 1;
        const mul = o.scale || 1, dx = o.dx || 0, dy = o.dy || 0;
        const coverS = Math.max(w / mw, h / mh);
        const fitS = Math.min(w / mw, h / mh);
        const mode = CONFIG.bgFit || 'auto';
        const keptFraction = fitS / coverS;                 // share of the image a cover crop keeps (1 = nothing lost)
        const useFit = mode === 'fit' || (mode === 'auto' && keptFraction < 0.72);
        if (!useFit) {
            const s = coverS * mul;
            ctx.drawImage(media, (w - mw * s) / 2 + dx, (h - mh * s) / 2 + dy, mw * s, mh * s);
            return;
        }
        // soft blurred fill: cover-crop into a tiny canvas, then scale it up with smoothing
        try {
            if (!_bgBlur.c) { _bgBlur.c = document.createElement('canvas'); _bgBlur.g = _bgBlur.c.getContext('2d'); }
            const bw = 40, bh = Math.max(1, Math.round(40 * h / w));
            if (_bgBlur.c.width !== bw || _bgBlur.c.height !== bh) { _bgBlur.c.width = bw; _bgBlur.c.height = bh; }
            const sc = Math.max(bw / mw, bh / mh) * 1.1;
            _bgBlur.g.imageSmoothingEnabled = true;
            _bgBlur.g.drawImage(media, (bw - mw * sc) / 2, (bh - mh * sc) / 2, mw * sc, mh * sc);
            ctx.save();
            ctx.imageSmoothingEnabled = true;
            if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';
            ctx.drawImage(_bgBlur.c, -w * 0.04, -h * 0.04, w * 1.08, h * 1.08);
            ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
            ctx.fillRect(0, 0, w, h);
            ctx.restore();
        } catch (e) { /* blurred fill is decorative */ }
        const s = fitS * mul;
        ctx.drawImage(media, (w - mw * s) / 2 + dx, (h - mh * s) / 2 + dy, mw * s, mh * s);
    }

    // ============================================
    // EXPORT ENDING CTA (v12.2) — optional 8 s WaveForge outro appended to exports.
    // Drawn on top of the still-running visualizer, adapts to every aspect ratio.
    // Audio: assets/audio/outro-cta.mp3 ("This visualizer was generated by WaveForge…").
    // ============================================
    const OUTRO_SEC = 8;
    const OUTRO_URL = 'waveforgestudio.in';
    let _outroAudioPromise = null;
    // The ending card uses the real brand logo (same tile as the favicon); it is only
    // downloaded when an export with the ending starts (v12.8.3)
    let _outroLogo = null;
    function loadOutroLogo() {
        if (_outroLogo) return Promise.resolve(_outroLogo);
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => { _outroLogo = img; resolve(img); };
            img.onerror = () => resolve(null);          // falls back to the drawn mark
            img.src = 'assets/img/icon-512.png';
        });
    }
    function loadOutroAudio() {
        loadOutroLogo();
        if (!_outroAudioPromise) {
            _outroAudioPromise = Promise.all([
                fetch('assets/audio/outro-cta.mp3')
                    .then((r) => { if (!r.ok) throw new Error('outro audio ' + r.status); return r.arrayBuffer(); })
                    .then((buf) => audio.ctx.decodeAudioData(buf)),
                loadOutroLogo()
            ]).then(([buf]) => buf)
                .catch((e) => { _outroAudioPromise = null; throw e; });
        }
        return _outroAudioPromise;
    }

    function drawExportOutro(ctx, w, h, t, dur) {
        const ease = (x) => 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3);
        const minDim = Math.min(w, h);
        const vertical = h > w * 1.05;
        const cx = w / 2;
        const base = minDim * (vertical ? 0.078 : 0.088);           // wordmark size
        const cy = h * (vertical ? 0.43 : 0.41);
        ctx.save();
        // dim the visualizer behind the card
        ctx.fillStyle = `rgba(6, 6, 14, ${0.7 * ease(t / 0.6)})`;
        ctx.fillRect(0, 0, w, h);
        const vg = ctx.createRadialGradient(cx, cy, minDim * 0.1, cx, cy, Math.hypot(w, h) * 0.6);
        vg.addColorStop(0, 'rgba(0,0,0,0)');
        vg.addColorStop(1, `rgba(0,0,0,${0.45 * ease(t / 0.6)})`);
        ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        const item = (t0, fn) => {
            const a = ease((t - t0) / 0.45);
            if (a <= 0) return;
            ctx.save(); ctx.globalAlpha = a; ctx.translate(0, (1 - a) * base * 0.35); fn(a); ctx.restore();
        };
        const rrect = (x, y, rw, rh, r) => {
            ctx.beginPath();
            ctx.moveTo(x + r, y); ctx.arcTo(x + rw, y, x + rw, y + rh, r); ctx.arcTo(x + rw, y + rh, x, y + rh, r);
            ctx.arcTo(x, y + rh, x, y, r); ctx.arcTo(x, y, x + rw, y, r); ctx.closePath();
        };
        // logo mark: the brand logo tile when loaded, otherwise the drawn violet tile with bars
        item(0.3, (a) => {
            const s = base * 1.45 * (0.85 + 0.15 * a);
            const x = cx - s / 2, y = cy - base * 1.75 - s / 2;
            if (_outroLogo) {
                ctx.shadowColor = 'rgba(124, 92, 255, 0.55)'; ctx.shadowBlur = base * 0.5;
                ctx.drawImage(_outroLogo, x, y, s, s);
                ctx.shadowBlur = 0;
                return;
            }
            const g = ctx.createLinearGradient(x, y, x + s, y + s);
            g.addColorStop(0, '#6d5dfc'); g.addColorStop(1, '#a855f7');
            ctx.shadowColor = 'rgba(168, 85, 247, 0.6)'; ctx.shadowBlur = base * 0.5;
            ctx.fillStyle = g; rrect(x, y, s, s, s * 0.26); ctx.fill();
            ctx.shadowBlur = 0; ctx.fillStyle = '#ffffff';
            const bars = [[2, 10, 13], [6, 6, 17], [10, 3, 21], [14, 8, 15], [18, 5, 18], [22, 10, 13]];
            const sc = s * 0.62 / 24, ox = x + s * 0.19, oy = y + s * 0.19, bw = s * 0.055;
            for (const [bx, y0, y1] of bars) {
                const px = ox + bx * sc;
                rrect(px - bw / 2, oy + y0 * sc - bw / 2, bw, (y1 - y0) * sc + bw, bw / 2); ctx.fill();
            }
        });
        item(0.5, () => {
            ctx.font = `800 ${base}px 'Plus Jakarta Sans', Inter, sans-serif`;
            ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = base * 0.25;
            ctx.fillStyle = '#ffffff'; ctx.fillText('WaveForge Studio', cx, cy, w * 0.88);
        });
        item(0.8, () => {
            ctx.font = `600 ${base * 0.32}px Inter, sans-serif`;
            ctx.fillStyle = 'rgba(220, 222, 235, 0.95)';
            ctx.fillText(vertical ? 'Free music visualizer · No watermark' : 'Free music visualizer  ·  No watermark  ·  Up to 4K', cx, cy + base * 0.8);
        });
        item(1.1, () => {
            const fs = base * (vertical ? 0.34 : 0.36);
            ctx.font = `600 ${fs}px 'JetBrains Mono', ui-monospace, monospace`;
            const tw = Math.min(w * 0.9, ctx.measureText(OUTRO_URL).width + fs * 1.6);
            const ph = fs * 1.9, py = cy + base * 1.75 - ph / 2;
            ctx.fillStyle = 'rgba(168, 85, 247, 0.92)'; rrect(cx - tw / 2, py, tw, ph, ph / 2); ctx.fill();
            ctx.fillStyle = '#ffffff'; ctx.fillText(OUTRO_URL, cx, cy + base * 1.75, w * 0.86);
        });
        item(1.5, () => {
            const bob = Math.sin(t * 3.2) * base * 0.05;
            ctx.font = `700 ${base * 0.36}px Inter, sans-serif`;
            ctx.fillStyle = '#ffffff';
            ctx.fillText('Link in the description 👇', cx, cy + base * 2.65 + bob);
        });
        // fade to black at the very end
        if (t > dur - 0.6) { ctx.fillStyle = `rgba(0,0,0,${Math.min(1, (t - (dur - 0.6)) / 0.6)})`; ctx.fillRect(0, 0, w, h); }
        ctx.restore();
    }

    function setMode(n) {
        if (!VIS_MODS[n]) return;
        APP_STATE.mode = n;
        UI.updateModeDisplay();
        UI.updateModeCards();
        persistConfig();
    }

    function getExportDimensions(qualityTier, aspectRatio) {
        const baseShort = { '720': 720, '1080': 1080, '1440': 1440, '2160': 2160 }[String(qualityTier)] || 1080;
        const baseLong = { '720': 1280, '1080': 1920, '1440': 2560, '2160': 3840 }[String(qualityTier)] || 1920;
        const even = (n) => Math.round(n / 2) * 2;
        switch (aspectRatio) {
            case '9:16':
                return { width: even(baseShort), height: even(baseLong) };
            case '1:1':
                return { width: even(baseShort), height: even(baseShort) };
            case '4:5':
                return { width: even(baseShort), height: even(baseShort * 1.25) };
            case '16:9':
            default:
                return { width: even(baseLong), height: even(baseShort) };
        }
    }

    // ============================================
    // WEB AUDIO DSP HELPERS (v10.5 Slowed+Reverb & Bass Saturation)
    // ============================================
    function createReverbImpulse(ctx, seconds = 2.6, decay = 2.8) {
        const sr = ctx.sampleRate || 48000;
        const len = Math.max(1, Math.floor(sr * seconds));
        const buf = ctx.createBuffer(2, len, sr);
        for (let ch = 0; ch < 2; ch++) {
            const data = buf.getChannelData(ch);
            let lp = 0;
            for (let i = 0; i < len; i++) {
                const env = Math.pow(1 - i / len, decay);
                const noise = Math.random() * 2 - 1;
                // Gentle low-pass damping for warm hall reverb tail
                lp = lp * 0.72 + noise * 0.28;
                data[i] = lp * env;
            }
        }
        return buf;
    }

    function makeSaturationCurve(amountPct) {
        const amt = Math.max(0, Math.min(100, Number(amountPct) || 0));
        const n = 1024;
        const curve = new Float32Array(n);
        if (amt <= 1) {
            for (let i = 0; i < n; i++) curve[i] = (i * 2) / n - 1;
            return curve;
        }
        const drive = 1 + (amt / 100) * 8.5;
        const norm = Math.tanh(drive);
        for (let i = 0; i < n; i++) {
            const x = (i * 2) / n - 1;
            curve[i] = Math.tanh(x * drive) / norm;
        }
        return curve;
    }

    // ============================================
    // AUDIO ENGINE (WITH 3-BAND HARDWARE EQ + REVERB & SATURATION)
    // ============================================

    class AudioEngine {
        constructor() {
            const AudioContext = window.AudioContext || window.webkitAudioContext;
            this.ctx = new AudioContext();
            this.analyser = this.ctx.createAnalyser();
            this.gainNode = this.ctx.createGain();
            // Created on first use (realtime recording only): a live MediaStream track kept
            // open from page load blocks the browser's instant back/forward cache (v12.8.3)
            this.destinationNode = null;

            this.bassFilter = this.ctx.createBiquadFilter();
            this.bassFilter.type = 'lowshelf';
            this.bassFilter.frequency.value = 110;

            this.midFilter = this.ctx.createBiquadFilter();
            this.midFilter.type = 'peaking';
            this.midFilter.frequency.value = 1000;
            this.midFilter.Q.value = 1.0;

            this.trebleFilter = this.ctx.createBiquadFilter();
            this.trebleFilter.type = 'highshelf';
            this.trebleFilter.frequency.value = 4200;

            this.analyser.fftSize = CONFIG.fftSize;
            this.analyser.smoothingTimeConstant = CONFIG.smoothing;
            this.analyser.minDecibels = CONFIG.minDecibels || -90;
            this.analyser.maxDecibels = CONFIG.maxDecibels || -10;

            const volEl = document.getElementById('vol-slider');
            this.gainNode.gain.value = Math.min(parseFloat(volEl ? volEl.value : 0.8) || 0.8, 1);

            this.micSource = null;
            this.micStream = null;
            this.audioElement = new Audio();
            this.audioElement.preload = 'auto';
            // Slowed songs drop in pitch (and sped-up songs rise), exactly like the exported video
            ['preservesPitch', 'mozPreservesPitch', 'webkitPreservesPitch'].forEach((k) => { if (k in this.audioElement) this.audioElement[k] = false; });
            window.__wfAudioElement = this.audioElement;

            this.shaperNode = this.ctx.createWaveShaper();
            this.shaperNode.oversample = '2x';
            this.shaperNode.curve = makeSaturationCurve(0);

            this.convolverNode = this.ctx.createConvolver();
            this.convolverNode.buffer = createReverbImpulse(this.ctx, 2.6, 2.8);
            this.dryGain = this.ctx.createGain();
            this.wetGain = this.ctx.createGain();
            this.dryGain.gain.value = 1.0;
            this.wetGain.gain.value = 0.0;

            this.sourceNode = this.ctx.createMediaElementSource(this.audioElement);
            this.sourceNode.connect(this.bassFilter);
            this.bassFilter.connect(this.midFilter);
            this.midFilter.connect(this.trebleFilter);
            this.trebleFilter.connect(this.shaperNode);
            this.shaperNode.connect(this.dryGain);
            this.shaperNode.connect(this.convolverNode);
            this.convolverNode.connect(this.wetGain);
            this.dryGain.connect(this.analyser);
            this.wetGain.connect(this.analyser);
            this.analyser.connect(this.gainNode);
            this.gainNode.connect(this.ctx.destination);

            this.freqData = new Uint8Array(this.analyser.frequencyBinCount);
            this.waveData = new Uint8Array(this.analyser.fftSize);

            this.fileURL = null;
            this.updateSettings();

            this.audioElement.addEventListener('ended', () => {
                APP_STATE.isPlaying = false;
                UI.updatePlayButton();
                // Realtime recordings stop at the end of the song — but not when the ending CTA still
                // has to be recorded (monitorProgress finishes it).
                if (APP_STATE.isRecording && !APP_STATE.isFastExporting && !Exporter._rtOutro) {
                    Exporter.stop(false);
                }
            });

            this.audioElement.addEventListener('timeupdate', () => UI.updateProgressBar());
            this.audioElement.addEventListener('loadedmetadata', () => UI.updateProgressBar());
        }

        async resume() {
            if (this.ctx.state === 'suspended') {
                try {
                    await this.ctx.resume();
                } catch (e) {}
            }
        }

        async playFile(url, label) {
            this.resume();
            this.stopMic();
            if (this.fileURL && this.fileURL !== url && this.fileURL.startsWith('blob:')) {
                try { URL.revokeObjectURL(this.fileURL); } catch (e) {}
            }
            if (APP_STATE.decodedAudioSrc && APP_STATE.decodedAudioSrc !== url) {
                APP_STATE.decodedAudioBuffer = null;
                APP_STATE.decodedAudioSrc = null;
            }
            this.fileURL = url;
            const keepExact = APP_STATE.skipDirectorOnce;
            APP_STATE.skipDirectorOnce = false;
            APP_STATE.trackTitleLabel = label || '';
            this.audioElement.pause();
            this.audioElement.src = url;
            this.audioElement.currentTime = 0;

            const onboard = document.getElementById('studio-onboarding');
            if (onboard) onboard.classList.add('hidden-card');

            // Offline Pre-Analysis: Listen to full track first, compute BPM, drops & predictive shake map!
            APP_STATE.aiDirected = false;
            if (CONFIG.predictiveEnabled || CONFIG.autoStyleMatch) {
                try {
                    const ok = await PredictiveChoreographer.analyzeUrl(url, this.ctx);
                    if (ok === false || this.fileURL !== url) return; // a newer track was loaded meanwhile
                } catch (err) {
                    PredictiveChoreographer.clear();
                    PredictiveChoreographer._setOverlay(false);
                }
                if (!CONFIG.predictiveEnabled) APP_STATE.hasPredictiveMap = false;
            } else {
                PredictiveChoreographer.clear();
            }

            // AI Auto-Director: pick the look & tune every setting for this exact song
            History.commit();
            const lookBefore = History.at;
            if (CONFIG.autoStyleMatch && !keepExact && typeof UI !== 'undefined') {
                if (APP_STATE.songAI) {
                    AutoDirector.direct(APP_STATE.songAI, { lookLocked: APP_STATE.userLockedLook || APP_STATE.userLockedStyle });
                } else if (APP_STATE.detectedStyle && !APP_STATE.userLockedStyle && !APP_STATE.userLockedLook && UI.applyDetectedStyle) {
                    UI.applyDetectedStyle(APP_STATE.detectedStyle);
                }
            }
            if (typeof UI !== 'undefined' && UI.renderSongReport) UI.renderSongReport();
            History.commit();
            const aiChanged = History.at !== lookBefore;

            this.updateSettings();
            this.audioElement.play().then(() => {
                APP_STATE.isPlaying = true;
                UI.updatePlayButton();
                const styleTxt = APP_STATE.detectedStyleLabel ? `${APP_STATE.detectedStyleLabel}` : 'Synced';
                const bpmTxt = APP_STATE.predBpm ? ` · ${APP_STATE.predBpm} BPM` : '';
                const dropTxt = APP_STATE.predDrops.length ? ` · ${APP_STATE.predDrops.length} ${APP_STATE.predDrops.length === 1 ? 'drop' : 'drops'}` : '';
                const locked = AutoDirector.last && AutoDirector.last.locked;
                const aiTxt = !APP_STATE.aiDirected ? '' : locked ? '. Your look is kept, timing tuned' : '. AI picked the look';
                UI.showToast(`${styleTxt}${bpmTxt}${dropTxt}${aiTxt}`, 'success', aiChanged ? {
                    label: 'Undo',
                    run: () => { History.undo(); APP_STATE.userLockedLook = true; persistConfig(); }
                } : null);
            }).catch((err) => {
                if (this.fileURL !== url) return;
                APP_STATE.isPlaying = false;
                if (this.audioElement.error || (err && err.name === 'NotSupportedError')) {
                    // damaged file, or a format this browser cannot decode
                    this.audioElement.removeAttribute('src');
                    this.fileURL = null;
                    if (url.startsWith('blob:')) { try { URL.revokeObjectURL(url); } catch (e) {} }
                    APP_STATE.audioFile = null;
                    APP_STATE.audioName = null;
                    APP_STATE.trackTitleLabel = '';
                    UI.updatePlayButton();
                    document.getElementById('status-text').textContent = 'Ready';
                    const wiz = document.getElementById('wiz-btn-music');
                    if (wiz) wiz.classList.remove('done-step');
                    UI.showToast("This song can't be played: the file is damaged or in a format this browser doesn't support. Try MP3 or WAV.", 'error');
                    return;
                }
                UI.updatePlayButton();
                const styleTxt = APP_STATE.detectedStyleLabel ? ` (${APP_STATE.detectedStyleLabel})` : '';
                UI.showToast(`Track analyzed${styleTxt} — tap Play to start`, 'info');
            });
        }

        togglePlay() {
            this.resume();
            if (this.micSource) return;

            if (this.audioElement.paused) {
                if (!this.hasAudio()) {
                    UI.showToast('Loading built-in demo track...', 'info');
                    UI.loadDemoTrack();
                    return;
                }
                this.audioElement.play().then(() => {
                    APP_STATE.isPlaying = true;
                    UI.updatePlayButton();
                }).catch(() => {});
            } else {
                this.audioElement.pause();
                APP_STATE.isPlaying = false;
                UI.updatePlayButton();
            }
        }

        stop() {
            this.stopMic();
            this.audioElement.pause();
            this.audioElement.currentTime = 0;
            APP_STATE.isPlaying = false;
            UI.updatePlayButton();
            UI.updateProgressBar();
        }

        async enableMic() {
            if (this.micSource) {
                this.stopMic();
                APP_STATE.isPlaying = false;
                UI.updatePlayButton();
                UI.showToast('Microphone disabled', 'info');
                return;
            }

            await this.resume();
            this.stop();

            try {
                const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
                this.micStream = stream;
                this.micSource = this.ctx.createMediaStreamSource(stream);
                this.micSource.connect(this.bassFilter);
                this.updateSettings();   // the mic drives the visuals only: it is never played back through the speakers
                APP_STATE.isPlaying = true;
                UI.updatePlayButton();
                UI.showToast('🎤 Microphone active', 'success');
                document.getElementById('status-text').textContent = 'Mic Active';
                document.getElementById('btn-mic').classList.add('active');
            } catch (err) {
                UI.showToast('Microphone permission denied', 'error');
            }
        }

        stopMic() {
            if (this.micSource) {
                try { this.micSource.disconnect(); } catch (e) {}
                this.micSource = null;
                this.updateSettings();
            }
            if (this.micStream) {
                try {
                    this.micStream.getTracks().forEach(track => track.stop());
                } catch (e) {}
                this.micStream = null;
            }
            const micBtn = document.getElementById('btn-mic');
            if (micBtn) micBtn.classList.remove('active');
        }

        updateSettings() {
            if (this.analyser.fftSize !== CONFIG.fftSize) {
                try { this.analyser.fftSize = CONFIG.fftSize; } catch (e) {}
            }
            this.analyser.smoothingTimeConstant = CONFIG.smoothing;
            this.analyser.minDecibels = CONFIG.minDecibels || -90;
            this.analyser.maxDecibels = CONFIG.maxDecibels || -10;

            const volEl = document.getElementById('vol-slider');
            const vol = Math.min(parseFloat(volEl ? volEl.value : 0.8), 1);
            const safeVol = isNaN(vol) ? 0.8 : vol;
            this.gainNode.gain.value = (APP_STATE.isMuted || this.micSource) ? 0 : safeVol;
            if (this.audioElement) {
                this.audioElement.loop = Boolean(APP_STATE.isLooping) && !APP_STATE.isRecording;
                this.audioElement.playbackRate = APP_STATE.playbackSpeed || 1;
            }

            this.bassFilter.gain.value = Number(CONFIG.eqBass) || 0;
            this.midFilter.gain.value = Number(CONFIG.eqMid) || 0;
            this.trebleFilter.gain.value = Number(CONFIG.eqTreble) || 0;

            if (this.dryGain && this.wetGain) {
                const wet = Math.max(0, Math.min(1, (Number(CONFIG.fxReverb) || 0) / 100));
                this.dryGain.gain.value = 1 - wet * 0.42;
                this.wetGain.gain.value = wet * 0.85;
            }
            if (this.shaperNode) {
                const sat = Number(CONFIG.fxSaturation) || 0;
                if (this._lastSat !== sat) {
                    this._lastSat = sat;
                    this.shaperNode.curve = makeSaturationCurve(sat);
                }
            }

            if (this.freqData.length !== this.analyser.frequencyBinCount) {
                this.freqData = new Uint8Array(this.analyser.frequencyBinCount);
                this.waveData = new Uint8Array(this.analyser.fftSize);
            }
        }

        getAnalysis() {
            this.analyser.getByteFrequencyData(this.freqData);
            this.analyser.getByteTimeDomainData(this.waveData);
            return { freq: this.freqData, wave: this.waveData };
        }

        getAudioStream() {
            if (!this.destinationNode) {
                try {
                    this.destinationNode = this.ctx.createMediaStreamDestination();
                    this.analyser.connect(this.destinationNode);
                } catch (e) {
                    this.destinationNode = null;
                    return null;
                }
            }
            return this.destinationNode.stream;
        }

        releaseAudioStream() {
            if (!this.destinationNode) return;
            try { this.destinationNode.stream.getTracks().forEach((t) => t.stop()); } catch (e) {}
            try { this.analyser.disconnect(this.destinationNode); } catch (e) {}
            this.destinationNode = null;
        }

        hasAudio() {
            return Boolean(this.audioElement.src && this.audioElement.src !== '' && this.audioElement.src !== window.location.href);
        }

        getDuration() {
            return this.audioElement.duration || 0;
        }

        getCurrentTime() {
            return this.audioElement.currentTime || 0;
        }
    }

    // ============================================
    // PREDICTIVE LOOKAHEAD AUDIO CHOREOGRAPHER (v9.0)
    // Pre-analyzes entire song before playback to predict BPM,
    // build-ups, true drops, and mathematically optimal shake/zoom/flash!
    // ============================================

    const PredictiveChoreographer = {
        fps: 60,
        duration: 0,
        totalFrames: 0,
        shake: null,
        zoom: null,
        buildup: null,
        flash: null,
        energy: null,
        dropTimes: [],
        bpm: 0,

        clear() {
            this.duration = 0;
            this.totalFrames = 0;
            this.shake = this.zoom = this.buildup = this.flash = this.energy = null;
            this.dropTimes = [];
            this.bpm = 0;
            APP_STATE.hasPredictiveMap = false;
            APP_STATE.predShake = APP_STATE.predZoom = APP_STATE.predBuildup = APP_STATE.predFlash = APP_STATE.predEnergy = 0;
            APP_STATE.predBpm = 0;
            APP_STATE.predDrops = [];
            APP_STATE.songAI = null;
            this._curveCtx = null;
            if (typeof DirectorRuntime !== 'undefined') DirectorRuntime.clear();
            const bpmEl = document.getElementById('bpm-badge');
            if (bpmEl) bpmEl.classList.add('hidden');
            const markersEl = document.getElementById('seek-markers');
            if (markersEl) markersEl.innerHTML = '';
        },

        _setOverlay(show, title, sub, pct) {
            const ov = document.getElementById('analysis-overlay');
            if (!ov) return;
            ov.classList.toggle('hidden', !show);
            const tEl = document.getElementById('analysis-title');
            const sEl = document.getElementById('analysis-sub');
            const fEl = document.getElementById('analysis-fill');
            if (tEl && title) tEl.textContent = title;
            if (sEl && sub) sEl.textContent = sub;
            if (fEl && typeof pct === 'number') fEl.style.width = Math.max(0, Math.min(100, pct)) + '%';
        },

        async analyzeUrl(url, audioCtx) {
            const token = (this._token = (this._token || 0) + 1);
            const title = '🧠 AI is listening to your song';
            this._setOverlay(true, title, 'Decoding the full audio', 4);
            await new Promise(r => setTimeout(r, 16));

            let decoded = (APP_STATE.decodedAudioSrc === url && APP_STATE.decodedAudioBuffer)
                ? APP_STATE.decodedAudioBuffer
                : null;

            if (!decoded) {
                const resp = await fetch(url);
                const ab = await resp.arrayBuffer();
                this._setOverlay(true, title, 'Decoding the full audio', 8);
                await new Promise(r => setTimeout(r, 16));
                decoded = await audioCtx.decodeAudioData(ab.slice(0));
                if (token !== this._token) return false;
                APP_STATE.decodedAudioBuffer = decoded;
                APP_STATE.decodedAudioSrc = url;
            }

            this._setOverlay(true, title, 'Mapping every kick and transient', 12);
            await new Promise(r => setTimeout(r, 16));
            this.analyzeBuffer(decoded);
            APP_STATE.songAI = null;

            try {
                const result = await SongAI.analyze(decoded, (p, stage) => {
                    if (token === this._token) this._setOverlay(true, title, stage || 'Analyzing', 14 + p * 84);
                });
                if (token !== this._token) return false;
                this.applyAI(result);
            } catch (err) {
                if (token !== this._token) return false;
                console.warn('[WaveForge] Song AI unavailable, using quick analysis:', err && err.message);
            }
            this._syncIntro(this.dropTimes[0]);

            const r = APP_STATE.songAI;
            const done = r
                ? `${r.genre.label} · ${Math.round(r.tempo.bpm) || '–'} BPM · ${r.key.name}`
                : `${this.bpm} BPM • ${this.dropTimes.length} drops locked in`;
            this._setOverlay(true, '✨ Song understood!', done, 100);
            await new Promise(r2 => setTimeout(r2, 260));
            if (token === this._token) this._setOverlay(false);
            return true;
        },

        applyAI(r) {
            if (!r || !this._curveCtx) return;
            const { kickStrength, totalFrames, fps } = this._curveCtx;
            const win = Math.round(fps * 0.09);
            const snap = (t) => {
                const f0 = Math.round(t * fps);
                let best = f0, bv = 0.2;
                for (let k = Math.max(0, f0 - win); k <= Math.min(totalFrames - 1, f0 + win); k++) {
                    if (kickStrength[k] > bv) { bv = kickStrength[k]; best = k; }
                }
                return best;
            };
            // Calm, drum-less music has no "drops": its big moments become gentle swells instead
            const calmSong = ['podcast', 'ambient', 'sad-lofi'].includes(r.genre && r.genre.id) && !((r.timbre && r.timbre.percussive) > 0.3);
            const drops = calmSong ? [] : (r.drops || []);
            const dropFrames = drops.map(snap).filter(f => f >= 0 && f < totalFrames);
            const builds = (r.builds || []).filter(b => b.end > b.start);
            const impacts = (r.impacts || []).filter(im => !drops.some(d => Math.abs(d - im.t) < 1));
            const c = this._buildCurves(dropFrames, builds, impacts, true);
            this.shake = c.shakeArr;
            this.zoom = c.zoomArr;
            this.buildup = c.buildupArr;
            this.flash = c.flashArr;
            this.energy = c.energyArr;
            this.dropTimes = dropFrames.map(f => f / fps);
            if (r.tempo && r.tempo.bpm > 0) this.bpm = Math.round(r.tempo.bpm);

            APP_STATE.predBpm = this.bpm;
            APP_STATE.predDrops = this.dropTimes.slice();
            if (r.mood) {
                APP_STATE.predArousal = r.mood.arousal;
                APP_STATE.predValence = r.mood.valence;
            }
            const styleMap = { slowed: 'sad-lofi' };
            const gid = r.genre && r.genre.id;
            APP_STATE.detectedStyle = styleMap[gid] || (MUSIC_STYLES.some(s => s.id === gid) ? gid : APP_STATE.detectedStyle);
            APP_STATE.detectedStyleLabel = (r.genre && r.genre.label) || APP_STATE.detectedStyleLabel;
            APP_STATE.songAI = r;
            DirectorRuntime.prepare(r);
            this.renderSongMarkers();
        },

        renderSongMarkers() {
            const r = APP_STATE.songAI;
            const duration = this.duration;
            const bpmEl = document.getElementById('bpm-badge');
            if (bpmEl) {
                const drops = this.dropTimes.length;
                bpmEl.textContent = r
                    ? `${r.genre.label} · ${this.bpm || '–'} BPM · ${r.key.name}${drops ? ' · ' + drops + (drops === 1 ? ' Drop' : ' Drops') : ''}`
                    : `${APP_STATE.detectedStyleLabel} · ${this.bpm} BPM${drops ? ' · ' + drops + (drops === 1 ? ' Drop' : ' Drops') : ''}`;
                bpmEl.classList.remove('hidden');
                bpmEl.classList.toggle('ai-ready', Boolean(r));
                bpmEl.title = r ? 'Open the AI Song Report' : '';
            }
            const markersEl = document.getElementById('seek-markers');
            if (!markersEl || !(duration > 0)) return;
            markersEl.innerHTML = '';
            const fmt = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
            const seekTo = (t) => {
                if (typeof audio !== 'undefined' && audio && audio.audioElement) {
                    audio.audioElement.currentTime = Math.max(0, t);
                    if (audio.audioElement.paused) audio.togglePlay();
                }
            };
            if (r && r.sections) {
                r.sections.forEach((sec) => {
                    const meta = SECTION_META[sec.type] || SECTION_META.main;
                    const band = document.createElement('span');
                    band.className = 'section-band sec-' + sec.type;
                    band.style.left = (sec.start / duration * 100) + '%';
                    band.style.width = (Math.max(0, sec.end - sec.start) / duration * 100) + '%';
                    band.style.setProperty('--sec-color', meta.color);
                    band.title = `${meta.label} · ${fmt(sec.start)}–${fmt(sec.end)}`;
                    markersEl.appendChild(band);
                });
            }
            this.dropTimes.forEach((dt, idx) => {
                const pin = document.createElement('button');
                pin.type = 'button';
                pin.className = 'drop-marker';
                pin.style.left = (dt / duration * 100) + '%';
                pin.title = `${r ? 'Drop' : 'Predicted Drop'} #${idx + 1} (${fmt(dt)}) — click to jump`;
                pin.setAttribute('aria-label', pin.title);
                pin.onclick = (e) => { e.stopPropagation(); seekTo(dt - 1.5); };
                markersEl.appendChild(pin);
            });
        },

        analyzeBuffer(audioBuffer) {
            const sr = audioBuffer.sampleRate;
            const len = audioBuffer.length;
            const duration = audioBuffer.duration;
            const ch0 = audioBuffer.getChannelData(0);
            const ch1 = audioBuffer.numberOfChannels > 1 ? audioBuffer.getChannelData(1) : null;

            const fps = this.fps;
            const totalFrames = Math.max(1, Math.ceil(duration * fps));
            const hop = Math.max(1, Math.floor(sr / fps));

            const rawBass = new Float32Array(totalFrames);
            const rawRms = new Float32Array(totalFrames);
            const rawMid = new Float32Array(totalFrames);

            const rawHigh = new Float32Array(totalFrames);

            // 3-band perceptual filters: Sub-Bass (<135 Hz), Mids (135-1800 Hz), Brightness/Highs (>1800 Hz)
            const lpAlpha = Math.min(0.25, (2 * Math.PI * 135) / sr);
            const midAlpha = Math.min(0.48, (2 * Math.PI * 1800) / sr);
            let lp1 = 0, lp2 = 0, mp = 0;

            for (let f = 0; f < totalFrames; f++) {
                const start = f * hop;
                const end = Math.min(len, start + hop);
                let sumSq = 0, bassSq = 0, midSq = 0, highSq = 0;
                const stride = hop > 1024 ? 2 : 1;
                let count = 0;
                for (let i = start; i < end; i += stride) {
                    const s = ch1 ? (ch0[i] + ch1[i]) * 0.5 : ch0[i];
                    lp1 += lpAlpha * (s - lp1);
                    lp2 += lpAlpha * (lp1 - lp2);
                    mp += midAlpha * (s - mp);
                    const midBand = mp - lp2;
                    const highBand = s - mp;
                    sumSq += s * s;
                    bassSq += lp2 * lp2;
                    midSq += midBand * midBand;
                    highSq += highBand * highBand;
                    count++;
                }
                rawRms[f] = Math.sqrt(sumSq / Math.max(1, count));
                rawBass[f] = Math.sqrt(bassSq / Math.max(1, count));
                rawMid[f] = Math.sqrt(midSq / Math.max(1, count));
                rawHigh[f] = Math.sqrt(highSq / Math.max(1, count));
            }

            // 3-frame (~50ms) attack onset flux so real 808 kicks never split across single 16ms frames
            const rawFlux = new Float32Array(totalFrames);
            for (let f = 0; f < totalFrames; f++) {
                const bPrev = f >= 3
                    ? Math.min(rawBass[f - 1], rawBass[f - 2], rawBass[f - 3])
                    : (f > 0 ? rawBass[f - 1] : rawBass[0]);
                const mPrev = f >= 2 ? Math.min(rawMid[f - 1], rawMid[f - 2]) : rawMid[0];
                const bassJump = Math.max(0, rawBass[f] - bPrev);
                const midJump = Math.max(0, rawMid[f] - mPrev);
                rawFlux[f] = bassJump * 0.82 + midJump * 0.18;
            }

            // Measure true acoustic character BEFORE normalization (prevents calm piano/lo-fi from shaking)
            let sumRms = 0, sumBass = 0;
            for (let f = 0; f < totalFrames; f++) {
                sumRms += rawRms[f];
                sumBass += rawBass[f];
            }
            const sortedRms = Array.from(rawRms).sort((a, b) => a - b);
            const sortedBass = Array.from(rawBass).sort((a, b) => a - b);
            const sortedFlux = Array.from(rawFlux).sort((a, b) => a - b);
            const p90Rms = Math.max(0.001, sortedRms[Math.floor(sortedRms.length * 0.90)] || 0.05);
            const bassRef = Math.max(0.001, sortedBass[Math.floor(sortedBass.length * 0.96)] || 0.1);
            const fluxRef = Math.max(0.0005, sortedFlux[Math.floor(sortedFlux.length * 0.97)] || 0.05);

            const bassRatio = sumBass / Math.max(1e-6, sumRms);
            let sharpPunchFrames = 0;
            const punchThresh = Math.max(0.015, p90Rms * 0.19);
            for (let f = 0; f < totalFrames; f++) {
                if (rawFlux[f] > punchThresh && rawBass[f] > p90Rms * 0.28) sharpPunchFrames++;
            }
            const transientDensity = sharpPunchFrames / Math.max(1, totalFrames);

            // Percussive factor: ~0.0 for soft piano/sad lo-fi, ~1.0 for punchy Phonk/EDM/Funk
            const bassScore = Math.max(0, Math.min(1, (bassRatio - 0.22) / 0.28));
            const punchScore = Math.max(0, Math.min(1, transientDensity / 0.065));
            const percussiveFactor = Math.max(0, Math.min(1, bassScore * 0.52 + punchScore * 0.48))
                * (bassRatio < 0.28 && transientDensity < 0.028 ? 0.0 : 1.0);

            const normBass = new Float32Array(totalFrames);
            const normFlux = new Float32Array(totalFrames);
            for (let f = 0; f < totalFrames; f++) {
                normBass[f] = Math.min(1.4, rawBass[f] / bassRef);
                normFlux[f] = Math.min(1.6, rawFlux[f] / fluxRef);
            }

            // Prefix sums for O(1) window means & local std-dev
            const prefixBass = new Float32Array(totalFrames + 1);
            const prefixFlux = new Float32Array(totalFrames + 1);
            const prefixFluxSq = new Float32Array(totalFrames + 1);
            for (let f = 0; f < totalFrames; f++) {
                prefixBass[f + 1] = prefixBass[f] + normBass[f];
                prefixFlux[f + 1] = prefixFlux[f] + normFlux[f];
                prefixFluxSq[f + 1] = prefixFluxSq[f] + normFlux[f] * normFlux[f];
            }
            const winAvg = (pref, a, b) => {
                const lo = Math.max(0, a);
                const hi = Math.min(totalFrames, b);
                return hi > lo ? (pref[hi] - pref[lo]) / (hi - lo) : 0;
            };

            // Auto-BPM estimation via autocorrelation on onset flux (60–180 BPM)
            const sampleLen = Math.min(totalFrames, fps * 35);
            const minLag = Math.round((fps * 60) / 180);
            const maxLag = Math.round((fps * 60) / 60);
            let bestLag = Math.round((fps * 60) / 90);
            let bestCorr = -1;
            for (let lag = minLag; lag <= maxLag; lag++) {
                let corr = 0;
                for (let i = 0; i < sampleLen - lag; i++) {
                    corr += normFlux[i] * normFlux[i + lag];
                }
                if (corr > bestCorr) { bestCorr = corr; bestLag = lag; }
            }
            const estBpm = Math.round((fps * 60) / Math.max(1, bestLag));

            // 2D Arousal x Valence Emotion AI (Spectral Brightness + Dynamic Crest + Bass Punch + Tempo)
            let sumHigh = 0;
            for (let f = 0; f < totalFrames; f++) sumHigh += rawHigh[f];
            const highRatio = sumHigh / Math.max(1e-6, sumRms);
            const meanRms = sumRms / Math.max(1, totalFrames);
            const crestFactor = p90Rms / Math.max(1e-5, meanRms); // Higher = dynamic emotional piano/acoustic; lower = loud club master

            // Continuous Arousal (0 = calm/still -> 1 = explosive club/phonk)
            const tempoNorm = Math.max(0, Math.min(1, (estBpm - 65) / 85));
            const arousal = Math.max(0, Math.min(1,
                percussiveFactor * 0.55 + tempoNorm * 0.25 + Math.min(1, p90Rms * 2.2) * 0.20
            ));
            // Continuous Valence (0 = sad/dark/melancholic -> 1 = warm/bright/euphoric)
            const brightnessNorm = Math.max(0, Math.min(1, (highRatio - 0.10) / 0.34));
            const valence = Math.max(0, Math.min(1,
                brightnessNorm * 0.55 + (1 - Math.max(0, Math.min(1, (crestFactor - 1.3) / 1.4))) * 0.20 + tempoNorm * 0.25
            ));
            APP_STATE.predArousal = arousal;
            APP_STATE.predValence = valence;

            // Emotion-Aware Auto-Director Style Classification
            let detectedStyle = 'lofi';
            let detectedStyleLabel = '📼 Cozy Lo-Fi';
            if (arousal < 0.34 && transientDensity < 0.035) {
                if (valence < 0.46) {
                    detectedStyle = 'sad-lofi';
                    detectedStyleLabel = '🌧️ Sad Piano';
                } else if (brightnessNorm >= 0.36) {
                    detectedStyle = 'ambient';
                    detectedStyleLabel = '🌌 Dream / Indie';
                } else {
                    detectedStyle = 'lofi';
                    detectedStyleLabel = '📼 Cozy Lo-Fi';
                }
            } else if ((transientDensity < 0.055 && estBpm <= 104 && arousal < 0.52) || (estBpm <= 96 && arousal < 0.48 && valence < 0.48)) {
                detectedStyle = 'lofi';
                detectedStyleLabel = '📼 Cozy Lo-Fi';
            } else if (arousal >= 0.60 && bassRatio >= 0.44 && transientDensity >= 0.065) {
                if (brightnessNorm >= 0.30 && estBpm >= 116 && estBpm <= 138) {
                    detectedStyle = 'party';
                    detectedStyleLabel = '🎆 Party / Club';
                } else if (estBpm >= 122) {
                    detectedStyle = 'phonk';
                    detectedStyleLabel = '😈 Phonk / Hardtekk';
                } else {
                    detectedStyle = 'party';
                    detectedStyleLabel = '🎆 High-Bass Party';
                }
            } else if (transientDensity >= 0.055 && estBpm >= 115) {
                detectedStyle = brightnessNorm >= 0.36 ? 'party' : 'edm';
                detectedStyleLabel = brightnessNorm >= 0.36 ? '🎆 Party / EDM' : '🏔️ 3D Techno';
            } else {
                detectedStyle = 'hiphop';
                detectedStyleLabel = '📊 Hip-Hop / Pop';
            }
            APP_STATE.detectedStyle = detectedStyle;
            APP_STATE.detectedStyleLabel = detectedStyleLabel;

            // Step 1: Precision Local-Adaptive Kick Peak Picking (eliminates random jitter & sustained-note shake!)
            const kickStrength = new Float32Array(totalFrames);
            const halfWin = Math.round(fps * 0.35); // 0.7s local adaptive window
            const minKickGap = Math.max(9, Math.round(Math.min(fps * 0.22, bestLag * 0.42))); // refractory cooldown (~150-220ms)
            let lastKickF = -minKickGap;

            if (percussiveFactor >= 0.26) {
                for (let f = 2; f < totalFrames - 2; f++) {
                    if (f - lastKickF < minKickGap) continue;
                    const v = normFlux[f];
                    // Must be a strict local peak over ±2 frames
                    if (v < normFlux[f - 1] || v < normFlux[f - 2] || v <= normFlux[f + 1] || v < normFlux[f + 2]) continue;

                    const mu = winAvg(prefixFlux, f - halfWin, f + halfWin);
                    const muSq = winAvg(prefixFluxSq, f - halfWin, f + halfWin);
                    const sigma = Math.sqrt(Math.max(0, muSq - mu * mu));
                    const localThresh = Math.max(0.34, mu + 1.42 * sigma);
                    const localBass = winAvg(prefixBass, f - 2, f + 3);

                    if (v > localThresh && localBass > 0.36) {
                        const prominence = Math.min(1.2, (v - mu) / Math.max(0.18, sigma * 1.8));
                        kickStrength[f] = Math.min(1.0, (0.45 + 0.55 * prominence) * Math.min(1.0, localBass * 1.1) * percussiveFactor);
                        lastKickF = f;
                    }
                }
            }

            // Step 2: True Musical Drop Detection — finds sharpest energy transition and snaps to exact kick peak
            const lookBack = Math.round(fps * 2.2);
            const lookAhead = Math.round(fps * 2.4);
            const minDropGap = Math.round(fps * 6.0);
            const dropFrames = [];
            let lastDropF = -minDropGap;

            if (percussiveFactor >= 0.32) {
                const jumpScore = new Float32Array(totalFrames);
                for (let f = Math.round(fps * 1.0); f < totalFrames - Math.round(fps * 0.8); f++) {
                    const before = winAvg(prefixBass, f - lookBack, f);
                    const after = winAvg(prefixBass, f, f + lookAhead);
                    const jump = after - before;
                    if (after > 0.45 && jump > 0.12) {
                        jumpScore[f] = jump * (0.6 + after * 0.6);
                    }
                }
                const snapWin = Math.round(fps * 0.40);
                for (let f = Math.round(fps * 1.0); f < totalFrames - Math.round(fps * 0.8); f++) {
                    if (jumpScore[f] <= 0 || f - lastDropF < minDropGap) continue;
                    // Check if f is the peak transition in a ±1s window
                    let isMax = true;
                    const checkR = Math.round(fps * 0.9);
                    for (let k = Math.max(0, f - checkR); k <= Math.min(totalFrames - 1, f + checkR); k++) {
                        if (jumpScore[k] > jumpScore[f]) { isMax = false; break; }
                    }
                    if (!isMax) continue;

                    // Snap to the strongest kick peak within ±0.40s so shake hits on the exact millisecond!
                    let bestKickF = f;
                    let bestKickV = 0;
                    for (let k = Math.max(0, f - snapWin); k <= Math.min(totalFrames - 1, f + snapWin); k++) {
                        if (kickStrength[k] > bestKickV) { bestKickV = kickStrength[k]; bestKickF = k; }
                    }
                    dropFrames.push(bestKickF);
                    lastDropF = bestKickF;
                }

                // Fallback: if track is heavy & energetic with constant bass (no quiet intro), lock Drop #1 to strongest early kick
                if (dropFrames.length === 0 && totalFrames > fps * 2 && percussiveFactor >= 0.48) {
                    let bestF = -1;
                    let bestScore = 0;
                    for (let f = Math.round(fps * 0.8); f < Math.min(totalFrames, fps * 18); f++) {
                        if (kickStrength[f] > bestScore) { bestScore = kickStrength[f]; bestF = f; }
                    }
                    if (bestF >= 0 && bestScore > 0.42) dropFrames.push(bestF);
                }
            }

            // Step 3: Build crisp, zero-jitter choreography curves (re-run later with the AI song map)
            this._curveCtx = { kickStrength, percussiveFactor, prefixBass, totalFrames, fps };
            const { shakeArr, zoomArr, buildupArr, flashArr, energyArr } = this._buildCurves(dropFrames, null, null);

            this.duration = duration;
            this.totalFrames = totalFrames;
            this.shake = shakeArr;
            this.zoom = zoomArr;
            this.buildup = buildupArr;
            this.flash = flashArr;
            this.energy = energyArr;
            this.dropTimes = dropFrames.map(f => f / fps);
            this.bpm = estBpm;

            APP_STATE.hasPredictiveMap = true;
            APP_STATE.predBpm = estBpm;
            APP_STATE.predDrops = this.dropTimes.slice();

            this.renderSongMarkers();
        },

        // Hardtekk intro reveal ends on the first drop (quick-analysis fallback; the AI path does this in AutoDirector)
        _syncIntro(d0) {
            if (d0 >= 1.5 && d0 <= 8.0) {
                const snapped = Math.round(d0 * 2) / 2;
                CONFIG.phonkIntroDuration = snapped;
                const durEl = document.getElementById('set-phonk-intro-dur');
                if (durEl) durEl.value = snapped;
                if (typeof UI !== 'undefined' && UI.updateSliderLabels) {
                    UI.updateSliderLabels();
                    UI.syncAllRangeTracks();
                }
            }

        },

        _buildCurves(dropFrames, buildRanges, impacts, aiDrops) {
            const { kickStrength, percussiveFactor, prefixBass, totalFrames, fps } = this._curveCtx;
            // AI-confirmed drops are trusted even when the mix is soft; heuristic drops scale with punchiness
            const dropPf = aiDrops ? Math.max(0.62, percussiveFactor) : percussiveFactor;
            const winAvg = (pref, a, b) => {
                const lo = Math.max(0, a);
                const hi = Math.min(totalFrames, b);
                return hi > lo ? (pref[hi] - pref[lo]) / (hi - lo) : 0;
            };
            const shakeArr = new Float32Array(totalFrames);
            const zoomArr = new Float32Array(totalFrames);
            const buildupArr = new Float32Array(totalFrames);
            const flashArr = new Float32Array(totalFrames);
            const energyArr = new Float32Array(totalFrames);

            const buildupLen = Math.round(fps * 2.4);
            const dropSet = new Set(dropFrames);
            for (const df of dropFrames) {
                for (let k = 1; k <= buildupLen; k++) {
                    const idx = df - k;
                    if (idx >= 0) {
                        const ramp = Math.pow(1 - k / buildupLen, 1.8) * dropPf;
                        if (ramp > buildupArr[idx]) buildupArr[idx] = ramp;
                    }
                }
            }

            // AI song map: real build-ups ramp across the whole detected build section
            if (buildRanges && buildRanges.length) {
                const bPf = Math.max(0.55 * Math.min(1, percussiveFactor * 3), percussiveFactor);
                for (const br of buildRanges) {
                    const a = Math.max(0, Math.round(br.start * fps)), b = Math.min(totalFrames - 1, Math.round(br.end * fps));
                    for (let f = a; f < b; f++) {
                        const ramp = Math.pow((f - a) / Math.max(1, b - a), 1.6) * bPf;
                        if (ramp > buildupArr[f]) buildupArr[f] = ramp;
                    }
                }
            }

            let shakeEnv = 0;
            let flashEnv = 0;
            for (let f = 0; f < totalFrames; f++) {
                const localE = winAvg(prefixBass, f - 15, f + 15);
                energyArr[f] = Math.min(1, localE);

                const isDrop = dropSet.has(f);
                const kHit = kickStrength[f];

                if (isDrop) {
                    shakeEnv = Math.max(shakeEnv, 1.25 * dropPf);
                    flashEnv = Math.max(flashEnv, 1.0 * dropPf);
                } else if (kHit > 0) {
                    // Punchy kick hit scaled cleanly by local section energy
                    const scaledHit = kHit * (0.55 + 0.50 * energyArr[f]);
                    if (scaledHit > shakeEnv) shakeEnv = scaledHit;
                    if (kHit > 0.78 && energyArr[f] > 0.62) {
                        flashEnv = Math.max(flashEnv, 0.35 * percussiveFactor);
                    }
                }

                shakeArr[f] = Math.min(1.25, shakeEnv);
                zoomArr[f] = Math.min(1.2, shakeEnv * 0.82 + buildupArr[f] * 0.42);
                flashArr[f] = flashEnv;

                // Tight exponential decay (~110ms half-life) so each kick snaps cleanly back to still
                shakeEnv *= 0.80;
                if (shakeEnv < 0.015) shakeEnv = 0;
                flashEnv *= 0.78;
                if (flashEnv < 0.015) flashEnv = 0;
            }

            // AI song map: softer hits on chorus / section entries (scaled down for calm, drum-less music)
            if (impacts && impacts.length) {
                const impPf = Math.max(0.3, percussiveFactor);
                for (const im of impacts) {
                    const f0 = Math.round(im.t * fps); if (f0 < 0 || f0 >= totalFrames || dropSet.has(f0)) continue;
                    let env = 0.55 * im.strength * impPf;
                    for (let f = f0; f < Math.min(totalFrames, f0 + Math.round(fps * 0.6)); f++) {
                        if (env > flashArr[f]) flashArr[f] = env;
                        if (env * 1.1 > shakeArr[f]) shakeArr[f] = Math.min(1.25, env * 1.1);
                        if (env > zoomArr[f]) zoomArr[f] = Math.min(1.2, env);
                        env *= 0.8;
                    }
                }
            }
            return { shakeArr, zoomArr, buildupArr, flashArr, energyArr };
        },

        sampleAt(timeSec) {
            if (!this.shake || !this.totalFrames) {
                APP_STATE.predShake = APP_STATE.predZoom = APP_STATE.predBuildup = APP_STATE.predFlash = APP_STATE.predEnergy = 0;
                return;
            }
            const fFloat = Math.max(0, Math.min(this.totalFrames - 1, timeSec * this.fps));
            const f0 = Math.floor(fFloat);
            const f1 = Math.min(this.totalFrames - 1, f0 + 1);
            const frac = fFloat - f0;
            const lerp = (arr) => arr[f0] + (arr[f1] - arr[f0]) * frac;
            const mul = typeof CONFIG.predictiveIntensity === 'number' ? CONFIG.predictiveIntensity : 1.1;
            const sm = CONFIG.shakeMode || 'punchy';
            const smMul = sm === 'off' ? 0 : (sm === 'gentle' ? 0.45 : (sm === 'extreme' ? 1.5 : 1.0));

            APP_STATE.predShake = lerp(this.shake) * mul * smMul;
            APP_STATE.predZoom = lerp(this.zoom) * mul;
            APP_STATE.predBuildup = lerp(this.buildup);
            APP_STATE.predFlash = lerp(this.flash) * mul;
            APP_STATE.predEnergy = lerp(this.energy);
        }
    };

    window.__wfPredictive = PredictiveChoreographer;
    window.__wfState = APP_STATE;

    // ============================================
    // SONG AI (v12.6): full-song analysis in a Web Worker
    // (beats, bars, key, loudness, structure, mood, genre)
    // ============================================
    const SongAI = {
        SRC: 'assets/js/song-analyzer.js?v=12.11.0',
        _seq: 0,

        _mono(buf) {
            const n = buf.length;
            const out = new Float32Array(n);
            const chs = Math.min(2, buf.numberOfChannels);
            for (let c = 0; c < chs; c++) {
                const d = buf.getChannelData(c);
                for (let i = 0; i < n; i++) out[i] += d[i];
            }
            if (chs > 1) for (let i = 0; i < n; i++) out[i] *= 0.5;
            return out;
        },

        _loadScript() {
            if (window.WFSongAnalyzer) return Promise.resolve(window.WFSongAnalyzer);
            return new Promise((resolve, reject) => {
                const s = document.createElement('script');
                s.src = this.SRC;
                s.onload = () => window.WFSongAnalyzer ? resolve(window.WFSongAnalyzer) : reject(new Error('analyzer missing'));
                s.onerror = () => reject(new Error('analyzer load failed'));
                document.head.appendChild(s);
            });
        },

        async _mainThread(samples, sr, onProgress) {
            const api = await this._loadScript();
            onProgress && onProgress(0.05, 'Listening to the full song');
            await new Promise(r => setTimeout(r, 30));
            return api.analyze(samples, sr, onProgress);
        },

        analyze(audioBuffer, onProgress) {
            const samples = this._mono(audioBuffer);
            const sr = audioBuffer.sampleRate;
            const id = ++this._seq;
            if (typeof Worker === 'undefined') return this._mainThread(samples, sr, onProgress);
            return new Promise((resolve, reject) => {
                let worker;
                try { worker = new Worker(this.SRC); } catch (e) { this._mainThread(samples, sr, onProgress).then(resolve, reject); return; }
                let done = false;
                const finish = (fn, v) => { if (done) return; done = true; clearTimeout(timer); try { worker.terminate(); } catch (e) {} fn(v); };
                const timer = setTimeout(() => finish(reject, new Error('analysis timeout')), 90000);
                worker.onmessage = (e) => {
                    const m = e.data || {};
                    if (m.id !== id) return;
                    if (m.type === 'progress') { if (onProgress) onProgress(m.p, m.stage); }
                    else if (m.type === 'result') finish(resolve, m.result);
                    else if (m.type === 'error') finish(reject, new Error(m.message));
                };
                worker.onerror = (err) => {
                    if (done) return;
                    done = true; clearTimeout(timer);
                    try { worker.terminate(); } catch (e) {}
                    if (err && err.preventDefault) err.preventDefault();
                    // Worker blocked (file://, strict CSP, old browser) - run on the main thread instead
                    this._mainThread(samples, sr, onProgress).then(resolve, reject);
                };
                try {
                    worker.postMessage({ id, samples, sampleRate: sr }, [samples.buffer]);
                } catch (e) {
                    finish(reject, e);
                }
            });
        }
    };

    const SECTION_META = {
        intro: { label: 'Intro', color: '#64748b', I: 0.62 },
        verse: { label: 'Verse', color: '#38bdf8', I: 0.8 },
        build: { label: 'Build-up', color: '#f59e0b', I: 0.85 },
        drop: { label: 'Drop', color: '#f43f5e', I: 1.22 },
        chorus: { label: 'Chorus', color: '#a855f7', I: 1.08 },
        breakdown: { label: 'Breakdown', color: '#22d3ee', I: 0.55 },
        bridge: { label: 'Bridge', color: '#34d399', I: 0.7 },
        outro: { label: 'Outro', color: '#475569', I: 0.6 },
        main: { label: 'Main', color: '#818cf8', I: 1.0 },
        talk: { label: 'Talk', color: '#94a3b8', I: 0.75 },
        peak: { label: 'Peak', color: '#fb7185', I: 1.15 },
        flow: { label: 'Flow', color: '#6366f1', I: 0.9 }
    };

    // ============================================
    // LIVE SECTION DIRECTION (v12.6)
    // Calmer intros & verses, rising build-ups, bigger drops - identical in preview and export
    // ============================================
    const DirectorRuntime = {
        rate: 20,
        I: null,
        hue: null,
        sections: [],
        _secIdx: -1,

        clear() {
            this.I = this.hue = null;
            this.sections = [];
            this._secIdx = -1;
            APP_STATE.dirI = 1;
            APP_STATE.dirHue = 0;
            APP_STATE.dirSection = '';
            const chip = document.getElementById('ai-section-chip');
            if (chip) chip.classList.add('hidden');
        },

        prepare(r) {
            this.clear();
            if (!r || !r.sections || !r.sections.length || !(r.duration > 0)) return;
            const rate = this.rate;
            const n = Math.max(2, Math.ceil(r.duration * rate) + 1);
            const target = new Float32Array(n).fill(1);
            const hue = new Float32Array(n);
            // Songs with little dynamic range get gentler direction so nothing looks "wrong"
            const lra = r.loudness && isFinite(r.loudness.lra) ? r.loudness.lra : 8;
            const depth = Math.max(0.45, Math.min(1, lra / 9));
            const hueAmt = r.mood && r.mood.arousal > 0.45 ? 30 : 0;
            r.sections.forEach((s) => {
                const meta = SECTION_META[s.type] || SECTION_META.main;
                const a = Math.max(0, Math.floor(s.start * rate)), b = Math.min(n, Math.ceil(s.end * rate));
                for (let i = a; i < b; i++) {
                    const p = (i - a) / Math.max(1, b - a);
                    let v = meta.I;
                    if (s.type === 'build') v = 0.8 + 0.34 * Math.pow(p, 1.5);
                    else if (s.type === 'outro') v = 0.8 - 0.3 * p;
                    else if (s.type === 'intro') v = 0.58 + 0.12 * p;
                    target[i] = 1 + (v - 1) * depth;
                    if (s.type === 'drop' || s.type === 'peak') hue[i] = hueAmt;
                }
            });
            // Smooth transitions (~0.6s), except snapping straight up on a drop hit
            const I = new Float32Array(n);
            const k = 1 - Math.exp(-1 / (rate * 0.6));
            let v = target[0];
            for (let i = 0; i < n; i++) {
                const t = target[i];
                v = (t > v + 0.25) ? t : v + (t - v) * k;
                I[i] = v;
            }
            const H = new Float32Array(n);
            let h = 0;
            const kUp = 1 - Math.exp(-1 / (rate * 0.5)), kDn = 1 - Math.exp(-1 / (rate * 1.4));
            for (let i = 0; i < n; i++) { h += (hue[i] - h) * (hue[i] > h ? kUp : kDn); H[i] = h; }
            this.I = I;
            this.hue = H;
            this.sections = r.sections.slice();
        },

        sample(t, live) {
            if (!this.I || CONFIG.aiLiveDirection === false) {
                APP_STATE.dirI = 1;
                APP_STATE.dirHue = 0;
                return;
            }
            const f = Math.max(0, Math.min(this.I.length - 1, t * this.rate));
            const i0 = Math.floor(f), i1 = Math.min(this.I.length - 1, i0 + 1), fr = f - i0;
            const dI = this.I[i0] + (this.I[i1] - this.I[i0]) * fr;
            APP_STATE.dirI = dI;
            APP_STATE.dirHue = this.hue[i0] + (this.hue[i1] - this.hue[i0]) * fr;
            // Scale the choreography itself so verses breathe and drops hit harder
            const m = Math.min(1.25, dI);
            APP_STATE.predShake *= m;
            APP_STATE.predZoom *= m;
            if (live) this._syncChip(t);
        },

        _syncChip(t) {
            let idx = this._secIdx;
            const secs = this.sections;
            if (idx < 0 || idx >= secs.length || t < secs[idx].start || t >= secs[idx].end) {
                idx = secs.findIndex(s => t >= s.start && t < s.end);
            }
            if (idx === this._secIdx) return;
            this._secIdx = idx;
            const chip = document.getElementById('ai-section-chip');
            if (!chip) return;
            if (idx < 0) { chip.classList.add('hidden'); return; }
            const meta = SECTION_META[secs[idx].type] || SECTION_META.main;
            APP_STATE.dirSection = secs[idx].type;
            chip.textContent = meta.label;
            chip.style.setProperty('--sec-color', meta.color);
            chip.classList.remove('hidden');
        },

        fx(v) { return Math.max(0, Math.min(100, v * (APP_STATE.dirI || 1))); }
    };

    // ============================================
    // AI AUTO-DIRECTOR (v12.6)
    // Picks the look for each song and tunes every reactive setting, with reasons
    // ============================================
    const AutoDirector = {
        last: null,

        _tplFor(r, hasArt) {
            const g = r.genre.id, mood = r.mood.id, bpm = r.tempo.bpm || 0;
            const dark = ['dark', 'moody', 'melancholic'].includes(mood);
            switch (g) {
                case 'podcast': return ['podcast-clean-studio', 'Spoken word detected, so a clean, distraction-free studio look'];
                case 'slowed': return ['edge-glow-slowed', 'Slowed + reverb sound, so your artwork framed by soft edge glow'];
                case 'ambient':
                    return dark
                        ? ['ambient-constellation', 'Dark, floating ambience fits a slow star field']
                        : ['aurora-dream-pop', 'Airy, dreamy sound fits drifting aurora light'];
                case 'sad-lofi':
                    if (hasArt) return ['edge-glow-slowed', 'Emotional piano with your cover art: artwork framed by soft glow'];
                    return mood === 'melancholic' || mood === 'moody'
                        ? ['rainy-sad-piano', 'Sad, gentle piano fits a rainy-window scene']
                        : ['sad-lofi-piano', 'Soft emotional piano fits a calm wave'];
                case 'lofi':
                    if (hasArt) return ['midnight-vinyl-lofi', 'Lo-fi with cover art: your art on a spinning vinyl'];
                    return mood === 'melancholic' ? ['sad-lofi-piano', 'Lo-fi with a sad mood fits a soft rainy wave']
                        : (bpm >= 84 ? ['lofi-chill-wave', 'Laid-back lo-fi groove fits smooth chill bars'] : ['cozy-cassette-lofi', 'Warm, dusty lo-fi fits the cozy cassette']);
                case 'hiphop':
                    return hasArt && !dark
                        ? ['vinyl-pop-single', 'Hip-hop / pop with cover art: a premium vinyl single look']
                        : ['youtube-type-beat', 'Hip-hop / pop beat fits punchy type-beat bars'];
                case 'party':
                    return (bpm >= 125 && bpm <= 135 && dark)
                        ? ['brazilian-funk', 'Dark club groove fits the neon funk tunnel']
                        : ['party-club-lasers', 'Big club energy fits lasers and haze'];
                case 'edm':
                    return (mood === 'euphoric' || mood === 'uplifting')
                        ? ['party-club-lasers', 'Euphoric EDM fits a full laser show']
                        : ['topographic-techno', 'Driving techno fits the 3D terrain'];
                case 'synthwave': return ['drift-phonk-crimson', 'Retro synths fit the outrun grid and sun'];
                case 'phonk':
                    if (bpm >= 125 && bpm <= 136 && !(r.timbre.fourOnFloor > 0.6)) return ['brazilian-funk', 'Funk-style phonk groove fits the neon tunnel'];
                    return ['hardtekk-mage', 'Hard phonk energy fits the Hardtekk Mage scene'];
                default: return ['youtube-type-beat', 'A safe all-round look'];
            }
        },

        _clamp(v, a, b) { return Math.max(a, Math.min(b, v)); },

        // Tunes the look for this song. Anything you changed by hand is put back afterwards.
        direct(r, opts) {
            const mine = {};
            APP_STATE.touched.forEach((k) => { if (k !== 'speed' && CONFIG[k] !== undefined) mine[k] = CONFIG[k]; });
            const out = this._direct(r, opts);
            const names = Object.keys(mine);
            if (out && names.length) {
                names.forEach((k) => { CONFIG[k] = mine[k]; });
                out.decisions.push({ icon: '✋', label: 'Your changes', value: `${names.length} kept`, why: 'Settings you changed yourself are never overwritten' });
                this._refreshUI();
            }
            return out;
        },

        _direct(r, opts) {
            if (!r || !r.genre) return null;
            opts = opts || {};
            const c = this._clamp;
            const dec = [];
            const add = (icon, label, value, why) => dec.push({ icon, label, value, why });
            const mood = r.mood || {}, tim = r.timbre || {}, loud = r.loudness || {}, tempo = r.tempo || {};
            const arousal = c(mood.arousal || 0.5, 0, 1), valence = c(mood.valence || 0.5, 0, 1);
            const perc = c(tim.percussive || 0, 0, 1);
            const hasDrops = (APP_STATE.predDrops || []).length > 0;
            const g = r.genre.id;
            const calm = ['podcast', 'ambient', 'sad-lofi'].includes(g) || (perc < 0.15 && arousal < 0.35);
            const hasArt = Boolean(APP_STATE.logoImg || APP_STATE.bgImg);
            const locked = Boolean(opts.lookLocked);

            let tpl = findLook(APP_STATE.activeTemplateId);
            if (!locked) {
                const [tplId, why] = this._tplFor(r, hasArt);
                const pick = TRENDING_TEMPLATES.find(t => t.id === tplId);
                if (pick) {
                    tpl = pick;
                    putLook(pick, { keepAspect: true });
                    add('🎬', 'Look', pick.name, why + ` (${Math.round(r.genre.confidence * 100)}% ${r.genre.label.replace(/^\S+\s/, '')})`);
                }
            } else {
                add('🔒', 'Look', tpl ? tpl.name : 'Your current look', 'You picked this look yourself, so the AI kept it and only tuned the timing and reactivity');
            }
            const base = APP_STATE.lookBase || (tpl && tpl.settings) || DEFAULT_CONFIG;

            // Loudness-aware sensitivity: quiet masters get more gain, loud masters less
            const baseSens = typeof base.sensitivity === 'number' ? base.sensitivity : 1.65;
            if (isFinite(loud.lufs) && loud.lufs > -70) {
                const f = Math.pow(10, (-14 - loud.lufs) / 40);
                CONFIG.sensitivity = +c(baseSens * f, 0.8, 3.2).toFixed(2);
                add('🎚️', 'Sensitivity', CONFIG.sensitivity.toFixed(2) + '×', `Song is ${loud.lufs.toFixed(1)} LUFS (${loud.lufs < -16 ? 'quiet' : loud.lufs > -10 ? 'very loud' : 'normal'}), so reactivity is balanced for it`);
            }

            // Motion smoothing: fast & tight for energetic drums, silky for calm music
            CONFIG.smoothing = +c(0.9 - 0.18 * arousal - 0.1 * perc, 0.62, 0.92).toFixed(2);
            add('🌊', 'Smoothing', CONFIG.smoothing.toFixed(2), arousal > 0.6 ? 'High energy: snappy, tight motion' : arousal < 0.35 ? 'Calm music: silky, flowing motion' : 'Medium energy: balanced motion');

            // Beat trigger threshold: lower on clear kicks so every hit lands, higher on soft music to avoid false beats
            const kickClarity = c((tim.fourOnFloor || 0) * 0.6 + perc * 0.8, 0, 1);
            CONFIG.beatThreshold = +c(1.25 + 0.3 * (1 - kickClarity), 1.2, 1.6).toFixed(2);
            CONFIG.beatEnabled = base.beatEnabled !== false;   // calm looks switch the beat pulse off on purpose
            if (CONFIG.beatEnabled) add('🥁', 'Beat trigger', CONFIG.beatThreshold.toFixed(2), kickClarity > 0.5 ? 'Clear kick drum, so every hit triggers' : 'Soft drums, so only real accents trigger');

            // Predictive choreography strength
            CONFIG.predictiveIntensity = base.predictiveIntensity === 0 ? 0 : +c(0.45 + 0.85 * arousal + (hasDrops ? 0.15 : 0) - (calm ? 0.2 : 0), 0.3, 1.6).toFixed(2);
            if (CONFIG.predictiveIntensity) add('🔮', 'Choreography', CONFIG.predictiveIntensity.toFixed(2) + '×', hasDrops ? `${APP_STATE.predDrops.length} drop${APP_STATE.predDrops.length > 1 ? 's' : ''} found, so camera hits are timed to them` : 'No big drops, so motion follows the groove');

            if (!locked) {
                // Camera shake level, chosen per song but kept close to the look's own character
                const levels = ['off', 'gentle', 'punchy', 'extreme'];
                const tplLevel = Math.max(0, levels.indexOf(base.shakeMode || 'punchy'));
                const score = perc * 0.45 + arousal * 0.45 + (hasDrops ? 0.15 : 0);
                let lvl = score < 0.22 ? 0 : score < 0.42 ? 1 : score < 0.68 ? 2 : 3;
                if (calm) lvl = Math.min(lvl, 1);
                if (lvl === 3 && !['phonk', 'party', 'edm'].includes(g)) lvl = 2; // maximum shake is reserved for club / phonk energy
                lvl = c(lvl, Math.max(0, tplLevel - 1), Math.min(3, tplLevel + 1));
                if (g === 'podcast' || g === 'sad-lofi') lvl = 0;
                CONFIG.shakeMode = levels[lvl];
                add('📳', 'Camera shake', CONFIG.shakeMode, lvl === 0 ? 'Calm track, so the frame stays still' : lvl === 3 ? 'Hard-hitting drums, so the shake is maximum' : 'Shake matched to the drum punch');

                // Mastering-safe EQ (this is audible): ease off bass on already bass-heavy mixes, add air to dark mixes
                const baseBass = typeof base.eqBass === 'number' ? base.eqBass : 0;
                const baseTreble = typeof base.eqTreble === 'number' ? base.eqTreble : 0;
                const bassCut = Math.max(0, ((tim.bassShare || 0) - 0.5) * 10);
                CONFIG.eqBass = Math.round(c(baseBass - bassCut, Math.min(0, baseBass), baseBass));
                CONFIG.eqTreble = Math.round(c(baseTreble + ((tim.darkness || 0) > 0.65 && !['lofi', 'sad-lofi', 'slowed'].includes(g) ? 1 : 0), -12, 12));
                add('🎛️', 'EQ', `Bass ${CONFIG.eqBass >= 0 ? '+' : ''}${CONFIG.eqBass} · Treble ${CONFIG.eqTreble >= 0 ? '+' : ''}${CONFIG.eqTreble} dB`, bassCut >= 1 ? 'Mix is already bass-heavy, so the boost is reduced to avoid distortion' : 'Mix is balanced, so the look\'s EQ is kept');

                // Post FX scaled by energy
                const fxScale = c(0.55 + 0.85 * arousal, 0.4, 1.4);
                ['fxZoomBlur', 'fxChromatic'].forEach(k => { if (typeof base[k] === 'number') CONFIG[k] = Math.round(c(base[k] * fxScale, 0, 100)); });
                if (typeof base.bloomIntensity === 'number') CONFIG.bloomIntensity = Math.round(c(base.bloomIntensity * (0.85 + 0.3 * valence), 0, 100));
                add('✨', 'Effects', `Zoom-blur ${CONFIG.fxZoomBlur} · Chromatic ${CONFIG.fxChromatic} · Bloom ${CONFIG.bloomIntensity}`, `Scaled to energy ${Math.round(arousal * 100)}% and brightness of mood ${Math.round(valence * 100)}%`);

                // Mood colour & atmosphere
                let paletteWhy = 'The look\'s own colours suit this mood';
                if (['lofi', 'sad-lofi', 'hiphop', 'ambient'].includes(g) && mood.id === 'melancholic') {
                    CONFIG.palette = 'melancholy'; CONFIG.waveColor = '#818cf8';
                    paletteWhy = 'Melancholic mood, so cool blue-violet tones';
                } else if (['lofi', 'hiphop'].includes(g) && (mood.id === 'uplifting' || mood.id === 'euphoric')) {
                    CONFIG.palette = 'sunset';
                    paletteWhy = 'Warm, happy mood, so sunset tones';
                }
                if (hasArt && CONFIG.autoColorFromArt && typeof UI !== 'undefined' && UI._extractDominantColor) {
                    const hex = UI._extractDominantColor(APP_STATE.logoImg || APP_STATE.bgImg);
                    if (hex) { CONFIG.waveColor = hex; paletteWhy = 'Accent colour taken from your cover art'; }
                }
                add('🎨', 'Colours', CONFIG.palette + ' · ' + CONFIG.waveColor, paletteWhy);

                if (mood.id === 'melancholic' && ['lofi', 'sad-lofi', 'hiphop'].includes(g) && APP_STATE.mode !== 4) CONFIG.atmosphere = 'rain';
                add('🌫️', 'Atmosphere', CONFIG.atmosphere, CONFIG.atmosphere === 'off' ? 'Clean frame for this look' : `${CONFIG.atmosphere} matches the ${mood.label ? mood.label.toLowerCase() : 'mood'}`);

                // Colour cycling only for euphoric dance music, timed to the tempo
                const cycle = ['party', 'edm'].includes(g) && (mood.id === 'euphoric' || mood.id === 'energetic') && valence > 0.5;
                CONFIG.hueCycle = cycle;
                if (cycle) CONFIG.hueCycleSpeed = Math.round(c((tempo.bpm || 120) / 9, 8, 20));
                if (cycle) add('🌈', 'Colour cycle', CONFIG.hueCycleSpeed + '°/s', 'Euphoric dance energy, so colours slowly cycle in time');

                // Logo punch on the kick
                if (typeof base.logoShakeIntensity === 'number' && base.logoShakeIntensity > 0) {
                    CONFIG.logoShakeIntensity = Math.round(c(base.logoShakeIntensity * (0.5 + 0.8 * perc + 0.3 * arousal), 0, 40));
                }
            }

            // Handheld phone camera strength follows the song's energy (Hardtekk Phonk scene)
            if (APP_STATE.mode === 12 && !locked) {
                CONFIG.handheldCam = true;
                CONFIG.handheldIntensity = +c(0.6 + 0.8 * arousal, 0.5, 1.4).toFixed(1);
                add('📱', 'Handheld camera', CONFIG.handheldIntensity + '×', 'The scene moves like a phone filming the screen: slow in calm parts, rocking to the beat in drops, a whip on every drop');
            }

            // Phonk intro is synced to the real first drop (or turned off when there is none early on)
            if (APP_STATE.mode === 12) {
                const d0 = (APP_STATE.predDrops || [])[0];
                if (d0 >= 1.5 && d0 <= 8) {
                    if (!locked) CONFIG.phonkIntroEnabled = true;
                    CONFIG.phonkIntroDuration = Math.round(d0 * 2) / 2;
                    add('⏱️', 'Intro', CONFIG.phonkIntroDuration + 's', 'The intro reveal ends exactly on the first drop');
                } else if (!locked) {
                    CONFIG.phonkIntroEnabled = false;
                    add('⏱️', 'Intro', 'off', 'No drop in the first 8 seconds, so the intro reveal is skipped');
                }
            }

            this.last = { decisions: dec, locked, genre: r.genre.id, template: tpl ? tpl.id : null, at: Date.now() };
            APP_STATE.aiDirected = true;
            this._refreshUI();
            return this.last;
        },

        _refreshUI() {
            if (typeof audio !== 'undefined' && audio.updateSettings) audio.updateSettings();
            if (typeof UI === 'undefined') { persistConfig(); return; }
            ['applyConfigToUI', 'updateModeDisplay', 'updateModeCards', 'updateSliderLabels', 'syncDependentSettings', 'syncEqPresetButtons', 'syncAllRangeTracks', 'syncWizardBar', 'syncStylePills'].forEach(fn => {
                try { if (typeof UI[fn] === 'function') UI[fn](); } catch (e) {}
            });
            persistConfig();
        }
    };

    window.__wfSongAI = SongAI;
    window.__wfDirector = AutoDirector;

    // ============================================
    // BEAT DETECTOR
    // ============================================

    const BeatDetector = {
        history: [],
        prevEnergy: 0,

        update(freqData) {
            if (!CONFIG.beatEnabled) {
                APP_STATE.beatDetected = false;
                return false;
            }

            let energy = 0;
            const range = Math.max(1, Math.floor(freqData.length * 0.12));

            for (let i = 0; i < range; i++) {
                energy += freqData[i] * freqData[i];
            }
            energy = Math.sqrt(energy / range);

            const flux = Math.max(0, energy - this.prevEnergy);
            this.prevEnergy = energy;

            // Measured in seconds, not frames, so 30 fps, 60 fps and 120 Hz screens find the same beats
            const now = nowSec();
            const h = this.history;
            if (h.length && now < h[h.length - 1].t) h.length = 0;   // the time jumped back (new export, seek)
            h.push({ t: now, e: energy });
            while (h.length > 1 && now - h[0].t > 3) h.shift();
            let avg = 0;
            for (let i = 0; i < h.length; i++) avg += h[i].e;
            avg /= h.length;

            if (now < APP_STATE.beatTimer && APP_STATE.beatTimer - now < 1) {
                APP_STATE.beatDetected = false;
                return false;
            }

            const levelBeat = energy > avg * CONFIG.beatThreshold && energy > 50;
            const fluxBeat = flux > avg * 0.35 && energy > avg * 0.85;

            if (levelBeat || fluxBeat) {
                APP_STATE.beatDetected = true;
                APP_STATE.beatTimer = now + 0.18;
                return true;
            }

            APP_STATE.beatDetected = false;
            return false;
        }
    };

    // ============================================
    // VIDEO EXPORTER + 8-SECOND AD-TIMER UNLOCK GATE
    // ============================================

    const Exporter = {
        _cancelFast: false,
        _cancelledMediaRecorder: false,
        _recordedMimeExt: 'webm',
        _recordedMimeType: 'video/webm',

        init() {
            document.getElementById('btn-export').onclick = () => this.showModal();
            document.getElementById('btn-close-export').onclick = () => this.hideModal();
            document.getElementById('btn-start-export').onclick = () => this.startRecording();
            document.getElementById('btn-cancel-export').onclick = () => this.stop(true);

            const downloadReadyBtn = document.getElementById('btn-download-ready');
            if (downloadReadyBtn) {
                downloadReadyBtn.onclick = () => {
                    if (downloadReadyBtn.disabled) return;
                    this.triggerFinalDownload();
                };
            }

            document.querySelectorAll('.export-option').forEach(opt => {
                opt.addEventListener('click', () => {
                    document.querySelectorAll('.export-option').forEach(o => o.classList.remove('selected'));
                    opt.classList.add('selected');
                });
            });

            const spotifyBtn = document.getElementById('btn-spotify-canvas-preset');
            if (spotifyBtn) {
                spotifyBtn.onclick = () => {
                    CONFIG.aspectRatio = '9:16';
                    const expAspect = document.getElementById('export-aspect');
                    const sAspect = document.getElementById('set-aspect');
                    if (expAspect) expAspect.value = '9:16';
                    if (sAspect) sAspect.value = '9:16';
                    const durEl = document.getElementById('export-duration');
                    if (durEl) durEl.value = '8';
                    const silentEl = document.getElementById('export-silent');
                    if (silentEl) silentEl.checked = true;
                    const loopEl = document.getElementById('export-loop');
                    if (loopEl) loopEl.checked = true;   // Spotify repeats the Canvas: make it seamless
                    const q1080 = document.querySelector('input[name="export-quality"][value="1080"]');
                    if (q1080) {
                        q1080.checked = true;
                        document.querySelectorAll('.export-option').forEach(o => o.classList.remove('selected'));
                        q1080.closest('.export-option').classList.add('selected');
                    }
                    const startEl = document.getElementById('export-start-time');
                    if (startEl && APP_STATE.predDrops && APP_STATE.predDrops.length > 0) {
                        startEl.value = Math.max(0, (APP_STATE.predDrops[0] - 0.5)).toFixed(1);
                    }
                    spotifyBtn.classList.add('active-canvas');
                    persistConfig();
                    this._refreshEngineNote();
                    UI.showToast('🟢 Spotify Canvas ready: 1080×1920 • 8s • Silent • Seamless loop', 'success');
                };
            }
            const outroToggle = document.getElementById('export-outro');
            if (outroToggle) {
                outroToggle.checked = !!CONFIG.exportOutro;
                outroToggle.addEventListener('change', () => {
                    CONFIG.exportOutro = outroToggle.checked;
                    persistConfig();
                    if (outroToggle.checked) loadOutroAudio().catch(() => {});   // warm the cache
                    UI.showToast(outroToggle.checked ? '🎬 Ending CTA will be added (+8s)' : 'Ending CTA off', 'info');
                });
            }
            const silentToggle = document.getElementById('export-silent');
            if (silentToggle) {
                silentToggle.addEventListener('change', () => this._refreshEngineNote());
            }
            const muteTestBtn = document.getElementById('btn-canvas-mute-test');
            if (muteTestBtn) {
                muteTestBtn.onclick = () => {
                    APP_STATE.isMuted = !APP_STATE.isMuted;
                    if (audio) audio.updateSettings();
                    UI.syncMuteUI();
                    muteTestBtn.textContent = APP_STATE.isMuted ? '🔊 Unmute Preview' : '🔇 Test Muted';
                    UI.showToast(APP_STATE.isMuted ? '🔇 Muted Preview active (Spotify Canvas check)' : '🔊 Preview unmuted', 'info');
                };
            }
            const drop1Btn = document.getElementById('btn-export-drop1');
            if (drop1Btn) {
                drop1Btn.onclick = () => {
                    const startEl = document.getElementById('export-start-time');
                    if (!startEl) return;
                    if (APP_STATE.predDrops && APP_STATE.predDrops.length > 0) {
                        startEl.value = Math.max(0, APP_STATE.predDrops[0] - 1.0).toFixed(1);
                        UI.showToast(`⚡ Clip start set to Drop #1 (${startEl.value}s)`, 'success');
                    } else {
                        UI.showToast('Load a track first to detect Drop #1', 'info');
                    }
                };
            }

            const aspectSelect = document.getElementById('export-aspect');
            if (aspectSelect) {
                aspectSelect.value = CONFIG.aspectRatio || '9:16';
                aspectSelect.addEventListener('change', (e) => {
                    CONFIG.aspectRatio = e.target.value;
                    const sAspect = document.getElementById('set-aspect');
                    if (sAspect) sAspect.value = CONFIG.aspectRatio;
                    persistConfig();
                });
            }
        },

        _clearUnlockGate(revokePending = false) {
            if (APP_STATE.unlockTimerId) {
                clearInterval(APP_STATE.unlockTimerId);
                APP_STATE.unlockTimerId = null;
            }
            if (revokePending && APP_STATE.pendingExportBlobUrl) {
                try { URL.revokeObjectURL(APP_STATE.pendingExportBlobUrl); } catch (e) {}
                APP_STATE.pendingExportBlobUrl = null;
                APP_STATE.pendingExportFilename = null;
                document.body.classList.remove('wf-video-ready');
            }
            const gate = document.getElementById('export-unlock-gate');
            if (gate) gate.classList.add('hidden');
            const startBtn = document.getElementById('btn-start-export');
            if (startBtn) startBtn.style.display = 'inline-flex';
        },

        _presentAdUnlockGate(blobUrl, filename, summaryText) {
            if (APP_STATE.pendingExportBlobUrl && APP_STATE.pendingExportBlobUrl !== blobUrl) {
                try { URL.revokeObjectURL(APP_STATE.pendingExportBlobUrl); } catch (e) {}
            }
            APP_STATE.pendingExportBlobUrl = blobUrl;
            APP_STATE.pendingExportFilename = filename;
            this._readySummary = summaryText;
            document.body.classList.add('wf-video-ready');

            document.getElementById('btn-start-export').style.display = 'none';
            document.getElementById('btn-cancel-export').style.display = 'none';
            document.getElementById('export-progress').classList.remove('active');
            this._syncStartLabel();

            const gate = document.getElementById('export-unlock-gate');
            const summaryEl = document.getElementById('unlock-gate-summary');
            const dlBtn = document.getElementById('btn-download-ready');
            const timerFill = document.getElementById('unlock-timer-fill');
            if (!gate || !dlBtn) {
                this.triggerFinalDownload();
                return;
            }

            if (summaryEl) summaryEl.textContent = summaryText || '✅ Your video is rendered and ready!';
            // v12.8.3: say plainly when the browser could only make WebM instead of MP4
            const fmtNote = document.getElementById('export-format-note');
            if (fmtNote) {
                const isWebm = /\.webm$/i.test(filename || '');
                fmtNote.classList.toggle('hidden', !isWebm);
                if (isWebm) fmtNote.textContent = 'This browser has no built-in MP4 (H.264) encoder, so your video was saved as WebM. YouTube and TikTok accept WebM. For an MP4 (needed for Spotify Canvas and Instagram), export in Chrome or Edge, or in Safari on a Mac or iPhone.';
            }
            gate.classList.remove('hidden');

            // Instant, zero-wait, watermark-free download (no ad timer gate)
            if (APP_STATE.unlockTimerId) {
                clearInterval(APP_STATE.unlockTimerId);
                APP_STATE.unlockTimerId = null;
            }
            if (timerFill) timerFill.style.width = '100%';
            dlBtn.disabled = false;
            dlBtn.innerHTML = '<span>⬇️ Download Video Now</span>';
            UI.showToast('✅ Video ready — click Download!', 'success');
        },

        triggerFinalDownload() {
            if (!APP_STATE.pendingExportBlobUrl) return;
            if (APP_STATE.unlockTimerId) {
                clearInterval(APP_STATE.unlockTimerId);
                APP_STATE.unlockTimerId = null;
            }
            const a = document.createElement('a');
            a.href = APP_STATE.pendingExportBlobUrl;
            a.download = APP_STATE.pendingExportFilename || `waveforge_${Date.now()}.mp4`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);

            const urlToRevoke = APP_STATE.pendingExportBlobUrl;
            setTimeout(() => { try { URL.revokeObjectURL(urlToRevoke); } catch (e) {} }, 60000);
            APP_STATE.pendingExportBlobUrl = null;
            APP_STATE.pendingExportFilename = null;
            document.body.classList.remove('wf-video-ready');

            UI.showToast('🎉 Downloading your video!', 'success');
            this._clearUnlockGate(false);
            this.hideModal();
        },

        // The MP4 / WebM muxers (~60 KB) are only downloaded when an export needs them,
        // not on every studio visit (v12.8.3). Prefetched when the Export window opens.
        _loadMuxers(timeoutMs = 9000) {
            if (window.Mp4Muxer && window.WebMMuxer) return Promise.resolve(true);
            if (!this._muxerPromise) {
                const load = (src, globalName) => new Promise((resolve) => {
                    if (window[globalName]) return resolve(true);
                    const el = document.createElement('script');
                    el.src = src;
                    el.async = true;
                    el.crossOrigin = 'anonymous';
                    el.onload = () => resolve(Boolean(window[globalName]));
                    el.onerror = () => { el.remove(); resolve(false); };
                    document.head.appendChild(el);
                });
                this._muxerPromise = Promise.all([
                    load('https://cdn.jsdelivr.net/npm/mp4-muxer@5.2.2/build/mp4-muxer.js', 'Mp4Muxer'),
                    load('https://cdn.jsdelivr.net/npm/webm-muxer@5.1.3/build/webm-muxer.js', 'WebMMuxer')
                ]).then((r) => {
                    if (!r[0] && !r[1]) this._muxerPromise = null;   // allow a retry later (e.g. back online)
                    return r[0] || r[1];
                });
            }
            return Promise.race([this._muxerPromise, new Promise((r) => setTimeout(() => r(false), timeoutMs))]);
        },

        _hasFastExportApis() {
            return typeof window !== 'undefined'
                && 'VideoEncoder' in window
                && 'VideoFrame' in window
                && typeof OfflineAudioContext !== 'undefined'
                && (typeof window.Mp4Muxer !== 'undefined' || typeof window.WebMMuxer !== 'undefined');
        },

        // Resolution-matched H.264 Main/Baseline profiles first to prevent B-frame PTS/DTS reordering & mobile MediaCodec freezes
        _getAvcCandidates(width, height) {
            const pixels = width * height;
            if (pixels <= 2_100_000) {
                // 720p / 1080p: Main/Baseline Level 4.0-4.2 first (zero B-frame freeze on Android/iOS)
                return [
                    'avc1.4D402A', 'avc1.4D4029', 'avc1.4D4028', 'avc1.4D401F',
                    'avc1.42E02A', 'avc1.42E028', 'avc1.42E01F', 'avc1.420028', 'avc1.42001F',
                    'avc1.64002A', 'avc1.640029', 'avc1.640028', 'avc1.64001F'
                ];
            }
            // 1440p / 4K: Level 5.0-5.2 Main/High
            return [
                'avc1.4D4034', 'avc1.4D4033', 'avc1.4D4032',
                'avc1.640034', 'avc1.640033', 'avc1.640032',
                'avc1.42E034', 'avc1.42E033', 'avc1.42E032'
            ];
        },

        // Open-source VP9/VP8 fallback codecs for Brave / Linux / Firefox WebM offline rendering
        _webmCodecCandidates: [
            'vp09.00.41.08',
            'vp09.00.31.08',
            'vp09.00.10.08',
            'vp8'
        ],

        async _pickVideoCodecForFamily(family, width, height, fps, bitrate) {
            const accelModes = ['prefer-hardware', 'no-preference', 'prefer-software'];
            // Prefer 'realtime' first to disable B-frame reordering (WebCodecs omits DTS, so B-frames cause mobile player freezes)
            const latencyModes = ['realtime', 'quality'];
            const candidates = family === 'avc' ? this._getAvcCandidates(width, height) : this._webmCodecCandidates;

            for (const latencyMode of latencyModes) {
                for (const hardwareAcceleration of accelModes) {
                    for (const codec of candidates) {
                        try {
                            const cfg = {
                                codec,
                                width,
                                height,
                                framerate: fps,
                                bitrate,
                                hardwareAcceleration,
                                latencyMode
                            };
                            if (family === 'avc') {
                                cfg.avc = { format: 'avc' };
                            }
                            const support = await VideoEncoder.isConfigSupported(cfg);
                            if (support && support.supported) {
                                return {
                                    config: support.config,
                                    muxerCodec: family === 'avc' ? 'avc' : (codec.startsWith('vp09') ? 'V_VP9' : 'V_VP8'),
                                    label: family === 'avc' ? 'H.264' : (codec.startsWith('vp09') ? 'VP9' : 'VP8')
                                };
                            }
                        } catch (e) {}
                    }
                }
            }
            return null;
        },

        async _pickAudioCodecForContainer(container, sampleRate, channels, allowOpusInMp4 = false) {
            if (!('AudioEncoder' in window) || !('AudioData' in window)) return null;
            const ch = Math.max(1, Math.min(2, channels || 2));

            if (container === 'mp4') {
                // Tier 1: AAC-LC (mp4a.40.2) — universal compatibility on iOS, Android, TikTok, Instagram, Desktop
                const aacRates = Array.from(new Set([sampleRate || 48000, 48000, 44100]));
                for (const sr of aacRates) {
                    try {
                        const cfg = { codec: 'mp4a.40.2', sampleRate: sr, numberOfChannels: ch, bitrate: 192000 };
                        const support = await AudioEncoder.isConfigSupported(cfg);
                        if (support && support.supported) {
                            return { config: support.config, muxerCodec: 'aac', label: 'AAC', sampleRate: support.config.sampleRate || sr };
                        }
                    } catch (e) {}
                }
                if (allowOpusInMp4) {
                    try {
                        const cfg = { codec: 'opus', sampleRate: 48000, numberOfChannels: ch, bitrate: 192000 };
                        const support = await AudioEncoder.isConfigSupported(cfg);
                        if (support && support.supported) {
                            return { config: support.config, muxerCodec: 'opus', label: 'Opus', sampleRate: 48000 };
                        }
                    } catch (e) {}
                }
                return null;
            }

            if (container === 'webm') {
                // Tier 2: Opus in WebM (48000 Hz) — native, standards-compliant fallback when AAC is unavailable
                try {
                    const cfg = { codec: 'opus', sampleRate: 48000, numberOfChannels: ch, bitrate: 192000 };
                    const support = await AudioEncoder.isConfigSupported(cfg);
                    if (support && support.supported) {
                        return { config: support.config, muxerCodec: 'A_OPUS', label: 'Opus', sampleRate: 48000 };
                    }
                } catch (e) {}
                return null;
            }
            return null;
        },

        async _negotiateOfflinePipeline(quality, aspectRatio, requestedFps, targetAudioRate, channels, isSilentExport) {
            const bitrates = { '720': 5_000_000, '1080': 8_500_000, '1440': 14_000_000, '2160': 24_000_000 };
            const tierOrder = ['2160', '1440', '1080', '720'];
            const startIdx = Math.max(0, tierOrder.indexOf(String(quality)));
            const candidateTiers = tierOrder.slice(startIdx);
            const fpsCandidates = requestedFps > 30 ? [requestedFps, 30] : [requestedFps];

            const containerPlans = [];
            if (typeof window.Mp4Muxer !== 'undefined') containerPlans.push({ container: 'mp4', allowOpusInMp4: false });
            if (typeof window.WebMMuxer !== 'undefined') containerPlans.push({ container: 'webm', allowOpusInMp4: false });
            if (typeof window.Mp4Muxer !== 'undefined') containerPlans.push({ container: 'mp4', allowOpusInMp4: true });

            for (const plan of containerPlans) {
                const container = plan.container;
                let audioInfo = null;
                if (!isSilentExport) {
                    audioInfo = await this._pickAudioCodecForContainer(container, targetAudioRate, channels, plan.allowOpusInMp4);
                    if (!audioInfo) continue;
                }

                const family = container === 'mp4' ? 'avc' : 'webm';
                for (const tier of candidateTiers) {
                    const { width, height } = getExportDimensions(tier, aspectRatio);
                    const br = bitrates[tier] || 8_500_000;
                    for (const fpsTry of fpsCandidates) {
                        const videoInfo = await this._pickVideoCodecForFamily(family, width, height, fpsTry, br);
                        if (videoInfo) {
                            const audioTag = isSilentExport ? 'Silent' : audioInfo.label;
                            return {
                                container,
                                ext: container,
                                mimeType: container === 'mp4' ? 'video/mp4' : 'video/webm',
                                videoInfo,
                                audioInfo,
                                width,
                                height,
                                fps: fpsTry,
                                tier,
                                downgraded: tier !== String(quality) || fpsTry !== requestedFps,
                                summary: `${videoInfo.label} + ${audioTag} ${container.toUpperCase()}`
                            };
                        }
                    }
                }
            }
            return null;
        },

        async _checkFastExportSupport(isSilentExport = false) {
            if ('VideoEncoder' in window) await this._loadMuxers().catch(() => false);
            if (!this._hasFastExportApis()) return { supported: false, reason: 'apis' };
            const pipe = await this._negotiateOfflinePipeline('720', '9:16', 30, 48000, 2, isSilentExport)
                || await this._negotiateOfflinePipeline('720', '16:9', 30, 48000, 2, isSilentExport);
            if (!pipe) return { supported: false, reason: 'codec' };
            return { supported: true, summary: pipe.summary, container: pipe.container };
        },

        async _refreshEngineNote() {
            const note = document.getElementById('export-engine-note');
            if (!note) return;
            const isSilentExport = Boolean(document.getElementById('export-silent') && document.getElementById('export-silent').checked);
            const result = await this._checkFastExportSupport(isSilentExport).catch(() => ({ supported: false }));
            if (result.supported) {
                note.textContent = result.container === 'webm'
                    ? `⚡ Fast frame-by-frame engine active — ${result.summary}. This browser can't make MP4, so the video will be WebM.`
                    : `⚡ Fast frame-by-frame engine active — ${result.summary}`;
                note.style.background = 'rgba(16, 185, 129, 0.08)';
                note.style.color = '#34d399';
                note.style.borderColor = 'rgba(16, 185, 129, 0.25)';
            } else {
                note.textContent = '⏺ Realtime recording mode active (browser lacks WebCodecs).';
                note.style.background = 'rgba(255, 200, 80, 0.08)';
                note.style.color = '#ffc850';
                note.style.borderColor = 'rgba(255, 200, 80, 0.25)';
            }
        },

        showModal() {
            if (!audio.hasAudio()) {
                UI.showToast('Loading built-in demo track so you can test export...', 'info');
                UI.loadDemoTrack();
            }
            // a finished video that was not downloaded yet is still here
            this._clearUnlockGate(false);
            if (APP_STATE.pendingExportBlobUrl && !APP_STATE.isRecording) {
                const gate = document.getElementById('export-unlock-gate');
                if (gate) gate.classList.remove('hidden');
            }
            this._syncStartLabel();
            const isMobileDevice = window.innerWidth < 820 || (navigator.maxTouchPoints > 1 && window.innerWidth < 1024);
            if (isMobileDevice && !this._mobileDefaultApplied) {
                this._mobileDefaultApplied = true;
                const fpsEl = document.getElementById('export-fps');
                if (fpsEl) fpsEl.value = '30';
                const q1080 = document.querySelector('input[name="export-quality"][value="1080"]');
                if (q1080) {
                    q1080.checked = true;
                    document.querySelectorAll('.export-option').forEach(o => o.classList.remove('selected'));
                    q1080.closest('.export-option').classList.add('selected');
                }
            }
            const aspectSelect = document.getElementById('export-aspect');
            if (aspectSelect) aspectSelect.value = CONFIG.aspectRatio || '9:16';
            const startInput = document.getElementById('export-start-time');
            if (startInput && audio.hasAudio()) {
                const dur = audio.getDuration() || 0;
                if (dur > 1) startInput.max = Math.max(0, Math.floor(dur - 0.5));
            }
            document.getElementById('export-modal').classList.add('open');
            this._refreshEngineNote();
        },

        hideModal() {
            if (APP_STATE.isRecording) {
                UI.showToast('Cancel the active render first to close', 'warning');
                return;
            }
            if (this._starting) return;
            const waiting = Boolean(APP_STATE.pendingExportBlobUrl);
            this._clearUnlockGate(false);
            if (waiting && document.getElementById('export-modal').classList.contains('open')) UI.showToast('Your finished video is kept. Press Export to download it.', 'info');
            document.getElementById('export-modal').classList.remove('open');
        },

        _starting: false,
        // True from the first click on Render until the video is done: nothing else may change the look or the song
        busy() { return this._starting || APP_STATE.isRecording; },

        _syncStartLabel() {
            const b = document.querySelector('#btn-start-export span');
            if (b) b.textContent = APP_STATE.pendingExportBlobUrl ? 'Render a New Video' : 'Render Video';
        },

        downloadBaseName() {
            const mod = VIS_MODS[APP_STATE.mode];
            const name = mod ? mod.name : 'visualization';
            return name.toLowerCase().replace(/\s+/g, '_');
        },

        _createFastFftAnalyzer(fftSize) {
            const N = fftSize;
            const halfN = N >> 1;
            const bits = Math.round(Math.log2(N));
            const rev = new Uint32Array(N);
            for (let i = 0; i < N; i++) {
                let x = i, y = 0;
                for (let j = 0; j < bits; j++) { y = (y << 1) | (x & 1); x >>= 1; }
                rev[i] = y;
            }
            const win = new Float32Array(N);
            for (let i = 0; i < N; i++) {
                const a0 = 0.42, a1 = 0.5, a2 = 0.08;
                const w = 2 * Math.PI * i / (N - 1);
                win[i] = a0 - a1 * Math.cos(w) + a2 * Math.cos(2 * w);
            }
            const cosTable = new Float32Array(halfN);
            const sinTable = new Float32Array(halfN);
            for (let i = 0; i < halfN; i++) {
                const ang = -2 * Math.PI * i / N;
                cosTable[i] = Math.cos(ang);
                sinTable[i] = Math.sin(ang);
            }
            const re = new Float32Array(N);
            const im = new Float32Array(N);
            const smoothMag = new Float32Array(halfN);
            const minDb = CONFIG.minDecibels || -90;
            const maxDb = CONFIG.maxDecibels || -10;
            const dbScale = 255 / (maxDb - minDb);
            const invN = 1 / N;

            return {
                extractFrame(monoPcm, sampleIndex, smoothing, freqOut, waveOut) {
                    const pcmLen = monoPcm.length;
                    for (let i = 0; i < N; i++) {
                        const idx = sampleIndex + i;
                        const s = (idx >= 0 && idx < pcmLen) ? monoPcm[idx] : 0;
                        if (i < waveOut.length) {
                            waveOut[i] = Math.max(0, Math.min(255, Math.round((s + 1) * 128)));
                        }
                        re[rev[i]] = s * win[i];
                        im[rev[i]] = 0;
                    }
                    for (let size = 2; size <= N; size <<= 1) {
                        const half = size >> 1;
                        const step = N / size;
                        for (let i = 0; i < N; i += size) {
                            for (let j = 0; j < half; j++) {
                                const k = j * step;
                                const tre = re[i + j + half] * cosTable[k] - im[i + j + half] * sinTable[k];
                                const tim = re[i + j + half] * sinTable[k] + im[i + j + half] * cosTable[k];
                                re[i + j + half] = re[i + j] - tre;
                                im[i + j + half] = im[i + j] - tim;
                                re[i + j] += tre;
                                im[i + j] += tim;
                            }
                        }
                    }
                    const outBins = Math.min(halfN, freqOut.length);
                    for (let i = 0; i < outBins; i++) {
                        const mag = Math.hypot(re[i], im[i]) * invN;
                        const sm = smoothing * smoothMag[i] + (1 - smoothing) * mag;
                        smoothMag[i] = sm;
                        const db = sm > 1e-12 ? 20 * Math.log10(sm) : minDb;
                        const byteVal = (db - minDb) * dbScale;
                        freqOut[i] = byteVal <= 0 ? 0 : (byteVal >= 255 ? 255 : byteVal | 0);
                    }
                }
            };
        },

        async startRecording() {
            if (this.busy()) return;
            this._starting = true;
            const startBtn = document.getElementById('btn-start-export');
            if (startBtn) startBtn.disabled = true;
            try { await this._startRecording(); }
            catch (err) {
                console.error('Export failed:', err);
                this._resetAfterFailure();
                UI.showToast('The export could not start: ' + ((err && err.message) || 'unknown error'), 'error');
            } finally {
                this._starting = false;
                if (startBtn) startBtn.disabled = false;
                this._syncStartLabel();
                if (audio) audio.updateSettings();
            }
        },

        _resetAfterFailure() {
            if (this._fx) { this._abortFastExport(this._fx.saved, this._fx.video, this._fx.audio, this._fx.wasPlaying, this._fx.bg); return; }
            APP_STATE.isFastExporting = false;
            APP_STATE.isRecording = false;
            APP_STATE.exportTime = null;
            APP_STATE.outroT = null;
            APP_STATE.exportCanvas = null;
            APP_STATE.exportCtx = null;
            this._cancelFast = false;
            if (audio && audio.releaseAudioStream) audio.releaseAudioStream();
            this._hideProgressUI();
            document.getElementById('status-dot').classList.remove('recording');
            document.getElementById('status-text').textContent = 'Ready';
        },

        async _startRecording() {
            this._clearUnlockGate(true);
            await Promise.race([preloadLyricFont(), new Promise((r) => setTimeout(r, 2500))]);

            const aspectSelect = document.getElementById('export-aspect');
            if (aspectSelect) {
                CONFIG.aspectRatio = aspectSelect.value;
                const sAspect = document.getElementById('set-aspect');
                if (sAspect) sAspect.value = CONFIG.aspectRatio;
                persistConfig();
            }

            const isSilentExport = Boolean(document.getElementById('export-silent') && document.getElementById('export-silent').checked);
            const support = await this._checkFastExportSupport(isSilentExport).catch(() => ({ supported: false }));
            if (support.supported) {
                try {
                    await this.startFastExport();
                    return;
                } catch (err) {
                    console.error('Fast export failed, falling back to MediaRecorder:', err);
                    UI.showToast('Fast export fallback — using realtime recording', 'warning');
                    this._resetAfterFailure();
                }
            }
            if (this._loopRequested()) UI.showToast('🔁 Seamless loop needs the fast export engine (Chrome, Edge or Safari 17+): recording a normal clip', 'warning');
            await this._startMediaRecorderExport();
        },

        _pickMediaRecorderMime() {
            if (typeof MediaRecorder === 'undefined') return { mimeType: '', ext: 'webm' };
            const candidates = [
                { mimeType: 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', ext: 'mp4' },
                { mimeType: 'video/mp4;codecs=avc1,mp4a.40.2', ext: 'mp4' },
                { mimeType: 'video/webm;codecs=vp8,opus', ext: 'webm' },
                { mimeType: 'video/webm;codecs=vp9,opus', ext: 'webm' },
                { mimeType: 'video/webm', ext: 'webm' }
            ];
            for (const c of candidates) {
                try {
                    if (MediaRecorder.isTypeSupported(c.mimeType)) return c;
                } catch (e) {}
            }
            return { mimeType: '', ext: 'webm' };
        },

        async _startMediaRecorderExport() {
            if (APP_STATE.isRecording) return;
            if (typeof MediaRecorder === 'undefined') throw new Error('this browser cannot record video. Please use a recent Chrome, Edge, Firefox or Safari.');

            const quality = document.querySelector('input[name="export-quality"]:checked').value;
            const durationSetting = document.getElementById('export-duration').value;
            const fps = parseInt(document.getElementById('export-fps').value, 10) || 30;
            const modeSelect = document.getElementById('export-mode').value;

            if (modeSelect !== 'current') {
                setMode(parseInt(modeSelect, 10));
            }

            const { width, height } = getExportDimensions(quality, CONFIG.aspectRatio);

            APP_STATE.exportCanvas = document.createElement('canvas');
            APP_STATE.exportCanvas.width = width;
            APP_STATE.exportCanvas.height = height;
            APP_STATE.exportCtx = APP_STATE.exportCanvas.getContext('2d');

            const isSilentExport = Boolean(document.getElementById('export-silent') && document.getElementById('export-silent').checked);
            const startInputEl = document.getElementById('export-start-time');
            const requestedStart = startInputEl ? Math.max(0, parseFloat(startInputEl.value) || 0) : 0;
            const trackDur = audio.getDuration() || 30;
            const targetStart = Math.min(Math.max(0, trackDur - 0.5), requestedStart);

            if (Math.abs((audio.audioElement.currentTime || 0) - targetStart) > 0.05) {
                await new Promise((resolve) => {
                    let settled = false;
                    const finish = () => {
                        if (settled) return;
                        settled = true;
                        audio.audioElement.removeEventListener('seeked', finish);
                        resolve();
                    };
                    audio.audioElement.addEventListener('seeked', finish, { once: true });
                    try { audio.audioElement.currentTime = targetStart; } catch (e) { finish(); }
                    setTimeout(finish, 400);
                });
            }

            let maxDuration = Math.max(0.5, trackDur - targetStart);
            if (durationSetting !== 'full') {
                // the length you pick is the length of the video, also for slowed or sped-up songs
                maxDuration = Math.min(maxDuration, parseInt(durationSetting, 10) * (Number(APP_STATE.playbackSpeed) || 1));
            }

            this._rtOutro = null;
            if (!isSilentExport && CONFIG.exportOutro) {
                try { this._rtOutro = { buffer: await loadOutroAudio(), start: null, src: null }; }
                catch (e) { UI.showToast('Ending CTA unavailable — recording without it', 'warning'); }
            }

            APP_STATE.isRecording = true;
            audio.updateSettings();   // Loop is paused while recording, or the end of the song would never come
            this._cancelledMediaRecorder = false;
            this._recordedSilent = isSilentExport;
            APP_STATE.recordedChunks = [];
            APP_STATE.recordingStartTime = targetStart;
            APP_STATE.recordingDuration = maxDuration;

            const canvasStream = APP_STATE.exportCanvas.captureStream(fps);
            if (!isSilentExport) {
                const audioStream = audio.getAudioStream();
                const audioTracks = audioStream ? audioStream.getAudioTracks() : [];
                if (audioTracks.length > 0) {
                    canvasStream.addTrack(audioTracks[0]);
                }
            }

            const picked = this._pickMediaRecorderMime();
            this._recordedMimeExt = picked.ext;
            this._recordedMimeType = picked.mimeType || 'video/webm';

            const recOptions = {
                videoBitsPerSecond: quality === '2160' ? 20000000 : quality === '1440' ? 12000000 : 8000000
            };
            if (picked.mimeType) recOptions.mimeType = picked.mimeType;

            APP_STATE.mediaRecorder = new MediaRecorder(canvasStream, recOptions);

            APP_STATE.mediaRecorder.ondataavailable = (e) => {
                if (e.data && e.data.size > 0) {
                    APP_STATE.recordedChunks.push(e.data);
                }
            };

            APP_STATE.mediaRecorder.onstop = () => this.finishRecording();

            // Start audio playback first so video & audio clocks align from frame 0
            if (audio.audioElement.paused) {
                try {
                    await audio.audioElement.play();
                    APP_STATE.isPlaying = true;
                    UI.updatePlayButton();
                } catch (e) {}
            }
            APP_STATE.mediaRecorder.start(250);

            document.getElementById('btn-start-export').style.display = 'none';
            document.getElementById('btn-cancel-export').style.display = 'block';
            document.getElementById('export-progress').classList.add('active');
            document.getElementById('status-dot').classList.add('recording');
            document.getElementById('status-text').textContent = 'Recording...';

            UI.showToast('Recording started', 'info');
            this.monitorProgress();
        },

        monitorProgress() {
            if (!APP_STATE.isRecording || APP_STATE.isFastExporting) return;

            const elapsed = Math.max(0, audio.getCurrentTime() - APP_STATE.recordingStartTime);
            const progress = Math.min((elapsed / Math.max(0.1, APP_STATE.recordingDuration)) * 100, 100);

            document.getElementById('progress-fill').style.width = progress + '%';
            document.getElementById('progress-percent').textContent = Math.round(progress) + '%';
            document.getElementById('progress-status').textContent = `Recording... ${this.formatTime(elapsed)} / ${this.formatTime(APP_STATE.recordingDuration)}`;

            if (elapsed >= APP_STATE.recordingDuration) {
                const o = this._rtOutro;
                if (!o) { this.stop(false); return; }
                if (o.start === null) {                       // song part done → play the ending into the recording
                    try { audio.audioElement.pause(); } catch (e) {}
                    APP_STATE.isPlaying = false;
                    const src = audio.ctx.createBufferSource();
                    src.buffer = o.buffer; src.connect(audio.analyser); src.start();
                    o.src = src; o.start = audio.ctx.currentTime;
                }
                const ot = audio.ctx.currentTime - o.start;
                APP_STATE.outroT = ot;
                document.getElementById('progress-status').textContent = `Adding ending… ${Math.ceil(Math.max(0, OUTRO_SEC - ot))}s`;
                if (ot >= OUTRO_SEC) { APP_STATE.outroT = null; this.stop(false); return; }
            }

            requestAnimationFrame(() => this.monitorProgress());
        },

        stop(userCancelled = true) {
            if (!APP_STATE.isRecording) return;

            if (APP_STATE.isFastExporting) {
                this._cancelFast = true;
                document.getElementById('status-dot').classList.remove('recording');
                document.getElementById('status-text').textContent = 'Cancelling…';
                return;
            }

            this._cancelledMediaRecorder = Boolean(userCancelled);
            APP_STATE.isRecording = false;
            APP_STATE.outroT = null;
            if (this._rtOutro && this._rtOutro.src) { try { this._rtOutro.src.stop(); } catch (e) {} }
            this._rtOutro = null;
            audio.updateSettings();

            if (APP_STATE.mediaRecorder && APP_STATE.mediaRecorder.state !== 'inactive') {
                try { APP_STATE.mediaRecorder.stop(); } catch (e) {}
            }

            document.getElementById('status-dot').classList.remove('recording');
            document.getElementById('status-text').textContent = userCancelled ? 'Ready' : 'Processing...';
        },

        async startFastExport() {
            const quality = document.querySelector('input[name="export-quality"]:checked').value;
            const durationSetting = document.getElementById('export-duration').value;
            const requestedFps = parseInt(document.getElementById('export-fps').value, 10) || 60;
            const modeSelect = document.getElementById('export-mode').value;
            const isSilentExport = Boolean(document.getElementById('export-silent') && document.getElementById('export-silent').checked);
            const loopMode = this._loopRequested();

            if (modeSelect !== 'current') {
                setMode(parseInt(modeSelect, 10));
            }

            this._setStatus('Decoding audio…', 0);
            const srcUrl = audio.audioElement.src;
            if (!srcUrl) throw new Error('No audio source loaded');

            let decoded = APP_STATE.decodedAudioBuffer;
            if (!decoded || APP_STATE.decodedAudioSrc !== srcUrl) {
                const resp = await fetch(srcUrl);
                const buf = await resp.arrayBuffer();
                decoded = await audio.ctx.decodeAudioData(buf);
                APP_STATE.decodedAudioBuffer = decoded;
                APP_STATE.decodedAudioSrc = srcUrl;
            }

            const numChannels = Math.min(2, decoded.numberOfChannels);
            const pipeline = await this._negotiateOfflinePipeline(
                quality,
                CONFIG.aspectRatio,
                requestedFps,
                decoded.sampleRate,
                numChannels,
                isSilentExport
            );
            if (!pipeline) {
                throw new Error('No supported offline WebCodecs video/audio pipeline found');
            }

            const { container, ext, mimeType, videoInfo, audioInfo, width, height, fps, downgraded, summary } = pipeline;
            if (downgraded) {
                UI.showToast(`⚡ Adjusted to ${width}×${height} @ ${fps}fps for your device's encoder`, 'info');
            }

            const startInputEl = document.getElementById('export-start-time');
            const requestedStart = startInputEl ? Math.max(0, parseFloat(startInputEl.value) || 0) : 0;
            const maxStart = Math.max(0, decoded.duration - 0.5);
            const startTime = Math.min(maxStart, requestedStart);
            if (requestedStart > maxStart && startInputEl) {
                startInputEl.value = startTime.toFixed(1);
                UI.showToast(`Clip start clamped to ${startTime.toFixed(1)}s (track length ${decoded.duration.toFixed(1)}s)`, 'info');
            }

            const playbackSpeed = Math.max(0.5, Math.min(2.0, Number(APP_STATE.playbackSpeed) || 1.0));
            const availSourceDur = Math.max(0.1, decoded.duration - startTime);
            const availOutputDur = availSourceDur / playbackSpeed;
            let clipDuration = availOutputDur;
            if (durationSetting !== 'full') {
                clipDuration = Math.min(availOutputDur, parseInt(durationSetting, 10));
            }
            if (clipDuration <= 0.05) throw new Error('Nothing to export from current position');

            // Seamless loop (v12.8.3): render a short tail past the clip end, then crossfade that
            // tail into the clip's opening, so the last frame flows straight into the first.
            let loopXf = 0;
            if (loopMode) {
                loopXf = Math.min(1.0, clipDuration * 0.25);
                if (clipDuration + loopXf > availOutputDur) {
                    clipDuration = Math.max(0.5, Math.min(clipDuration, availOutputDur - loopXf));
                    loopXf = Math.max(0, Math.min(loopXf, availOutputDur - clipDuration));
                }
                if (loopXf < 0.15) {
                    loopXf = 0;
                    UI.showToast('Clip reaches the end of the track: exporting without the loop crossfade', 'warning');
                }
            }
            const sourceSpan = Math.min(availSourceDur, (clipDuration + loopXf) * playbackSpeed);

            // Optional ending CTA appended after the clip (not with a seamless loop)
            let outroBuffer = null;
            if (!isSilentExport && CONFIG.exportOutro && !loopXf) {
                this._setStatus('Loading ending…', 1);
                try { outroBuffer = await loadOutroAudio(); }
                catch (e) { console.warn('Outro audio unavailable:', e); UI.showToast('Ending CTA unavailable — exporting without it', 'warning'); }
            }
            const outroDur = outroBuffer ? OUTRO_SEC : 0;
            const totalDur = clipDuration + outroDur;
            const totalFrames = Math.max(1, Math.floor(totalDur * fps));
            const clipFrames = Math.max(1, Math.floor(clipDuration * fps));

            const wasPlaying = !audio.audioElement.paused;
            if (wasPlaying) {
                audio.audioElement.pause();
                APP_STATE.isPlaying = false;
                UI.updatePlayButton();
            }

            // Prepare deterministic frame-by-frame stepping for uploaded MP4/WebM video backgrounds
            let bgVideoSnap = null;
            if (APP_STATE.bgVideo && APP_STATE.bgVideo.readyState >= 2 && isFinite(APP_STATE.bgVideo.duration) && APP_STATE.bgVideo.duration > 0) {
                bgVideoSnap = {
                    el: APP_STATE.bgVideo,
                    wasPaused: APP_STATE.bgVideo.paused,
                    prevTime: APP_STATE.bgVideo.currentTime || 0
                };
                try { APP_STATE.bgVideo.pause(); } catch (e) {}
            }

            APP_STATE.isRecording = true;
            APP_STATE.isFastExporting = true;
            this._cancelFast = false;
            this._showProgressUI();
            document.getElementById('status-dot').classList.add('recording');
            document.getElementById('status-text').textContent = 'Offline rendering…';
            UI.showToast(`⚡ Offline render started (${summary} • ${width}×${height} from ${startTime.toFixed(1)}s)`, 'info');

            const savedState = this._saveAndResetVizState();
            this._fx = { saved: savedState, video: null, audio: null, wasPlaying, bg: bgVideoSnap };

            this._setStatus('Pre-rendering 3-band EQ audio…', 2);
            const renderSampleRate = (!isSilentExport && audioInfo && audioInfo.sampleRate)
                ? audioInfo.sampleRate
                : decoded.sampleRate;
            let audioBuffer;
            try {
                const offlineCtx = new OfflineAudioContext(
                    numChannels,
                    Math.max(1, Math.ceil((totalDur + loopXf) * renderSampleRate)),
                    renderSampleRate
                );
                const offlineSrc = offlineCtx.createBufferSource();
                offlineSrc.buffer = decoded;
                offlineSrc.playbackRate.value = playbackSpeed;

                const offBass = offlineCtx.createBiquadFilter();
                offBass.type = 'lowshelf';
                offBass.frequency.value = 110;
                offBass.gain.value = Number(CONFIG.eqBass) || 0;

                const offMid = offlineCtx.createBiquadFilter();
                offMid.type = 'peaking';
                offMid.frequency.value = 1000;
                offMid.Q.value = 1.0;
                offMid.gain.value = Number(CONFIG.eqMid) || 0;

                const offTreble = offlineCtx.createBiquadFilter();
                offTreble.type = 'highshelf';
                offTreble.frequency.value = 4200;
                offTreble.gain.value = Number(CONFIG.eqTreble) || 0;

                const offShaper = offlineCtx.createWaveShaper();
                offShaper.oversample = '2x';
                offShaper.curve = makeSaturationCurve(CONFIG.fxSaturation || 0);

                const offMasterGain = offlineCtx.createGain();
                offMasterGain.gain.setValueAtTime(1.0, 0);

                // Smooth export fade-in & fade-out (eliminates abrupt digital clicks)
                // (a seamless loop crossfades its own seam instead)
                const fadeIn = loopXf ? 0 : Math.max(0, Math.min(clipDuration * 0.45, Number(CONFIG.audioFadeIn) || 0));
                const fadeOut = loopXf ? 0 : Math.max(0, Math.min(clipDuration * 0.45, Number(CONFIG.audioFadeOut) || (outroBuffer ? 1.2 : 0)));
                if (fadeIn > 0.02) {
                    offMasterGain.gain.setValueAtTime(0.0001, 0);
                    offMasterGain.gain.linearRampToValueAtTime(1.0, fadeIn);
                }
                if (fadeOut > 0.02) {
                    const fStart = Math.max(fadeIn, clipDuration - fadeOut);
                    offMasterGain.gain.setValueAtTime(1.0, fStart);
                    offMasterGain.gain.linearRampToValueAtTime(0.0001, clipDuration);
                }

                offlineSrc.connect(offBass);
                offBass.connect(offMid);
                offMid.connect(offTreble);
                offTreble.connect(offShaper);

                const wetAmt = Math.max(0, Math.min(1, (Number(CONFIG.fxReverb) || 0) / 100));
                if (wetAmt > 0.01) {
                    const offConv = offlineCtx.createConvolver();
                    offConv.buffer = createReverbImpulse(offlineCtx, 2.6, 2.8);
                    const offDry = offlineCtx.createGain();
                    const offWet = offlineCtx.createGain();
                    offDry.gain.value = 1 - wetAmt * 0.42;
                    offWet.gain.value = wetAmt * 0.85;
                    offShaper.connect(offDry);
                    offShaper.connect(offConv);
                    offConv.connect(offWet);
                    offDry.connect(offMasterGain);
                    offWet.connect(offMasterGain);
                } else {
                    offShaper.connect(offMasterGain);
                }

                offMasterGain.connect(offlineCtx.destination);
                offlineSrc.start(0, startTime, sourceSpan);
                if (outroBuffer) {
                    const outroSrc = offlineCtx.createBufferSource();
                    outroSrc.buffer = outroBuffer;
                    outroSrc.connect(offlineCtx.destination);
                    outroSrc.start(clipDuration);
                }

                audioBuffer = await offlineCtx.startRendering();
            } catch (err) {
                this._abortFastExport(savedState, null, null, wasPlaying, bgVideoSnap);
                throw err;
            }

            const sampleRate = audioBuffer.sampleRate;
            // The visuals react to the raw render (which includes the loop tail); the encoded
            // soundtrack is the crossfaded loop when one was requested.
            const analysisBuffer = audioBuffer;
            if (loopXf > 0) audioBuffer = this._crossfadeLoopAudio(audioBuffer, clipDuration, loopXf);
            const totalSamples = audioBuffer.length;
            const monoLen = analysisBuffer.length;
            const monoPcm = new Float32Array(monoLen);
            if (numChannels === 1) {
                monoPcm.set(analysisBuffer.getChannelData(0));
            } else {
                const ch0 = analysisBuffer.getChannelData(0);
                const ch1 = analysisBuffer.getChannelData(1);
                for (let s = 0; s < monoLen; s++) {
                    monoPcm[s] = (ch0[s] + ch1[s]) * 0.5;
                }
            }

            let muxer;
            if (container === 'mp4') {
                const muxerOpts = {
                    target: new Mp4Muxer.ArrayBufferTarget(),
                    video: { codec: videoInfo.muxerCodec, width, height, frameRate: fps },
                    fastStart: 'in-memory',
                    firstTimestampBehavior: 'offset'
                };
                if (!isSilentExport && audioInfo) {
                    muxerOpts.audio = { codec: audioInfo.muxerCodec, numberOfChannels: numChannels, sampleRate };
                }
                muxer = new Mp4Muxer.Muxer(muxerOpts);
            } else {
                const muxerOpts = {
                    target: new WebMMuxer.ArrayBufferTarget(),
                    video: { codec: videoInfo.muxerCodec, width, height, frameRate: fps },
                    firstTimestampBehavior: 'offset'
                };
                if (!isSilentExport && audioInfo) {
                    muxerOpts.audio = { codec: audioInfo.muxerCodec, numberOfChannels: numChannels, sampleRate };
                }
                muxer = new WebMMuxer.Muxer(muxerOpts);
            }

            let encodeError = null;
            const videoEncoder = new VideoEncoder({
                output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
                error: (e) => { encodeError = e; }
            });
            this._fx.video = videoEncoder;
            videoEncoder.configure(videoInfo.config);

            let audioEncoder = null;
            if (!isSilentExport && audioInfo) {
                audioEncoder = new AudioEncoder({
                    output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
                    error: (e) => { encodeError = e; }
                });
                this._fx.audio = audioEncoder;
                audioEncoder.configure(audioInfo.config);
            }

            const renderCanvas = document.createElement('canvas');
            renderCanvas.width = width;
            renderCanvas.height = height;
            const renderCtx = renderCanvas.getContext('2d', { alpha: false, willReadFrequently: false });

            // Preserve neon glow while capping maximum blur radius for fast hardware-friendly frame rasterization
            const capShadowBlur = (c2d) => {
                try {
                    const protoDesc = Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype, 'shadowBlur');
                    if (protoDesc && protoDesc.set && protoDesc.get) {
                        // glow grows with the frame (26 px at 720p), so exports glow like the preview
                        const maxBlur = Math.round(Math.min(56, 26 * Math.min(width, height) / 720));
                        Object.defineProperty(c2d, 'shadowBlur', {
                            get() { return protoDesc.get.call(this); },
                            set(v) { protoDesc.set.call(this, Math.min(Number(v) || 0, maxBlur)); },
                            configurable: true
                        });
                    }
                } catch (e) {}
            };
            capShadowBlur(renderCtx);

            // Seamless loop: the "future" tail renders on its own canvas (own motion trails),
            // and the crossfaded frame is composed on a third canvas so neither history is touched.
            let loopCanvas = null, loopCtx = null, mixCanvas = null, mixCtx = null;
            if (loopXf > 0) {
                loopCanvas = document.createElement('canvas');
                loopCanvas.width = width; loopCanvas.height = height;
                loopCtx = loopCanvas.getContext('2d', { alpha: false });
                capShadowBlur(loopCtx);
                mixCanvas = document.createElement('canvas');
                mixCanvas.width = width; mixCanvas.height = height;
                mixCtx = mixCanvas.getContext('2d', { alpha: false });
            }

            APP_STATE.exportCanvas = renderCanvas;
            APP_STATE.exportCtx = renderCtx;

            const exportFftSize = CONFIG.fftSize;   // the same spectrum resolution as the preview, so every bar shows the same frequency
            const fftAnalyzer = this._createFastFftAnalyzer(exportFftSize);
            const freqArr = new Uint8Array(exportFftSize >> 1);
            const waveArr = new Uint8Array(exportFftSize);
            // Normalize FFT smoothing for export FPS so 30fps mobile exports react identically to 60fps preview
            const effectiveSmoothing = Math.pow(Math.max(0, Math.min(0.99, CONFIG.smoothing)), 60 / fps);
            const halfFft = exportFftSize >> 1;
            const fftLoop = loopXf > 0 ? this._createFastFftAnalyzer(exportFftSize) : null;
            const freqLoop = loopXf > 0 ? new Uint8Array(exportFftSize >> 1) : null;
            const waveLoop = loopXf > 0 ? new Uint8Array(exportFftSize) : null;
            const keyFrameInterval = Math.max(1, fps * 2);

            const startWall = performance.now();
            let lastUiUpdateWall = startWall;

            const fastYield = () => new Promise((resolve) => setTimeout(resolve, 0));

            // Strict backpressure: NEVER proceed while encodeQueueSize > 2 (prevents 4GB RAM OOM & mobile MediaCodec frame drops)
            const waitForEncoderQueue = async () => {
                while (videoEncoder.encodeQueueSize > 2 && !this._cancelFast && !encodeError && videoEncoder.state === 'configured') {
                    await new Promise((resolve) => {
                        let settled = false;
                        let timer = null;
                        const done = () => {
                            if (settled) return;
                            settled = true;
                            if (timer) clearTimeout(timer);
                            videoEncoder.removeEventListener('dequeue', onDeq);
                            resolve();
                        };
                        const onDeq = () => {
                            if (videoEncoder.encodeQueueSize <= 2 || this._cancelFast || encodeError) done();
                        };
                        videoEncoder.addEventListener('dequeue', onDeq);
                        timer = setTimeout(done, 250);
                    });
                }
            };

            const stepBgVideo = (absTimeSec) => new Promise((resolve) => {
                if (!bgVideoSnap || !bgVideoSnap.el) {
                    resolve();
                    return;
                }
                const vid = bgVideoSnap.el;
                const dur = vid.duration;
                if (!isFinite(dur) || dur <= 0) {
                    resolve();
                    return;
                }
                const spd = Number(CONFIG.bgVideoSpeed) || 1.0;
                const targetT = (((absTimeSec * spd) % dur) + dur) % dur;
                if (Math.abs((vid.currentTime || 0) - targetT) < 0.008) {
                    resolve();
                    return;
                }
                let settled = false;
                const done = () => {
                    if (settled) return;
                    settled = true;
                    vid.removeEventListener('seeked', done);
                    resolve();
                };
                vid.addEventListener('seeked', done, { once: true });
                try { vid.currentTime = targetT; } catch (e) { done(); }
                setTimeout(done, 150);
            });

            // Renders the loop tail at output time tOut (>= clipDuration) onto its own canvas, with its
            // own visualizer memory (it runs side by side with the opening of the clip)
            let tailSlot = loopXf > 0 ? VizSlot.fresh() : null;
            const renderLoopTail = async (tOut) => {
                const absT = startTime + tOut * playbackSpeed;
                if (bgVideoSnap) await stepBgVideo(absT);
                const mainSlot = VizSlot.swap(tailSlot);
                fftLoop.extractFrame(monoPcm, Math.max(0, Math.floor(tOut * sampleRate) - halfFft), effectiveSmoothing, freqLoop, waveLoop);
                APP_STATE.exportTime = absT;
                this.renderFrame(loopCtx, width, height, { freq: freqLoop, wave: waveLoop }, false, Math.min(1, absT / Math.max(0.01, decoded.duration)));
                tailSlot = VizSlot.swap(mainSlot);
            };

            try {
                if (loopXf > 0) {
                    // Warm up the tail canvas's motion trails with the frames just before the seam
                    const warm = Math.min(12, clipFrames - 1);
                    for (let k = warm; k >= 1; k--) await renderLoopTail(clipDuration - k / fps);
                }
                for (let i = 0; i < totalFrames; i++) {
                    if (this._cancelFast || encodeError) break;

                    const tFrame = i / fps;
                    const inLoopXf = loopXf > 0 && tFrame < loopXf;
                    if (inLoopXf) await renderLoopTail(clipDuration + tFrame);
                    const inOutro = i >= clipFrames && outroDur > 0;
                    const absTime = inOutro
                        ? startTime + clipDuration * playbackSpeed + (tFrame - clipDuration)
                        : startTime + tFrame * playbackSpeed;
                    APP_STATE.outroT = inOutro ? (tFrame - clipDuration) : null;
                    const sampleIdx = Math.max(0, Math.floor(tFrame * sampleRate) - halfFft);

                    if (bgVideoSnap) {
                        await stepBgVideo(absTime);
                    }

                    fftAnalyzer.extractFrame(monoPcm, sampleIdx, effectiveSmoothing, freqArr, waveArr);

                    APP_STATE.exportTime = absTime;
                    const isBeat = BeatDetector.update(freqArr);
                    this.renderFrame(renderCtx, width, height, { freq: freqArr, wave: waveArr }, isBeat, Math.min(1, absTime / Math.max(0.01, decoded.duration)));

                    let frameSource = renderCanvas;
                    if (inLoopXf) {
                        // present clip fades in over the tail (equal-power, like the audio)
                        const g = tFrame / loopXf;
                        mixCtx.globalAlpha = 1;
                        mixCtx.drawImage(loopCanvas, 0, 0);
                        mixCtx.globalAlpha = Math.sin(g * Math.PI / 2);
                        mixCtx.drawImage(renderCanvas, 0, 0);
                        mixCtx.globalAlpha = 1;
                        frameSource = mixCanvas;
                    }

                    const frameTs = Math.round((i * 1_000_000) / fps);
                    const nextTs = Math.round(((i + 1) * 1_000_000) / fps);
                    const vf = new VideoFrame(frameSource, {
                        timestamp: frameTs,
                        duration: Math.max(1, nextTs - frameTs)
                    });
                    try {
                        videoEncoder.encode(vf, { keyFrame: i % keyFrameInterval === 0 });
                    } finally {
                        vf.close();
                    }

                    if (videoEncoder.encodeQueueSize > 2) {
                        await waitForEncoderQueue();
                    }

                    const nowWall = performance.now();
                    if (nowWall - lastUiUpdateWall >= 180 || i === totalFrames - 1) {
                        lastUiUpdateWall = nowWall;
                        const framesDone = i + 1;
                        const pct = 4 + (framesDone / totalFrames) * 88;
                        const elapsedSec = (nowWall - startWall) / 1000;
                        const speedX = (framesDone / fps) / Math.max(0.001, elapsedSec);
                        const remSec = Math.max(0, Math.round(((totalFrames - framesDone) / fps) / Math.max(0.05, speedX)));
                        this._setStatus(
                            `Rendering ${framesDone}/${totalFrames} • ${speedX.toFixed(1)}× speed • ~${remSec}s left`,
                            pct
                        );
                        await fastYield();
                    }
                }
                if (encodeError) throw encodeError;
            } catch (err) {
                this._abortFastExport(savedState, videoEncoder, audioEncoder, wasPlaying, bgVideoSnap);
                throw err;
            }

            if (this._cancelFast) {
                this._abortFastExport(savedState, videoEncoder, audioEncoder, wasPlaying, bgVideoSnap);
                UI.showToast('Export cancelled', 'warning');
                return;
            }

            if (!isSilentExport && audioEncoder && audioInfo) {
                this._setStatus(`Muxing ${audioInfo.label} audio…`, 94);

                const chunkFrames = audioInfo.muxerCodec === 'aac' ? 4096 : 4800;
                const planar = new Float32Array(numChannels * chunkFrames);
                const chans = [];
                for (let c = 0; c < numChannels; c++) chans.push(audioBuffer.getChannelData(c));

                for (let offset = 0; offset < totalSamples; offset += chunkFrames) {
                    if (this._cancelFast || encodeError) {
                        this._abortFastExport(savedState, videoEncoder, audioEncoder, wasPlaying, bgVideoSnap);
                        if (this._cancelFast) {
                            UI.showToast('Export cancelled', 'warning');
                            return;
                        }
                        throw encodeError;
                    }
                    const len = Math.min(chunkFrames, totalSamples - offset);
                    const buf = len === chunkFrames ? planar : new Float32Array(numChannels * len);
                    for (let c = 0; c < numChannels; c++) {
                        buf.set(chans[c].subarray(offset, offset + len), c * len);
                    }
                    const ad = new AudioData({
                        format: 'f32-planar',
                        sampleRate,
                        numberOfFrames: len,
                        numberOfChannels: numChannels,
                        timestamp: Math.round(offset * 1_000_000 / sampleRate),
                        data: buf
                    });
                    try { audioEncoder.encode(ad); } finally { ad.close(); }
                    if (audioEncoder.encodeQueueSize > 8) {
                        await fastYield();
                    }
                }
            }

            this._setStatus(
                isSilentExport
                    ? `Finalizing Silent Spotify Canvas ${ext.toUpperCase()}…`
                    : `Finalizing ${ext.toUpperCase()} container…`,
                98
            );
            await videoEncoder.flush();
            if (audioEncoder) await audioEncoder.flush();
            videoEncoder.close();
            if (audioEncoder) audioEncoder.close();

            if (encodeError) {
                this._abortFastExport(savedState, null, null, wasPlaying, bgVideoSnap);
                throw encodeError;
            }

            muxer.finalize();
            const buffer = muxer.target.buffer;
            APP_STATE.outroT = null;

            this._fx = null;
            this._restoreBgVideo(bgVideoSnap);
            this._restoreVizState(savedState);
            APP_STATE.exportTime = null;
            APP_STATE.isFastExporting = false;
            APP_STATE.isRecording = false;
            APP_STATE.exportCanvas = null;
            APP_STATE.exportCtx = null;

            const blob = new Blob([buffer], { type: mimeType });
            const url = URL.createObjectURL(blob);
            const filename = isSilentExport
                ? `waveforge_spotify_canvas_${CONFIG.aspectRatio.replace(':', 'x')}_${Date.now()}.${ext}`
                : `waveforge_${this.downloadBaseName()}_${CONFIG.aspectRatio.replace(':', 'x')}_${Date.now()}.${ext}`;

            if (wasPlaying) {
                try {
                    audio.audioElement.play();
                    APP_STATE.isPlaying = true;
                    UI.updatePlayButton();
                } catch (e) {}
            }

            document.getElementById('status-dot').classList.remove('recording');
            document.getElementById('status-text').textContent = 'Ready';

            const totalElapsed = (performance.now() - startWall) / 1000;
            const speedX = totalDur / Math.max(0.001, totalElapsed);
            const summaryText = `✅ ${ext.toUpperCase()} Rendered${outroDur ? ' + ending' : ''}${loopXf ? ' • seamless loop' : ''} (${summary}) in ${totalElapsed.toFixed(1)}s (${speedX.toFixed(1)}× speed) • ${width}×${height}`;

            this._presentAdUnlockGate(url, filename, summaryText);
        },

        _loopRequested() {
            const el = document.getElementById('export-loop');
            return Boolean(el && el.checked);
        },

        // Equal-power crossfade of the rendered tail [clipDur, clipDur + xf) into the opening
        // [0, xf): the returned buffer is exactly clipDur long and loops without a click.
        _crossfadeLoopAudio(src, clipDur, xf) {
            const sr = src.sampleRate;
            const outLen = Math.max(1, Math.min(src.length, Math.round(clipDur * sr)));
            const xfLen = Math.max(0, Math.min(Math.round(xf * sr), src.length - outLen, outLen));
            const out = new AudioBuffer({ length: outLen, numberOfChannels: src.numberOfChannels, sampleRate: sr });
            for (let c = 0; c < src.numberOfChannels; c++) {
                const a = src.getChannelData(c);
                const o = new Float32Array(outLen);
                o.set(a.subarray(0, outLen));
                for (let i = 0; i < xfLen; i++) {
                    const g = i / xfLen;
                    o[i] = a[i] * Math.sin(g * Math.PI / 2) + a[outLen + i] * Math.cos(g * Math.PI / 2);
                }
                out.copyToChannel(o, c);
            }
            return out;
        },

        _restoreBgVideo(bgVideoSnap) {
            if (!bgVideoSnap || !bgVideoSnap.el) return;
            try {
                bgVideoSnap.el.currentTime = bgVideoSnap.prevTime || 0;
                if (!bgVideoSnap.wasPaused) bgVideoSnap.el.play().catch(() => {});
            } catch (e) {}
        },

        _abortFastExport(savedState, videoEncoder, audioEncoder, wasPlaying, bgVideoSnap = null) {
            this._fx = null;
            try { if (videoEncoder && videoEncoder.state !== 'closed') videoEncoder.close(); } catch (e) {}
            try { if (audioEncoder && audioEncoder.state !== 'closed') audioEncoder.close(); } catch (e) {}
            this._restoreBgVideo(bgVideoSnap);
            this._restoreVizState(savedState);
            APP_STATE.exportTime = null;
            APP_STATE.outroT = null;
            APP_STATE.isFastExporting = false;
            APP_STATE.isRecording = false;
            APP_STATE.exportCanvas = null;
            APP_STATE.exportCtx = null;
            this._cancelFast = false;
            this._hideProgressUI();
            document.getElementById('status-dot').classList.remove('recording');
            document.getElementById('status-text').textContent = 'Ready';
            if (wasPlaying) {
                try { audio.audioElement.play(); APP_STATE.isPlaying = true; UI.updatePlayButton(); } catch (e) {}
            }
        },

        _saveAndResetVizState() { return VizSlot.swap(VizSlot.fresh()); },
        _restoreVizState(snap) { if (snap) VizSlot.swap(snap); },

        _showProgressUI() {
            document.getElementById('btn-start-export').style.display = 'none';
            document.getElementById('btn-cancel-export').style.display = 'block';
            document.getElementById('export-progress').classList.add('active');
        },
        _hideProgressUI() {
            document.getElementById('btn-start-export').style.display = 'inline-flex';
            document.getElementById('btn-cancel-export').style.display = 'none';
            document.getElementById('export-progress').classList.remove('active');
            document.getElementById('progress-fill').style.width = '0%';
            document.getElementById('progress-percent').textContent = '0%';
            document.getElementById('progress-status').textContent = 'Preparing...';
        },
        _setStatus(text, pct) {
            const status = document.getElementById('progress-status');
            const fill = document.getElementById('progress-fill');
            const percent = document.getElementById('progress-percent');
            if (status) status.textContent = text;
            if (typeof pct === 'number') {
                if (fill) fill.style.width = Math.max(0, Math.min(100, pct)) + '%';
                if (percent) percent.textContent = Math.round(pct) + '%';
            }
        },

        finishRecording() {
            if (audio && audio.releaseAudioStream) audio.releaseAudioStream();
            if (this._cancelledMediaRecorder) {
                this._cancelledMediaRecorder = false;
                APP_STATE.exportCanvas = null;
                APP_STATE.exportCtx = null;
                APP_STATE.recordedChunks = [];
                this._hideProgressUI();
                document.getElementById('status-text').textContent = 'Ready';
                UI.showToast('Recording cancelled', 'warning');
                return;
            }

            const blob = new Blob(APP_STATE.recordedChunks, { type: this._recordedMimeType || 'video/webm' });
            const url = URL.createObjectURL(blob);
            const ext = this._recordedMimeExt || 'webm';
            const filename = this._recordedSilent
                ? `waveforge_spotify_canvas_${CONFIG.aspectRatio.replace(':', 'x')}_${Date.now()}.${ext}`
                : `waveforge_${this.downloadBaseName()}_${CONFIG.aspectRatio.replace(':', 'x')}_${Date.now()}.${ext}`;

            APP_STATE.exportCanvas = null;
            APP_STATE.exportCtx = null;
            APP_STATE.recordedChunks = [];
            document.getElementById('status-text').textContent = 'Ready';

            this._presentAdUnlockGate(url, filename, `✅ ${ext.toUpperCase()} Video Recorded & Ready to Download!`);
        },

        formatTime(seconds) {
            const m = Math.floor(seconds / 60);
            const s = Math.floor(seconds % 60);
            return `${m}:${s < 10 ? '0' : ''}${s}`;
        },

        renderFrame(ctx, width, height, data, isBeat, progressRatio) {
            // During the ending CTA, hide the song's title / artist / lyrics / player card so they
            // don't show through behind the WaveForge card (restored right after this frame).
            if (typeof APP_STATE.outroT === 'number' && !this._inOutroFrame) {
                const keep = { t: CONFIG.overlayTitle, a: CONFIG.overlayArtist, p: CONFIG.fxPlayerCard, l: CONFIG.lyricStyle, c: CONFIG.ctaEnabled };
                CONFIG.overlayTitle = ''; CONFIG.overlayArtist = ''; CONFIG.fxPlayerCard = false; CONFIG.lyricStyle = 'off'; CONFIG.ctaEnabled = false;
                this._inOutroFrame = true;
                try { return this.renderFrame(ctx, width, height, data, isBeat, progressRatio); }
                finally {
                    this._inOutroFrame = false;
                    CONFIG.overlayTitle = keep.t; CONFIG.overlayArtist = keep.a; CONFIG.fxPlayerCard = keep.p; CONFIG.lyricStyle = keep.l; CONFIG.ctaEnabled = keep.c;
                }
            }
            const mod = VIS_MODS[APP_STATE.mode];
            if (!mod) return;
            // Realtime recording has no export clock: the choreography follows the playing song
            const songT = APP_STATE.exportTime !== null ? APP_STATE.exportTime : (APP_STATE.isRecording && audio ? audio.getCurrentTime() : null);
            if (songT !== null) {
                if (APP_STATE.hasPredictiveMap) PredictiveChoreographer.sampleAt(songT);
                if (APP_STATE.hasPredictiveMap || APP_STATE.songAI) DirectorRuntime.sample(songT, false);
            }

            if (typeof viz !== 'undefined' && viz) data = viz.processData(data);

            if (!mod.ownBackground) {
                const bgMedia = (APP_STATE.bgVideo && APP_STATE.bgVideo.readyState >= 2 && APP_STATE.bgVideo.videoWidth > 0)
                    ? APP_STATE.bgVideo
                    : APP_STATE.bgImg;
                if (bgMedia) {
                    const mw = bgMedia.videoWidth || bgMedia.width || 1;
                    const mh = bgMedia.videoHeight || bgMedia.height || 1;
                    const scale = Math.max(width / mw, height / mh);
                    const bw = mw * scale;
                    const bh = mh * scale;
                    ctx.fillStyle = '#03040a';
                    ctx.fillRect(0, 0, width, height);
                    ctx.save();
                    ctx.globalAlpha = Math.max(0.2, Math.min(1, (CONFIG.bgOpacity || 80) / 100));
                    drawBackdropMedia(ctx, bgMedia, width, height);
                    ctx.restore();
                } else {
                    ctx.fillStyle = trailFill();
                    ctx.fillRect(0, 0, width, height);
                }
            }

            const applyGlobalPred = APP_STATE.hasPredictiveMap && CONFIG.predictiveEnabled !== false && (CONFIG.shakeMode || 'punchy') !== 'off' && APP_STATE.mode !== 12 && (APP_STATE.predShake > 0.02 || APP_STATE.predBuildup > 0.02);
            ctx.save();
            if (applyGlobalPred) {
                const t = nowSec();
                const cx = width / 2;
                const cy = height / 2;
                const sAmp = Math.min(width, height) * 0.014 * APP_STATE.predShake;
                const sx = Math.sin(t * 46) * sAmp;
                const sy = Math.cos(t * 39) * sAmp * 0.72;
                const zScale = 1 + APP_STATE.predZoom * 0.055;
                ctx.translate(cx + sx, cy + sy);
                ctx.scale(zScale, zScale);
                ctx.translate(-cx, -cy);
            }
            const renderFn = mod.renderExport || mod.render;
            if (window.__wfPro && window.__wfPro.renderMode) window.__wfPro.renderMode(mod, renderFn, viz, ctx, width, height, data, isBeat, true);
            else renderFn(viz, ctx, width, height, width / 2, height / 2, data, isBeat);
            ctx.restore();

            if (typeof viz !== 'undefined' && viz) {
                const prog = typeof progressRatio === 'number'
                    ? progressRatio
                    : (audio.getDuration() > 0 ? audio.getCurrentTime() / audio.getDuration() : 0);
                viz.renderPostOverlays(ctx, width, height, isBeat, prog, true);
                if (window.__wfPro && window.__wfPro.afterOverlays && !this._inOutroFrame) window.__wfPro.afterOverlays(ctx, width, height, data, isBeat, true);
            }

            if (typeof APP_STATE.outroT === 'number') drawExportOutro(ctx, width, height, APP_STATE.outroT, OUTRO_SEC);

            if (CONFIG.watermark) {
                const fs = Math.max(13, Math.round(height * 0.022));
                ctx.save();
                ctx.font = `600 ${fs}px Inter, -apple-system, 'Segoe UI', sans-serif`;
                ctx.textBaseline = 'bottom';
                ctx.textAlign = 'right';
                ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
                ctx.fillText('Made with WaveForge', width - Math.max(14, fs * 0.7), height - Math.max(12, fs * 0.6));
                ctx.restore();
            }
        }
    };


    // ============================================
    // STACKABLE MOOD ATMOSPHERE ENGINE (v12.0)
    // Works across ALL 15 visualizers in both live preview & 4K offline export
    // ============================================
    // v12.7.2 mood layers: night storm, colour grades and the "full song" call-to-action.
    const MoodFX = {
        // ⛈️ Night Storm atmosphere (v12.7.2): two depth layers of wind-driven rain, drops sliding down the
        // "window" with wet trails, cold mist pooling low, and rare soft lightning. Lightning timing is a pure
        // function of song time, so the preview and the export flash on the same frames.
        drawStorm(ctx, w, h, pts, t, dt, resScale, energy) {
            const wind = 0.2;
            ctx.lineCap = 'round';
            for (let i = 0; i < pts.length; i++) {
                const p = pts[i];
                const near = i % 4 === 0;
                const speed = near ? 1.55 + p.sp * 1.2 : 0.95 + p.sp * 0.9;
                p.y += speed * dt;
                p.x -= speed * wind * 0.55 * dt * (h / w);
                if (p.y > 1.08) { p.y = -0.08 - Math.random() * 0.1; p.x = Math.random() * 1.2; }
                if (p.x < -0.1) p.x += 1.2;
                const px = p.x * w, py = p.y * h;
                const len = (near ? 34 + p.r * 9 : 16 + p.r * 5) * resScale;
                ctx.strokeStyle = near ? 'rgba(214, 232, 255, 0.85)' : 'rgba(170, 200, 240, 0.7)';
                ctx.globalAlpha = p.a * (near ? 0.55 : 0.36);
                ctx.lineWidth = Math.max(0.7, (near ? 1.7 : 0.9) * resScale);
                ctx.beginPath();
                ctx.moveTo(px, py);
                ctx.lineTo(px - len * wind, py + len);
                ctx.stroke();
            }

            // Drops on the glass: slow, wobbly slides that leave a faint wet trail
            if (!APP_STATE.glassDrops) {
                APP_STATE.glassDrops = [];
                for (let i = 0; i < 26; i++) {
                    APP_STATE.glassDrops.push({ x: Math.random(), y: Math.random(), r: 0.5 + Math.random(), sp: Math.random(), ph: Math.random() * 6.28, hold: Math.random() * 3 });
                }
            }
            const minD = Math.min(w, h);
            ctx.globalAlpha = 1;
            for (const d of APP_STATE.glassDrops) {
                if (d.hold > 0) d.hold -= dt;
                else d.y += (0.012 + d.sp * 0.05) * dt * (1 + 0.6 * Math.sin(t * 1.7 + d.ph));
                d.x += Math.sin(t * 0.9 + d.ph) * 0.0009 * dt * 60 * 0.016;
                if (d.y > 1.06) { d.y = -0.04; d.x = Math.random(); d.hold = Math.random() * 2.5; }
                const rr = minD * 0.006 * d.r;
                const dx = d.x * w, dy = d.y * h;
                const trail = ctx.createLinearGradient(dx, dy - rr * 7, dx, dy);
                trail.addColorStop(0, 'rgba(200, 220, 255, 0)');
                trail.addColorStop(1, 'rgba(200, 220, 255, 0.07)');
                ctx.strokeStyle = trail;
                ctx.lineWidth = rr * 0.7;
                ctx.beginPath();
                ctx.moveTo(dx, dy - rr * 7);
                ctx.lineTo(dx, dy);
                ctx.stroke();
                const g = ctx.createRadialGradient(dx - rr * 0.3, dy - rr * 0.35, rr * 0.1, dx, dy, rr);
                g.addColorStop(0, 'rgba(255, 255, 255, 0.4)');
                g.addColorStop(0.45, 'rgba(190, 215, 255, 0.16)');
                g.addColorStop(1, 'rgba(10, 20, 40, 0.38)');
                ctx.fillStyle = g;
                ctx.beginPath();
                ctx.ellipse(dx, dy, rr * 0.85, rr, 0, 0, Math.PI * 2);
                ctx.fill();
            }

            // Cold mist pooling at the bottom and a little at the top
            const mist = ctx.createLinearGradient(0, h * 0.55, 0, h);
            mist.addColorStop(0, 'rgba(120, 150, 200, 0)');
            mist.addColorStop(1, 'rgba(120, 150, 200, 0.2)');
            ctx.fillStyle = mist;
            ctx.fillRect(0, h * 0.55, w, h * 0.45);
            const top = ctx.createLinearGradient(0, 0, 0, h * 0.25);
            top.addColorStop(0, 'rgba(90, 120, 170, 0.14)');
            top.addColorStop(1, 'rgba(90, 120, 170, 0)');
            ctx.fillStyle = top;
            ctx.fillRect(0, 0, w, h * 0.25);

            // Rare, distant lightning (double flicker), deterministic from song time
            const SEG = 11;
            const seg = Math.floor(t / SEG);
            const hsh = Math.abs(Math.sin(seg * 127.1 + 311.7) * 43758.5453) % 1;
            if (hsh < 0.6) {
                const at = seg * SEG + 2 + hsh * 12;
                const lt = t - at;
                if (lt >= 0 && lt < 0.9) {
                    const flash = Math.max(0, 1 - lt / 0.12) * 0.9 + (lt > 0.18 ? Math.max(0, 1 - (lt - 0.18) / 0.6) * 0.6 : 0);
                    ctx.globalCompositeOperation = 'screen';
                    const lg = ctx.createRadialGradient(w * (0.2 + hsh), 0, 0, w * (0.2 + hsh), 0, Math.max(w, h) * 0.9);
                    lg.addColorStop(0, `rgba(205, 222, 255, ${0.34 * flash})`);
                    lg.addColorStop(1, `rgba(150, 175, 230, ${0.08 * flash})`);
                    ctx.fillStyle = lg;
                    ctx.fillRect(0, 0, w, h);
                    ctx.globalCompositeOperation = 'source-over';
                }
            }
        },

        // Colour grades (v12.7.2), applied to the whole picture before the vignette and the text overlays.
        applyColorGrade(ctx, w, h) {
            const g = CONFIG.colorGrade;
            ctx.save();
            if (g === 'sad-blue') {
                ctx.globalCompositeOperation = 'saturation';
                ctx.globalAlpha = 0.5;
                ctx.fillStyle = '#808080';
                ctx.fillRect(0, 0, w, h);
                ctx.globalCompositeOperation = 'soft-light';
                ctx.globalAlpha = 0.55;
                ctx.fillStyle = '#1d4f9c';
                ctx.fillRect(0, 0, w, h);
                ctx.globalCompositeOperation = 'multiply';
                ctx.globalAlpha = 0.28;
                ctx.fillStyle = '#7f9cc8';
                ctx.fillRect(0, 0, w, h);
            } else if (g === 'noir') {
                ctx.globalCompositeOperation = 'saturation';
                ctx.globalAlpha = 1;
                ctx.fillStyle = '#808080';
                ctx.fillRect(0, 0, w, h);
                ctx.globalCompositeOperation = 'soft-light';
                ctx.globalAlpha = 0.35;
                ctx.fillStyle = '#202020';
                ctx.fillRect(0, 0, w, h);
            } else if (g === 'warm-fade') {
                ctx.globalCompositeOperation = 'saturation';
                ctx.globalAlpha = 0.3;
                ctx.fillStyle = '#808080';
                ctx.fillRect(0, 0, w, h);
                ctx.globalCompositeOperation = 'soft-light';
                ctx.globalAlpha = 0.5;
                ctx.fillStyle = '#c27a3a';
                ctx.fillRect(0, 0, w, h);
                ctx.globalCompositeOperation = 'screen';
                ctx.globalAlpha = 0.08;
                ctx.fillStyle = '#3a2a20';
                ctx.fillRect(0, 0, w, h);
            }
            ctx.restore();
        },

        // "Listen to the full song" call-to-action (v12.7.2): a frosted pill plus a glowing, gently
        // bouncing double arrow that points down at the Shorts/Reels related-video link. Time-based, so the
        // export matches the preview. Sits in the last third, above the platform UI.
        drawFullSongCta(ctx, bounds) {
            const { fx, fy, fw, fh } = bounds;
            const isVert = fh > fw;
            const minDim = Math.min(fw, fh);
            const t = nowSec();
            const fs = Math.max(13, Math.round(minDim * (isVert ? 0.04 : 0.032)));
            const text = CONFIG.ctaText;
            ctx.save();
            ctx.font = `600 ${fs}px 'Plus Jakarta Sans', 'Inter', sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            const tw = Math.min(fw * 0.82, ctx.measureText(text).width);
            const padX = fs * 0.95, ph = fs * 2.05;
            const cx = fx + fw / 2;
            const cy = fy + fh * (isVert ? 0.805 : 0.8);
            const pulse = 0.5 + 0.5 * Math.sin(t * 2.4);

            ctx.shadowColor = 'rgba(0, 0, 0, 0.45)';
            ctx.shadowBlur = fs * 0.8;
            ctx.fillStyle = 'rgba(8, 12, 22, 0.55)';
            ctx.beginPath();
            const rx = cx - tw / 2 - padX, ry = cy - ph / 2, rw = tw + padX * 2;
            if (ctx.roundRect) ctx.roundRect(rx, ry, rw, ph, ph / 2); else ctx.rect(rx, ry, rw, ph);
            ctx.fill();
            ctx.shadowBlur = 0;
            ctx.strokeStyle = `rgba(255, 255, 255, ${0.22 + pulse * 0.16})`;
            ctx.lineWidth = Math.max(1, fs * 0.06);
            ctx.stroke();

            ctx.fillStyle = '#ffffff';
            ctx.shadowColor = 'rgba(160, 200, 255, 0.55)';
            ctx.shadowBlur = fs * 0.5;
            ctx.fillText(text, cx, cy + fs * 0.03, fw * 0.82);

            // Double chevron, bouncing down toward the link below
            const bounce = Math.abs(Math.sin(t * 2.6)) * fs * 0.38;
            const aw = fs * 0.78, ah = fs * 0.46;
            const ay = cy + ph / 2 + fs * 0.62 + bounce;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = Math.max(2, fs * 0.15);
            ctx.shadowColor = 'rgba(170, 210, 255, 0.95)';
            ctx.shadowBlur = fs * 0.7;
            for (let k = 0; k < 2; k++) {
                const y0 = ay + k * ah * 1.25;
                ctx.globalAlpha = k === 0 ? 0.6 + 0.4 * pulse : 1;
                ctx.beginPath();
                ctx.moveTo(cx - aw, y0);
                ctx.lineTo(cx, y0 + ah);
                ctx.lineTo(cx + aw, y0);
                ctx.stroke();
            }
            ctx.restore();
        }
    };

    const AtmosphereEngine = {
        render(ctx, w, h, engine, isBeat) {
            const type = CONFIG.atmosphere || 'off';
            if (type === 'off') return;
            // Avoid double-drawing rain on Rainy Window mode (which renders its own hero glass rain)
            if (type === 'rain' && APP_STATE.mode === 4) return;

            const t = nowSec();
            const dt = APP_STATE.lastAtmoT ? Math.min(0.1, Math.abs(t - APP_STATE.lastAtmoT)) : 0.016;
            APP_STATE.lastAtmoT = t;
            const resScale = Math.max(0.6, Math.min(w, h) / 500);
            const isActive = APP_STATE.isPlaying || APP_STATE.exportTime !== null;
            const energy = (APP_STATE.hasPredictiveMap && isActive ? (APP_STATE.predEnergy || 0.3) : (isActive ? 0.45 : 0.15)) * (isActive ? (APP_STATE.dirI || 1) : 1);

            if (!APP_STATE.atmoCache || APP_STATE.atmoType !== type) {
                APP_STATE.atmoType = type;
                APP_STATE.atmoCache = [];
                const count = type === 'haze' ? 4 : (type === 'rain' ? 65 : (type === 'storm' ? 170 : 44));
                for (let i = 0; i < count; i++) {
                    APP_STATE.atmoCache.push({
                        x: Math.random(),
                        y: Math.random(),
                        r: 1.2 + Math.random() * 2.8,
                        sp: 0.08 + Math.random() * 0.25,
                        ph: Math.random() * Math.PI * 2,
                        a: 0.2 + Math.random() * 0.55
                    });
                }
            }

            const pts = APP_STATE.atmoCache;
            ctx.save();

            if (type === 'rain') {
                ctx.strokeStyle = 'rgba(186, 230, 253, 0.55)';
                ctx.lineCap = 'round';
                for (let i = 0; i < pts.length; i++) {
                    const p = pts[i];
                    p.y += (0.45 + p.sp * 1.4) * dt;
                    p.x -= 0.04 * dt;
                    if (p.y > 1.06) { p.y = -0.05; p.x = Math.random(); }
                    if (p.x < -0.05) p.x = 1.05;
                    const px = p.x * w, py = p.y * h;
                    const len = (14 + p.r * 5) * resScale;
                    ctx.globalAlpha = p.a * 0.42;
                    ctx.lineWidth = Math.max(0.8, 1.05 * resScale);
                    ctx.beginPath();
                    ctx.moveTo(px, py);
                    ctx.lineTo(px - len * 0.12, py + len);
                    ctx.stroke();
                }
            } else if (type === 'storm') {
                MoodFX.drawStorm(ctx, w, h, pts, t, dt, resScale, energy);
            } else if (type === 'dust') {
                ctx.fillStyle = '#fde68a';
                for (let i = 0; i < pts.length; i++) {
                    const p = pts[i];
                    p.y -= p.sp * 0.06 * dt;
                    p.x += Math.sin(t * 0.6 + p.ph) * 0.008 * dt;
                    if (p.y < -0.04) { p.y = 1.04; p.x = Math.random(); }
                    ctx.globalAlpha = p.a * (0.22 + 0.18 * Math.sin(t * 1.3 + p.ph));
                    ctx.beginPath();
                    ctx.arc(p.x * w, p.y * h, p.r * 0.85 * resScale, 0, Math.PI * 2);
                    ctx.fill();
                }
            } else if (type === 'embers') {
                ctx.globalCompositeOperation = 'lighter';
                const col = engine.getColor(0);
                for (let i = 0; i < pts.length; i++) {
                    const p = pts[i];
                    p.y -= (0.09 + p.sp * (0.55 + energy * 1.1)) * dt;
                    p.x += Math.sin(t * 2.1 + p.ph) * 0.025 * dt;
                    if (p.y < -0.05) { p.y = 1.05; p.x = Math.random(); }
                    ctx.fillStyle = i % 3 === 0 ? '#ffffff' : col;
                    ctx.globalAlpha = p.a * (0.45 + energy * 0.4);
                    ctx.beginPath();
                    ctx.arc(p.x * w, p.y * h, p.r * 0.9 * resScale, 0, Math.PI * 2);
                    ctx.fill();
                }
            } else if (type === 'snow') {
                ctx.fillStyle = '#e0f2fe';
                for (let i = 0; i < pts.length; i++) {
                    const p = pts[i];
                    p.y += (0.04 + p.sp * 0.16) * dt;
                    p.x += Math.sin(t * 0.8 + p.ph) * 0.018 * dt;
                    if (p.y > 1.04) { p.y = -0.04; p.x = Math.random(); }
                    ctx.globalAlpha = p.a * 0.45;
                    ctx.beginPath();
                    ctx.arc(p.x * w, p.y * h, p.r * 0.95 * resScale, 0, Math.PI * 2);
                    ctx.fill();
                }
            } else if (type === 'haze') {
                ctx.globalCompositeOperation = 'screen';
                const c0 = engine.getColor(0);
                const c1 = engine.getColor(1);
                for (let i = 0; i < pts.length; i++) {
                    const p = pts[i];
                    const bx = (0.15 + (i / pts.length) * 0.7 + Math.sin(t * 0.4 + p.ph) * 0.12) * w;
                    const by = (0.35 + Math.cos(t * 0.3 + p.ph) * 0.2) * h;
                    const br = Math.min(w, h) * (0.34 + energy * 0.12);
                    const g = ctx.createRadialGradient(bx, by, 0, bx, by, br);
                    const col = i % 2 === 0 ? c0 : c1;
                    g.addColorStop(0, col + (isBeat && isActive ? '26' : '16'));
                    g.addColorStop(1, 'transparent');
                    ctx.fillStyle = g;
                    ctx.beginPath();
                    ctx.arc(bx, by, br, 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            ctx.restore();
        }
    };

    // ============================================
    // VISUALIZER ENGINE
    // ============================================

    // Motion trails fade by time, not by frame: a 30 fps export looks like the 60 fps preview
    function trailFill() {
        const t = nowSec();
        const dt = APP_STATE.lastTrailT ? Math.max(0.004, Math.min(0.1, Math.abs(t - APP_STATE.lastTrailT))) : 1 / 60;
        APP_STATE.lastTrailT = t;
        return `rgba(5, 5, 10, ${(1 - Math.pow(0.78, dt * 60)).toFixed(3)})`;
    }

    class VisualizerEngine {
        constructor() {
            this.canvas = document.getElementById('viz-canvas');
            this.ctx = this.canvas.getContext('2d', { alpha: false, desynchronized: true });

            this.particles = [];
            for (let i = 0; i < 200; i++) {
                this.particles.push(this.createParticle());
            }

            this.resize();
            window.addEventListener('resize', () => {
                clearTimeout(this.resizeTimer);
                this.resizeTimer = setTimeout(() => this.resize(), 120);
            });
        }

        get config() { return CONFIG; }
        get state() { return APP_STATE; }
        get palette() {
            const base = PALETTES[CONFIG.palette] || PALETTES.cyberpunk;
            const dirHue = (APP_STATE.dirHue > 0.5 && CONFIG.aiLiveDirection !== false) ? Math.round(APP_STATE.dirHue / 2) * 2 : 0;
            if (!CONFIG.hueCycle && !dirHue) return base;
            const deg = (CONFIG.hueCycle ? Math.round((nowSec() * CONFIG.hueCycleSpeed) % 360 * 10) / 10 : 0) + dirHue;
            const key = CONFIG.palette + '|' + deg;
            if (this._hueKey !== key) {
                this._hueKey = key;
                this._hueCache = base.map((c) => c.startsWith('#') ? rotateHue(c, deg) : c);
            }
            return this._hueCache;
        }
        nowSec() { return nowSec(); }
        drawBackdrop(ctx, media, w, h, opts) { drawBackdropMedia(ctx, media, w, h, opts); }

        getActiveFrameBounds(w, h, isExport) {
            if (isExport || !CONFIG.aspectRatio || CONFIG.aspectRatio === '16:9') {
                return { fx: 0, fy: 0, fw: w, fh: h };
            }
            const ratios = { '9:16': 9 / 16, '1:1': 1, '4:5': 4 / 5 };
            const targetRatio = ratios[CONFIG.aspectRatio];
            if (!targetRatio) return { fx: 0, fy: 0, fw: w, fh: h };
            const screenRatio = w / Math.max(1, h);
            if (Math.abs(screenRatio - targetRatio) < 0.15) {
                return { fx: 0, fy: 0, fw: w, fh: h };
            }
            // v12.10.1: in the full-screen live view the letterboxed export frame is fitted into the
            // space between the top bar and the dock (it used to be a fixed 84% of the height, so its
            // lower part, where the title and lyrics go, ran under the dock on laptops and phones).
            const free = this._liveFreeArea(w, h);
            const areaTop = free ? free.top : h * 0.08;
            const areaH = free ? free.bottom - free.top : h * 0.84;
            let fh = areaH;
            let fw = fh * targetRatio;
            if (fw > w * 0.92) {
                fw = w * 0.92;
                fh = fw / targetRatio;
            }
            return { fx: (w - fw) / 2, fy: areaTop + (areaH - fh) / 2, fw, fh };
        }

        // v12.10.1: text overlays (title, lyrics, CTA, player card) use the frame minus the visible
        // UI. On phones the frame fills the whole screen, and the text used to be drawn behind the
        // bottom dock. Exports, the desktop editor view and zen mode are unchanged.
        getTextSafeBounds(w, h, isExport) {
            const b = this.getActiveFrameBounds(w, h, isExport);
            const free = isExport ? null : this._liveFreeArea(w, h);
            if (!free) return b;
            const top = Math.max(b.fy, free.top);
            const bottom = Math.min(b.fy + b.fh, free.bottom);
            if (bottom - top < Math.min(b.fh * 0.4, 160)) return b;   // not enough room left: keep the frame
            return { fx: b.fx, fy: top, fw: b.fw, fh: bottom - top };
        }

        // Area of the live full-screen canvas not covered by the top bar or the dock, in canvas
        // CSS pixels, or null when the canvas is not covered by UI (export, editor view, zen mode,
        // any other canvas size). Measured at most every 400 ms.
        _liveFreeArea(w, h) {
            if (APP_STATE.isZenMode || !this.canvas || w !== this.width || h !== this.height) return null;
            if (window.__wfPro && window.__wfPro.previewRect && window.__wfPro.previewRect()) return null;
            const now = performance.now();
            if (!this._uiInsetAt || now - this._uiInsetAt >= 400) {
                this._uiInsetAt = now;
                this._uiInset = null;
                const cr = this.canvas.getBoundingClientRect();
                if (cr.height) {
                    const vis = (el) => el && el.offsetParent !== null && el.getBoundingClientRect().height > 0;
                    const topEl = document.querySelector('#ui-layer .top-cluster');
                    const dock = document.querySelector('#ui-layer .control-bar');
                    const top = vis(topEl) ? topEl.getBoundingClientRect().bottom - cr.top + 8 : 0;
                    const bottom = vis(dock) ? dock.getBoundingClientRect().top - cr.top - 8 : cr.height;
                    if (bottom - top > 120) this._uiInset = { top: Math.max(0, top), bottom: Math.min(cr.height, bottom) };
                }
            }
            return this._uiInset;
        }

        getActiveMinDim(w, h) {
            const isExportCanvas = (APP_STATE.exportCanvas && w === APP_STATE.exportCanvas.width && h === APP_STATE.exportCanvas.height);
            const bounds = this.getActiveFrameBounds(w, h, isExportCanvas);
            return Math.min(bounds.fw, bounds.fh);
        }

        resize() {
            const oldW = this.width || window.innerWidth;
            const oldH = this.height || window.innerHeight;
            // Lite preview renders fewer pixels on high-density phone screens (exports are unaffected)
            const dpr = Math.min(window.devicePixelRatio || 1, LitePreview.on ? 1.25 : 2);
            // Desktop editor layout (v12.9): the canvas is the live preview panel, sized to the export frame
            const pr = (window.__wfPro && window.__wfPro.previewRect) ? window.__wfPro.previewRect() : null;
            this.width = pr ? pr.w : window.innerWidth;
            this.height = pr ? pr.h : window.innerHeight;
            this.canvas.width = Math.round(this.width * dpr);
            this.canvas.height = Math.round(this.height * dpr);
            this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            this.cx = this.width / 2;
            this.cy = this.height / 2;

            if (oldW > 0 && oldH > 0 && (oldW !== this.width || oldH !== this.height)) {
                const sx = this.width / oldW;
                const sy = this.height / oldH;
                for (let i = 0; i < this.particles.length; i++) {
                    this.particles[i].x *= sx;
                    this.particles[i].y *= sy;
                }
            }
        }

        createParticle() {
            return {
                x: Math.random() * window.innerWidth,
                y: Math.random() * window.innerHeight,
                vx: (Math.random() - 0.5) * 2.5,
                vy: (Math.random() - 0.5) * 2.5,
                size: Math.random() * 4 + 1,
                color: Math.floor(Math.random() * 4),
                life: Math.random()
            };
        }

        getColor(index) {
            const p = this.palette;
            return p[index % p.length];
        }

        getGradient(ctx, h) {
            const grad = ctx.createLinearGradient(0, h, 0, 0);
            const p = this.palette;
            p.forEach((color, i) => {
                grad.addColorStop(i / (p.length - 1), color);
            });
            return grad;
        }

        _buildLogRanges(binCount) {
            const bands = Math.min(binCount, 256);
            const usable = Math.floor(binCount * 0.9);
            const step = Math.pow(usable, 1 / bands);
            const ranges = new Array(bands);
            let prev = 0;
            for (let i = 1; i <= bands; i++) {
                let cur = Math.round(Math.pow(step, i));
                if (cur <= prev) cur = prev + 1;
                ranges[i - 1] = [prev, Math.min(cur, usable)];
                prev = cur;
            }
            this._logRanges = ranges;
            this._logRangesBinCount = binCount;
        }

        processData(data) {
            const out = this._logMap(data);
            return (window.__wfPro && window.__wfPro.shapeData) ? window.__wfPro.shapeData(out) : out;
        }

        _logMap(data) {
            if (CONFIG.freqScale !== 'log') return data;
            const src = data.freq;
            if (!src || !src.length) return data;
            if (!this._logRanges || this._logRangesBinCount !== src.length) this._buildLogRanges(src.length);
            if (!this._logBuf || this._logBuf.length !== this._logRanges.length) {
                this._logBuf = new Uint8Array(this._logRanges.length);
            }
            const out = this._logBuf;
            for (let i = 0; i < this._logRanges.length; i++) {
                const a = this._logRanges[i][0];
                const b = this._logRanges[i][1];
                let sum = 0;
                for (let j = a; j < b; j++) sum += src[j];
                out[i] = sum / Math.max(1, b - a);
            }
            return { freq: out, wave: data.wave };
        }

        renderPostOverlays(ctx, w, h, isBeat, progressRatio, isExport) {
            AtmosphereEngine.render(ctx, w, h, this, isBeat);
            // WebGL2 GPU Beat-Synced Post-FX Shader Pass (Chromatic Aberration, Glitch, VHS, Radial Kick Zoom-Blur)
            if (window.WaveForgeFX && window.WaveForgeFX.supported && (CONFIG.fxChromatic > 0 || CONFIG.fxGlitch > 0 || CONFIG.fxVhs > 0 || CONFIG.fxZoomBlur > 0)) {
                const srcCanvas = ctx.canvas;   // always the canvas being drawn (a seamless loop renders on two)
                const kickVal = APP_STATE.hasPredictiveMap
                    ? Math.max(APP_STATE.predShake || 0, APP_STATE.predFlash || 0)
                    : (isBeat ? 1.0 : 0.15);
                window.WaveForgeFX.apply(ctx, srcCanvas, w, h, {
                    time: nowSec(),
                    chromatic: DirectorRuntime.fx(CONFIG.fxChromatic),
                    glitch: DirectorRuntime.fx(CONFIG.fxGlitch),
                    vhs: CONFIG.fxVhs,
                    zoomBlur: DirectorRuntime.fx(CONFIG.fxZoomBlur),
                    kick: kickVal
                });
            }

            // Stereo Mirror Reflection FX across modes (when enabled and not Mode 1 which handles its own wave mirror)
            if (CONFIG.mirror && APP_STATE.mode !== 1) {
                try {
                    const srcCanvas = ctx.canvas;
                    if (srcCanvas) {
                        ctx.save();
                        const reflH = h * 0.24;
                        ctx.globalAlpha = 0.22;
                        ctx.translate(0, h);
                        ctx.scale(1, -1);
                        ctx.drawImage(srcCanvas, 0, 0, srcCanvas.width, srcCanvas.height, 0, 0, w, reflH);
                        ctx.restore();
                    }
                } catch (e) {}
            }

            // Ambient Bloom FX driven by CONFIG.bloomIntensity
            const bloomEff = DirectorRuntime.fx(CONFIG.bloomIntensity);
            if (bloomEff > 65) {
                const extraAlpha = ((bloomEff - 65) / 35) * (isBeat ? 0.16 : 0.08);
                const bloomGrad = ctx.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, Math.min(w, h) * 0.55);
                bloomGrad.addColorStop(0, this.getColor(0));
                bloomGrad.addColorStop(1, 'transparent');
                ctx.save();
                ctx.globalCompositeOperation = 'lighter';
                ctx.globalAlpha = extraAlpha;
                ctx.fillStyle = bloomGrad;
                ctx.fillRect(0, 0, w, h);
                ctx.restore();
            }

            // Predictive Drop Flash & Buildup Aura
            if (APP_STATE.hasPredictiveMap && (APP_STATE.predFlash > 0.04 || APP_STATE.predBuildup > 0.1)) {
                ctx.save();
                if (APP_STATE.predFlash > 0.04) {
                    ctx.globalCompositeOperation = 'lighter';
                    ctx.globalAlpha = Math.min(0.24, APP_STATE.predFlash * 0.22);
                    ctx.fillStyle = this.getColor(0);
                    ctx.fillRect(0, 0, w, h);
                }
                if (APP_STATE.predBuildup > 0.1) {
                    const aura = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.15, w / 2, h / 2, Math.max(w, h) * 0.65);
                    aura.addColorStop(0, 'transparent');
                    aura.addColorStop(1, this.getColor(0));
                    ctx.globalCompositeOperation = 'lighter';
                    ctx.globalAlpha = APP_STATE.predBuildup * 0.22;
                    ctx.fillStyle = aura;
                    ctx.fillRect(0, 0, w, h);
                }
                ctx.restore();
            }

            if (CONFIG.colorGrade && CONFIG.colorGrade !== 'off') MoodFX.applyColorGrade(ctx, w, h);

            if (CONFIG.fxVignette) {
                const vig = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.28, w / 2, h / 2, Math.max(w, h) * 0.72);
                vig.addColorStop(0, 'rgba(0,0,0,0)');
                vig.addColorStop(1, 'rgba(0,0,0,0.68)');
                ctx.fillStyle = vig;
                ctx.fillRect(0, 0, w, h);
            }

            if (CONFIG.fxScanlines) {
                ctx.save();
                ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
                const stepY = Math.max(3, Math.round(h / 240));
                for (let y = 0; y < h; y += stepY) {
                    ctx.fillRect(0, y, w, Math.max(1, stepY * 0.38));
                }
                ctx.restore();
            }

            const bounds = this.getActiveFrameBounds(w, h, isExport);
            const textBounds = this.getTextSafeBounds(w, h, isExport);   // v12.10.1: clear of the live UI
            const title = (CONFIG.overlayTitle || '').trim();
            const artist = (CONFIG.overlayArtist || '').trim();
            const activeMod = VIS_MODS[APP_STATE.mode];
            if ((title || artist) && !(activeMod && activeMod.ownTitle)) {   // modes with ownTitle draw their own typography
                ctx.save();
                const pulse = (CONFIG.overlayBeatPulse && isBeat) ? 1.05 : 1.0;
                const minFrame = Math.min(textBounds.fw, textBounds.fh);
                const baseSize = Math.max(Math.min(16, Math.max(8, minFrame * 0.07)), Math.round(minFrame * 0.046));   // v12.10.1: smaller floor in tiny preview frames
                const subSize = Math.max(Math.min(11, Math.max(7, baseSize * 0.56)), Math.round(baseSize * 0.56));
                let tx = textBounds.fx + textBounds.fw * 0.07;
                let ty = textBounds.fy + textBounds.fh * 0.84;
                let align = 'left';

                if (CONFIG.overlayPosition === 'center') {
                    tx = textBounds.fx + textBounds.fw / 2;
                    ty = textBounds.fy + textBounds.fh / 2;
                    align = 'center';
                } else if (CONFIG.overlayPosition === 'top-center') {
                    tx = textBounds.fx + textBounds.fw / 2;
                    ty = textBounds.fy + textBounds.fh * 0.14;
                    align = 'center';
                } else if (CONFIG.overlayPosition === 'bottom-center') {
                    tx = textBounds.fx + textBounds.fw / 2;
                    ty = textBounds.fy + textBounds.fh * 0.85;
                    align = 'center';
                }

                ctx.translate(tx, ty);
                ctx.scale(pulse, pulse);
                ctx.textAlign = align;
                ctx.textBaseline = 'middle';

                const maxTextW = textBounds.fw * (align === 'left' ? 0.86 : 0.9) / pulse;
                if (title) {
                    const fontFace = CONFIG.overlayFont || 'Space Grotesk';
                    const fontWeight = (fontFace === 'Anton' || fontFace === 'Bebas Neue' || fontFace === 'New Rocker') ? '400' : '800';
                    const fontSizeMul = (fontFace === 'Bebas Neue' || fontFace === 'Anton') ? 1.18 : 1.0;
                    let titlePx = Math.round(baseSize * fontSizeMul);
                    ctx.font = `${fontWeight} ${titlePx}px '${fontFace}', 'Space Grotesk', sans-serif`;
                    const tW = ctx.measureText(title).width;
                    if (tW > maxTextW) {                                   // shrink long titles to fit (e.g. 9:16)
                        titlePx = Math.max(Math.min(10, Math.max(6, minFrame * 0.05)), Math.floor(titlePx * maxTextW / tW));
                        ctx.font = `${fontWeight} ${titlePx}px '${fontFace}', 'Space Grotesk', sans-serif`;
                    }
                    ctx.shadowColor = this.getColor(0);
                    ctx.shadowBlur = ((isBeat || APP_STATE.predFlash > 0.25) ? 26 : 12) * Math.max(0.5, minFrame / 450);
                    ctx.fillStyle = '#ffffff';
                    ctx.fillText(title, 0, 0);
                }
                if (artist) {
                    let artistPx = subSize;
                    ctx.font = `600 ${artistPx}px Inter, sans-serif`;
                    const aW = ctx.measureText(artist.toUpperCase()).width;
                    if (aW > maxTextW) { artistPx = Math.max(Math.min(9, Math.max(6, minFrame * 0.045)), Math.floor(artistPx * maxTextW / aW)); ctx.font = `600 ${artistPx}px Inter, sans-serif`; }
                    ctx.shadowBlur = 6;
                    ctx.shadowColor = 'rgba(0,0,0,0.8)';
                    ctx.fillStyle = this.getColor(0);
                    ctx.fillText(artist.toUpperCase(), 0, title ? baseSize * 0.85 : 0);
                }
                ctx.restore();
            }

            if (CONFIG.fxProgressBar && progressRatio > 0) {
                const barH = Math.max(3, Math.round(h * 0.005));
                ctx.save();
                ctx.fillStyle = 'rgba(255, 255, 255, 0.12)';
                ctx.fillRect(0, h - barH, w, barH);
                const grad = ctx.createLinearGradient(0, 0, w, 0);
                grad.addColorStop(0, this.getColor(0));
                grad.addColorStop(1, this.getColor(1));
                ctx.fillStyle = grad;
                ctx.fillRect(0, h - barH, Math.min(1, progressRatio) * w, barH);
                ctx.restore();
            }

            // P1: Synced Karaoke / Auto-Lyrics Overlay (Live + 4K Export)
            if (window.WaveForgeLyrics && window.WaveForgeLyrics.lines.length > 0 && CONFIG.lyricStyle !== 'off') {
                const lyricTime = ((APP_STATE.exportTime !== null)
                    ? APP_STATE.exportTime
                    : (audio ? audio.getCurrentTime() : 0)) - (Number(CONFIG.lyricOffset) || 0);
                window.WaveForgeLyrics.renderOnCanvas(ctx, textBounds, lyricTime, {
                    style: CONFIG.lyricStyle || 'karaoke',
                    position: CONFIG.lyricPosition || 'auto',
                    font: CONFIG.overlayFont || 'Plus Jakarta Sans',
                    lyricFont: CONFIG.lyricFont || 'match',
                    lyricCase: CONFIG.lyricCase || 'normal',
                    ctaActive: !!(CONFIG.ctaEnabled && CONFIG.ctaText),
                    accent: this.getColor(0),
                    beatPulse: CONFIG.overlayBeatPulse,
                    size: (CONFIG.lyricSize || 100) / 100,
                    isBeat
                });
            }

            if (CONFIG.ctaEnabled && CONFIG.ctaText) MoodFX.drawFullSongCta(ctx, textBounds);

            // P1: Glassmorphism Music Player Card Overlay (Live + 4K Export)
            if (CONFIG.fxPlayerCard) {
                ctx.save();
                const isVert = textBounds.fh > textBounds.fw;
                const cardW = isVert ? Math.min(textBounds.fw * 0.84, textBounds.fw - 28) : Math.min(textBounds.fw * 0.42, 460);
                const cardH = Math.max(62, Math.round(Math.min(textBounds.fw, textBounds.fh) * (isVert ? 0.145 : 0.125)));
                const cardX = isVert ? textBounds.fx + (textBounds.fw - cardW) / 2 : textBounds.fx + textBounds.fw * 0.04;
                const cardY = textBounds.fy + textBounds.fh - cardH - Math.max(18, textBounds.fh * (isVert ? 0.14 : 0.06));
                const radius = Math.round(cardH * 0.22);

                ctx.fillStyle = 'rgba(14, 14, 18, 0.72)';
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
                ctx.lineWidth = Math.max(1, cardH * 0.018);
                ctx.beginPath();
                if (ctx.roundRect) ctx.roundRect(cardX, cardY, cardW, cardH, radius);
                else ctx.rect(cardX, cardY, cardW, cardH);
                ctx.fill();
                ctx.stroke();

                const pad = Math.round(cardH * 0.14);
                const artSize = cardH - pad * 2;
                const artX = cardX + pad;
                const artY = cardY + pad;
                const artImg = APP_STATE.logoImg || APP_STATE.bgImg;

                ctx.save();
                ctx.beginPath();
                if (ctx.roundRect) ctx.roundRect(artX, artY, artSize, artSize, Math.round(artSize * 0.18));
                else ctx.rect(artX, artY, artSize, artSize);
                ctx.clip();
                if (artImg && artImg.width > 0) {
                    const sc = Math.max(artSize / artImg.width, artSize / artImg.height);
                    const dw = artImg.width * sc, dh = artImg.height * sc;
                    ctx.drawImage(artImg, artX + (artSize - dw) / 2, artY + (artSize - dh) / 2, dw, dh);
                } else {
                    const g = ctx.createLinearGradient(artX, artY, artX + artSize, artY + artSize);
                    g.addColorStop(0, this.getColor(0));
                    g.addColorStop(1, '#18181b');
                    ctx.fillStyle = g;
                    ctx.fillRect(artX, artY, artSize, artSize);
                }
                ctx.restore();

                const textX = artX + artSize + pad * 1.1;
                const textMaxW = Math.max(40, cardX + cardW - textX - pad);
                const cardTitle = (CONFIG.overlayTitle || APP_STATE.trackTitleLabel || 'Now Playing').trim();
                const cardArtist = (CONFIG.overlayArtist || 'WaveForge Studio').trim();

                ctx.textAlign = 'left';
                ctx.textBaseline = 'top';
                ctx.fillStyle = '#fafafa';
                ctx.font = `700 ${Math.max(12, Math.round(cardH * 0.21))}px 'Plus Jakarta Sans', Inter, sans-serif`;
                ctx.fillText(cardTitle.slice(0, 32), textX, artY + artSize * 0.04, textMaxW);

                ctx.fillStyle = '#a1a1aa';
                ctx.font = `500 ${Math.max(10, Math.round(cardH * 0.155))}px Inter, sans-serif`;
                ctx.fillText(cardArtist.slice(0, 34), textX, artY + artSize * 0.36, textMaxW);

                // Mini progress bar inside glass card
                const barY = artY + artSize * 0.74;
                const barH = Math.max(3, Math.round(cardH * 0.055));
                ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
                ctx.beginPath();
                if (ctx.roundRect) ctx.roundRect(textX, barY, textMaxW, barH, barH);
                else ctx.rect(textX, barY, textMaxW, barH);
                ctx.fill();

                ctx.fillStyle = this.getColor(0);
                ctx.beginPath();
                const fillW = Math.max(barH, textMaxW * Math.max(0, Math.min(1, progressRatio || 0)));
                if (ctx.roundRect) ctx.roundRect(textX, barY, fillW, barH, barH);
                else ctx.rect(textX, barY, fillW, barH);
                ctx.fill();
                ctx.restore();
            }

            if (!isExport && (bounds.fw < w - 4 || bounds.fh < h - 4)) {
                ctx.save();
                ctx.strokeStyle = 'rgba(99, 102, 241, 0.5)';
                ctx.lineWidth = 1.5;
                ctx.setLineDash([6, 6]);
                ctx.strokeRect(bounds.fx, bounds.fy, bounds.fw, bounds.fh);
                ctx.setLineDash([]);
                ctx.font = '600 11px Inter, sans-serif';
                ctx.fillStyle = 'rgba(129, 140, 248, 0.9)';
                ctx.fillText(`Export Frame (${CONFIG.aspectRatio})`, bounds.fx + 8, bounds.fy + 16);
                ctx.restore();
            }

            // P1: 9:16 TikTok / Reels / Shorts Safe-Zone Guide (Preview Only — never exported!)
            if (!isExport && CONFIG.showSafeZones && CONFIG.aspectRatio === '9:16') {
                ctx.save();
                const topH = bounds.fh * 0.11;
                const botH = bounds.fh * 0.21;
                const rightW = bounds.fw * 0.17;
                ctx.fillStyle = 'rgba(239, 68, 68, 0.14)';
                // Top search/status zone
                ctx.fillRect(bounds.fx, bounds.fy, bounds.fw, topH);
                // Bottom caption/audio bar zone
                ctx.fillRect(bounds.fx, bounds.fy + bounds.fh - botH, bounds.fw, botH);
                // Right engagement icons column
                ctx.fillRect(bounds.fx + bounds.fw - rightW, bounds.fy + bounds.fh * 0.42, rightW, bounds.fh * 0.37);

                ctx.strokeStyle = 'rgba(239, 68, 68, 0.55)';
                ctx.lineWidth = 1;
                ctx.setLineDash([4, 4]);
                ctx.strokeRect(bounds.fx + 6, bounds.fy + topH, bounds.fw - rightW - 8, bounds.fh - topH - botH);
                ctx.setLineDash([]);
                ctx.font = '600 10px JetBrains Mono, monospace';
                ctx.fillStyle = 'rgba(252, 165, 165, 0.92)';
                ctx.fillText('SAFE ZONE (TikTok / Reels)', bounds.fx + 12, bounds.fy + topH + 14);
                ctx.restore();
            }
        }

        loop() {
            requestAnimationFrame(() => this.loop());
            this._frame(performance.now(), false);
        }

        // One frame immediately (used at startup before the loop begins)
        renderStill() {
            this._frame(performance.now(), true);
        }

        _frame(now, force) {
            // Lite preview (and any paused preview) runs at 30 fps; recording/export never throttles
            if (!force && !APP_STATE.isRecording) {
                const cap = (LitePreview.on || !APP_STATE.isPlaying) ? 30 : 0;
                if (cap) {
                    if (now - (this._lastDraw || 0) < 1000 / cap - 4) return;
                    this._lastDraw = now;
                }
            }
            const delta = now - APP_STATE.lastTime;
            APP_STATE.frames++;

            if (delta >= 1000) {
                APP_STATE.fps = Math.round((APP_STATE.frames * 1000) / delta);
                APP_STATE.frames = 0;
                APP_STATE.lastTime = now;
                if (CONFIG.showFps) {
                    const fpsEl = document.getElementById('fps-display');
                    if (fpsEl) fpsEl.textContent = `${APP_STATE.fps} FPS`;
                }
            }

            // Skip redundant live canvas rendering while Zero-Suspend Fast Export is monopolizing the encoder
            if (APP_STATE.isFastExporting) return;
            if (!audio) return;

            const data = audio.getAnalysis();
            const isBeat = BeatDetector.update(data.freq);
            const sDot = document.getElementById('status-dot');
            if (sDot && !APP_STATE.isRecording) sDot.classList.toggle('beat-hit', Boolean(isBeat && APP_STATE.isPlaying));

            if (APP_STATE.isRecording && !APP_STATE.isFastExporting && APP_STATE.exportCtx) {
                // Render directly to export canvas only during realtime recording to avoid 2x GPU/CPU load & frame drops
                const expW = APP_STATE.exportCanvas.width;
                const expH = APP_STATE.exportCanvas.height;
                Exporter.renderFrame(APP_STATE.exportCtx, expW, expH, data, isBeat);
                // Blit lightweight preview to main canvas
                try {
                    this.ctx.drawImage(APP_STATE.exportCanvas, 0, 0, this.width, this.height);
                } catch (e) {}
            } else {
                this.render(this.ctx, this.width, this.height, this.cx, this.cy, data, isBeat);
            }
        }

        render(ctx, w, h, cx, cy, data, isBeat) {
            data = this.processData(data);
            const mod = VIS_MODS[APP_STATE.mode];
            if (!mod) return;

            if (APP_STATE.hasPredictiveMap && APP_STATE.isPlaying) {
                const tNow = audio.getCurrentTime();
                PredictiveChoreographer.sampleAt(tNow);
                DirectorRuntime.sample(tNow, true);
            } else if (APP_STATE.songAI && APP_STATE.isPlaying) {
                DirectorRuntime.sample(audio.getCurrentTime(), true);
            } else if (!APP_STATE.isPlaying) {
                APP_STATE.predShake = APP_STATE.predZoom = APP_STATE.predBuildup = APP_STATE.predFlash = 0;
            }

            if (!mod.ownBackground) {
                const bgMedia = (APP_STATE.bgVideo && APP_STATE.bgVideo.readyState >= 2 && APP_STATE.bgVideo.videoWidth > 0)
                    ? APP_STATE.bgVideo
                    : APP_STATE.bgImg;
                if (bgMedia) {
                    const mw = bgMedia.videoWidth || bgMedia.width || 1;
                    const mh = bgMedia.videoHeight || bgMedia.height || 1;
                    const scale = Math.max(w / mw, h / mh);
                    const bw = mw * scale;
                    const bh = mh * scale;
                    ctx.fillStyle = '#03040a';
                    ctx.fillRect(0, 0, w, h);
                    ctx.save();
                    ctx.globalAlpha = Math.max(0.2, Math.min(1, (CONFIG.bgOpacity || 80) / 100));
                    drawBackdropMedia(ctx, bgMedia, w, h);
                    ctx.restore();
                } else {
                    ctx.fillStyle = trailFill();
                    ctx.fillRect(0, 0, w, h);
                }
            }

            // Apply global Predictive Camera Shake & Buildup Zoom for all non-Phonk/Logo modes
            const applyGlobalPred = APP_STATE.hasPredictiveMap && CONFIG.predictiveEnabled !== false && (CONFIG.shakeMode || 'punchy') !== 'off' && APP_STATE.mode !== 12 && (APP_STATE.predShake > 0.02 || APP_STATE.predBuildup > 0.02);
            ctx.save();
            if (applyGlobalPred) {
                const t = nowSec();
                const sAmp = Math.min(w, h) * 0.014 * APP_STATE.predShake;
                const sx = Math.sin(t * 46) * sAmp;
                const sy = Math.cos(t * 39) * sAmp * 0.72;
                const zScale = 1 + APP_STATE.predZoom * 0.055;
                ctx.translate(cx + sx, cy + sy);
                ctx.scale(zScale, zScale);
                ctx.translate(-cx, -cy);
            }

            ctx.lineWidth = 2;
            ctx.lineCap = 'round';

            if (window.__wfPro && window.__wfPro.renderMode) window.__wfPro.renderMode(mod, mod.render, this, ctx, w, h, data, isBeat, false);
            else mod.render(this, ctx, w, h, cx, cy, data, isBeat);
            ctx.restore();

            const prog = audio.getDuration() > 0 ? audio.getCurrentTime() / audio.getDuration() : 0;
            this.renderPostOverlays(ctx, w, h, isBeat, prog, false);
            if (window.__wfPro && window.__wfPro.afterOverlays) window.__wfPro.afterOverlays(ctx, w, h, data, isBeat, false);
        }
    }

    // ============================================
    // UI CONTROLLER & TRENDING TEMPLATES ENGINE
    // ============================================

    const MODE_CATEGORIES = {
        7: 'lofi', 4: 'lofi', 5: 'lofi', 2: 'lofi', 10: 'lofi',
        6: 'viral', 12: 'viral', 13: 'viral', 9: '3d', 8: '3d', 11: '3d', 14: '3d',
        0: 'classic', 1: 'classic', 3: 'classic'
    };

    const SPEED_STEPS = [0.75, 0.85, 1, 1.15, 1.25];

    const UI = {
        settingsOpen: false,
        _resetConfirmTimer: null,
        _isHoveringUI: false,

        init() {
            this.cacheElements();
            this.buildTemplatesGrid();
            this.buildModeGrid();
            this.buildExportModeOptions();
            this.bindEvents();
            this.setupDragDrop();
            this.setupKeyboard();
            this.setupSettings();
            this.trackEdits();
            this.setupDialogs();
            this.bindSongReport();
            preloadLyricFont();
            if (APP_STATE.playbackSpeed !== 1) { try { this.setPlaybackSpeed(APP_STATE.playbackSpeed); } catch (e) {} }
            this.applyConfigToUI();
            this.updateModeDisplay();
            this.updateModeCards();
            this.updateSliderLabels();
            this.syncWizardBar();
            this.syncDependentSettings();
            this.syncAllRangeTracks();
        },

        cacheElements() {
            this.els = {
                fileInput: document.getElementById('file-input'),
                playBtn: document.getElementById('btn-play'),
                playIcon: document.getElementById('play-icon'),
                seek: document.getElementById('seek-bar'),
                seekTooltip: document.getElementById('seek-tooltip'),
                dropOverlay: document.getElementById('drop-overlay'),
                settingsModal: document.getElementById('settings-modal'),
                exportModal: document.getElementById('export-modal'),
                shareModal: document.getElementById('share-modal'),
                modeSelectorModal: document.getElementById('mode-selector-modal'),
                templatesModal: document.getElementById('templates-modal'),
                shortcutsModal: document.getElementById('shortcuts-modal'),
                uiLayer: document.getElementById('ui-layer'),
                modeName: document.getElementById('mode-name'),
                toastContainer: document.getElementById('toast-container'),
                exitZenBtn: document.getElementById('btn-exit-zen')
            };
        },

        // ---------------- AI Song Report (v12.6) ----------------
        bindSongReport() {
            const modal = document.getElementById('ai-report-modal');
            if (!modal) return;
            const open = () => this.openSongReport();
            const badge = document.getElementById('bpm-badge');
            if (badge) {
                badge.addEventListener('click', () => { if (APP_STATE.songAI) open(); });
                badge.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && APP_STATE.songAI) { e.preventDefault(); open(); } });
            }
            const btn = document.getElementById('btn-open-ai-report');
            if (btn) btn.addEventListener('click', () => { this.toggleSettings(false); open(); });
            const close = () => this.closeSongReport();
            const closeBtn = document.getElementById('btn-close-ai-report');
            if (closeBtn) closeBtn.addEventListener('click', close);
            modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
            document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal.classList.contains('open')) close(); });
        },

        openSongReport() {
            const modal = document.getElementById('ai-report-modal');
            if (!modal || !APP_STATE.songAI) return;
            this.renderSongReport();
            modal.classList.add('open');
            const loop = () => {
                if (!modal.classList.contains('open')) { this._reportRaf = 0; return; }
                this._drawReportTimeline();
                this._reportRaf = requestAnimationFrame(loop);
            };
            if (!this._reportRaf) this._reportRaf = requestAnimationFrame(loop);
        },

        closeSongReport() {
            const modal = document.getElementById('ai-report-modal');
            if (modal) modal.classList.remove('open');
        },

        renderSongReport() {
            const btn = document.getElementById('btn-open-ai-report');
            const r = APP_STATE.songAI;
            if (btn) btn.disabled = !r;
            const body = document.getElementById('ai-report-body');
            if (!body || !r) return;
            const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
            const fmt = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
            const titleEl = document.getElementById('ai-report-title');
            if (titleEl) titleEl.textContent = APP_STATE.trackTitleLabel || CONFIG.overlayTitle || 'Your Song';
            const pct = (v) => Math.round((v || 0) * 100);
            const genres = Object.entries(r.genre.scores || {}).slice(0, 4);
            const bpm = Math.round(r.tempo.bpm || 0);
            const tempoNote = !bpm ? 'No steady beat' : ((r.tempo.confidence || 0) < 0.4 ? 'Loose / rubato tempo' : (r.tempo.steady ? 'Steady tempo' : 'Changing tempo')) + ` · ${pct(r.tempo.confidence)}% sure`;
            const keyNote = `${r.key.camelot ? 'Camelot ' + r.key.camelot : ''}${r.key.relative ? ' · or ' + r.key.relative : ''}`;
            const lufs = r.loudness && isFinite(r.loudness.lufs) ? r.loudness.lufs : null;
            const loudWord = lufs === null ? '' : lufs > -9 ? 'Very loud master' : lufs > -13 ? 'Streaming-loud master' : lufs > -18 ? 'Moderate level' : 'Quiet / dynamic';
            const dec = (AutoDirector.last && AutoDirector.last.decisions) || [];
            const counts = {};
            (r.sections || []).forEach(s => { counts[s.type] = (counts[s.type] || 0) + 1; });
            const legend = Object.keys(counts).map(type => {
                const m = SECTION_META[type] || SECTION_META.main;
                return `<span class="ai-legend-item"><i style="background:${m.color}"></i>${esc(m.label)}${counts[type] > 1 ? ' ×' + counts[type] : ''}</span>`;
            }).join('');

            body.innerHTML = `
                <div class="ai-stats">
                    <div class="ai-stat"><span class="ai-stat-k">Genre</span><strong>${esc(r.genre.label)}</strong><small>${pct(r.genre.confidence)}% match</small></div>
                    <div class="ai-stat"><span class="ai-stat-k">Tempo</span><strong>${bpm ? bpm + ' BPM' : '—'}</strong><small>${esc(tempoNote)}</small></div>
                    <div class="ai-stat"><span class="ai-stat-k">Key</span><strong>${esc(r.key.name)}</strong><small>${esc(keyNote)}</small></div>
                    <div class="ai-stat"><span class="ai-stat-k">Loudness</span><strong>${lufs === null ? '—' : lufs.toFixed(1) + ' LUFS'}</strong><small>${esc(loudWord)}${r.loudness && isFinite(r.loudness.lra) ? ' · range ' + r.loudness.lra.toFixed(1) + ' LU' : ''}</small></div>
                    <div class="ai-stat"><span class="ai-stat-k">Mood</span><strong>${esc(r.mood.emoji || '')} ${esc(r.mood.label)}</strong><small>Energy ${pct(r.mood.arousal)}% · Brightness ${pct(r.mood.valence)}%</small></div>
                </div>

                <section class="ai-block">
                    <div class="ai-block-head"><h3>Song structure</h3><span>${(r.sections || []).length} sections · ${APP_STATE.predDrops.length} drop${APP_STATE.predDrops.length === 1 ? '' : 's'} · click to jump</span></div>
                    <canvas id="ai-timeline" class="ai-timeline" height="120" aria-label="Song structure timeline. Click to jump to a moment."></canvas>
                    <div class="ai-legend">${legend}</div>
                </section>

                <div class="ai-two-col">
                    <section class="ai-block">
                        <div class="ai-block-head"><h3>Genre match</h3></div>
                        <div class="ai-genres">${genres.map(([id, p]) => `
                            <div class="ai-genre-row"><span>${esc((r.genre.labels && r.genre.labels[id]) || id)}</span><div class="ai-bar"><i style="width:${Math.max(2, pct(p))}%"></i></div><b>${pct(p)}%</b></div>`).join('')}
                        </div>
                    </section>
                    <section class="ai-block">
                        <div class="ai-block-head"><h3>Mood map</h3></div>
                        <div class="ai-mood-map" role="img" aria-label="Mood: ${esc(r.mood.label)}">
                            <span class="ai-mood-ax ax-top">Energetic</span><span class="ai-mood-ax ax-bottom">Calm</span>
                            <span class="ai-mood-ax ax-left">Dark</span><span class="ai-mood-ax ax-right">Bright</span>
                            <i class="ai-mood-dot" style="left:${pct(r.mood.valence)}%;top:${100 - pct(r.mood.arousal)}%"></i>
                        </div>
                    </section>
                </div>

                <section class="ai-block">
                    <div class="ai-block-head"><h3>What the AI set up for you</h3><span>${AutoDirector.last ? (AutoDirector.last.locked ? 'Your look kept · timing tuned' : 'Look + every setting chosen') : 'Auto-Director is off'}</span></div>
                    ${dec.length ? `<ul class="ai-decisions">${dec.map(d => `<li><span class="ai-dec-icon" aria-hidden="true">${esc(d.icon)}</span><div><b>${esc(d.label)}</b> <code>${esc(d.value)}</code><p>${esc(d.why)}</p></div></li>`).join('')}</ul>` : '<p class="ai-empty">Turn on the AI Auto-Director to let it choose the look and tune every setting for this song.</p>'}
                </section>

                <div class="ai-actions">
                    <button type="button" class="btn-studio-primary ai-btn" id="ai-redirect">🎬 Re-direct everything with AI</button>
                    <button type="button" class="ai-btn ai-btn-ghost" id="ai-keep-look">🔒 Keep my look, just sync</button>
                    <label class="ai-live-toggle"><input type="checkbox" id="ai-live-toggle" ${CONFIG.aiLiveDirection !== false ? 'checked' : ''}> Live section direction</label>
                </div>
                <p class="ai-foot">Analyzed in ${(r.ms / 1000).toFixed(1)} s on your device · nothing is uploaded · ${r.tempo.beats ? r.tempo.beats.length : 0} beats and ${r.tempo.downbeats ? r.tempo.downbeats.length : 0} bars mapped${r.key.tuningCents ? ` · tuning ${r.key.tuningCents > 0 ? '+' : ''}${Math.round(r.key.tuningCents)} cents` : ''}</p>
            `;

            const cv = document.getElementById('ai-timeline');
            if (cv) {
                cv.addEventListener('click', (e) => {
                    const rect = cv.getBoundingClientRect();
                    const t = ((e.clientX - rect.left) / rect.width) * (r.duration || 0);
                    if (audio && audio.audioElement && isFinite(t)) {
                        audio.audioElement.currentTime = Math.max(0, t);
                        if (audio.audioElement.paused) audio.togglePlay();
                    }
                });
                this._reportTl = null;
                this._drawReportTimeline();
            }
            const redirect = document.getElementById('ai-redirect');
            if (redirect) redirect.onclick = () => {
                APP_STATE.userLockedLook = false;
                APP_STATE.userLockedStyle = false;
                if (!CONFIG.autoStyleMatch) { CONFIG.autoStyleMatch = true; const el = document.getElementById('set-auto-style'); if (el) el.checked = true; }
                const res = AutoDirector.direct(r, { lookLocked: false });
                this.renderSongReport();
                this.showToast(`🎬 AI re-directed: ${res && res.template ? (TRENDING_TEMPLATES.find(t => t.id === res.template) || {}).name || '' : ''}`, 'success');
            };
            const keep = document.getElementById('ai-keep-look');
            if (keep) keep.onclick = () => {
                APP_STATE.userLockedLook = true;
                AutoDirector.direct(r, { lookLocked: true });
                this.renderSongReport();
                this.showToast('🔒 Look kept, timing & reactivity re-synced to this song', 'success');
            };
            const live = document.getElementById('ai-live-toggle');
            if (live) live.onchange = () => {
                CONFIG.aiLiveDirection = live.checked;
                const el = document.getElementById('set-ai-live');
                if (el) el.checked = live.checked;
                persistConfig();
            };
        },

        _drawReportTimeline() {
            const cv = document.getElementById('ai-timeline');
            const r = APP_STATE.songAI;
            if (!cv || !r || !(r.duration > 0)) return;
            const dpr = Math.min(2, window.devicePixelRatio || 1);
            const cssW = cv.clientWidth || 600, cssH = cv.clientHeight || 120;
            const W = Math.round(cssW * dpr), H = Math.round(cssH * dpr);
            if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; this._reportTl = null; }
            const ctx = cv.getContext('2d');
            const dur = r.duration;
            const x = (t) => (t / dur) * W;
            // Static layer cached in an offscreen canvas, playhead drawn per frame
            if (!this._reportTl) {
                const off = document.createElement('canvas');
                off.width = W; off.height = H;
                const o = off.getContext('2d');
                const top = 18 * dpr, bandH = H - top - 4 * dpr;
                (r.sections || []).forEach((s) => {
                    const m = SECTION_META[s.type] || SECTION_META.main;
                    o.globalAlpha = 0.22;
                    o.fillStyle = m.color;
                    o.fillRect(x(s.start), top, Math.max(1, x(s.end) - x(s.start)), bandH);
                    o.globalAlpha = 1;
                    o.fillRect(x(s.start), top, Math.max(1, x(s.end) - x(s.start) - 1 * dpr), 3 * dpr);
                    const w = x(s.end) - x(s.start);
                    if (w > 46 * dpr) {
                        o.fillStyle = 'rgba(255,255,255,0.78)';
                        o.font = `600 ${10 * dpr}px Inter, system-ui, sans-serif`;
                        o.fillText(m.label, x(s.start) + 5 * dpr, top + 15 * dpr);
                    }
                });
                const eRaw = (r.timeline && r.timeline.energy) || [];
                const e = eRaw.map((_, i) => { let sum = 0, n = 0; for (let k = Math.max(0, i - 2); k <= Math.min(eRaw.length - 1, i + 2); k++) { sum += eRaw[k]; n++; } return sum / n; });
                const step = (r.timeline && r.timeline.step) || 0.25;
                if (e.length) {
                    let mx = 0; for (const v of e) if (v > mx) mx = v;
                    const grad = o.createLinearGradient(0, top, 0, H);
                    grad.addColorStop(0, 'rgba(168,85,247,0.55)');
                    grad.addColorStop(1, 'rgba(56,189,248,0.04)');
                    o.beginPath();
                    o.moveTo(0, H);
                    e.forEach((v, i) => o.lineTo(x(i * step), H - 4 * dpr - (v / (mx || 1)) * (bandH - 20 * dpr)));
                    o.lineTo(x(e.length * step), H);
                    o.closePath();
                    o.fillStyle = grad;
                    o.fill();
                    o.beginPath();
                    e.forEach((v, i) => { const yy = H - 4 * dpr - (v / (mx || 1)) * (bandH - 20 * dpr); if (i) o.lineTo(x(i * step), yy); else o.moveTo(0, yy); });
                    o.strokeStyle = 'rgba(233,213,255,0.9)';
                    o.lineWidth = 1.4 * dpr;
                    o.stroke();
                }
                (APP_STATE.predDrops || []).forEach((d) => {
                    o.fillStyle = '#f43f5e';
                    o.fillRect(x(d) - 1 * dpr, top, 2 * dpr, bandH);
                    o.beginPath();
                    o.moveTo(x(d) - 5 * dpr, 2 * dpr); o.lineTo(x(d) + 5 * dpr, 2 * dpr); o.lineTo(x(d), 12 * dpr); o.closePath();
                    o.fill();
                });
                this._reportTl = off;
            }
            ctx.clearRect(0, 0, W, H);
            ctx.drawImage(this._reportTl, 0, 0);
            const t = audio && audio.getCurrentTime ? audio.getCurrentTime() : 0;
            if (t > 0) {
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(x(t) - 1 * dpr, 0, 2 * dpr, H);
            }
        },

        isAnyModalOpen() {
            const docked = document.body.classList.contains('wf-editor');
            return [
                docked ? null : this.els.settingsModal,
                this.els.exportModal,
                this.els.shareModal,
                this.els.modeSelectorModal,
                this.els.templatesModal,
                this.els.shortcutsModal,
                document.getElementById('ai-report-modal'),
                document.getElementById('thumb-modal'),
                document.getElementById('whatsnew-modal')
            ].some(m => m && m.classList.contains('open'));
        },

        syncRangeTrack(input) {
            if (!input) return;
            const min = parseFloat(input.min || '0');
            const max = parseFloat(input.max || '100');
            const val = parseFloat(input.value || '0');
            const pct = max > min ? ((val - min) / (max - min)) * 100 : 0;
            input.style.setProperty('--pct', Math.max(0, Math.min(100, pct)) + '%');
        },

        syncAllRangeTracks() {
            document.querySelectorAll('input[type="range"]').forEach(inp => this.syncRangeTrack(inp));
        },

        syncDependentSettings() {
            const setDisabled = (rowId, disabled) => {
                const row = document.getElementById(rowId);
                if (!row) return;
                row.classList.toggle('is-disabled', disabled);
                row.querySelectorAll('input, select').forEach(el => { el.disabled = disabled; });
            };
            setDisabled('row-phonk-intro-dur', !CONFIG.phonkIntroEnabled);
            setDisabled('row-handheld-int', CONFIG.handheldCam === false);
            setDisabled('row-cta-text', !CONFIG.ctaEnabled);
            setDisabled('row-hue-speed', !CONFIG.hueCycle);
            setDisabled('row-beat-thresh', !CONFIG.beatEnabled);
            setDisabled('row-pred-intensity', !CONFIG.predictiveEnabled);
        },

        syncWizardBar() {
            const wizardBar = document.getElementById('template-wizard-bar');
            const wizardName = document.getElementById('wizard-template-name');
            if (!wizardBar) return;
            const tpl = findLook(APP_STATE.activeTemplateId);
            if (wizardName) wizardName.textContent = tpl ? tpl.name : 'My own look';
            const params = new URLSearchParams(window.location.search);
            if (params.has('mode') && !params.has('template') && APP_STATE.mode !== 12) {
                wizardBar.classList.add('hidden');
            }
        },

        setZenMode(enabled) {
            APP_STATE.isZenMode = Boolean(enabled);
            if (this.els.uiLayer) {
                this.els.uiLayer.classList.toggle('ui-hidden', APP_STATE.isZenMode);
                if (!APP_STATE.isZenMode) this.els.uiLayer.style.opacity = '1';
            }
            if (this.els.exitZenBtn) {
                this.els.exitZenBtn.classList.toggle('hidden', !APP_STATE.isZenMode);
            }
            if (APP_STATE.isZenMode) {
                const onboard = document.getElementById('studio-onboarding');
                if (onboard) onboard.classList.add('hidden-card');
                this.showToast('👁 Zen Mode active — press H or tap Show Controls', 'info');
            }
        },

        setPlaybackSpeed(speed) {
            if (APP_STATE.playbackSpeed !== speed) History.note();
            APP_STATE.playbackSpeed = speed;
            audio.updateSettings();
            const btn = document.getElementById('btn-speed');
            if (btn) {
                // 1 → "1.0×", 0.85 → "0.85×", 1.25 → "1.25×", 0.75 → "0.75×" (v12.8.3: was "1.×")
                btn.textContent = (speed === 1 ? '1.0' : String(Math.round(speed * 100) / 100)) + '×';
                btn.classList.toggle('modified', speed !== 1);
            }
            const sel = document.getElementById('set-playback-speed');
            if (sel) sel.value = String(speed);
        },

        syncMuteUI() {
            const muteBtn = document.getElementById('btn-mute');
            const onIcon = document.getElementById('icon-vol-on');
            const offIcon = document.getElementById('icon-vol-off');
            if (muteBtn) {
                muteBtn.classList.toggle('muted', APP_STATE.isMuted);
                muteBtn.setAttribute('aria-pressed', APP_STATE.isMuted ? 'true' : 'false');
            }
            if (onIcon) onIcon.classList.toggle('hidden', APP_STATE.isMuted);
            if (offIcon) offIcon.classList.toggle('hidden', !APP_STATE.isMuted);
        },

        syncEqPresetButtons() {
            const cur = `${CONFIG.eqBass},${CONFIG.eqMid},${CONFIG.eqTreble}`;
            document.querySelectorAll('.eq-preset-btn').forEach(btn => {
                btn.classList.toggle('active-eq', btn.dataset.eq === cur);
            });
        },

        buildTemplatesGrid() {
            const grid = document.getElementById('templates-grid');
            if (!grid) return;
            grid.innerHTML = '';

            TRENDING_TEMPLATES.forEach((tpl) => {
                const isActive = APP_STATE.activeTemplateId === tpl.id;
                const card = document.createElement('div');
                card.className = 'template-card' + (isActive ? ' active' : '');
                card.dataset.templateId = tpl.id;
                card.dataset.genre = tpl.genre || 'all';
                card.setAttribute('role', 'button');
                card.setAttribute('tabindex', '0');
                card.innerHTML = `
                    <div class="tpl-preview" style="--tpl-color: ${tpl.color};">
                        ${tpl.id === 'brazilian-funk'
                            ? '<div class="tpl-vis-tunnel"></div>'
                            : tpl.id === 'drift-phonk-crimson'
                            ? '<div class="tpl-vis-synth"><div class="tpl-vis-sun"></div><div class="tpl-vis-grid"></div></div>'
                            : tpl.id === 'ultra-slowed-ice'
                            ? '<div class="tpl-vis-shock"></div>'
                            : tpl.id === 'golden-royalty'
                            ? '<div class="tpl-vis-gold">👑</div>'
                            : tpl.id === 'youtube-type-beat' || tpl.id === 'lofi-chill-wave'
                            ? '<div class="tpl-vis-bars"><span style="height:36%"></span><span style="height:72%"></span><span style="height:100%"></span><span style="height:64%"></span><span style="height:88%"></span><span style="height:48%"></span><span style="height:78%"></span></div>'
                            : tpl.id === 'ambient-constellation'
                            ? '<div class="tpl-vis-shock"></div>'
                            : '<div class="tpl-ring-demo"></div>'}
                        <span class="tpl-badge">${tpl.tag}</span>
                    </div>
                    <div class="tpl-body">
                        <h3>${tpl.name}</h3>
                        <span class="tpl-font-tag">${tpl.fontLabel || ''}</span>
                        <p>${tpl.desc}</p>
                        <button type="button" class="tpl-use-btn" data-use-template="${tpl.id}">${isActive ? '✓ Active Template' : '✨ Use This Template'}</button>
                    </div>
                `;
                const activate = () => this.applyTemplate(tpl.id);
                card.onclick = activate;
                card.onkeydown = (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        activate();
                    }
                };
                grid.appendChild(card);
            });
        },

        // Everything on screen that shows a setting
        syncAll() {
            if (audio) audio.updateSettings();
            this.applyConfigToUI();
            this.updateModeDisplay();
            this.updateModeCards();
            this.updateSliderLabels();
            this.syncDependentSettings();
            this.syncEqPresetButtons();
            this.syncAllRangeTracks();
            this.syncWizardBar();
            this.syncStylePills();
            document.querySelectorAll('.template-card').forEach((c) => c.classList.toggle('active', c.dataset.templateId === APP_STATE.activeTemplateId));
            if (window.__wfPro && window.__wfPro.onConfigApplied) window.__wfPro.onConfigApplied();
        },

        applyTemplate(templateId, opts) {
            const tpl = findLook(templateId);
            if (!tpl) return;
            const o = opts || {};
            APP_STATE.userLockedLook = true; // the user chose this look: the AI keeps it and only tunes timing
            putLook(tpl, o);
            if (!APP_STATE.touched.has('speed')) this.setPlaybackSpeed(tpl.speed || 1);
            this.syncAll();
            persistConfig();

            if (this.els.templatesModal && !o.keepOpen) this.els.templatesModal.classList.remove('open');
            const wizardBar = document.getElementById('template-wizard-bar');
            if (wizardBar) wizardBar.classList.remove('hidden');
            const onboard = document.getElementById('studio-onboarding');
            if (onboard) onboard.classList.add('hidden-card');

            if (!audio.hasAudio()) {
                this.loadDemoTrack();
            } else if (APP_STATE.mode === 12 && CONFIG.phonkIntroEnabled && !o.keepOpen) {
                audio.audioElement.currentTime = 0;
                if (audio.audioElement.paused) audio.togglePlay();
            }
            if (!o.quiet) this.showToast(`Applied "${tpl.name}"`, 'success');
        },

        applyMusicStyle(styleId, fromAuto = false) {
            const st = MUSIC_STYLES.find(s => s.id === styleId);
            const tpl = st && findLook(st.templateId);
            if (!tpl) return;
            if (!fromAuto) { APP_STATE.userLockedStyle = true; APP_STATE.userLockedLook = true; }
            putLook(tpl, { keepAspect: fromAuto });
            if (!APP_STATE.touched.has('speed')) this.setPlaybackSpeed(tpl.speed || 1);
            this.syncAll();
            persistConfig();
            if (!fromAuto) {
                this.showToast(`Music Style: ${st.label} (${tpl.name})`, 'success');
            }
        },

        applyDetectedStyle(styleId) {
            this.applyMusicStyle(styleId, true);
        },

        syncStylePills() {
            const activeTpl = TRENDING_TEMPLATES.find(t => t.id === APP_STATE.activeTemplateId);
            const activeStyle = MUSIC_STYLES.find(s => s.templateId === (activeTpl ? activeTpl.id : ''));
            document.querySelectorAll('.style-pill').forEach(btn => {
                btn.classList.toggle('active', Boolean(activeStyle && btn.dataset.style === activeStyle.id));
            });
        },

        buildModeGrid() {
            const grid = document.getElementById('mode-grid');
            if (!grid) return;
            grid.innerHTML = '';
            const order = [7, 13, 4, 5, 2, 6, 12, 14, 8, 10, 9, 11, 0, 1, 3].filter(k => VIS_MODS[k]);

            order.forEach(key => {
                const mod = VIS_MODS[key];
                const card = document.createElement('div');
                card.className = 'mode-card' + (mod.newBadge ? ' new-badge' : '');
                card.dataset.mode = key;
                card.dataset.cat = MODE_CATEGORIES[key] || 'classic';
                card.setAttribute('role', 'button');
                card.setAttribute('tabindex', '0');
                const icon = document.createElement('span');
                icon.className = 'mode-card-icon';
                icon.textContent = mod.icon;
                const name = document.createElement('span');
                name.className = 'mode-card-name';
                name.textContent = mod.name;
                const desc = document.createElement('span');
                desc.className = 'mode-card-desc';
                desc.textContent = mod.desc;
                card.appendChild(icon);
                card.appendChild(name);
                card.appendChild(desc);

                const selectMode = () => {
                    APP_STATE.userLockedLook = true;
                    setMode(parseInt(key, 10));
                    this.showToast(mod.icon + ' ' + mod.name, 'info');
                    setTimeout(() => this.closeModeSelector(), 180);
                };
                card.onclick = selectMode;
                card.onkeydown = (e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        selectMode();
                    }
                };
                grid.appendChild(card);
            });
            // v12.10.1: the counts come from the mode list (they said 12 and 13 while there were 15 modes)
            const allPill = document.querySelector('.mode-filter-pill[data-cat="all"]');
            if (allPill) allPill.textContent = `All (${order.length})`;
            const eyebrow = document.querySelector('#mode-selector-modal .modal-eyebrow');
            if (eyebrow) eyebrow.textContent = `${order.length} EMOTION & PRO VISUAL ENGINES`;

            const qStrip = document.getElementById('quick-mode-strip');
            if (qStrip) {
                qStrip.innerHTML = '';
                order.forEach(key => {
                    const mod = VIS_MODS[key];
                    const pill = document.createElement('button');
                    pill.type = 'button';
                    pill.className = 'qmode-pill';
                    pill.dataset.mode = key;
                    pill.textContent = mod.icon + ' ' + mod.name;
                    pill.onclick = () => {
                        APP_STATE.userLockedLook = true;
                        setMode(parseInt(key, 10));
                        this.showToast(mod.icon + ' ' + mod.name, 'info');
                    };
                    qStrip.appendChild(pill);
                });
            }
        },

        buildExportModeOptions() {
            const select = document.getElementById('export-mode');
            if (!select) return;
            select.innerHTML = '';
            const current = document.createElement('option');
            current.value = 'current';
            current.textContent = 'Current Active Mode';
            select.appendChild(current);
            Object.keys(VIS_MODS).sort((a, b) => parseInt(a, 10) - parseInt(b, 10)).forEach(key => {
                const mod = VIS_MODS[key];
                const opt = document.createElement('option');
                opt.value = key;
                opt.textContent = mod.name + (mod.newBadge ? ' (NEW)' : '');
                select.appendChild(opt);
            });
        },

        bindEvents() {
            document.getElementById('btn-upload').onclick = () => this.els.fileInput.click();
            document.getElementById('btn-demo').onclick = () => this.loadDemoTrack();
            document.getElementById('btn-random').onclick = () => this.randomizeVisual();

            const openTemplates = () => {
                if (this.els.templatesModal) this.els.templatesModal.classList.add('open');
            };
            const closeTemplates = () => {
                if (this.els.templatesModal) this.els.templatesModal.classList.remove('open');
            };
            ['btn-templates', 'dock-btn-templates', 'onboard-templates-btn'].forEach(id => {
                const el = document.getElementById(id);
                if (el) el.onclick = openTemplates;
            });
            const closeTplBtn = document.getElementById('btn-close-templates');
            if (closeTplBtn) closeTplBtn.onclick = closeTemplates;
            if (this.els.templatesModal) {
                this.els.templatesModal.onclick = (e) => {
                    if (e.target === this.els.templatesModal) closeTemplates();
                };
            }

            // Quick Music Style Selector Pills (Onboarding + Settings)
            document.querySelectorAll('.style-pill').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.applyMusicStyle(btn.dataset.style, false);
                });
            });
            this.syncStylePills();

            // Template Genre Filter Pills
            document.querySelectorAll('.tpl-filter-pill').forEach(btn => {
                btn.addEventListener('click', () => {
                    const genre = btn.dataset.genre;
                    document.querySelectorAll('.tpl-filter-pill').forEach(b => b.classList.toggle('active', b === btn));
                    document.querySelectorAll('.template-card').forEach(c => {
                        c.classList.toggle('hidden', genre !== 'all' && c.dataset.genre !== genre);
                    });
                });
            });

            // Mode Category Filter Pills
            document.querySelectorAll('.mode-filter-pill').forEach(btn => {
                btn.addEventListener('click', () => {
                    const cat = btn.dataset.cat;
                    document.querySelectorAll('.mode-filter-pill').forEach(b => b.classList.toggle('active', b === btn));
                    document.querySelectorAll('.mode-card').forEach(c => {
                        c.classList.toggle('filtered-out', cat !== 'all' && c.dataset.cat !== cat);
                    });
                });
            });

            // Switch to Phonk Mode button inside Settings Tab 1 notice
            const switchPhonkBtn = document.getElementById('btn-switch-phonk-mode');
            if (switchPhonkBtn) {
                switchPhonkBtn.onclick = () => {
                    setMode(12);
                    this.showToast('😈 Switched to Hardtekk Phonk mode', 'success');
                };
            }

            // Zen Mode controls
            const zenBtn = document.getElementById('btn-zen');
            if (zenBtn) zenBtn.onclick = () => this.setZenMode(!APP_STATE.isZenMode);
            if (this.els.exitZenBtn) this.els.exitZenBtn.onclick = () => this.setZenMode(false);

            // Loop toggle
            const loopBtn = document.getElementById('btn-loop');
            if (loopBtn) {
                loopBtn.onclick = () => {
                    APP_STATE.isLooping = !APP_STATE.isLooping;
                    audio.updateSettings();
                    loopBtn.classList.toggle('active', APP_STATE.isLooping);
                    loopBtn.setAttribute('aria-pressed', APP_STATE.isLooping ? 'true' : 'false');
                    this.showToast(APP_STATE.isLooping ? '🔁 Loop enabled' : 'Loop disabled', 'info');
                };
            }

            // Playback Speed cycle button
            const speedBtn = document.getElementById('btn-speed');
            if (speedBtn) {
                speedBtn.onclick = () => {
                    const idx = SPEED_STEPS.indexOf(APP_STATE.playbackSpeed);
                    const next = SPEED_STEPS[(idx + 1) % SPEED_STEPS.length];
                    APP_STATE.touched.add('speed');
                    this.setPlaybackSpeed(next);
                    const label = next < 1 ? 'Slowed' : (next > 1 ? 'Sped Up' : 'Normal');
                    this.showToast(`⚡ Speed: ${next}× (${label})`, 'info');
                };
            }

            // Mute button
            const muteBtn = document.getElementById('btn-mute');
            if (muteBtn) {
                muteBtn.onclick = () => {
                    APP_STATE.isMuted = !APP_STATE.isMuted;
                    audio.updateSettings();
                    this.syncMuteUI();
                    this.showToast(APP_STATE.isMuted ? '🔇 Audio muted' : '🔊 Audio unmuted', 'info');
                };
            }

            // 3-Step Guided Wizard Bar buttons
            const wizMusic = document.getElementById('wiz-btn-music');
            if (wizMusic) wizMusic.onclick = () => this.els.fileInput.click();
            const wizBg = document.getElementById('wiz-btn-bg');
            if (wizBg) wizBg.onclick = () => document.getElementById('logo-bg-input').click();
            const wizLogo = document.getElementById('wiz-btn-logo');
            if (wizLogo) wizLogo.onclick = () => document.getElementById('logo-img-input').click();
            const wizExport = document.getElementById('wiz-btn-export');
            if (wizExport) wizExport.onclick = () => Exporter.showModal();
            const wizClose = document.getElementById('wiz-btn-close');
            if (wizClose) {
                wizClose.onclick = () => {
                    const bar = document.getElementById('template-wizard-bar');
                    if (bar) bar.classList.add('hidden');
                };
            }

            // Resilient delegated + direct click handling for Welcome Card & Template Cards
            document.addEventListener('click', (e) => {
                const closeBtn = e.target.closest('#onboard-close-btn');
                if (closeBtn) {
                    e.preventDefault();
                    const card = document.getElementById('studio-onboarding');
                    if (card) card.classList.add('hidden-card');
                    return;
                }
                const upBtn = e.target.closest('#onboard-upload-btn');
                if (upBtn) {
                    e.preventDefault();
                    const fi = document.getElementById('file-input');
                    if (fi) fi.click();
                    return;
                }
                const demoBtn = e.target.closest('#onboard-demo-btn');
                if (demoBtn) {
                    e.preventDefault();
                    this.loadDemoTrack();
                    return;
                }
            });

            this.els.fileInput.onchange = (e) => {
                this.handleFile(e.target.files[0]);
                e.target.value = '';
            };
            this.els.playBtn.onclick = () => audio.togglePlay();
            document.getElementById('btn-stop').onclick = () => audio.stop();
            document.getElementById('btn-mic').onclick = () => audio.enableMic();

            document.getElementById('btn-mode').onclick = () => this.openModeSelector();
            const topModePill = document.getElementById('top-mode-pill');
            if (topModePill) topModePill.onclick = () => this.openModeSelector();

            document.querySelectorAll('.settings-tab').forEach((tabBtn) => {
                tabBtn.addEventListener('click', () => {
                    const targetId = tabBtn.getAttribute('data-tab');
                    document.querySelectorAll('.settings-tab').forEach(b => {
                        b.classList.toggle('active', b === tabBtn);
                        b.setAttribute('aria-selected', b === tabBtn ? 'true' : 'false');
                    });
                    document.querySelectorAll('.settings-pane').forEach(pane => {
                        pane.classList.toggle('active', pane.id === targetId);
                    });
                });
            });

            document.getElementById('btn-close-mode-selector').onclick = () => this.closeModeSelector();
            this.els.modeSelectorModal.onclick = (e) => {
                if (e.target.id === 'mode-selector-modal') this.closeModeSelector();
            };

            // Smooth Seek Bar Scrubbing + Hover Time Tooltip
            const formatSeekTime = (s) => {
                if (!s || isNaN(s)) return '0:00';
                const m = Math.floor(s / 60);
                const sec = Math.floor(s % 60);
                return `${m}:${sec < 10 ? '0' : ''}${sec}`;
            };
            this.els.seek.addEventListener('pointerdown', () => { APP_STATE.isSeeking = true; });
            const endSeek = () => {
                if (!APP_STATE.isSeeking) return;
                APP_STATE.isSeeking = false;
                if (audio.audioElement.duration) {
                    audio.audioElement.currentTime = (parseFloat(this.els.seek.value) / 100) * audio.audioElement.duration;
                }
            };
            window.addEventListener('pointerup', endSeek);
            window.addEventListener('pointercancel', endSeek);   // e.g. a call or a system gesture interrupts the drag
            this.els.seek.oninput = (e) => {
                this.syncRangeTrack(e.target);
                if (audio.audioElement.duration) {
                    const targetTime = (parseFloat(e.target.value) / 100) * audio.audioElement.duration;
                    document.getElementById('time-current').textContent = formatSeekTime(targetTime);
                    if (!APP_STATE.isSeeking) {
                        audio.audioElement.currentTime = targetTime;
                    }
                }
            };
            this.els.seek.addEventListener('pointermove', (e) => {
                if (!this.els.seekTooltip || !audio.audioElement.duration) return;
                const rect = this.els.seek.getBoundingClientRect();
                const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / Math.max(1, rect.width)));
                this.els.seekTooltip.textContent = formatSeekTime(ratio * audio.audioElement.duration);
                this.els.seekTooltip.style.left = (ratio * 100) + '%';
                this.els.seekTooltip.classList.add('visible');
            });
            this.els.seek.addEventListener('pointerleave', () => {
                if (this.els.seekTooltip) this.els.seekTooltip.classList.remove('visible');
            });

            const volSlider = document.getElementById('vol-slider');
            if (volSlider) {
                volSlider.oninput = (e) => {
                    APP_STATE.isMuted = parseFloat(e.target.value) === 0;
                    this.syncMuteUI();
                    this.syncRangeTrack(e.target);
                    audio.updateSettings();
                };
            }

            document.getElementById('btn-settings').onclick = () => this.toggleSettings(true);
            document.getElementById('btn-close-settings').onclick = () => this.toggleSettings(false);

            // Fullscreen with icon sync & iOS Safari Zen Mode fallback
            const fsBtn = document.getElementById('btn-fullscreen');
            const syncFsIcon = () => {
                const isFs = Boolean(document.fullscreenElement);
                const enterIcon = document.getElementById('icon-fs-enter');
                const exitIcon = document.getElementById('icon-fs-exit');
                if (enterIcon) enterIcon.classList.toggle('hidden', isFs);
                if (exitIcon) exitIcon.classList.toggle('hidden', !isFs);
            };
            document.addEventListener('fullscreenchange', syncFsIcon);
            if (fsBtn) {
                fsBtn.onclick = () => {
                    if (!document.documentElement.requestFullscreen) {
                        this.setZenMode(!APP_STATE.isZenMode);
                        return;
                    }
                    if (!document.fullscreenElement) {
                        document.documentElement.requestFullscreen().catch(() => this.setZenMode(!APP_STATE.isZenMode));
                    } else {
                        document.exitFullscreen().catch(() => {});
                    }
                };
            }

            document.getElementById('btn-shortcuts').onclick = () => {
                this.els.shortcutsModal.classList.add('open');
            };
            document.getElementById('btn-close-shortcuts').onclick = () => {
                this.els.shortcutsModal.classList.remove('open');
            };
            this.els.shortcutsModal.onclick = (e) => {
                if (e.target === this.els.shortcutsModal) {
                    this.els.shortcutsModal.classList.remove('open');
                }
            };

            // Smart UI Auto-Hide (never hides while hovering controls, when any modal is open, or in onboarding)
            document.querySelectorAll('.top-bar, .template-wizard-bar, .control-bar').forEach(el => {
                el.addEventListener('pointerenter', () => { this._isHoveringUI = true; });
                el.addEventListener('pointerleave', () => { this._isHoveringUI = false; });
            });

            let hideTimeout;
            const revealUI = () => {
                if (APP_STATE.isZenMode) return;
                this.els.uiLayer.style.opacity = '1';
                clearTimeout(hideTimeout);
            };
            document.addEventListener('pointermove', (e) => {
                if (e.pointerType === 'touch' || APP_STATE.isZenMode) return;
                revealUI();
                hideTimeout = setTimeout(() => {
                    const onboard = document.getElementById('studio-onboarding');
                    const onboardVisible = onboard && !onboard.classList.contains('hidden-card');
                    if (APP_STATE.isPlaying && !this._isHoveringUI && !this.isAnyModalOpen() && !APP_STATE.isRecording && !onboardVisible && !document.body.classList.contains('wf-editor')) {
                        this.els.uiLayer.style.opacity = '0';
                    }
                }, 3800);
            });
            document.addEventListener('pointerdown', revealUI);
            document.addEventListener('touchstart', revealUI, { passive: true });

            this.els.settingsModal.onclick = (e) => {
                if (e.target === this.els.settingsModal) this.toggleSettings(false);
            };

            this.els.exportModal.onclick = (e) => {
                if (e.target === this.els.exportModal) {
                    Exporter.hideModal();
                }
            };

            this.setupShare();
        },

        getShareablePresetUrl() {
            if (this._shortShareUrl) return this._shortShareUrl;
            const base = 'https://waveforgestudio.in/visualizer.html';
            try {
                const payload = { ...CONFIG, mode: APP_STATE.mode, playbackSpeed: APP_STATE.playbackSpeed || 1 };
                const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(payload))))
                    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
                return `${base}#p=${b64}`;
            } catch (e) {
                return `${base}?mode=${APP_STATE.mode}&palette=${encodeURIComponent(CONFIG.palette)}`;
            }
        },

        setupShare() {
            const SHARE_TITLE = 'Check out my custom music visualizer preset on WaveForge Studio!';
            const embed = (str) => encodeURIComponent(str);
            const urlInput = document.getElementById('share-url-input');
            const nativeBtn = document.getElementById('btn-native-share');

            if (nativeBtn && navigator.share) {
                nativeBtn.classList.remove('hidden');
                nativeBtn.onclick = () => {
                    navigator.share({ title: SHARE_TITLE, url: this.getShareablePresetUrl() }).catch(() => {});
                };
            }

            const openShare = async () => {
                this._shortShareUrl = null;
                if (window.__wfPro && window.__wfPro.makeShortLink) {
                    try { this._shortShareUrl = await window.__wfPro.makeShortLink(); } catch (e) { this._shortShareUrl = null; }
                }
                const shareUrl = this.getShareablePresetUrl();
                if (urlInput) urlInput.value = shareUrl;
                const networks = {
                    x: `https://twitter.com/intent/tweet?text=${embed(SHARE_TITLE)}&url=${embed(shareUrl)}`,
                    reddit: `https://www.reddit.com/submit?url=${embed(shareUrl)}&title=${embed(SHARE_TITLE)}`,
                    facebook: `https://www.facebook.com/sharer/sharer.php?u=${embed(shareUrl)}`
                };
                document.querySelectorAll('#share-buttons [data-share-network]').forEach(a => {
                    a.href = networks[a.dataset.shareNetwork] || '#';
                });
                this.els.shareModal.classList.add('open');
            };

            const closeShare = () => {
                this.els.shareModal.classList.remove('open');
            };

            document.getElementById('btn-share').onclick = openShare;
            document.getElementById('btn-close-share').onclick = closeShare;
            this.els.shareModal.onclick = (e) => {
                if (e.target === this.els.shareModal) closeShare();
            };

            document.getElementById('btn-copy-link').onclick = () => {
                const shareUrl = this.getShareablePresetUrl();
                const done = () => this.showToast('🔗 Shareable preset link copied!', 'success');
                const fallbackCopy = () => {
                    try {
                        const ta = document.createElement('textarea');
                        ta.value = shareUrl;
                        ta.style.position = 'fixed';
                        ta.style.opacity = '0';
                        document.body.appendChild(ta);
                        ta.select();
                        document.execCommand('copy');
                        document.body.removeChild(ta);
                        done();
                    } catch (err) {
                        if (urlInput) { urlInput.focus(); urlInput.select(); }
                        this.showToast('Press Ctrl+C to copy the link above', 'info');
                    }
                };
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(shareUrl).then(done).catch(fallbackCopy);
                } else {
                    fallbackCopy();
                }
            };
        },

        setupDragDrop() {
            window.ondragover = (e) => {
                e.preventDefault();
                this.els.dropOverlay.style.display = 'flex';
            };
            window.ondragleave = (e) => {
                if (e.relatedTarget === null) {
                    this.els.dropOverlay.style.display = 'none';
                }
            };
            window.ondrop = (e) => {
                e.preventDefault();
                this.els.dropOverlay.style.display = 'none';
                if (e.dataTransfer.files.length) {
                    this.handleFile(e.dataTransfer.files[0]);
                }
            };
        },

        setupKeyboard() {
            document.addEventListener('keydown', (e) => {
                const tag = e.target.tagName;
                // Undo / redo everywhere except while typing (text fields have their own undo)
                if ((e.ctrlKey || e.metaKey) && !e.altKey && /^(KeyZ|KeyY)$/.test(e.code)) {
                    const typing = tag === 'TEXTAREA' || (tag === 'INPUT' && /^(text|number|search|)$/.test(e.target.type || ''));
                    if (typing || Exporter.busy()) return;
                    e.preventDefault();
                    if (e.code === 'KeyY' || e.shiftKey) History.redo(); else History.undo();
                    return;
                }
                if ((tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') && !(e.code === 'Escape' && this.isAnyModalOpen())) return;
                if (e.ctrlKey || e.metaKey || e.altKey) return;   // Ctrl+R, Ctrl+C, Ctrl+F… belong to the browser
                if (Exporter.busy()) return;                      // nothing may change while a video renders
                if (e.code !== 'Escape' && e.code !== 'KeyT' && e.code !== 'KeyM' && e.key !== '?' && this.isAnyModalOpen()) return;

                if (e.key === '?') {
                    e.preventDefault();
                    this.els.shortcutsModal.classList.toggle('open');
                    return;
                }

                switch (e.code) {
                    case 'Space':
                        if (tag === 'BUTTON' || tag === 'A' || (e.target.closest && e.target.closest('[role="button"]'))) return;
                        e.preventDefault();
                        audio.togglePlay();
                        break;
                    case 'KeyS':
                        audio.stop();
                        break;
                    case 'KeyM':
                        this.openModeSelector();
                        break;
                    case 'KeyT':
                        if (this.els.templatesModal) this.els.templatesModal.classList.toggle('open');
                        break;
                    case 'KeyF':
                        document.getElementById('btn-fullscreen').click();
                        break;
                    case 'KeyH':
                        this.setZenMode(!APP_STATE.isZenMode);
                        break;
                    case 'KeyL': {
                        const loopBtn = document.getElementById('btn-loop');
                        if (loopBtn) loopBtn.click();
                        break;
                    }
                    case 'KeyC':
                        document.getElementById('btn-screenshot').click();
                        break;
                    case 'KeyB':
                        CreatorTools.openThumbnail();
                        break;
                    case 'KeyR':
                        this.randomizeVisual();
                        break;
                    case 'ArrowRight':
                        audio.audioElement.currentTime = Math.min(
                            audio.audioElement.currentTime + 5,
                            audio.audioElement.duration || 0
                        );
                        break;
                    case 'ArrowLeft':
                        audio.audioElement.currentTime = Math.max(
                            audio.audioElement.currentTime - 5,
                            0
                        );
                        break;
                    case 'ArrowUp':
                    case 'ArrowDown': {
                        e.preventDefault();
                        const volEl = document.getElementById('vol-slider');
                        if (volEl) {
                            const delta = e.code === 'ArrowUp' ? 0.1 : -0.1;
                            const next = Math.max(0, Math.min(1, parseFloat(volEl.value) + delta));
                            volEl.value = next.toFixed(2);
                            APP_STATE.isMuted = next === 0;
                            this.syncMuteUI();
                            this.syncRangeTrack(volEl);
                            audio.updateSettings();
                        }
                        break;
                    }
                    case 'Escape':
                        if (APP_STATE.isZenMode) this.setZenMode(false);
                        this.toggleSettings(false);
                        if (!APP_STATE.isRecording) Exporter.hideModal();
                        this.closeModeSelector();
                        if (this.els.templatesModal) this.els.templatesModal.classList.remove('open');
                        this.els.shareModal.classList.remove('open');
                        CreatorTools.closeThumbnail();
                        this.els.shortcutsModal.classList.remove('open');
                        const onboard = document.getElementById('studio-onboarding');
                        if (onboard) onboard.classList.add('hidden-card');
                        break;
                }
            });
        },

        _loadCustomVideo(file) {
            if (!file) return;
            const url = URL.createObjectURL(file);
            const vid = document.createElement('video');
            vid.src = url;
            vid.muted = true;
            vid.loop = true;
            vid.playsInline = true;
            vid.crossOrigin = 'anonymous';
            vid.playbackRate = CONFIG.bgVideoSpeed || 1.0;
            vid.onerror = () => {
                URL.revokeObjectURL(url);
                this.showToast("This video can't be used: the file is damaged or in a format this browser doesn't support. Try an MP4 (H.264).", 'error');
            };
            vid.onloadeddata = () => {
                vid.onloadeddata = vid.onerror = null;
                this._dropBackground();
                APP_STATE.bgFile = file;
                APP_STATE.bgVideo = vid;
                APP_STATE.bgVideoUrl = url;
                vid.play().catch(() => {});
                document.getElementById('btn-upload-bg').classList.add('has-file');
                document.getElementById('bg-label').textContent = '🎬 ' + file.name.substring(0, 14);
                const wizBg = document.getElementById('wiz-btn-bg');
                if (wizBg) wizBg.classList.add('done-step');
                const clearRow = document.getElementById('clear-branding-row');
                if (clearRow) clearRow.classList.remove('hidden');
                this.showToast('🎬 Looping MP4 video background loaded!', 'success');
            };
        },

        // A new backdrop replaces the old one, whether it was a video or an image
        _dropBackground() {
            if (APP_STATE.bgVideo) { try { APP_STATE.bgVideo.pause(); } catch (e) {} }
            if (APP_STATE.bgVideoUrl) { try { URL.revokeObjectURL(APP_STATE.bgVideoUrl); } catch (e) {} }
            APP_STATE.bgVideo = null;
            APP_STATE.bgVideoUrl = null;
            APP_STATE.bgImg = null;
            APP_STATE.bgFile = null;
        },

        _extractDominantColor(img) {
            try {
                const c = document.createElement('canvas');
                c.width = 24; c.height = 24;
                const g = c.getContext('2d');
                g.drawImage(img, 0, 0, 24, 24);
                const d = g.getImageData(0, 0, 24, 24).data;
                let bestR = 99, bestG = 102, bestB = 241, bestScore = -1;
                for (let i = 0; i < d.length; i += 4) {
                    if (d[i + 3] < 180) continue;
                    const r = d[i], gr = d[i + 1], b = d[i + 2];
                    const max = Math.max(r, gr, b), min = Math.min(r, gr, b);
                    const sat = max > 0 ? (max - min) / max : 0;
                    const lum = (0.299 * r + 0.587 * gr + 0.114 * b) / 255;
                    if (lum < 0.18 || lum > 0.90) continue;
                    const score = sat * 1.4 + (1 - Math.abs(lum - 0.55));
                    if (score > bestScore) { bestScore = score; bestR = r; bestG = gr; bestB = b; }
                }
                const toHex = (n) => Math.round(n).toString(16).padStart(2, '0');
                return '#' + toHex(bestR) + toHex(bestG) + toHex(bestB);
            } catch (e) { return null; }
        },

        _loadCustomImage(file, targetType) {
            if (!file) return;
            if (targetType === 'bg' && (file.type.startsWith('video/') || /\.(mp4|webm|mov)$/i.test(file.name))) {
                this._loadCustomVideo(file);
                return;
            }
            const reader = new FileReader();
            reader.onload = (ev) => {
                const img = new Image();
                img.onload = () => {
                    if (targetType === 'logo') {
                        APP_STATE.logoFile = file;
                        APP_STATE.logoImg = img;
                        document.getElementById('btn-upload-logo').classList.add('has-file');
                        document.getElementById('logo-label').textContent = 'Logo: ' + file.name.substring(0, 14);
                        const wizLogo = document.getElementById('wiz-btn-logo');
                        if (wizLogo) wizLogo.classList.add('done-step');
                        this.showToast('⭕ Custom center logo loaded!', 'success');
                    } else {
                        this._dropBackground();
                        APP_STATE.bgFile = file;
                        APP_STATE.bgImg = img;
                        document.getElementById('btn-upload-bg').classList.add('has-file');
                        document.getElementById('bg-label').textContent = 'BG: ' + file.name.substring(0, 14);
                        const wizBg = document.getElementById('wiz-btn-bg');
                        if (wizBg) wizBg.classList.add('done-step');
                        this.showToast('🖼️ Custom background loaded!', 'success');
                    }
                    const clearRow = document.getElementById('clear-branding-row');
                    if (clearRow) clearRow.classList.remove('hidden');
                    if (CONFIG.autoColorFromArt && this._extractDominantColor) {
                        const hex = this._extractDominantColor(img);
                        if (hex) {
                            CONFIG.waveColor = hex;
                            const wc = document.getElementById('set-wave-color');
                            if (wc) wc.value = hex;
                            persistConfig();
                            this.showToast(`Matched accent color (${hex}) to cover art`, 'info');
                        }
                    }
                };
                img.onerror = () => this.showToast("This image can't be opened here. Try a PNG, JPG or WebP (iPhone HEIC photos need converting first).", 'error');
                img.src = ev.target.result;
            };
            reader.readAsDataURL(file);
        },

        // Remembers which settings were changed by hand (see APP_STATE.touched)
        trackEdits() {
            const watch = (e) => {
                const el = e.target;
                if (!el || !el.closest || !el.closest('#settings-modal, #preview-bar, #export-aspect')) return;
                if (e.type === 'click' && !el.closest('[data-eq], .color-swatch, #preview-bar button')) return;
                const before = Object.assign({}, CONFIG);
                setTimeout(() => {
                    let n = 0;
                    Object.keys(before).forEach((k) => { if (k !== 'layers' && k !== 'anim' && CONFIG[k] !== before[k]) { APP_STATE.touched.add(k); n++; } });
                    if (n) persistConfig();
                }, 0);
            };
            ['input', 'change', 'click'].forEach((t) => window.addEventListener(t, watch, true));
        },

        // Dialogs take the keyboard focus, keep it inside while open, and give it back when closed
        setupDialogs() {
            const dialogs = [...document.querySelectorAll('.modal-overlay, #mode-selector-modal')];
            const isOpen = (d) => d.classList.contains('open') && !(d.id === 'settings-modal' && document.body.classList.contains('wf-editor'));
            const items = (d) => [...d.querySelectorAll('button, a[href], input, select, textarea, [tabindex="0"]')].filter((x) => !x.disabled && x.offsetParent !== null && x.tabIndex >= 0);
            const back = new Map();
            const watch = (d) => new MutationObserver(() => {
                const open = isOpen(d);
                if (open && !back.has(d)) {
                    back.set(d, document.activeElement);
                    const box = d.firstElementChild || d;
                    box.setAttribute('tabindex', '-1');
                    setTimeout(() => { if (isOpen(d) && !d.contains(document.activeElement)) box.focus({ preventScroll: true }); }, 60);
                } else if (!open && back.has(d)) {
                    const el = back.get(d);
                    back.delete(d);
                    if (el && el.isConnected && (d.contains(document.activeElement) || document.activeElement === document.body)) { try { el.focus({ preventScroll: true }); } catch (e) {} }
                }
            }).observe(d, { attributes: true, attributeFilter: ['class'] });
            dialogs.forEach(watch);
            this.watchDialog = watch;
            document.addEventListener('keydown', (e) => {
                if (e.key !== 'Tab') return;
                const open = [...back.keys()];
                const d = open[open.length - 1];
                if (!d) return;
                const f = items(d);
                if (!f.length) return;
                const cur = document.activeElement;
                if (!d.contains(cur) || (e.shiftKey && (cur === f[0] || cur === d.firstElementChild))) { e.preventDefault(); (e.shiftKey ? f[f.length - 1] : f[0]).focus(); }
                else if (!e.shiftKey && cur === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
            });
        },

        setupSettings() {
            const linkSetting = (id, configKey, type = 'float') => {
                const el = document.getElementById(id);
                if (!el) return;

                el.onchange = el.oninput = (e) => {
                    let val = e.target.value;
                    if (type === 'float') val = parseFloat(val);
                    else if (type === 'int') val = parseInt(val, 10);
                    else if (type === 'bool') val = e.target.checked;
                    CONFIG[configKey] = val;
                    if (configKey === 'aspectRatio') {
                        const expAspect = document.getElementById('export-aspect');
                        if (expAspect) expAspect.value = val;
                    }
                    if (el.type === 'range') this.syncRangeTrack(el);
                    if (configKey === 'phonkIntroEnabled' || configKey === 'ctaEnabled' || configKey === 'handheldCam' || configKey === 'hueCycle' || configKey === 'beatEnabled' || configKey === 'predictiveEnabled') {
                        this.syncDependentSettings();
                    }
                    if (configKey === 'eqBass' || configKey === 'eqMid' || configKey === 'eqTreble') {
                        this.syncEqPresetButtons();
                    }
                    audio.updateSettings();
                    persistConfig();
                };
            };

            linkSetting('set-smoothing', 'smoothing', 'float');
            linkSetting('set-sensitivity', 'sensitivity', 'float');
            linkSetting('set-bloom', 'bloomIntensity', 'float');
            linkSetting('set-beat-thresh', 'beatThreshold', 'float');
            linkSetting('set-palette', 'palette', 'string');
            linkSetting('set-beat-enabled', 'beatEnabled', 'bool');
            linkSetting('set-mirror', 'mirror', 'bool');
            linkSetting('set-watermark', 'watermark', 'bool');
            linkSetting('set-overlay-font', 'overlayFont', 'string');
            linkSetting('set-pred-enabled', 'predictiveEnabled', 'bool');
            linkSetting('set-auto-style', 'autoStyleMatch', 'bool');
            linkSetting('set-ai-live', 'aiLiveDirection', 'bool');
            linkSetting('set-pred-intensity', 'predictiveIntensity', 'float');
            linkSetting('set-bg-opacity', 'bgOpacity', 'float');
            linkSetting('set-bg-speed', 'bgVideoSpeed', 'float');
            linkSetting('set-fx-chromatic', 'fxChromatic', 'float');
            linkSetting('set-fx-glitch', 'fxGlitch', 'float');
            linkSetting('set-fx-vhs', 'fxVhs', 'float');
            linkSetting('set-fx-zoomblur', 'fxZoomBlur', 'float');
            linkSetting('set-fx-reverb', 'fxReverb', 'float');
            linkSetting('set-fx-saturation', 'fxSaturation', 'float');
            linkSetting('set-audio-fadein', 'audioFadeIn', 'float');
            linkSetting('set-audio-fadeout', 'audioFadeOut', 'float');
            linkSetting('set-fx-player-card', 'fxPlayerCard', 'bool');
            linkSetting('set-auto-color-art', 'autoColorFromArt', 'bool');
            linkSetting('set-safe-zones', 'showSafeZones', 'bool');
            linkSetting('set-lyric-style', 'lyricStyle', 'string');

            // 1-Click Slowed + Reverb toggle button
            const srBtn = document.getElementById('btn-slowed-reverb');
            if (srBtn) {
                srBtn.onclick = () => {
                    const active = srBtn.classList.toggle('active');
                    ['speed', 'fxReverb', 'eqBass', 'eqTreble'].forEach((k) => active ? APP_STATE.touched.add(k) : APP_STATE.touched.delete(k));
                    if (active) {
                        this.setPlaybackSpeed(0.85);
                        CONFIG.fxReverb = 48;
                        CONFIG.eqBass = Math.max(4, CONFIG.eqBass);
                        CONFIG.eqTreble = -2;
                        srBtn.textContent = 'Slowed + Reverb Active (0.85×)';
                        this.showToast('Slowed + Reverb enabled (applies to export too!)', 'success');
                    } else {
                        this.setPlaybackSpeed(1);
                        CONFIG.fxReverb = 0;
                        srBtn.textContent = '1-Click Slowed + Reverb';
                        this.showToast('Slowed + Reverb disabled', 'info');
                    }
                    this.applyConfigToUI();
                    this.updateSliderLabels();
                    this.syncAllRangeTracks();
                    audio.updateSettings();
                    persistConfig();
                };
            }

            // P1: Synced Lyrics & AI Auto-Lyrics Controls
            const lyricsArea = document.getElementById('set-lyrics-text');
            const lyricsStatus = document.getElementById('lyrics-status');
            const setLyricsStatus = (msg) => { if (lyricsStatus) lyricsStatus.textContent = msg; };

            if (lyricsArea) {
                lyricsArea.addEventListener('input', () => {
                    if (!window.WaveForgeLyrics) return;
                    const lines = window.WaveForgeLyrics.parseLyricsText(lyricsArea.value, audio ? audio.getDuration() : 0);
                    setLyricsStatus(lines.length ? `${lines.length} lyric lines active` : 'No lyrics loaded');
                });
            }

            const importLyrBtn = document.getElementById('btn-import-lyrics');
            const lyrFileInput = document.getElementById('lyrics-file-input');
            if (importLyrBtn && lyrFileInput) {
                importLyrBtn.onclick = () => lyrFileInput.click();
                lyrFileInput.onchange = (e) => {
                    const file = e.target.files[0];
                    if (!file || !window.WaveForgeLyrics) return;
                    const fr = new FileReader();
                    fr.onload = (ev) => {
                        const raw = String(ev.target.result || '');
                        const lines = window.WaveForgeLyrics.parseLyricsText(raw, audio ? audio.getDuration() : 0);
                        if (lyricsArea) lyricsArea.value = window.WaveForgeLyrics.toLrcString(lines);
                        setLyricsStatus(`Imported ${lines.length} lines from ${file.name}`);
                        this.showToast(`Loaded ${lines.length} synced lyric lines`, 'success');
                    };
                    fr.readAsText(file);
                    e.target.value = '';
                };
            }

            const clearLyrBtn = document.getElementById('btn-clear-lyrics');
            if (clearLyrBtn) {
                clearLyrBtn.onclick = () => {
                    if (window.WaveForgeLyrics) window.WaveForgeLyrics.clear();
                    if (lyricsArea) lyricsArea.value = '';
                    setLyricsStatus('Lyrics cleared');
                };
            }

            const stampLyrBtn = document.getElementById('btn-stamp-lyric');
            if (stampLyrBtn && lyricsArea) {
                stampLyrBtn.onclick = () => {
                    if (!window.WaveForgeLyrics || !audio) return;
                    const t = Math.max(0, (audio.getCurrentTime() || 0) - (Number(CONFIG.lyricOffset) || 0));
                    const tag = `[${window.WaveForgeLyrics.formatLrcTime(t)}] `;
                    const rows = lyricsArea.value.split('\n');
                    const nextIdx = rows.findIndex(r => r.trim() && !/^\[\d{1,2}:\d{2}/.test(r.trim()));
                    if (nextIdx !== -1) {
                        rows[nextIdx] = tag + rows[nextIdx].trim();
                        lyricsArea.value = rows.join('\n');
                        const lines = window.WaveForgeLyrics.parseLyricsText(lyricsArea.value, audio.getDuration());
                        setLyricsStatus(`Stamped line ${nextIdx + 1} at ${window.WaveForgeLyrics.formatLrcTime(t)} (${lines.length} total)`);
                    } else {
                        this.showToast('Paste untimed lyrics in the box first, then tap Stamp while playing', 'info');
                    }
                };
            }

            const autoLyrBtn = document.getElementById('btn-auto-lyrics');
            if (autoLyrBtn) {
                // v12.11: the button reads "Sync my lyrics (AI)" when plain lyrics are in the box; while the
                // AI runs (in a background worker, so the page stays responsive) it becomes a Cancel button.
                const L = () => window.WaveForgeLyrics;
                const bar = document.getElementById('lyric-ai-progress');
                const barFill = document.getElementById('lyric-ai-bar');
                const syncLabel = () => {
                    if (autoLyrBtn.dataset.running === '1') return;
                    const plain = L() && L().plainLyricLines && lyricsArea && L().plainLyricLines(lyricsArea.value);
                    autoLyrBtn.textContent = plain ? 'Sync my lyrics (AI)' : 'Auto-Lyrics (AI)';
                };
                if (lyricsArea) { lyricsArea.addEventListener('input', syncLabel); lyricsArea.addEventListener('wf-refresh', syncLabel); }
                syncLabel();
                // Model: the user's last choice, else Large-v3 Turbo on computers with a graphics card (WebGPU),
                // else Small. Phones never default to the 700 MB model.
                const modelSel0 = document.getElementById('set-lyric-ai-model');
                const langSel0 = document.getElementById('set-lyric-ai-lang');
                try {
                    const saved = localStorage.getItem('wf-lyric-model');
                    const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
                    if (modelSel0) {
                        modelSel0.value = (saved && [...modelSel0.options].some((o) => o.value === saved)) ? saved : 'small';
                        // Turbo only when a graphics card really answers (navigator.gpu alone can exist without one)
                        if (!saved && !coarse && navigator.gpu && navigator.gpu.requestAdapter) {
                            navigator.gpu.requestAdapter().then((a) => {
                                if (a && !localStorage.getItem('wf-lyric-model') && modelSel0.value === 'small') modelSel0.value = 'turbo';
                            }).catch(() => {});
                        }
                    }
                    const savedLang = localStorage.getItem('wf-lyric-lang');
                    if (langSel0 && savedLang && [...langSel0.options].some((o) => o.value === savedLang)) langSel0.value = savedLang;
                } catch (e) {}
                if (modelSel0) modelSel0.addEventListener('change', () => { try { localStorage.setItem('wf-lyric-model', modelSel0.value); } catch (e) {} });
                if (langSel0) langSel0.addEventListener('change', () => { try { localStorage.setItem('wf-lyric-lang', langSel0.value); } catch (e) {} });
                autoLyrBtn.onclick = async () => {
                    if (!L()) return;
                    if (autoLyrBtn.dataset.running === '1') { L().cancelTranscribe(); return; }
                    if (!audio || !audio.hasAudio()) {
                        this.showToast('Upload a song first to auto-generate lyrics', 'warning');
                        return;
                    }
                    const lyricsText = lyricsArea ? lyricsArea.value : '';
                    autoLyrBtn.dataset.running = '1';
                    autoLyrBtn.textContent = 'Cancel';
                    autoLyrBtn.classList.add('is-cancel');
                    if (bar) bar.classList.remove('hidden');
                    if (barFill) barFill.style.width = '2%';
                    try {
                        let decoded = APP_STATE.decodedAudioBuffer;
                        if (!decoded || APP_STATE.decodedAudioSrc !== audio.audioElement.src) {
                            setLyricsStatus('Decoding track audio…');
                            const resp = await fetch(audio.audioElement.src);
                            decoded = await audio.ctx.decodeAudioData(await resp.arrayBuffer());
                            APP_STATE.decodedAudioBuffer = decoded;
                            APP_STATE.decodedAudioSrc = audio.audioElement.src;
                        }
                        const modelSel = document.getElementById('set-lyric-ai-model');
                        const langSel = document.getElementById('set-lyric-ai-lang');
                        const out = await L().autoTranscribe(decoded, (msg, pct) => {
                            setLyricsStatus(msg);
                            if (barFill && typeof pct === 'number') barFill.style.width = Math.max(2, Math.min(100, pct)) + '%';
                        }, { model: modelSel ? modelSel.value : 'small', language: langSel ? langSel.value : 'auto', lyricsText });
                        if (lyricsArea) lyricsArea.value = out.lrc;
                        this.showToast(out.mode === 'sync' ? `✅ Synced your ${out.lines.length} lyric lines` : `✅ Auto-generated ${out.lines.length} lyric lines. Check the words in the Timing Editor`, 'success');
                    } catch (err) {
                        const msg = (err && err.message) || 'Auto-lyrics failed (offline or unsupported)';
                        setLyricsStatus(msg);
                        if (!/cancelled/i.test(msg)) this.showToast(msg, 'error');
                    } finally {
                        delete autoLyrBtn.dataset.running;
                        autoLyrBtn.classList.remove('is-cancel');
                        if (bar) bar.classList.add('hidden');
                        syncLabel();
                    }
                };
            }

            const bgSpeedEl = document.getElementById('set-bg-speed');
            if (bgSpeedEl) {
                bgSpeedEl.addEventListener('input', (e) => {
                    if (APP_STATE.bgVideo) APP_STATE.bgVideo.playbackRate = parseFloat(e.target.value) || 1.0;
                });
            }
            const importPresetBtn = document.getElementById('btn-import-preset');
            if (importPresetBtn) {
                importPresetBtn.onclick = () => {
                    const fi = document.getElementById('file-input');
                    if (fi) fi.click();
                };
            }
            linkSetting('set-hue-cycle', 'hueCycle', 'bool');
            linkSetting('set-hue-speed', 'hueCycleSpeed', 'float');

            linkSetting('set-eq-bass', 'eqBass', 'float');
            linkSetting('set-eq-mid', 'eqMid', 'float');
            linkSetting('set-eq-treble', 'eqTreble', 'float');

            linkSetting('set-overlay-title', 'overlayTitle', 'string');
            linkSetting('set-overlay-artist', 'overlayArtist', 'string');
            linkSetting('set-overlay-pos', 'overlayPosition', 'string');
            linkSetting('set-lyric-pos', 'lyricPosition', 'string');
            linkSetting('set-lyric-font', 'lyricFont', 'string');
            linkSetting('set-lyric-case', 'lyricCase', 'string');
            linkSetting('set-color-grade', 'colorGrade', 'string');
            linkSetting('set-cta', 'ctaEnabled', 'bool');
            linkSetting('set-cta-text', 'ctaText', 'string');
            const lfEl = document.getElementById('set-lyric-font');
            if (lfEl) lfEl.addEventListener('change', () => preloadLyricFont());
            linkSetting('set-overlay-pulse', 'overlayBeatPulse', 'bool');
            linkSetting('set-fx-scanlines', 'fxScanlines', 'bool');
            linkSetting('set-fx-vignette', 'fxVignette', 'bool');
            linkSetting('set-fx-progress', 'fxProgressBar', 'bool');
            linkSetting('set-aspect', 'aspectRatio', 'string');
            linkSetting('set-bg-fit', 'bgFit', 'string');

            // Phonk / Hardtekk Intro & Backdrop bindings
            linkSetting('set-phonk-intro', 'phonkIntroEnabled', 'bool');
            linkSetting('set-handheld', 'handheldCam', 'bool');
            linkSetting('set-handheld-int', 'handheldIntensity', 'float');
            linkSetting('set-phonk-intro-dur', 'phonkIntroDuration', 'float');
            linkSetting('set-phonk-bg', 'phonkBgTheme', 'string');

            // 1-Click EQ Presets
            document.querySelectorAll('.eq-preset-btn').forEach(btn => {
                btn.onclick = () => {
                    const [b, m, t] = btn.dataset.eq.split(',').map(Number);
                    CONFIG.eqBass = b;
                    CONFIG.eqMid = m;
                    CONFIG.eqTreble = t;
                    this.applyConfigToUI();
                    this.updateSliderLabels();
                    this.syncAllRangeTracks();
                    this.syncEqPresetButtons();
                    audio.updateSettings();
                    persistConfig();
                    this.showToast(`🎛️ EQ Preset: ${btn.textContent}`, 'success');
                };
            });

            // Playback speed dropdown inside Settings
            const speedSel = document.getElementById('set-playback-speed');
            if (speedSel) {
                speedSel.onchange = (e) => { APP_STATE.touched.add('speed'); this.setPlaybackSpeed(parseFloat(e.target.value)); };
            }

            document.querySelectorAll('#settings-modal input[type="range"]').forEach((input) => {
                input.addEventListener('input', () => {
                    this.updateSliderLabels();
                    this.syncRangeTrack(input);
                });
            });

            // Safe 2-Step Reset Button
            const resetBtn = document.getElementById('btn-reset-settings');
            if (resetBtn) {
                resetBtn.onclick = () => {
                    if (!resetBtn.classList.contains('confirming')) {
                        resetBtn.classList.add('confirming');
                        resetBtn.textContent = '⚠ Click Again to Reset';
                        clearTimeout(this._resetConfirmTimer);
                        this._resetConfirmTimer = setTimeout(() => {
                            resetBtn.classList.remove('confirming');
                            resetBtn.textContent = '↺ Reset';
                        }, 3500);
                        return;
                    }
                    clearTimeout(this._resetConfirmTimer);
                    resetBtn.classList.remove('confirming');
                    resetBtn.textContent = '↺ Reset';
                    Object.assign(CONFIG, JSON.parse(JSON.stringify(DEFAULT_CONFIG)));
                    APP_STATE.touched.clear();
                    APP_STATE.userLockedLook = APP_STATE.userLockedStyle = false;
                    APP_STATE.activeTemplateId = null;
                    APP_STATE.lookBase = null;
                    if (srBtn) { srBtn.classList.remove('active'); srBtn.textContent = '1-Click Slowed + Reverb'; }
                    this.setPlaybackSpeed(1);
                    this.syncAll();
                    persistConfig();
                    this.showToast('Settings reset to studio defaults', 'success', { label: 'Undo', run: () => History.undo() });
                };
            }

            // Streamlined v9.0 settings (removed High Contrast & FPS toggle clutter)

            document.getElementById('btn-export-preset').onclick = () => {
                const preset = { ...CONFIG, mode: APP_STATE.mode, playbackSpeed: APP_STATE.playbackSpeed || 1, lookId: APP_STATE.activeTemplateId };
                const blob = new Blob([JSON.stringify(preset, null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `waveforge_preset_${Date.now()}.wfpreset.json`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                setTimeout(() => URL.revokeObjectURL(url), 60_000);
                this.showToast('💾 Preset saved!', 'success');
            };

            document.getElementById('btn-screenshot').onclick = () => {
                try {
                    const a = document.createElement('a');
                    a.href = document.getElementById('viz-canvas').toDataURL('image/png');
                    a.download = `waveforge_screenshot_${Date.now()}.png`;
                    document.body.appendChild(a);
                    a.click();
                    document.body.removeChild(a);
                    this.showToast('📷 Screenshot saved!', 'success');
                } catch (err) {
                    this.showToast('Screenshot failed', 'error');
                }
            };

            document.getElementById('btn-upload-bg').onclick = () => document.getElementById('logo-bg-input').click();
            document.getElementById('btn-upload-logo').onclick = () => document.getElementById('logo-img-input').click();

            document.getElementById('logo-bg-input').onchange = (e) => {
                this._loadCustomImage(e.target.files[0], 'bg');
                e.target.value = '';
            };

            document.getElementById('logo-img-input').onchange = (e) => {
                this._loadCustomImage(e.target.files[0], 'logo');
                e.target.value = '';
            };

            const clearBrandingBtn = document.getElementById('btn-clear-branding');
            if (clearBrandingBtn) {
                clearBrandingBtn.onclick = () => {
                    this._dropBackground();
                    APP_STATE.logoImg = null;
                    APP_STATE.logoFile = null;
                    document.getElementById('btn-upload-bg').classList.remove('has-file');
                    document.getElementById('btn-upload-logo').classList.remove('has-file');
                    document.getElementById('bg-label').textContent = 'MP4 Video / Image BG';
                    document.getElementById('logo-label').textContent = 'Upload Center Logo';
                    const wizBg = document.getElementById('wiz-btn-bg');
                    const wizLogo = document.getElementById('wiz-btn-logo');
                    if (wizBg) wizBg.classList.remove('done-step');
                    if (wizLogo) wizLogo.classList.remove('done-step');
                    const clearRow = document.getElementById('clear-branding-row');
                    if (clearRow) clearRow.classList.add('hidden');
                    this.showToast('Custom background & logo cleared', 'info');
                };
            }

            document.getElementById('set-wave-color').oninput = (e) => {
                CONFIG.waveColor = e.target.value;
                document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
                persistConfig();
            };

            document.querySelectorAll('.color-swatch').forEach(swatch => {
                swatch.onclick = () => {
                    CONFIG.waveColor = swatch.dataset.color;
                    document.getElementById('set-wave-color').value = swatch.dataset.color;
                    document.querySelectorAll('.color-swatch').forEach(s => s.classList.remove('active'));
                    swatch.classList.add('active');
                    persistConfig();
                };
            });

            document.getElementById('set-shake').oninput = (e) => { CONFIG.logoShakeIntensity = parseFloat(e.target.value); this.syncRangeTrack(e.target); persistConfig(); };
            const atmoEl = document.getElementById('set-atmosphere');
            if (atmoEl) {
                atmoEl.onchange = (e) => {
                    CONFIG.atmosphere = e.target.value;
                    APP_STATE.atmoCache = null;
                    persistConfig();
                };
            }
            const shakeModeEl = document.getElementById('set-shake-mode');
            if (shakeModeEl) {
                shakeModeEl.onchange = (e) => {
                    CONFIG.shakeMode = e.target.value;
                    if (CONFIG.shakeMode === 'off') {
                        APP_STATE.predShake = 0;
                        APP_STATE.phonkKickEnv = 0;
                    }
                    persistConfig();
                };
            }
            document.getElementById('set-ray-count').oninput = (e) => { CONFIG.logoRayCount = parseInt(e.target.value, 10); this.syncRangeTrack(e.target); persistConfig(); };
            document.getElementById('set-line-thick').oninput = (e) => { CONFIG.logoLineThickness = parseFloat(e.target.value); this.syncRangeTrack(e.target); persistConfig(); };
            document.getElementById('set-glow-size').oninput = (e) => { CONFIG.logoGlowSize = parseFloat(e.target.value); this.syncRangeTrack(e.target); persistConfig(); };
            document.getElementById('set-logo-particles').onchange = (e) => { CONFIG.logoParticles = e.target.checked; persistConfig(); };
            document.getElementById('set-logo-rotate').onchange = (e) => { CONFIG.logoRotateRing = e.target.checked; persistConfig(); };
        },

        applyConfigToUI() {
            const setVal = (id, val) => {
                const el = document.getElementById(id);
                if (el && val !== undefined) el.value = val;
            };
            const setChk = (id, val) => {
                const el = document.getElementById(id);
                if (el) el.checked = Boolean(val);
            };
            setVal('set-smoothing', CONFIG.smoothing);
            setVal('set-sensitivity', CONFIG.sensitivity);
            setVal('set-fft', CONFIG.fftSize);
            setVal('set-palette', CONFIG.palette);
            setVal('set-freq-scale', CONFIG.freqScale);
            setVal('set-hue-speed', CONFIG.hueCycleSpeed);
            setVal('set-beat-thresh', CONFIG.beatThreshold);
            setVal('set-bloom', CONFIG.bloomIntensity);
            setVal('set-wave-color', CONFIG.waveColor);
            setVal('set-shake', CONFIG.logoShakeIntensity);
            setVal('set-shake-mode', CONFIG.shakeMode || 'punchy');
            setVal('set-atmosphere', CONFIG.atmosphere || 'off');
            setVal('set-ray-count', CONFIG.logoRayCount);
            setVal('set-line-thick', CONFIG.logoLineThickness);
            setVal('set-glow-size', CONFIG.logoGlowSize);
            setVal('set-eq-bass', CONFIG.eqBass);
            setVal('set-eq-mid', CONFIG.eqMid);
            setVal('set-eq-treble', CONFIG.eqTreble);
            setVal('set-overlay-title', CONFIG.overlayTitle);
            setVal('set-overlay-artist', CONFIG.overlayArtist);
            setVal('set-overlay-font', CONFIG.overlayFont || 'New Rocker');
            setVal('set-overlay-pos', CONFIG.overlayPosition);
            setVal('set-lyric-pos', CONFIG.lyricPosition || 'auto');
            setVal('set-lyric-font', CONFIG.lyricFont || 'match');
            setVal('set-lyric-case', CONFIG.lyricCase || 'normal');
            setVal('set-color-grade', CONFIG.colorGrade || 'off');
            setChk('set-cta', !!CONFIG.ctaEnabled);
            setVal('set-cta-text', CONFIG.ctaText || '');
            setVal('set-bg-fit', CONFIG.bgFit || 'auto');
            const outroEl = document.getElementById('export-outro');
            if (outroEl) outroEl.checked = !!CONFIG.exportOutro;
            setVal('set-pred-intensity', CONFIG.predictiveIntensity);
            setVal('set-bg-opacity', CONFIG.bgOpacity);
            setVal('set-bg-speed', CONFIG.bgVideoSpeed);
            setVal('set-fx-chromatic', CONFIG.fxChromatic);
            setVal('set-fx-glitch', CONFIG.fxGlitch);
            setVal('set-fx-vhs', CONFIG.fxVhs);
            setVal('set-fx-zoomblur', CONFIG.fxZoomBlur);
            setVal('set-fx-reverb', CONFIG.fxReverb);
            setVal('set-fx-saturation', CONFIG.fxSaturation);
            setVal('set-audio-fadein', CONFIG.audioFadeIn);
            setVal('set-audio-fadeout', CONFIG.audioFadeOut);
            setVal('set-lyric-style', CONFIG.lyricStyle || 'karaoke');
            setVal('set-aspect', CONFIG.aspectRatio);
            setVal('export-aspect', CONFIG.aspectRatio);
            setVal('set-phonk-intro-dur', CONFIG.phonkIntroDuration);
            setVal('set-phonk-bg', CONFIG.phonkBgTheme || 'mage');

            setChk('set-beat-enabled', CONFIG.beatEnabled);
            setChk('set-mirror', CONFIG.mirror);
            setChk('set-hue-cycle', CONFIG.hueCycle);
            setChk('set-watermark', CONFIG.watermark);
            setChk('set-hc', CONFIG.highContrast);
            setChk('set-show-fps', CONFIG.showFps);
            setChk('set-logo-particles', CONFIG.logoParticles);
            setChk('set-logo-rotate', CONFIG.logoRotateRing);
            setChk('set-overlay-pulse', CONFIG.overlayBeatPulse);
            setChk('set-fx-scanlines', CONFIG.fxScanlines);
            setChk('set-fx-vignette', CONFIG.fxVignette);
            setChk('set-fx-progress', CONFIG.fxProgressBar);
            setChk('set-phonk-intro', CONFIG.phonkIntroEnabled);
            setChk('set-handheld', CONFIG.handheldCam !== false);
            setVal('set-handheld-int', CONFIG.handheldIntensity);
            setChk('set-pred-enabled', CONFIG.predictiveEnabled);
            setChk('set-auto-style', CONFIG.autoStyleMatch);
            setChk('set-ai-live', CONFIG.aiLiveDirection !== false);
            setChk('set-fx-player-card', CONFIG.fxPlayerCard);
            setChk('set-auto-color-art', CONFIG.autoColorFromArt);
            setChk('set-safe-zones', CONFIG.showSafeZones);

            document.body.classList.toggle('high-contrast', CONFIG.highContrast);
            document.getElementById('fps-display').style.display = CONFIG.showFps ? '' : 'none';

            document.querySelectorAll('.color-swatch').forEach(s => {
                s.classList.toggle('active', s.dataset.color === CONFIG.waveColor);
            });
            this.syncEqPresetButtons();
            if (window.__wfPro && window.__wfPro.syncControls) window.__wfPro.syncControls();
        },

        // Applies a preset / project look (from a .wfpreset file, a short link or a saved project)
        applyPresetObject(preset, opts) {
            if (!preset || typeof preset !== 'object') throw new Error('bad preset');
            const base = (opts && opts.fromDefaults) ? JSON.parse(JSON.stringify(DEFAULT_CONFIG)) : null;
            if (base) Object.keys(base).forEach((k) => { CONFIG[k] = base[k]; });
            Object.keys(CONFIG).forEach((k) => {
                if (preset[k] !== undefined) CONFIG[k] = preset[k];
            });
            sanitizeConfig();
            if (preset.mode !== undefined && VIS_MODS[preset.mode]) {
                APP_STATE.mode = preset.mode;
            }
            APP_STATE.activeTemplateId = findLook(preset.lookId || preset.tpl) ? (preset.lookId || preset.tpl) : null;
            APP_STATE.lookBase = preset.lookBase && typeof preset.lookBase === 'object' ? preset.lookBase : lookBaseOf(CONFIG);
            APP_STATE.touched = new Set((Array.isArray(preset.touched) ? preset.touched : []).filter((k) => k === 'speed' || DEFAULT_CONFIG[k] !== undefined));
            // Keep the imported look when a song is loaded afterwards (AI still tunes timing)
            APP_STATE.userLockedLook = true;
            APP_STATE.presetLoaded = true;
            if (SPEED_STEPS.includes(preset.playbackSpeed)) this.setPlaybackSpeed(preset.playbackSpeed);
            this.syncAll();
            persistConfig();
        },

        // A different song: stop the lyrics AI, and do not leave the last song's words on the new one
        _songChanging(name) {
            const L = window.WaveForgeLyrics;
            const prev = APP_STATE.audioName;
            if (!L) return;
            if (L.isTranscribing) L.cancelTranscribe();
            if (!prev || prev === name || !L.lines.length) return;
            const old = L.lines.map((l) => ({ start: l.start, end: l.end, text: l.text, words: l.words }));
            const show = () => {
                const ta = document.getElementById('set-lyrics-text');
                if (ta) { ta.value = L.lines.length ? L.toLrcString() : ''; ta.dispatchEvent(new Event('wf-refresh')); }
                const st = document.getElementById('lyrics-status');
                if (st) st.textContent = L.lines.length ? `${L.lines.length} lyric lines active` : 'No lyrics loaded';
            };
            L.clear();
            show();
            this.showToast("The last song's lyrics were removed", 'info', { label: 'Keep them', run: () => { L.setLines(old); show(); } });
        },

        handleFile(file) {
            if (!file) return;
            if (Exporter.busy()) { this.showToast('Wait until the video is rendered, or cancel it first', 'warning'); return; }

            if (file.type.includes('json') || file.name.endsWith('.json') || file.name.endsWith('.wfpreset')) {
                const reader = new FileReader();
                reader.onload = (e) => {
                    try {
                        const preset = JSON.parse(e.target.result);
                        this.applyPresetObject(preset);
                        this.showToast('✅ Preset loaded!', 'success');
                    } catch (err) {
                        this.showToast('Invalid preset file', 'error');
                    }
                };
                reader.readAsText(file);
            } else if (file.type.startsWith('video/') || file.name.match(/\.(mp4|webm|mov)$/i)) {
                this._loadCustomVideo(file);
            } else if (file.type.startsWith('image/') || file.name.match(/\.(png|jpe?g|webp|gif|svg)$/i)) {
                this._loadCustomImage(file, APP_STATE.bgImg && !APP_STATE.logoImg ? 'logo' : 'bg');
            } else if (file.type.includes('audio') || file.name.match(/\.(mp3|wav|ogg|flac|m4a|aac|webm)$/i)) {
                const wizMusic = document.getElementById('wiz-btn-music');
                if (wizMusic) wizMusic.classList.add('done-step');
                const cleanName = file.name.replace(/\.[^/.]+$/, '');
                const shortLabel = cleanName.substring(0, 18) + (cleanName.length > 18 ? '…' : '');
                this._songChanging(cleanName);
                APP_STATE.audioFile = file;
                APP_STATE.audioName = cleanName;
                audio.playFile(URL.createObjectURL(file), shortLabel);
            } else {
                this.showToast('Unsupported file type', 'error');
            }
        },

        loadDemoTrack() {
            const wizMusic = document.getElementById('wiz-btn-music');
            if (wizMusic) wizMusic.classList.add('done-step');
            this._songChanging('Demo Track');
            APP_STATE.audioFile = null;
            APP_STATE.audioName = 'Demo Track';
            audio.playFile('assets/audio/demo-track.wav', 'Demo Track');
        },

        toggleSettings(show) {
            this.settingsOpen = show;
            this.els.settingsModal.classList.toggle('open', show);
            if (show) {
                this.updateSliderLabels();
                this.syncDependentSettings();
                this.syncAllRangeTracks();
            }
        },

        updatePlayButton() {
            // SVG icons (v12.8.3): the ⏸ text glyph rendered as a square on some systems and looked like Stop
            this.els.playIcon.innerHTML = APP_STATE.isPlaying
                ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="5.5" y="4.5" width="4.6" height="15" rx="1.3"/><rect x="13.9" y="4.5" width="4.6" height="15" rx="1.3"/></svg>'
                : '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7.5 4.8v14.4c0 .8.9 1.3 1.6.9l11.3-7.2c.6-.4.6-1.3 0-1.7L9.1 3.9c-.7-.4-1.6.1-1.6.9z"/></svg>';
            this.els.playBtn.setAttribute('aria-label', APP_STATE.isPlaying ? 'Pause' : 'Play');
            this.els.playBtn.classList.toggle('is-playing', APP_STATE.isPlaying);
            const labelSuffix = APP_STATE.trackTitleLabel ? ` · ${APP_STATE.trackTitleLabel}` : '';
            document.getElementById('status-text').textContent = (APP_STATE.isPlaying ? 'Playing' : 'Paused') + labelSuffix;
            const onboard = document.getElementById('studio-onboarding');
            if (onboard && (APP_STATE.isPlaying || audio.hasAudio())) {
                onboard.classList.add('hidden-card');
            }
        },

        updateProgressBar() {
            const el = audio.audioElement;
            if (!el.duration || isNaN(el.duration)) return;

            const pct = (el.currentTime / el.duration) * 100;
            if (!APP_STATE.isSeeking) {
                this.els.seek.value = pct;
                this.syncRangeTrack(this.els.seek);
            }

            const formatTime = (s) => {
                if (isNaN(s)) return '0:00';
                const m = Math.floor(s / 60);
                const sec = Math.floor(s % 60);
                return `${m}:${sec < 10 ? '0' : ''}${sec}`;
            };

            if (!APP_STATE.isSeeking) {
                document.getElementById('time-current').textContent = formatTime(el.currentTime);
            }
            document.getElementById('time-total').textContent = formatTime(el.duration);
        },

        openModeSelector() {
            this.els.modeSelectorModal.classList.add('open');
            this.updateModeCards();
        },

        closeModeSelector() {
            this.els.modeSelectorModal.classList.remove('open');
        },

        updateModeCards() {
            document.querySelectorAll('.mode-card, .qmode-pill').forEach(card => {
                const modeNum = parseInt(card.dataset.mode, 10);
                card.classList.toggle('active', modeNum === APP_STATE.mode);
            });
        },

        updateModeDisplay() {
            const mod = VIS_MODS[APP_STATE.mode];
            this.els.modeName.textContent = mod ? mod.name : 'Unknown';
            const isLogoOrPhonk = APP_STATE.mode === 12;
            const logoSettings = document.getElementById('logo-viz-settings');
            const logoNotice = document.getElementById('logo-mode-notice');
            if (logoSettings) logoSettings.classList.toggle('hidden', !isLogoOrPhonk);
            if (logoNotice) logoNotice.classList.toggle('hidden', isLogoOrPhonk);
        },

        updateSliderLabels() {
            document.querySelectorAll('#settings-modal input[type="range"]').forEach((input) => {
                let label = input.parentElement.querySelector('.slider-value');
                if (!label) {
                    label = document.createElement('span');
                    label.className = 'slider-value';
                    input.insertAdjacentElement('afterend', label);
                }
                const v = parseFloat(input.value);
                const unit = input.dataset.unit || '';
                const signed = input.dataset.signed === 'true';
                const numStr = Number.isInteger(v) ? String(v) : v.toFixed(2).replace(/0$/, '');
                const prefix = signed && v > 0 ? '+' : '';
                label.textContent = prefix + numStr + unit;
            });
        },

        randomizeVisual() {
            APP_STATE.userLockedLook = true;   // you asked for this mix: loading a song keeps it
            const modeKeys = Object.keys(VIS_MODS).map(Number);
            if (modeKeys.length) APP_STATE.mode = modeKeys[Math.floor(Math.random() * modeKeys.length)];
            const paletteKeys = Object.keys(PALETTES);
            CONFIG.palette = paletteKeys[Math.floor(Math.random() * paletteKeys.length)];
            CONFIG.sensitivity = Math.round((1.1 + Math.random() * 1.4) * 10) / 10;
            audio.updateSettings();
            this.applyConfigToUI();
            this.updateModeDisplay();
            this.updateModeCards();
            this.updateSliderLabels();
            this.syncAllRangeTracks();
            persistConfig();
            const mod = VIS_MODS[APP_STATE.mode];
            this.showToast('🎲 ' + (mod ? mod.name : 'Randomized') + ' · ' + CONFIG.palette, 'success');
        },

        // action (optional): { label, run } adds a button, and the message stays a little longer
        showToast(message, type = 'info', action = null) {
            if (!this.els.toastContainer) return;
            while (this.els.toastContainer.children.length >= 3) {
                this.els.toastContainer.firstElementChild.remove();
            }
            const toast = document.createElement('div');
            toast.className = `toast ${type}`;
            toast.textContent = message;
            const close = () => { toast.classList.add('toast-exit'); setTimeout(() => toast.remove(), 240); };
            if (action) {
                toast.classList.add('has-action');
                const b = document.createElement('button');
                b.type = 'button';
                b.className = 'toast-action';
                b.textContent = action.label;
                b.onclick = () => { try { action.run(); } finally { close(); } };
                toast.appendChild(b);
            }
            this.els.toastContainer.appendChild(toast);
            setTimeout(close, action ? 7000 : type === 'error' ? 6000 : type === 'warning' ? 4200 : 2800);
        }
    };

    // ============================================
    // CREATOR TOOLS (v12.8.3): Thumbnail Maker + Auto Shorts
    // Thumbnails are rendered by the export renderer at full resolution (not a screenshot
    // of the screen), so they look exactly like the exported video.
    // ============================================
    const CreatorTools = {
        _frame: null,
        _busy: false,
        _sizeTouched: false,

        init() {
            const $ = (id) => document.getElementById(id);
            this.modal = $('thumb-modal');
            this.canvas = $('thumb-canvas');
            const as = $('btn-export-autoshort');
            if (as) as.addEventListener('click', () => this.autoShorts());
            this._initWhatsNew();
            if (!this.modal || !this.canvas) return;
            const tb = $('btn-thumbnail');
            if (tb) tb.addEventListener('click', () => this.openThumbnail());
            const rt = $('btn-ready-thumbnail');
            if (rt) rt.addEventListener('click', () => this.openThumbnail());
            $('btn-close-thumb').addEventListener('click', () => this.closeThumbnail());
            this.modal.addEventListener('click', (e) => { if (e.target === this.modal) this.closeThumbnail(); });
            document.addEventListener('keydown', (e) => {
                if (e.key === 'Escape' && this.modal.classList.contains('open')) this.closeThumbnail();
            });
            $('btn-thumb-capture').addEventListener('click', () => this.capture());
            $('btn-thumb-download').addEventListener('click', () => this.download());
            ['thumb-text', 'thumb-sub'].forEach((id) => $(id).addEventListener('input', () => this.compose()));
            ['thumb-style', 'thumb-pop'].forEach((id) => $(id).addEventListener('change', () => this.compose()));
            $('thumb-size').addEventListener('change', () => { this._sizeTouched = true; this.capture(); });
            $('thumb-hide-overlays').addEventListener('change', () => this.capture());
        },

        // ---------------------------------------------------------------- what's new (v12.8.3)
        openWhatsNew() {
            const m = document.getElementById('whatsnew-modal');
            if (m) m.classList.add('open');
        },
        closeWhatsNew() {
            const m = document.getElementById('whatsnew-modal');
            if (m) m.classList.remove('open');
        },
        _initWhatsNew() {
            const m = document.getElementById('whatsnew-modal');
            if (!m) return;
            const on = (id, fn) => { const el = document.getElementById(id); if (el) el.addEventListener('click', fn); };
            on('btn-close-whatsnew', () => this.closeWhatsNew());
            m.addEventListener('click', (e) => { if (e.target === m) this.closeWhatsNew(); });
            document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && m.classList.contains('open')) this.closeWhatsNew(); });
            const openExportAt = (id) => {
                this.closeWhatsNew();
                Exporter.showModal();
                setTimeout(() => {
                    const el = document.getElementById(id);
                    if (!el) return;
                    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
                    el.classList.add('wn-highlight');
                    setTimeout(() => el.classList.remove('wn-highlight'), 2600);
                }, 250);
            };
            on('wn-thumb', () => { this.closeWhatsNew(); this.openThumbnail(); });
            on('wn-shorts', () => openExportAt('btn-export-autoshort'));
            on('wn-loop', () => {
                const loop = document.getElementById('export-loop');
                if (loop) loop.checked = true;
                openExportAt('export-loop');
            });
            on('wn-lite', () => {
                this.closeWhatsNew();
                UI.toggleSettings(true);
                setTimeout(() => {
                    const el = document.getElementById('set-lite-preview');
                    const row = el && el.closest('.settings-group');
                    if (row) { row.scrollIntoView({ block: 'center', behavior: 'smooth' }); row.classList.add('wn-highlight'); setTimeout(() => row.classList.remove('wn-highlight'), 2600); }
                }, 350);
            });
        },

        // ---------------------------------------------------------------- thumbnail maker
        openThumbnail() {
            if (!this.modal) return;
            const $ = (id) => document.getElementById(id);
            const t = $('thumb-text'), s = $('thumb-sub');
            if (!t.value) t.value = (CONFIG.overlayTitle || APP_STATE.trackTitleLabel || '').replace(/\.[a-z0-9]{2,4}$/i, '').slice(0, 48);
            if (!s.value) s.value = (CONFIG.overlayArtist || ((Number(APP_STATE.playbackSpeed) || 1) < 0.97 ? 'slowed + reverb' : '')).slice(0, 48);
            if (!this._sizeTouched) {
                $('thumb-size').value = CONFIG.aspectRatio === '9:16' ? '1080x1920' : CONFIG.aspectRatio === '1:1' ? '1080x1080' : '1280x720';
            }
            this.modal.classList.add('open');
            this.capture();
        },

        closeThumbnail() {
            if (this.modal) this.modal.classList.remove('open');
        },

        async _getDecoded() {
            const src = audio && audio.audioElement && audio.audioElement.src;
            if (!src || !audio.hasAudio()) return null;
            if (APP_STATE.decodedAudioBuffer && APP_STATE.decodedAudioSrc === src) return APP_STATE.decodedAudioBuffer;
            try {
                const buf = await (await fetch(src)).arrayBuffer();
                const d = await audio.ctx.decodeAudioData(buf);
                APP_STATE.decodedAudioBuffer = d;
                APP_STATE.decodedAudioSrc = src;
                return d;
            } catch (e) {
                return null;
            }
        },

        async _renderFrame(W, H, hideOverlays) {
            const out = document.createElement('canvas');
            out.width = W; out.height = H;
            const ctx = out.getContext('2d', { alpha: false });
            const aspect = W === H ? '1:1' : (W > H ? '16:9' : '9:16');

            // ~1 s of audio before the playhead feeds the spectrum, so bars / rings show real energy
            const decoded = await this._getDecoded();
            const tNow = audio && audio.hasAudio() ? (audio.getCurrentTime() || 0) : 0;
            const dur = decoded ? decoded.duration : (audio && audio.getDuration ? audio.getDuration() || 0 : 0);
            let mono = null, sr = 48000, winStart = 0;
            if (decoded) {
                sr = decoded.sampleRate;
                winStart = Math.max(0, tNow - 1.2);
                const a = Math.floor(winStart * sr);
                const b = Math.min(decoded.length, Math.ceil((tNow + 0.05) * sr));
                const len = Math.max(1, b - a);
                mono = new Float32Array(len + CONFIG.fftSize);
                const chs = Math.min(2, decoded.numberOfChannels);
                for (let c = 0; c < chs; c++) {
                    const d = decoded.getChannelData(c);
                    for (let i = 0; i < len; i++) mono[i] += d[a + i] / chs;
                }
            }
            const fonts = [preloadLyricFont()];
            if (document.fonts && document.fonts.load) {
                ["100px 'Anton'", "100px 'Bebas Neue'", "italic 600 100px 'Cormorant Garamond'", "800 100px 'Plus Jakarta Sans'", "600 40px 'JetBrains Mono'"]
                    .forEach((f) => fonts.push(document.fonts.load(f).catch(() => {})));
            }
            await Promise.race([Promise.all(fonts), new Promise((r) => setTimeout(r, 2000))]);

            // One synchronous burst (nothing else can draw in between), with every bit of
            // shared state saved and restored so the live preview is untouched.
            const saved = Exporter._saveAndResetVizState();
            const keep = {
                aspect: CONFIG.aspectRatio, ec: APP_STATE.exportCanvas, ex: APP_STATE.exportCtx, et: APP_STATE.exportTime,
                t: CONFIG.overlayTitle, a: CONFIG.overlayArtist, p: CONFIG.fxPlayerCard, l: CONFIG.lyricStyle,
                c: CONFIG.ctaEnabled, pb: CONFIG.fxProgressBar, wm: CONFIG.watermark
            };
            try {
                CONFIG.aspectRatio = aspect;
                APP_STATE.exportCanvas = out;
                APP_STATE.exportCtx = ctx;
                CONFIG.fxProgressBar = false;
                CONFIG.watermark = false;
                if (hideOverlays) {
                    CONFIG.overlayTitle = ''; CONFIG.overlayArtist = ''; CONFIG.fxPlayerCard = false;
                    CONFIG.lyricStyle = 'off'; CONFIG.ctaEnabled = false;
                }
                const N0 = CONFIG.fftSize;
                const fft = Exporter._createFastFftAnalyzer(N0);
                const freq = new Uint8Array(N0 >> 1), wave = new Uint8Array(N0);
                const sm = Math.max(0, Math.min(0.99, CONFIG.smoothing));
                const N = 36;   // warm-up frames build the motion trails a real video frame has
                for (let k = N - 1; k >= 0; k--) {
                    const tk = Math.max(0, tNow - k / 60);
                    if (mono) fft.extractFrame(mono, Math.max(0, Math.floor((tk - winStart) * sr) - (N0 >> 1)), sm, freq, wave);
                    APP_STATE.exportTime = tk;
                    const isBeat = BeatDetector.update(freq);
                    Exporter.renderFrame(ctx, W, H, { freq, wave }, isBeat, dur ? Math.min(1, tk / dur) : 0);
                }
            } finally {
                CONFIG.aspectRatio = keep.aspect;
                APP_STATE.exportCanvas = keep.ec;
                APP_STATE.exportCtx = keep.ex;
                APP_STATE.exportTime = keep.et;
                CONFIG.overlayTitle = keep.t; CONFIG.overlayArtist = keep.a; CONFIG.fxPlayerCard = keep.p;
                CONFIG.lyricStyle = keep.l; CONFIG.ctaEnabled = keep.c; CONFIG.fxProgressBar = keep.pb; CONFIG.watermark = keep.wm;
                Exporter._restoreVizState(saved);
            }
            return out;
        },

        async capture() {
            if (this._busy || !this.canvas) return;
            this._busy = true;
            const busy = document.getElementById('thumb-busy');
            if (busy) busy.classList.remove('hidden');
            try {
                const [W, H] = document.getElementById('thumb-size').value.split('x').map(Number);
                const hide = document.getElementById('thumb-hide-overlays').checked;
                this._frame = await this._renderFrame(W, H, hide);
                this.compose();
            } catch (e) {
                console.warn('Thumbnail capture failed:', e);
                UI.showToast('Could not capture this frame. Try again.', 'error');
            } finally {
                this._busy = false;
                if (busy) busy.classList.add('hidden');
            }
        },

        // Splits text into at most `maxLines` lines that fit `maxW` at the largest size <= startPx
        _fitLines(ctx, text, fontFn, maxW, startPx, minPx, maxLines) {
            const words = text.split(/\s+/).filter(Boolean);
            for (let px = startPx; px >= minPx; px -= Math.max(2, Math.round(px * 0.06))) {
                ctx.font = fontFn(px);
                const lines = [];
                let cur = '';
                let ok = true;
                for (const w of words) {
                    const test = cur ? cur + ' ' + w : w;
                    if (ctx.measureText(test).width <= maxW) cur = test;
                    else if (!cur) { ok = false; break; }
                    else { lines.push(cur); cur = w; }
                }
                if (cur) lines.push(cur);
                if (ok && lines.length <= maxLines) return { px, lines };
            }
            ctx.font = fontFn(minPx);
            return { px: minPx, lines: [text] };
        },

        compose() {
            const fr = this._frame;
            if (!fr || !this.canvas) return;
            const W = fr.width, H = fr.height;
            const c = this.canvas;
            if (c.width !== W) c.width = W;
            if (c.height !== H) c.height = H;
            const ctx = c.getContext('2d');
            const style = document.getElementById('thumb-style').value;
            const pop = document.getElementById('thumb-pop').checked;
            const title = (document.getElementById('thumb-text').value || '').trim();
            const sub = (document.getElementById('thumb-sub').value || '').trim();
            const u = Math.min(W, H) / 720;
            const vertical = H > W;
            const pal = (typeof viz !== 'undefined' && viz) ? viz.palette : ['#a855f7', '#00f5d4'];

            ctx.save();
            ctx.clearRect(0, 0, W, H);
            if (pop && 'filter' in ctx) ctx.filter = 'saturate(1.3) contrast(1.12) brightness(1.06)';
            ctx.drawImage(fr, 0, 0);
            ctx.restore();

            // vignette pulls the eye to the centre and gives text something dark to sit on
            const vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.3, W / 2, H / 2, Math.max(W, H) * 0.75);
            vg.addColorStop(0, 'rgba(0,0,0,0)');
            vg.addColorStop(1, 'rgba(0,0,0,0.5)');
            ctx.fillStyle = vg;
            ctx.fillRect(0, 0, W, H);

            if (style === 'clean' || (!title && !sub)) return;
            const setSpacing = (v) => { if ('letterSpacing' in ctx) ctx.letterSpacing = v; };

            if (style === 'bold') {
                // dark side / bottom gradient behind big high-contrast text
                const g = vertical ? ctx.createLinearGradient(0, H * 0.45, 0, H) : ctx.createLinearGradient(0, 0, W * 0.75, 0);
                g.addColorStop(0, vertical ? 'rgba(0,0,0,0)' : 'rgba(0,0,0,0.72)');
                g.addColorStop(1, vertical ? 'rgba(0,0,0,0.78)' : 'rgba(0,0,0,0)');
                ctx.fillStyle = g;
                ctx.fillRect(0, 0, W, H);
                const x = vertical ? W / 2 : W * 0.06;
                const maxW = vertical ? W * 0.86 : W * 0.6;
                ctx.textAlign = vertical ? 'center' : 'left';
                ctx.textBaseline = 'alphabetic';
                setSpacing('0px');
                const fit = this._fitLines(ctx, title.toUpperCase(), (px) => `${px}px 'Anton', 'Bebas Neue', Impact, sans-serif`, maxW, Math.round(170 * u), Math.round(52 * u), 3);
                const lh = fit.px * 1.02;
                const subPx = Math.round(44 * u);
                const block = fit.lines.length * lh + (sub ? subPx * 1.9 : 0);
                let y = vertical ? H * 0.64 - block / 2 + fit.px : H / 2 - block / 2 + fit.px * 0.92;
                ctx.lineJoin = 'round';
                fit.lines.forEach((line) => {
                    ctx.font = `${fit.px}px 'Anton', 'Bebas Neue', Impact, sans-serif`;
                    ctx.lineWidth = Math.max(4, fit.px * 0.12);
                    ctx.strokeStyle = 'rgba(0,0,0,0.92)';
                    ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 18 * u; ctx.shadowOffsetY = 6 * u;
                    ctx.strokeText(line, x, y);
                    ctx.shadowColor = 'transparent';
                    ctx.fillStyle = '#ffffff';
                    ctx.fillText(line, x, y);
                    y += lh;
                });
                if (sub) {
                    ctx.font = `800 ${subPx}px 'Plus Jakarta Sans', 'Inter', sans-serif`;
                    const tw = ctx.measureText(sub.toUpperCase()).width;
                    const padX = subPx * 0.45, bh = subPx * 1.45;
                    const bx = vertical ? x - tw / 2 - padX : x;
                    const by = y - fit.px * 0.62;
                    ctx.fillStyle = '#ffd400';
                    ctx.beginPath();
                    if (ctx.roundRect) ctx.roundRect(bx, by, tw + padX * 2, bh, bh * 0.22); else ctx.rect(bx, by, tw + padX * 2, bh);
                    ctx.fill();
                    ctx.fillStyle = '#0a0a0a';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(sub.toUpperCase(), vertical ? x : bx + padX, by + bh / 2 + subPx * 0.04);
                }
            } else if (style === 'cinematic') {
                if (!vertical) {
                    ctx.fillStyle = '#000';
                    ctx.fillRect(0, 0, W, H * 0.09);
                    ctx.fillRect(0, H * 0.91, W, H * 0.09);
                }
                const g = ctx.createLinearGradient(0, H * 0.4, 0, H);
                g.addColorStop(0, 'rgba(0,0,0,0)');
                g.addColorStop(1, 'rgba(0,0,0,0.6)');
                ctx.fillStyle = g;
                ctx.fillRect(0, 0, W, H);
                ctx.textAlign = 'center';
                ctx.textBaseline = 'alphabetic';
                setSpacing('0px');
                const fit = this._fitLines(ctx, title.toLowerCase(), (px) => `italic 600 ${px}px 'Cormorant Garamond', 'Playfair Display', Georgia, serif`, W * 0.84, Math.round(120 * u), Math.round(40 * u), 2);
                const lh = fit.px * 1.05;
                let y = (vertical ? H * 0.7 : H * 0.72) - (fit.lines.length - 1) * lh;
                ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 24 * u;
                ctx.fillStyle = '#f8f5ef';
                fit.lines.forEach((line) => { ctx.font = `italic 600 ${fit.px}px 'Cormorant Garamond', 'Playfair Display', Georgia, serif`; ctx.fillText(line, W / 2, y); y += lh; });
                if (sub) {
                    ctx.font = `500 ${Math.round(26 * u)}px 'Inter', sans-serif`;
                    setSpacing(`${Math.round(8 * u)}px`);
                    ctx.fillStyle = 'rgba(248,245,239,0.85)';
                    ctx.fillText(sub.toUpperCase(), W / 2, y - lh + fit.px * 0.62 + 34 * u);
                    setSpacing('0px');
                }
                ctx.shadowColor = 'transparent';
            } else if (style === 'neon') {
                const rg = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.max(W, H) * 0.5);
                rg.addColorStop(0, 'rgba(0,0,0,0.45)');
                rg.addColorStop(1, 'rgba(0,0,0,0)');
                ctx.fillStyle = rg;
                ctx.fillRect(0, 0, W, H);
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                setSpacing(`${Math.round(3 * u)}px`);
                const fit = this._fitLines(ctx, title.toUpperCase(), (px) => `${px}px 'Bebas Neue', 'Anton', Impact, sans-serif`, W * 0.86, Math.round(190 * u), Math.round(56 * u), 2);
                const lh = fit.px * 0.98;
                let y = H / 2 - ((fit.lines.length - 1) * lh) / 2 - (sub ? 26 * u : 0);
                const glow = pal[0] || '#a855f7';
                fit.lines.forEach((line) => {
                    ctx.font = `${fit.px}px 'Bebas Neue', 'Anton', Impact, sans-serif`;
                    ctx.shadowColor = glow;
                    for (const b of [42, 20, 8]) { ctx.shadowBlur = b * u; ctx.fillStyle = '#ffffff'; ctx.fillText(line, W / 2, y); }
                    y += lh;
                });
                ctx.shadowColor = 'transparent';
                if (sub) {
                    ctx.font = `600 ${Math.round(30 * u)}px 'JetBrains Mono', monospace`;
                    setSpacing(`${Math.round(6 * u)}px`);
                    ctx.fillStyle = pal[1] || '#00f5d4';
                    ctx.fillText(sub.toUpperCase(), W / 2, y - lh / 2 + 44 * u);
                }
                setSpacing('0px');
            }
        },

        async download() {
            if (!this._frame) { await this.capture(); if (!this._frame) return; }
            this.compose();
            const c = this.canvas;
            const toBlob = (q) => new Promise((r) => c.toBlob(r, 'image/jpeg', q));
            let q = 0.92;
            let blob = await toBlob(q);
            while (blob && blob.size > 1.9 * 1024 * 1024 && q > 0.6) {   // YouTube's thumbnail limit is 2 MB
                q -= 0.08;
                blob = await toBlob(q);
            }
            if (!blob) { UI.showToast('Could not save the thumbnail', 'error'); return; }
            const title = (document.getElementById('thumb-text').value || 'thumbnail').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40) || 'thumbnail';
            const a = document.createElement('a');
            const url = URL.createObjectURL(blob);
            a.href = url;
            a.download = `waveforge_thumbnail_${title}_${c.width}x${c.height}.jpg`;
            document.body.appendChild(a);
            a.click();
            a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 30000);
            UI.showToast(`🖼️ Thumbnail saved (${c.width}×${c.height}, ${Math.round(blob.size / 1024)} KB)`, 'success');
        },

        // ---------------------------------------------------------------- auto shorts
        // Finds the window with the most energy, rewarding a drop / chorus that lands in the
        // first third (a fast hook), and avoiding windows that start in silence.
        findBestClip(lenOut) {
            const speed = Math.max(0.5, Math.min(2, Number(APP_STATE.playbackSpeed) || 1));
            const total = audio.getDuration() || 0;
            const lenSrc = lenOut * speed;
            if (!total) return null;
            if (total <= lenSrc + 0.5) return { start: 0, reason: 'the whole song fits' };

            const r = APP_STATE.songAI;
            let tl = null, step = 0.25;
            if (r && r.timeline && r.timeline.energy && r.timeline.energy.length > 4) {
                tl = r.timeline.energy;
                step = r.timeline.step || 0.25;
            } else if (PredictiveChoreographer.energy && PredictiveChoreographer.energy.length > 4) {
                const src = PredictiveChoreographer.energy, every = Math.max(1, Math.round(PredictiveChoreographer.fps * step));
                tl = [];
                for (let i = 0; i < src.length; i += every) tl.push(src[i]);
            }
            const hooks = [];
            if (r && Array.isArray(r.sections)) r.sections.forEach((s) => { if (['drop', 'chorus', 'peak'].includes(s.type)) hooks.push({ t: s.start, type: s.type === 'drop' ? 'drop' : 'chorus' }); });
            (APP_STATE.predDrops || []).forEach((d) => hooks.push({ t: d, type: 'drop' }));

            if (!tl) {
                const h = hooks.slice().sort((a, b) => a.t - b.t)[0];
                if (h) return { start: Math.max(0, Math.min(total - lenSrc, h.t - 1.5)), reason: `starts just before the first ${h.type}` };
                return { start: Math.max(0, Math.min(total - lenSrc, total * 0.3)), reason: 'estimated (song analysis is still running)' };
            }

            const n = tl.length;
            const pre = new Float64Array(n + 1);
            for (let i = 0; i < n; i++) pre[i + 1] = pre[i] + (Number(tl[i]) || 0);
            const winN = Math.max(1, Math.round(lenSrc / step));
            const firstN = Math.max(1, Math.round(1 / step));
            let best = null;
            for (let i = 0; i + winN <= n; i++) {
                const start = i * step;
                if (start + lenSrc > total) break;
                const mean = (pre[i + winN] - pre[i]) / winN;
                let bonus = 0, hook = null;
                for (const h of hooks) {
                    const rel = h.t - start;
                    if (rel >= 0.4 && rel <= lenSrc * 0.35) {
                        const b = h.type === 'drop' ? 0.14 : 0.11;
                        if (b > bonus) { bonus = b; hook = { type: h.type, rel, t: h.t }; }
                    }
                }
                const firstMean = (pre[Math.min(n, i + firstN)] - pre[i]) / firstN;
                const score = mean + bonus - (firstMean < 0.12 ? 0.08 : 0);
                if (!best || score > best.score) best = { start, score, hook };
            }
            if (!best) return { start: 0, reason: 'from the start' };
            let start = best.start;
            // land the hook ~1.2 s in: long enough to feel it coming, short enough to stop the scroll
            if (best.hook && best.hook.rel > 1.2) start = Math.max(0, Math.min(total - lenSrc, start + best.hook.rel - 1.2));
            const hookIn = best.hook ? (best.hook.t - start) / speed : 0;   // seconds into the exported clip
            const reason = best.hook
                ? (hookIn <= 2 ? `the ${best.hook.type} hits about 1 s in` : `the ${best.hook.type} hits ${Math.round(hookIn)} s in`)
                : 'the highest-energy part of the song';
            return { start, reason };
        },

        autoShorts() {
            const $ = (id) => document.getElementById(id);
            if (!audio || !audio.hasAudio()) {
                UI.showToast('Load a song first, then Auto Shorts finds its best moment', 'info');
                return;
            }
            const durEl = $('export-duration');
            let len = parseInt(durEl && durEl.value, 10);
            if (!(len >= 10 && len <= 60)) { len = 30; if (durEl) durEl.value = '30'; }
            const pick = this.findBestClip(len);
            if (!pick) { UI.showToast('Could not read this song yet. Try again in a moment.', 'warning'); return; }

            const startEl = $('export-start-time');
            if (startEl) startEl.value = pick.start.toFixed(1);
            CONFIG.aspectRatio = '9:16';
            const expAspect = $('export-aspect');
            if (expAspect) expAspect.value = '9:16';
            const sAspect = $('set-aspect');
            if (sAspect) sAspect.value = '9:16';
            const silent = $('export-silent');
            if (silent) silent.checked = false;
            persistConfig();

            const speed = Number(APP_STATE.playbackSpeed) || 1;
            const fmt = (t) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
            const end = Math.min(audio.getDuration() || 0, pick.start + len * speed);
            const msg = `🎯 Best ${len}s Short: ${fmt(pick.start)}–${fmt(end)} (${pick.reason}). Vertical 9:16 is set.`;
            const note = $('autoshort-note');
            if (note) { note.textContent = msg; note.classList.remove('hidden'); }
            UI.showToast(`🎯 Best ${len}s found: ${fmt(pick.start)}–${fmt(end)}`, 'success');
            if (Exporter._refreshEngineNote) Exporter._refreshEngineNote();
        }
    };

    // ============================================
    // INITIALIZATION
    // ============================================

    let audio, viz;

    document.addEventListener('DOMContentLoaded', () => {
        hydrateConfig();
        LitePreview.init();

        try { audio = new AudioEngine(); } catch (e) { console.warn('AudioEngine init deferred:', e); }
        try { viz = new VisualizerEngine(); } catch (e) { console.warn('VisualizerEngine init error:', e); }

        window.__wf = {
            CONFIG, DEFAULT_CONFIG, APP_STATE, VIS_MODS, PALETTES, UI, Exporter, TRENDING_TEMPLATES,
            get viz() { return viz; }, get audio() { return audio; },
            persistConfig, sanitizeConfig, nowSec, drawBackdropMedia, LitePreview, findLook, resolveLook, putLook, setMode, History, PredictiveChoreographer, SECTION_META
        };
        UI.init();
        setTimeout(() => History.commit(), 0);   // the first step: how the studio opened
        try { Exporter.init(); } catch (e) { console.warn('Exporter init error:', e); }
        try { CreatorTools.init(); } catch (e) { console.warn('Creator tools init error:', e); }

        const liteToggle = document.getElementById('set-lite-preview');
        const liteState = document.getElementById('lite-preview-state');
        if (liteToggle) {
            const syncLite = () => { liteToggle.checked = LitePreview.on; if (liteState) liteState.textContent = LitePreview.label(); };
            syncLite();
            liteToggle.addEventListener('change', () => {
                LitePreview.set(liteToggle.checked);
                syncLite();
                UI.showToast(LitePreview.on ? '⚡ Lite preview on: smoother playback, exports stay full quality' : '✨ Full-quality preview on', 'info');
            });
        }

        // Draw one frame right away, then start the continuous preview loop once the page
        // has finished loading, so the visualizer never competes with startup (v12.8.3)
        if (viz) {
            try { viz.renderStill(); } catch (e) {}
            const startLoop = () => { if (!viz._looping) { viz._looping = true; viz.loop(); } };
            if (document.readyState === 'complete') setTimeout(startLoop, 0);
            else window.addEventListener('load', () => setTimeout(startLoop, 0), { once: true });
            setTimeout(startLoop, 4000);   // safety net if a slow resource delays 'load'
        }

        const urlParams = new URLSearchParams(window.location.search);
        const wantLook = urlParams.get('template') || urlParams.get('preset');
        if (wantLook && findLook(wantLook)) {
            UI.applyTemplate(wantLook);
            applyUrlParams(urlParams);   // ?template=…&palette=…&mode=… refine the look
            sanitizeConfig();
            UI.syncAll();
            persistConfig();
        }
        // v12.8.3: an old or mistyped link no longer fails silently
        const badTpl = Boolean(wantLook) && !findLook(wantLook);
        const badMode = urlParams.has('mode') && !VIS_MODS[parseInt(urlParams.get('mode'), 10)];
        if (badTpl || badMode) {
            setTimeout(() => UI.showToast(badTpl ? "That preset wasn't found, so the default look is loaded" : "That visualizer mode wasn't found, so the default one is loaded", 'warning'), 900);
        }
        if (urlParams.has('whatsnew')) setTimeout(() => CreatorTools.openWhatsNew(), 500);
        // The link has done its job: without this, every reload would undo the edits made since
        try {
            ['template', 'preset', 'mode', 'palette', 'sens', 'aspect', 'title', 'artist', 'whatsnew'].forEach((k) => urlParams.delete(k));
            const q = urlParams.toString();
            const hash = /^#p=/.test(location.hash) ? '' : location.hash;
            history.replaceState(null, '', location.pathname + (q ? '?' + q : '') + hash);
        } catch (e) {}

        console.log('%c🧠 WaveForge Studio v12.11.0 — Emotion Studio', 'color: #a855f7; font-size: 20px; font-weight: bold;');
    });

    if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('sw.js').then(r => r.update()).catch(() => {});
        });
    }
})();
