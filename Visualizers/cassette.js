/*
 * WaveForge — Retro Cassette Deck mode (mode 5) — NEW in v12.0
 * Built for Cozy Lo-Fi, Chillhop, Study Beats & Nostalgic Vaporwave.
 * Features a detailed analog cassette shell, dual spinning 6-spoke reels,
 * live backlit analog VU needles, custom track label, and warm ambient glow.
 */
(function (registry) {
    'use strict';

    registry[5] = {
        name: 'Retro Cassette',
        icon: '📼',
        desc: 'Cozy analog cassette deck with spinning tape reels, live VU meters & warm Lo-Fi glow.',
        ownBackground: true,

        render(engine, ctx, w, h, cx, cy, data, isBeat) {
            const state = engine.state;
            const config = engine.config;
            const freqData = data.freq;
            const t = engine.nowSec();
            const isActive = state.isPlaying || state.exportTime !== null;
            const minDim = engine.getActiveMinDim ? engine.getActiveMinDim(w, h) : Math.min(w, h);
            const resScale = Math.max(0.55, minDim / 500);

            const dt = state.lastCassT ? Math.min(Math.abs(t - state.lastCassT), 0.1) : 0.016;
            state.lastCassT = t;

            // Compute warm L/R-like VU energy (low-mids vs upper-mids, skipping DC 0..2)
            let vuL = 0, vuR = 0;
            if (isActive) {
                for (let i = 3; i < Math.min(28, freqData.length); i++) vuL += freqData[i];
                vuL = Math.min(1, ((vuL / 25) / 255) * (config.sensitivity || 1.35) * 0.85);
                for (let i = 28; i < Math.min(90, freqData.length); i++) vuR += freqData[i];
                vuR = Math.min(1, ((vuR / 62) / 255) * (config.sensitivity || 1.35) * 0.95);
            }
            if (state.vuLSmooth === undefined) { state.vuLSmooth = 0; state.vuRSmooth = 0; }
            state.vuLSmooth += (vuL - state.vuLSmooth) * Math.min(1, dt * 11);
            state.vuRSmooth += (vuR - state.vuRSmooth) * Math.min(1, dt * 11);

            // Smooth tape reel rotation
            if (state.reelSpeed === undefined) state.reelSpeed = 0;
            const targetSp = isActive ? (1.45 * (state.playbackSpeed || 1)) : 0;
            state.reelSpeed += (targetSp - state.reelSpeed) * Math.min(1, dt * 5);
            state.reelAngle = (state.reelAngle || 0) + state.reelSpeed * dt;

            const c0 = engine.getColor(0);
            const c1 = engine.getColor(1);

            // 1. Warm Analog Studio Backdrop
            ctx.fillStyle = '#0c090a';
            ctx.fillRect(0, 0, w, h);

            const bgMedia = (state.bgVideo && state.bgVideo.readyState >= 2 && state.bgVideo.videoWidth > 0)
                ? state.bgVideo
                : state.bgImg;
            if (bgMedia) {
                const mw = bgMedia.videoWidth || bgMedia.width || 1;
                const mh = bgMedia.videoHeight || bgMedia.height || 1;
                const scale = Math.max(w / mw, h / mh);
                ctx.save();
                ctx.globalAlpha = ((config.bgOpacity || 80) / 100) * 0.48;
                if (engine.drawBackdrop) engine.drawBackdrop(ctx, bgMedia, w, h); else ctx.drawImage(bgMedia, (w - mw * scale) / 2, (h - mh * scale) / 2, mw * scale, mh * scale);
                ctx.restore();
            }

            const warmVig = ctx.createRadialGradient(cx, cy, minDim * 0.08, cx, cy, Math.max(w, h) * 0.72);
            warmVig.addColorStop(0, c0 + (isBeat && isActive ? '34' : '24'));
            warmVig.addColorStop(0.55, 'rgba(18, 13, 14, 0.78)');
            warmVig.addColorStop(1, 'rgba(7, 5, 6, 0.96)');
            ctx.fillStyle = warmVig;
            ctx.fillRect(0, 0, w, h);

            // 2. Cassette Shell Dimensions (1.6 : 1 classic ratio, fits both 16:9 and 9:16 cleanly)
            // v12.8.1: the deck + VU meters block (1.36 × shell height) is sized to the frame height
            // and centred as one block, so the meters never slide under the studio's bottom
            // controls on laptop-height windows (in the live preview the block sits slightly higher).
            const isExportFrame = Boolean(state.exportCanvas && w === state.exportCanvas.width && h === state.exportCanvas.height);
            const fb = engine.getActiveFrameBounds ? engine.getActiveFrameBounds(w, h, isExportFrame) : { fw: w, fh: h };
            const shellW = Math.min(w * 0.84, minDim * 0.86, (fb.fh * 0.66) / (0.63 * 1.36));
            const shellH = shellW * 0.63;
            const blockH = shellH * 1.36;
            const blockCy = isExportFrame ? cy : cy - fb.fh * 0.04;
            const sx = cx - shellW / 2;
            const sy = blockCy - blockH / 2;
            const cornerR = shellW * 0.045;

            ctx.save();
            // Subtle drop shadow
            ctx.shadowBlur = 38 * resScale;
            ctx.shadowColor = 'rgba(0, 0, 0, 0.82)';

            // Outer translucent smoked-plastic cassette shell
            const shellGrad = ctx.createLinearGradient(sx, sy, sx, sy + shellH);
            shellGrad.addColorStop(0, '#221f24');
            shellGrad.addColorStop(0.5, '#161419');
            shellGrad.addColorStop(1, '#100e13');
            ctx.fillStyle = shellGrad;
            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(sx, sy, shellW, shellH, cornerR);
            else ctx.rect(sx, sy, shellW, shellH);
            ctx.fill();
            ctx.shadowBlur = 0;

            ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
            ctx.lineWidth = Math.max(1.5, 2 * resScale);
            ctx.stroke();

            // 4 corner screws
            const screwOff = shellW * 0.042;
            const screwR = shellW * 0.013;
            [[sx + screwOff, sy + screwOff], [sx + shellW - screwOff, sy + screwOff],
             [sx + screwOff, sy + shellH - screwOff], [sx + shellW - screwOff, sy + shellH - screwOff]].forEach(([px, py]) => {
                ctx.fillStyle = '#0a090c';
                ctx.beginPath(); ctx.arc(px, py, screwR, 0, Math.PI * 2); ctx.fill();
                ctx.strokeStyle = 'rgba(255,255,255,0.22)';
                ctx.lineWidth = 1 * resScale;
                ctx.beginPath();
                ctx.moveTo(px - screwR * 0.6, py); ctx.lineTo(px + screwR * 0.6, py);
                ctx.stroke();
            });

            // 3. Vintage Paper Label Strip on top half
            const lblX = sx + shellW * 0.075;
            const lblY = sy + shellH * 0.095;
            const lblW = shellW * 0.85;
            const lblH = shellH * 0.62;
            const lblGrad = ctx.createLinearGradient(lblX, lblY, lblX, lblY + lblH);
            lblGrad.addColorStop(0, '#f5efe6');
            lblGrad.addColorStop(0.32, '#ebe1d3');
            lblGrad.addColorStop(0.321, c0);
            lblGrad.addColorStop(0.45, c1);
            lblGrad.addColorStop(0.451, '#1d1a21');
            lblGrad.addColorStop(1, '#16141a');

            ctx.fillStyle = lblGrad;
            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(lblX, lblY, lblW, lblH, shellW * 0.022);
            else ctx.rect(lblX, lblY, lblW, lblH);
            ctx.fill();

            // Label Typography (uses user's custom overlayTitle or trackTitleLabel!)
            const rawTitle = (config.overlayTitle || state.trackTitleLabel || 'LO-FI TAPE · SIDE A').toUpperCase();
            const safeTitle = rawTitle.length > 26 ? rawTitle.slice(0, 25) + '…' : rawTitle;
            ctx.fillStyle = '#18181b';
            ctx.font = `700 ${Math.max(10, Math.round(shellW * 0.038))}px "JetBrains Mono", monospace`;
            ctx.textAlign = 'left';
            ctx.textBaseline = 'middle';
            ctx.fillText('A', lblX + lblW * 0.04, lblY + lblH * 0.16);
            ctx.textAlign = 'center';
            ctx.font = `600 ${Math.max(9, Math.round(shellW * 0.031))}px "Plus Jakarta Sans", sans-serif`;
            ctx.fillText(safeTitle, cx, lblY + lblH * 0.16);
            ctx.textAlign = 'right';
            ctx.font = `600 ${Math.max(8, Math.round(shellW * 0.024))}px "JetBrains Mono", monospace`;
            ctx.fillStyle = '#52525b';
            ctx.fillText('C-90', lblX + lblW * 0.96, lblY + lblH * 0.16);

            // 4. Center Translucent Tape Window + Dual Spinning Reels
            const winW = lblW * 0.66;
            const winH = lblH * 0.42;
            const winX = cx - winW / 2;
            const winY = lblY + lblH * 0.50;

            ctx.fillStyle = '#09080c';
            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(winX, winY, winW, winH, winH * 0.48);
            else ctx.rect(winX, winY, winW, winH);
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.16)';
            ctx.lineWidth = 1.4 * resScale;
            ctx.stroke();

            const drawReel = (rx, ry, tapeR) => {
                ctx.save();
                ctx.translate(rx, ry);

                // Dark brown magnetic tape pack wound around reel
                ctx.fillStyle = '#2b1c15';
                ctx.beginPath();
                ctx.arc(0, 0, tapeR, 0, Math.PI * 2);
                ctx.fill();

                // Rotating white 6-tooth hub
                ctx.rotate(state.reelAngle);
                const hubR = winH * 0.34;
                ctx.fillStyle = '#e4e4e7';
                ctx.beginPath();
                ctx.arc(0, 0, hubR, 0, Math.PI * 2);
                ctx.fill();

                ctx.fillStyle = '#18181b';
                ctx.beginPath();
                ctx.arc(0, 0, hubR * 0.62, 0, Math.PI * 2);
                ctx.fill();

                // 6 inner drive teeth
                ctx.fillStyle = '#e4e4e7';
                for (let k = 0; k < 6; k++) {
                    const a = (k / 6) * Math.PI * 2;
                    ctx.save();
                    ctx.rotate(a);
                    ctx.fillRect(-hubR * 0.1, -hubR * 0.62, hubR * 0.2, hubR * 0.25);
                    ctx.restore();
                }
                ctx.restore();
            };

            const reelY = winY + winH / 2;
            const leftReelX = winX + winW * 0.23;
            const rightReelX = winX + winW * 0.77;
            ctx.save();
            ctx.beginPath();
            if (ctx.roundRect) ctx.roundRect(winX, winY, winW, winH, winH * 0.48);
            else ctx.rect(winX, winY, winW, winH);
            ctx.clip();
            drawReel(leftReelX, reelY, winH * 0.56);
            drawReel(rightReelX, reelY, winH * 0.44);
            ctx.restore();

            // Bottom trapezoid head bridge
            const trapTopW = shellW * 0.56;
            const trapBotW = shellW * 0.64;
            const trapH = shellH * 0.17;
            const trapY = sy + shellH - trapH;
            ctx.fillStyle = '#1e1b22';
            ctx.beginPath();
            ctx.moveTo(cx - trapTopW / 2, trapY);
            ctx.lineTo(cx + trapTopW / 2, trapY);
            ctx.lineTo(cx + trapBotW / 2, sy + shellH);
            ctx.lineTo(cx - trapBotW / 2, sy + shellH);
            ctx.closePath();
            ctx.fill();
            ctx.strokeStyle = 'rgba(255,255,255,0.12)';
            ctx.stroke();

            // 5. Dual Warm Backlit Analog VU Meters beneath the cassette
            const vuGap = shellW * 0.04;
            const vuW = (shellW - vuGap) * 0.46;
            const vuH = shellH * 0.28;
            const vuY = sy + shellH + shellH * 0.08;

            const drawVuMeter = (vx, vy, val, label) => {
                ctx.save();
                // Warm amber backlit screen
                const bgG = ctx.createLinearGradient(vx, vy, vx, vy + vuH);
                bgG.addColorStop(0, '#2b1e12');
                bgG.addColorStop(1, '#1a1109');
                ctx.fillStyle = bgG;
                ctx.beginPath();
                if (ctx.roundRect) ctx.roundRect(vx, vy, vuW, vuH, 6 * resScale);
                else ctx.rect(vx, vy, vuW, vuH);
                ctx.fill();
                ctx.strokeStyle = c0 + '66';
                ctx.lineWidth = 1.4 * resScale;
                ctx.stroke();
                // v12.8.1: everything below stays inside the meter window (the needle's pivot sits
                // below the window, like a real VU meter, so its base is hidden instead of overflowing)
                ctx.clip();

                // Scale arc
                const pivX = vx + vuW / 2;
                const pivY = vy + vuH * 1.12;
                const arcR = vuH * 0.86;
                ctx.strokeStyle = 'rgba(254, 243, 199, 0.45)';
                ctx.lineWidth = 1.3 * resScale;
                ctx.beginPath();
                ctx.arc(pivX, pivY, arcR, -Math.PI * 0.78, -Math.PI * 0.34);
                ctx.stroke();

                // Red peak zone
                ctx.strokeStyle = '#ef4444';
                ctx.beginPath();
                ctx.arc(pivX, pivY, arcR, -Math.PI * 0.34, -Math.PI * 0.22);
                ctx.stroke();

                // Label
                ctx.fillStyle = 'rgba(254, 243, 199, 0.72)';
                ctx.font = `700 ${Math.max(8, Math.round(vuH * 0.19))}px "JetBrains Mono", monospace`;
                ctx.textAlign = 'left';
                ctx.fillText(label, vx + 8 * resScale, vy + 13 * resScale);

                // Needle
                const needleAng = -Math.PI * 0.78 + val * (Math.PI * 0.56);
                ctx.strokeStyle = val > 0.78 ? '#f87171' : '#fef3c7';
                ctx.lineWidth = 1.8 * resScale;
                ctx.lineCap = 'round';
                ctx.beginPath();
                ctx.moveTo(pivX, pivY);
                ctx.lineTo(pivX + Math.cos(needleAng) * (arcR * 0.96), pivY + Math.sin(needleAng) * (arcR * 0.96));
                ctx.stroke();
                ctx.restore();
            };

            drawVuMeter(cx - vuW - vuGap / 2, vuY, state.vuLSmooth, 'VU L');
            drawVuMeter(cx + vuGap / 2, vuY, state.vuRSmooth, 'VU R');

            ctx.restore();
        }
    };
})(window.WaveForgeVisualizers = window.WaveForgeVisualizers || {});
