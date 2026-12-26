#!/usr/bin/env node
// Regenerates doc/banner-light.gif and doc/banner-dark.gif from the real
// winkfold SVG output.
//
//   1. Renders the banner avatars with `dart run tool/render_banner_svgs.dart`
//   2. Inlines each SVG into a Chromium page and seeks every CSS animation
//      through a shared seamless loop via the Web Animations API
//   3. Captures one PNG per frame and assembles the GIFs with ffmpeg
//
// Requirements: Flutter/Dart on PATH, ffmpeg on PATH, Chromium (set
// CHROMIUM_PATH if it is not at a standard location) and `npm install` in
// this tool/ directory for playwright-core.
//
// Usage (from packages/flutter): node tool/make-banner.mjs

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const here = dirname(fileURLToPath(import.meta.url));
const pkgDir = resolve(here, '..');
const docDir = join(pkgDir, 'doc');

const WIDTH = 1000;
const HEIGHT = 220;
const SIZE = 108;
const FPS = 20;
const LOOP_SECONDS = 3.8;
const FRAMES = Math.round(LOOP_SECONDS * FPS);

const THEMES = {
  light: '#faf9f5',
  dark: '#121116',
};

const CHROMIUM_CANDIDATES = [
  process.env.CHROMIUM_PATH,
  '/usr/local/bin/chromium',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
  '/usr/bin/google-chrome',
];

function findChromium() {
  for (const candidate of CHROMIUM_CANDIDATES) {
    if (candidate && existsSync(candidate)) return candidate;
  }
  throw new Error('Chromium not found; set CHROMIUM_PATH to a Chrome/Chromium binary.');
}

function renderSources(workDir) {
  const out = execFileSync(
    'dart',
    ['run', 'tool/render_banner_svgs.dart', workDir],
    { cwd: pkgDir, encoding: 'utf8' },
  );
  const line = out.trim().split('\n').pop();
  return JSON.parse(line);
}

function pageHtml(manifest) {
  const tiles = manifest
    .map((entry) => {
      const svg = readFileSync(entry.file, 'utf8');
      return `<div class="tile" title="${entry.id}">${svg}</div>`;
    })
    .join('\n');
  return `<!doctype html>
<html>
<head>
<meta charset="utf-8">
<style>
  html, body { margin: 0; padding: 0; width: ${WIDTH}px; height: ${HEIGHT}px; overflow: hidden; }
  body { display: flex; align-items: center; justify-content: center; background: #faf9f5; }
  .row { display: flex; align-items: center; gap: ${(WIDTH - manifest.length * SIZE) / (manifest.length + 1)}px; }
  .tile { width: ${SIZE}px; height: ${SIZE}px; flex: 0 0 ${SIZE}px; }
  .tile svg { display: block; width: 100%; height: 100%; }
</style>
</head>
<body><div class="row">
${tiles}
</div></body>
</html>`;
}

async function captureFrames(page, theme, background, framesDir) {
  const loopMs = LOOP_SECONDS * 1000;
  await page.evaluate(({ bg, loopMs }) => {
    document.body.style.background = bg;
    const animations = document.getAnimations();
    for (const animation of animations) {
      animation.pause();
    }
    const rates = animations.map((animation) => {
      const duration = animation.effect.getTiming().duration;
      const d = typeof duration === 'number' && duration > 0 ? duration : 1000;
      const loops = Math.max(1, Math.round(loopMs / d));
      const rate = (loops * d) / loopMs;
      animation.playbackRate = rate;
      return rate;
    });
    window.__wfRates = rates;
    window.__wfAnimations = animations;
  }, { bg: background, loopMs });

  for (let frame = 0; frame < FRAMES; frame++) {
    const t = (frame / FPS) * 1000;
    await page.evaluate((ms) => {
      const animations = window.__wfAnimations;
      const rates = window.__wfRates;
      for (let i = 0; i < animations.length; i++) {
        animations[i].currentTime = ms * rates[i];
      }
      return new Promise((done) => requestAnimationFrame(() => done(null)));
    }, t);
    await page.screenshot({
      path: join(framesDir, `frame-${String(frame).padStart(3, '0')}.png`),
      clip: { x: 0, y: 0, width: WIDTH, height: HEIGHT },
    });
  }
}

function encodeGif(framesDir, outFile) {
  const palette = join(framesDir, 'palette.png');
  const input = join(framesDir, 'frame-%03d.png');
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-loglevel', 'error',
      '-framerate', String(FPS),
      '-i', input,
      '-vf', 'palettegen=max_colors=128:stats_mode=diff',
      palette,
    ],
    { stdio: 'inherit' },
  );
  execFileSync(
    'ffmpeg',
    [
      '-y',
      '-loglevel', 'error',
      '-framerate', String(FPS),
      '-i', input,
      '-i', palette,
      '-lavfi', 'paletteuse=dither=bayer:bayer_scale=3:diff_mode=rectangle',
      '-loop', '0',
      outFile,
    ],
    { stdio: 'inherit' },
  );
}

async function main() {
  mkdirSync(docDir, { recursive: true });
  const scratch = mkdtempSync(join(tmpdir(), 'winkfold-banner-'));
  const svgDir = join(scratch, 'svg');
  const manifest = renderSources(svgDir);

  const browser = await chromium.launch({
    executablePath: findChromium(),
    args: ['--no-sandbox', '--force-color-profile=srgb', '--disable-lcd-text'],
  });
  try {
    const page = await browser.newPage({
      viewport: { width: WIDTH, height: HEIGHT },
      deviceScaleFactor: 1,
    });
    await page.setContent(pageHtml(manifest), { waitUntil: 'load' });
    for (const [theme, background] of Object.entries(THEMES)) {
      const framesDir = join(scratch, `frames-${theme}`);
      mkdirSync(framesDir, { recursive: true });
      await captureFrames(page, theme, background, framesDir);
      const outFile = join(docDir, `banner-${theme}.gif`);
      encodeGif(framesDir, outFile);
      console.log(`${theme}: ${outFile}`);
    }
  } finally {
    await browser.close();
    rmSync(scratch, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
