#!/usr/bin/env bash
# ============================================================================
# WaveForge Studio v12.10.0 Emotion Studio — 1-Command GitHub Pages Deploy
# Usage (inside your cloned WaveForge repo, e.g. GitHub Codespaces):
#   unzip -o WaveForge-v12.10.0-EmotionStudio.zip && bash deploy.sh
# ============================================================================
set -euo pipefail

VERSION="v12.10.0"
echo "🎵 Starting WaveForge Studio $VERSION deployment..."

# If the ZIP was extracted into a sub-folder of the repo, copy files up to the repo root
if [ ! -d ".git" ] && [ -d "../.git" ]; then
    echo "📂 Copying files into repository root..."
    cp -Rf ./* ../
    cp -Rf ./.gitignore ./.nojekyll ./.github ../ 2>/dev/null || true
    cd ..
fi

if [ ! -d ".git" ]; then
    echo "❌ Not inside a git repository. Clone your WaveForge repo first, then run this script from its root."
    exit 1
fi

echo "🧹 Removing ZIP archives from the repo root..."
rm -f ./*.zip

# Files from earlier versions that are no longer part of WaveForge
# (v12.3.0: the Google Colab renderer was discontinued).
for old in colab; do
    if [ -e "$old" ]; then
        echo "🗑️  Removing discontinued: $old"
        rm -rf "$old"
    fi
done

echo "✅ Verifying required files..."
REQUIRED=(
    index.html visualizer.html privacy.html terms.html sw.js sitemap.xml robots.txt CNAME ads.txt
    assets/manifest.json
    assets/css/app.css assets/css/landing.css assets/css/landing-fx.css assets/css/legal.css
    assets/js/app.js assets/js/song-analyzer.js assets/js/ads.js assets/js/lyrics.js assets/js/lyrics-worker.js assets/js/webgl-fx.js assets/js/landing.js assets/js/landing-fx.js assets/js/legal.js assets/js/studio-pro.js assets/js/showcase.js made-with-waveforge.html
    Visualizers/bars.js Visualizers/wave.js Visualizers/vinyl.js Visualizers/particles.js Visualizers/edge.js
    Visualizers/rainy.js Visualizers/cassette.js Visualizers/lasers.js Visualizers/terrain.js
    Visualizers/tunnel.js Visualizers/aurora.js Visualizers/synthwave.js Visualizers/phonk.js Visualizers/radial.js Visualizers/orb.js
    assets/audio/demo-track.wav assets/audio/outro-cta.mp3
    assets/img/wave-divider.svg assets/img/eq-bars.svg
    slowed-reverb-video-maker.html lyric-video-maker.html youtube-music-visualizer.html spotify-canvas-maker.html
    album-cover-video-maker.html lofi-video-maker.html phonk-edit-maker.html waveform-video-generator.html about.html favicon.ico
    assets/css/seo.css assets/fonts/inter-latin-400-normal.woff2 assets/fonts/plus-jakarta-sans-latin-700-normal.woff2
)
for req in "${REQUIRED[@]}"; do
    if [ ! -f "$req" ]; then
        echo "❌ Missing expected file: $req"
        exit 1
    fi
done

echo "📦 Staging changes..."
git add -A

if git diff --cached --quiet; then
    echo "ℹ️ No file changes detected to commit."
else
    COMMIT_MSG="feat($VERSION): Google AdSense live (Auto ads tag on landing/privacy/terms, ads.txt, verification meta; studio ad-free); Adsterra removed; custom domain waveforgestudio.in"
    echo "📝 Committing: $COMMIT_MSG"
    git commit -m "$COMMIT_MSG"
    BRANCH=$(git rev-parse --abbrev-ref HEAD)
    echo "🚀 Pushing to origin/$BRANCH..."
    git push origin "$BRANCH"
    echo "🎉 SUCCESS! WaveForge Studio $VERSION is pushed to GitHub ($BRANCH)."
fi
