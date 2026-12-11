(function () {
    'use strict';

    // Theme Toggle
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const current = document.documentElement.getAttribute('data-theme') || 'dark';
            const next = current === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', next);
            try { localStorage.setItem('wf-theme', next); } catch (e) {}
        });
    }

    // Fixed Mobile Drawer Menu + Backdrop + Escape
    const mobileToggle = document.getElementById('mobileToggle');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileBackdrop = document.getElementById('mobileBackdrop');

    function setMobileMenu(open) {
        if (!mobileToggle || !mobileMenu) return;
        mobileMenu.classList.toggle('open', open);
        mobileToggle.classList.toggle('open', open);
        mobileToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        // inert (not aria-hidden) so the closed drawer's links can't be reached by Tab or screen readers
        if (open) mobileMenu.removeAttribute('inert'); else mobileMenu.setAttribute('inert', '');
        if (mobileBackdrop) {
            mobileBackdrop.classList.toggle('open', open);
            mobileBackdrop.setAttribute('aria-hidden', open ? 'false' : 'true');
        }
        document.body.classList.toggle('menu-open', open);
    }

    if (mobileToggle && mobileMenu) {
        mobileToggle.addEventListener('click', () => {
            setMobileMenu(!mobileMenu.classList.contains('open'));
        });
        mobileMenu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMobileMenu(false)));
        if (mobileBackdrop) mobileBackdrop.addEventListener('click', () => setMobileMenu(false));
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && mobileMenu.classList.contains('open')) {
                setMobileMenu(false);
                mobileToggle.focus();
            }
        });
    }

    // Scroll Progress Bar, Back-to-Top & Active Nav Link Highlight
    const scrollProgress = document.getElementById('scrollProgress');
    const backToTop = document.getElementById('backToTop');
    const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
    const sections = navLinks.map(a => document.querySelector(a.getAttribute('href'))).filter(Boolean);

    // Layout reads happen once per animation frame (never during load), so the
    // browser isn't forced into extra synchronous layouts (v12.8.0 forced-reflow fix)
    let scrollQueued = false;
    function queueScroll() {
        if (scrollQueued) return;
        scrollQueued = true;
        requestAnimationFrame(() => { scrollQueued = false; onScroll(); });
    }
    function onScroll() {
        const scrollTop = window.scrollY || document.documentElement.scrollTop;
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        if (scrollProgress) {
            scrollProgress.style.transform = 'scaleX(' + Math.min(1, scrollTop / maxScroll).toFixed(4) + ')';
        }
        if (backToTop) {
            backToTop.classList.toggle('visible', scrollTop > 420);
        }
        let activeId = '';
        for (const sec of sections) {
            const top = sec.getBoundingClientRect().top;
            if (top <= 140) activeId = sec.id;
        }
        navLinks.forEach(a => {
            a.classList.toggle('active-link', a.getAttribute('href') === '#' + activeId);
        });
    }
    window.addEventListener('scroll', queueScroll, { passive: true });
    if (window.scrollY > 0) queueScroll();   // restored scroll position (back/forward)

    if (backToTop) {
        backToTop.addEventListener('click', () => {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // Smooth Scroll-Reveal Observer with Safety Fallback
    const revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && revealEls.length > 0) {
        const io = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in-view');
                    io.unobserve(entry.target);
                }
            });
        }, { threshold: 0.05, rootMargin: '0px 0px -16px 0px' });
        revealEls.forEach((el) => io.observe(el));
        // Safety fallback so elements never stay hidden on deep-link jumps
        setTimeout(() => {
            revealEls.forEach((el) => {
                const r = el.getBoundingClientRect();
                if (r.top < window.innerHeight + 120) el.classList.add('in-view');
            });
        }, 700);
    } else {
        revealEls.forEach((el) => el.classList.add('in-view'));
    }

    // Mode Category Filter on Landing Page
    const filterBtns = document.querySelectorAll('.mode-filter-btn');
    const modeCards = document.querySelectorAll('.mode-showcase-card');
    if (filterBtns.length && modeCards.length) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const cat = btn.dataset.filter;
                filterBtns.forEach(b => {
                    b.classList.toggle('active', b === btn);
                    b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
                });
                modeCards.forEach(card => {
                    const cardCat = card.dataset.category || 'all';
                    const show = cat === 'all' || cardCat === cat;
                    card.classList.toggle('filtered-out', !show);
                    if (show) card.classList.add('in-view');
                });
            });
        });
    }

    // Interactive Preview Canvas (pauses when off-screen or tab hidden to save battery)
    let demoAudio = null;
    let demoCtx = null;
    let demoAnalyser = null;
    let demoFreqData = null;

    const canvas = document.getElementById('heroPreviewCanvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let previewMode = 'ring';
        let previewPalette = 'synthwave';
        let logicalW = 1120;
        let logicalH = 340;
        // Off-screen until the IntersectionObserver says otherwise, so the preview
        // animation never runs during page load (v12.8.0 main-thread fix)
        let canvasVisible = !('IntersectionObserver' in window);
        let canvasSized = false;
        let rafId = null;

        function resizePreviewCanvas() {
            const rect = canvas.getBoundingClientRect();
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            logicalW = Math.max(280, Math.round(rect.width || 1120));
            logicalH = Math.max(180, Math.round(rect.height || 340));
            canvas.width = Math.round(logicalW * dpr);
            canvas.height = Math.round(logicalH * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            canvasSized = true;
        }

        let resizeQueued = false;
        window.addEventListener('resize', () => {
            if (resizeQueued || !canvasSized) return;
            resizeQueued = true;
            requestAnimationFrame(() => { resizeQueued = false; resizePreviewCanvas(); });
        });

        const PALETTES = {
            synthwave: ['#a855f7', '#00f5d4', '#ff2a85', '#ffffff'],
            cyberpunk: ['#00f2ff', '#ff0099', '#ffffff', '#7b2dff'],
            fire: ['#ff0055', '#ff6600', '#ffaa00', '#ffffff'],
            matrix: ['#00ff88', '#00c4ff', '#66ffaa', '#ffffff']
        };

        document.querySelectorAll('[data-p-mode]').forEach((btn) => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('[data-p-mode]').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                previewMode = btn.getAttribute('data-p-mode');
            });
        });

        document.querySelectorAll('[data-p-pal]').forEach((btn) => {
            btn.addEventListener('click', () => {
                document.querySelectorAll('[data-p-pal]').forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                previewPalette = btn.getAttribute('data-p-pal');
            });
        });

        function renderPreview() {
            if (!canvasVisible || document.hidden) {
                rafId = null;
                return;
            }
            rafId = requestAnimationFrame(renderPreview);
            const w = logicalW;
            const h = logicalH;
            const cx = w / 2;
            const cy = h / 2;
            const t = performance.now() * 0.001;
            const pal = PALETTES[previewPalette] || PALETTES.synthwave;

            let liveBass = 0;
            let hasLiveAudio = false;
            if (demoAnalyser && demoFreqData && demoAudio && !demoAudio.paused) {
                demoAnalyser.getByteFrequencyData(demoFreqData);
                hasLiveAudio = true;
                for (let i = 0; i < 16; i++) liveBass += demoFreqData[i];
                liveBass = (liveBass / 16) / 255;
            }

            const beat = hasLiveAudio
                ? Math.min(1.2, Math.pow(liveBass, 1.5) * 1.35)
                : Math.pow(Math.max(0, Math.sin(t * 4.2)), 6);

            ctx.fillStyle = 'rgba(5, 7, 17, 0.32)';
            ctx.fillRect(0, 0, w, h);

            if (previewMode === 'ring') {
                const baseR = Math.min(cx, cy) * (0.42 + beat * 0.08);
                ctx.save();
                ctx.translate(cx, cy);

                ctx.strokeStyle = '#ffffff';
                for (let s = 0; s < 24; s++) {
                    const a = (s / 24) * Math.PI * 2 + t * 0.2;
                    const d = ((t * (0.8 + beat * 0.5) + s * 0.17) % 1) * cx * 0.9;
                    if (d > baseR) {
                        ctx.globalAlpha = 0.45;
                        ctx.beginPath();
                        ctx.moveTo(Math.cos(a) * d, Math.sin(a) * d);
                        ctx.lineTo(Math.cos(a) * (d + 12), Math.sin(a) * (d + 12));
                        ctx.stroke();
                    }
                }
                ctx.globalAlpha = 1;

                for (let layer = 0; layer < 2; layer++) {
                    ctx.beginPath();
                    const pts = 96;
                    for (let i = 0; i <= pts; i++) {
                        const a = (i / pts) * Math.PI * 2 - Math.PI / 2;
                        const symIdx = i <= pts / 2 ? i : pts - i;
                        const binVal = hasLiveAudio ? (demoFreqData[Math.min(demoFreqData.length - 1, symIdx)] / 255) : 0;
                        const wave = Math.sin(a * 6 + t * 4 + layer) * Math.cos(a * 3 - t * 3);
                        const horn = Math.max(0, Math.cos(a)) * 24 * (0.45 + beat + binVal * 0.5);
                        const r = baseR + (Math.abs(wave) * 26 + binVal * 22) * (1 + beat * 0.6) + horn + layer * 6;
                        const px = Math.cos(a) * r;
                        const py = Math.sin(a) * r;
                        if (i === 0) ctx.moveTo(px, py);
                        else ctx.lineTo(px, py);
                    }
                    ctx.closePath();
                    ctx.strokeStyle = layer === 0 ? pal[0] : '#ffffff';
                    ctx.lineWidth = layer === 0 ? 7 : 2.5;
                    ctx.shadowBlur = layer === 0 ? 24 : 10;
                    ctx.shadowColor = pal[0];
                    ctx.stroke();
                }
                ctx.shadowBlur = 0;
                ctx.beginPath();
                ctx.arc(0, 0, baseR * 0.92, 0, Math.PI * 2);
                ctx.fillStyle = '#06040e';
                ctx.fill();
                ctx.restore();
            } else if (previewMode === 'bars') {
                const count = Math.min(54, Math.max(24, Math.floor(w / 18)));
                const bw = Math.max(2, (w / 2) / count - 3);
                const grad = ctx.createLinearGradient(0, h, 0, 0);
                grad.addColorStop(0, pal[0]);
                grad.addColorStop(1, pal[1]);
                ctx.fillStyle = grad;

                for (let i = 0; i < count; i++) {
                    let env;
                    if (hasLiveAudio) {
                        const fIdx = Math.floor((i / count) * (demoFreqData.length * 0.65));
                        env = Math.max(0.08, (demoFreqData[fIdx] / 255) * 0.95);
                    } else {
                        const n = Math.sin(t * 3.2 + i * 0.3) * 0.5 + 0.5;
                        env = Math.max(0.1, (1 - i / count) * (0.45 + n * 0.55) + beat * 0.28 * (1 - i / count));
                    }
                    const bh = env * h * 0.74;
                    const xOff = i * (bw + 3);
                    ctx.fillRect(cx + xOff, cy - bh / 2, bw, bh);
                    ctx.fillRect(cx - xOff - bw, cy - bh / 2, bw, bh);
                }
            } else if (previewMode === 'tunnel') {
                ctx.save();
                ctx.translate(cx, cy);
                const rings = 14;
                const maxR = Math.hypot(cx, cy);
                for (let i = 0; i < rings; i++) {
                    const depth = ((i / rings) + t * (0.35 + beat * 0.15)) % 1;
                    const persp = Math.pow(depth, 2.2);
                    const r = Math.max(4, persp * maxR);
                    ctx.beginPath();
                    for (let s = 0; s <= 8; s++) {
                        const a = (s / 8) * Math.PI * 2 + t * 0.3 + depth;
                        const px = Math.cos(a) * r;
                        const py = Math.sin(a) * r;
                        if (s === 0) ctx.moveTo(px, py);
                        else ctx.lineTo(px, py);
                    }
                    ctx.closePath();
                    ctx.strokeStyle = pal[i % pal.length];
                    ctx.lineWidth = 1 + persp * 3;
                    ctx.globalAlpha = persp;
                    ctx.stroke();
                }
                ctx.globalAlpha = 1;
                ctx.restore();
            } else if (previewMode === 'synth') {
                const horY = h * 0.55;
                const sunR = h * (0.23 + beat * 0.035);
                const sunGrad = ctx.createLinearGradient(cx, horY - sunR * 1.25, cx, horY + sunR * 0.2);
                sunGrad.addColorStop(0, pal[2] || pal[0]);
                sunGrad.addColorStop(1, pal[0]);
                ctx.fillStyle = sunGrad;
                ctx.beginPath();
                ctx.arc(cx, horY - sunR * 0.22, sunR, 0, Math.PI * 2);
                ctx.fill();

                // Retro sun scanline slices
                ctx.fillStyle = '#060914';
                for (let s = 0; s < 5; s++) {
                    const sy = horY - sunR * 0.12 - s * (sunR * 0.14);
                    ctx.fillRect(cx - sunR - 2, sy, sunR * 2 + 4, 2 + s * 0.7);
                }

                // Ground plane
                ctx.fillStyle = '#060914';
                ctx.fillRect(0, horY, w, h - horY);
                ctx.strokeStyle = pal[1];
                ctx.lineWidth = 1.2;

                // Perspective vertical lines
                for (let i = -14; i <= 14; i++) {
                    ctx.beginPath();
                    ctx.moveTo(cx + i * 18, horY);
                    ctx.lineTo(cx + i * 120, h);
                    ctx.stroke();
                }

                // Animated horizontal perspective grid lines
                const speed = (t * (0.7 + beat * 0.2)) % 1;
                for (let r = 0; r < 10; r++) {
                    const p = Math.pow((r + speed) / 10, 2.1);
                    const gy = horY + p * (h - horY);
                    ctx.globalAlpha = 0.25 + p * 0.75;
                    ctx.beginPath();
                    ctx.moveTo(0, gy);
                    ctx.lineTo(w, gy);
                    ctx.stroke();
                }
                ctx.globalAlpha = 1;
            }
        }

        function startPreviewLoop() {
            if (!rafId && canvasVisible && !document.hidden) {
                if (!canvasSized) resizePreviewCanvas();
                rafId = requestAnimationFrame(renderPreview);
            }
        }

        if ('IntersectionObserver' in window) {
            const canvasObs = new IntersectionObserver((entries) => {
                canvasVisible = entries[0].isIntersecting;
                if (canvasVisible) startPreviewLoop();
            }, { threshold: 0.02 });
            canvasObs.observe(canvas);
        }
        document.addEventListener('visibilitychange', startPreviewLoop);
        startPreviewLoop();
    }

    // Built-in Demo Audio Toggle
    const previewAudioBtn = document.getElementById('previewAudioBtn');
    if (previewAudioBtn) {
        previewAudioBtn.addEventListener('click', () => {
            if (!demoAudio) {
                demoAudio = new Audio('assets/audio/demo-track.wav');
                demoAudio.loop = true;
                demoAudio.volume = 0.75;
                try {
                    const AudioContext = window.AudioContext || window.webkitAudioContext;
                    if (AudioContext) {
                        demoCtx = new AudioContext();
                        demoAnalyser = demoCtx.createAnalyser();
                        demoAnalyser.fftSize = 256;
                        demoAnalyser.smoothingTimeConstant = 0.82;
                        demoFreqData = new Uint8Array(demoAnalyser.frequencyBinCount);
                        const src = demoCtx.createMediaElementSource(demoAudio);
                        src.connect(demoAnalyser);
                        demoAnalyser.connect(demoCtx.destination);
                    }
                } catch (e) {}
            }
            if (demoCtx && demoCtx.state === 'suspended') {
                demoCtx.resume().catch(() => {});
            }
            if (demoAudio.paused) {
                demoAudio.play().then(() => {
                    previewAudioBtn.classList.add('playing');
                    previewAudioBtn.innerHTML = '<span>⏸ Pause Demo Audio</span>';
                }).catch(() => {});
            } else {
                demoAudio.pause();
                previewAudioBtn.classList.remove('playing');
                previewAudioBtn.innerHTML = '<span>🔊 Play Demo Audio</span>';
            }
        });
    }

    // Smooth FAQ Accordion
    document.querySelectorAll('.faq-q').forEach(btn => {
        btn.addEventListener('click', () => {
            const item = btn.parentElement;
            const open = item.classList.toggle('open');
            btn.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
    });

    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // ============================================
    // HOVER VIDEO PREVIEWS — mode & template cards
    //  • Mouse / pen / keyboard: play while hovered or focused (works for everyone — it's the
    //    visitor's own action, so it also runs with "reduce motion" on).
    //  • Touch-only devices: auto-play the 2 cards nearest the middle of the screen, unless
    //    reduced motion or Data Saver is on.
    //  • If the browser blocks playback (iOS Low Power Mode, "block autoplay" settings), the
    //    badge becomes a "Tap to play" button that starts the clip with a real user gesture.
    //  Clips download only when first played (preload="none").
    // ============================================
    (function initCardPreviews() {
        const boxes = Array.from(document.querySelectorAll('.wf-preview'));
        if (!boxes.length) return;
        const mq = (q) => !!(window.matchMedia && window.matchMedia(q).matches);
        const reduceMotion = mq('(prefers-reduced-motion: reduce)');
        const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
        const saveData = !!(conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || '')));
        const touchOnly = mq('(hover: none)') && !mq('(any-hover: hover)');
        const autoPlayInView = touchOnly && !reduceMotion && !saveData;

        const videoOf = (box) => box.querySelector('video.wf-preview-video');
        const hintOf = (box) => box.querySelector('.wf-preview-hint');
        const setHint = (box, text) => { const h = hintOf(box); if (h) h.textContent = text; };
        const idleHint = touchOnly ? '▶ Tap to preview' : '▶ Preview';
        boxes.forEach((box) => { if (!autoPlayInView && touchOnly) setHint(box, idleHint); });

        const play = (box, fromGesture) => {
            const v = videoOf(box);
            if (!v) return;
            if (!v.paused && !v.ended) return;                         // already playing
            if (!v.getAttribute('src') && v.dataset.src) { v.src = v.dataset.src; v.load(); }
            v.muted = true;
            const p = v.play();
            if (p && typeof p.catch === 'function') {
                p.catch((err) => {
                    if (err && err.name === 'AbortError') return;          // paused again before it started
                    box.classList.add('needs-tap');
                    setHint(box, touchOnly ? '▶ Tap to play' : '▶ Click to play');
                    if (fromGesture) box.classList.remove('is-playing');
                });
            }
        };
        const stop = (box) => {
            const v = videoOf(box);
            box.classList.remove('is-playing');
            if (v && !v.paused) v.pause();
        };

        boxes.forEach((box) => {
            const v = videoOf(box);
            if (!v) return;
            v.muted = true;
            v.addEventListener('playing', () => { box.classList.add('is-playing'); box.classList.remove('needs-tap'); });
            v.addEventListener('pause', () => box.classList.remove('is-playing'));
            v.addEventListener('error', () => box.classList.remove('is-playing'));

            const card = box.closest('.tpl-landing-card, .mode-showcase-card') || box;
            // Mouse / pen hover (pointer events ignore touch so taps still open the studio)
            card.addEventListener('pointerenter', (e) => { if (e.pointerType !== 'touch') play(box); });
            card.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') stop(box); });
            card.addEventListener('focusin', () => play(box));
            card.addEventListener('focusout', () => stop(box));

            // The badge is a play / pause control: preview without leaving the page
            const hint = hintOf(box);
            if (hint) {
                hint.addEventListener('click', (e) => {
                    e.preventDefault(); e.stopPropagation();
                    play(box, true);   // (hidden while playing, so clicks then go to the card link)
                });
            }
        });

        if (autoPlayInView && 'IntersectionObserver' in window) {
            const inView = new Set();
            const distanceFromCenter = (el) => {
                const r = el.getBoundingClientRect();
                return Math.abs((r.top + r.height / 2) - window.innerHeight / 2);
            };
            const refresh = () => {
                const ranked = Array.from(inView).filter((b) => b.offsetParent !== null)
                    .sort((a, b) => distanceFromCenter(a) - distanceFromCenter(b));
                ranked.forEach((box, i) => (i < 2 ? play(box) : stop(box)));
            };
            const io = new IntersectionObserver((entries) => {
                entries.forEach((e) => {
                    if (e.intersectionRatio >= 0.6) inView.add(e.target);
                    else { inView.delete(e.target); stop(e.target); }
                });
                refresh();
            }, { threshold: [0, 0.6, 1] });
            boxes.forEach((b) => io.observe(b));
            let ticking = false;
            window.addEventListener('scroll', () => {
                if (ticking) return;
                ticking = true;
                requestAnimationFrame(() => { ticking = false; refresh(); });
            }, { passive: true });
        }

        document.addEventListener('visibilitychange', () => {
            if (document.hidden) boxes.forEach(stop);
        });
    })();
})();
