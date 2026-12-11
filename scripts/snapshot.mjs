#!/usr/bin/env node
/**
 * Zero-LLM Deterministic Visual Snapshotter for Xmas Rensbo 3.
 *
 * Launches an isolated headless Chrome instance over an ephemeral CDP port
 * against a fresh local build of `docs/`, captures deterministic scene presets
 * (`--shots=`) or isolated 3D asset turnarounds (`--studio=`), optionally stitches
 * multiple frames into a single labeled contact sheet PNG (`--grid` / `--views=4`),
 * and reports console/WebGPU/WebGL errors cleanly without touching user Chrome.
 */

import { execSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';

const ALL_SHOT_IDS = [
  'outside-hero',
  'outside-yard',
  'outside-roof',
  'basement-lounge',
  'basement-spa',
  'upstairs-tree',
  'upstairs-dining',
  'people-gallery',
];

const ALL_STUDIO_IDS = [
  'mainVilla',
  'guestCottages',
  'whiteShed',
  'blueGarage',
  'electricCar',
  'patioTable',
  'pineTree',
  'rudolph',
  'woodenLadder',
  'motorcycle',
  'fireplace',
  'bookshelf',
  'christmasTree',
  'diningRoom',
  'kitchen',
  'bedroom',
  'office',
  'coatRack',
  'chessTable',
  'tuftedCouch',
  'spaTub',
  'bathroom',
  'chandelier',
  'santa',
  'dog',
  'cat',
  'katana',
  'uzi',
  'flamethrower',
  'bazooka',
  'medkit',
  'bodyArmor',
  'c4',
  'landmine',
  'fire',
  'materials',
];

const TURNTABLE_ANGLES = [
  { name: 'Front 3/4', yaw: 42, pitch: 20 },
  { name: 'Side', yaw: 130, pitch: 18 },
  { name: 'Back 3/4', yaw: 222, pitch: 20 },
  { name: 'Top 3/4', yaw: -35, pitch: 48 },
];

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

function parseArgs(argv) {
  const opts = {
    shots: null,
    studio: null,
    views: 1,
    grid: false,
    cam: null,
    level: 'level-outside',
    renderer: null,
    sky: null,
    width: 960,
    height: 840,
    t: 1.5,
    hud: false,
    openDoors: false,
    keepFrames: false,
    noBuild: false,
    out: path.resolve(process.cwd(), '.snapshots'),
  };

  for (const arg of argv) {
    if (arg === '--grid') opts.grid = true;
    else if (arg === '--hud') opts.hud = true;
    else if (arg === '--nohud') opts.hud = false;
    else if (arg === '--open-doors') opts.openDoors = true;
    else if (arg === '--keep-frames') opts.keepFrames = true;
    else if (arg === '--no-build') opts.noBuild = true;
    else if (arg.startsWith('--shots=')) opts.shots = arg.slice('--shots='.length);
    else if (arg.startsWith('--studio=')) opts.studio = arg.slice('--studio='.length);
    else if (arg.startsWith('--views=')) opts.views = Math.max(1, Number(arg.slice('--views='.length)) || 1);
    else if (arg.startsWith('--cam=')) opts.cam = arg.slice('--cam='.length);
    else if (arg.startsWith('--level=')) opts.level = arg.slice('--level='.length);
    else if (arg.startsWith('--renderer=')) opts.renderer = arg.slice('--renderer='.length);
    else if (arg.startsWith('--sky=')) opts.sky = arg.slice('--sky='.length);
    else if (arg.startsWith('--width=')) opts.width = Math.max(256, Number(arg.slice('--width='.length)) || 960);
    else if (arg.startsWith('--height=')) opts.height = Math.max(256, Number(arg.slice('--height='.length)) || 840);
    else if (arg.startsWith('--t=')) opts.t = Number(arg.slice('--t='.length));
    else if (arg.startsWith('--out=')) opts.out = path.resolve(process.cwd(), arg.slice('--out='.length));
  }

  return opts;
}

function findChromeBinary() {
  const candidates = [
    process.env.CHROME_BIN,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].filter(Boolean);
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  throw new Error('Could not find Google Chrome / Chromium binary. Set CHROME_BIN if installed elsewhere.');
}

async function startStaticServer(docsDir) {
  const server = http.createServer((req, res) => {
    const urlPath = (req.url || '/').split('?')[0];
    if (urlPath === '/favicon.ico') {
      res.writeHead(204);
      res.end();
      return;
    }
    const relPath = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
    const filePath = path.join(docsDir, relPath);
    if (!filePath.startsWith(docsDir) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      res.writeHead(404);
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath);
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    });
    fs.createReadStream(filePath).pipe(res);
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  return server;
}

async function launchHeadlessChrome(chromeBin, width, height) {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'rensbo-snap-'));
  const proc = spawn(
    chromeBin,
    [
      '--headless=new',
      '--remote-debugging-port=0',
      `--user-data-dir=${tmpDir}`,
      '--no-first-run',
      '--no-default-browser-check',
      `--window-size=${width},${height}`,
      'about:blank',
    ],
    { stdio: ['ignore', 'pipe', 'pipe'] }
  );

  const wsUrl = await new Promise((resolve, reject) => {
    let stderr = '';
    const timer = setTimeout(() => reject(new Error(`Chrome launch timeout. stderr=${stderr}`)), 12000);
    proc.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
      const match = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (match) {
        clearTimeout(timer);
        resolve(match[1]);
      }
    });
    proc.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Chrome exited early with code ${code}. stderr=${stderr}`));
    });
  });

  const cdpPort = new URL(wsUrl).port;
  const targets = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json();
  const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });

  let nextId = 1;
  const pending = new Map();
  const events = [];
  ws.addEventListener('message', (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
      else resolve(msg.result);
    } else if (msg.method) {
      for (const listener of events) listener(msg);
    }
  });

  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const id = nextId++;
      pending.set(id, { resolve, reject });
      ws.send(JSON.stringify({ id, method, params }));
    });

  return {
    send,
    onEvent: (fn) => events.push(fn),
    close: () => {
      try {
        ws.close();
      } catch {
        // ignore
      }
      try {
        proc.kill('SIGKILL');
      } catch {
        // ignore
      }
      try {
        fs.rmSync(tmpDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 50 });
      } catch {
        // ignore Chrome temp dir lock race
      }
    },
  };
}

async function evaluate(cdp, expression) {
  const res = await cdp.send('Runtime.evaluate', {
    expression,
    awaitPromise: true,
    returnByValue: true,
  });
  if (res.exceptionDetails) {
    throw new Error(res.exceptionDetails.text || 'Evaluation failed');
  }
  return res.result?.value;
}

async function waitForSnapReady(cdp, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const ready = await evaluate(cdp, 'Boolean(window.__SNAP_READY__)');
    if (ready) {
      return await evaluate(cdp, 'window.__SNAP_META__ || null');
    }
    await new Promise((r) => setTimeout(r, 40));
  }
  throw new Error(`Timed out after ${timeoutMs}ms waiting for window.__SNAP_READY__`);
}

async function stitchContactSheet(cdp, items, columns) {
  const payload = JSON.stringify({ items, columns });
  const dataUrl = await evaluate(
    cdp,
    `(async () => {
      const { items, columns } = ${payload};
      const cols = Math.min(columns, Math.max(1, items.length));
      const rows = Math.ceil(items.length / cols);
      const loadImg = (b64) => new Promise((res, rej) => {
        const img = new Image();
        img.onload = () => res(img);
        img.onerror = rej;
        img.src = 'data:image/png;base64,' + b64;
      });
      const imgs = await Promise.all(items.map((it) => loadImg(it.base64)));
      const cellW = Math.min(640, imgs[0]?.width || 640);
      const scale = cellW / (imgs[0]?.width || 640);
      const headerH = 38;
      const cellH = Math.round((imgs[0]?.height || 560) * scale);
      const pad = 14;
      const canvas = document.createElement('canvas');
      canvas.width = cols * cellW + (cols + 1) * pad;
      canvas.height = rows * (cellH + headerH) + (rows + 1) * pad;
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#090d18';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      for (let i = 0; i < items.length; i++) {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const x = pad + c * (cellW + pad);
        const y = pad + r * (cellH + headerH + pad);
        ctx.fillStyle = '#12192c';
        ctx.fillRect(x, y, cellW, headerH + cellH);
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = 2;
        ctx.strokeRect(x + 1, y + 1, cellW - 2, headerH + cellH - 2);
        ctx.fillStyle = '#f8e6a0';
        ctx.font = 'bold 15px -apple-system, BlinkMacSystemFont, sans-serif';
        ctx.fillText(items[i].title, x + 12, y + 24);
        ctx.drawImage(imgs[i], x, y + headerH, cellW, cellH);
      }
      return canvas.toDataURL('image/png');
    })()`
  );
  return Buffer.from(dataUrl.replace(/^data:image\/png;base64,/, ''), 'base64');
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));

  if (opts.shots === 'list') {
    console.log(ALL_SHOT_IDS.join('\n'));
    return;
  }
  if (opts.studio === 'list') {
    console.log(ALL_STUDIO_IDS.join('\n'));
    return;
  }
  if (!opts.shots && !opts.studio && !opts.cam) {
    console.error(
      'Usage: npm run snap -- [--shots=outside-hero,basement-lounge,upstairs-tree | --studio=christmasTree | --cam=x,y,z,tx,ty,tz] [--views=4] [--grid] [--renderer=webgpu|webgl] [--out=dir]'
    );
    process.exit(1);
  }

  if (!opts.noBuild) {
    execSync('node scripts/export-docs.mjs', { stdio: 'inherit' });
  }

  fs.mkdirSync(opts.out, { recursive: true });
  const chromeBin = findChromeBinary();
  const docsDir = path.resolve(process.cwd(), 'docs');
  const server = await startStaticServer(docsDir);
  const httpPort = server.address().port;

  let cdp = null;
  const consoleErrors = [];

  try {
    cdp = await launchHeadlessChrome(chromeBin, opts.width, opts.height);
    await cdp.send('Page.enable');
    await cdp.send('Runtime.enable');
    await cdp.send('Log.enable');
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: opts.width,
      height: opts.height,
      deviceScaleFactor: 1,
      mobile: false,
    });

    cdp.onEvent((msg) => {
      if (msg.method === 'Runtime.exceptionThrown') {
        const details = msg.params?.exceptionDetails;
        consoleErrors.push(details?.exception?.description || details?.text || 'Runtime exception');
      } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params?.type === 'error') {
        const text = (msg.params.args || []).map((a) => a.value ?? a.description ?? '').join(' ');
        consoleErrors.push(`console.error: ${text}`);
      } else if (msg.method === 'Log.entryAdded' && msg.params?.entry?.level === 'error') {
        consoleErrors.push(`log.error: ${msg.params.entry.text}`);
      }
    });

    const commonQuery = () => {
      const q = new URLSearchParams();
      if (!opts.hud) q.set('nohud', '1');
      if (Number.isFinite(opts.t)) q.set('t', String(opts.t));
      if (opts.renderer) q.set('renderer', opts.renderer);
      if (opts.openDoors) q.set('openDoors', '1');
      if (opts.sky) q.set('sky', opts.sky);
      return q;
    };

    const captured = [];
    const outputFiles = [];

    if (opts.studio) {
      const studioIds = opts.studio === 'all' ? ALL_STUDIO_IDS : opts.studio.split(',').map((s) => s.trim()).filter(Boolean);
      for (const studioId of studioIds) {
        const q = commonQuery();
        q.set('studio', studioId);
        if (opts.views > 1) {
          q.set('yaw', String(TURNTABLE_ANGLES[0].yaw));
          q.set('pitch', String(TURNTABLE_ANGLES[0].pitch));
        }
        await cdp.send('Page.navigate', { url: `http://localhost:${httpPort}/?${q.toString()}` });
        const meta = await waitForSnapReady(cdp);

        if (opts.views >= 2) {
          const viewFrames = [];
          const angles = TURNTABLE_ANGLES.slice(0, Math.min(4, opts.views));
          for (let i = 0; i < angles.length; i++) {
            if (i > 0) {
              await evaluate(cdp, `window.__setStudioAngle(${angles[i].yaw}, ${angles[i].pitch}, 1.0)`);
              await waitForSnapReady(cdp);
            }
            const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
            const tris = meta?.triangleCount ?? '?';
            const sz = meta?.bounds?.size;
            const dimLabel = sz ? `${sz.x.toFixed(1)}x${sz.y.toFixed(1)}x${sz.z.toFixed(1)}` : '';
            viewFrames.push({
              name: `${studioId}_view${i + 1}`,
              title: `${studioId} — ${angles[i].name} (${tris} tris ${dimLabel})`,
              base64: shot.data,
              meta,
            });
            if (opts.keepFrames) {
              const framePath = path.join(opts.out, `${studioId}_view${i + 1}.png`);
              fs.writeFileSync(framePath, Buffer.from(shot.data, 'base64'));
              outputFiles.push(framePath);
            }
          }
          await cdp.send('Page.navigate', { url: 'about:blank' });
          const gridBuf = await stitchContactSheet(cdp, viewFrames, 2);
          const outPath = path.join(opts.out, `${studioId}_turnaround.png`);
          fs.writeFileSync(outPath, gridBuf);
          outputFiles.push(outPath);
          captured.push({ id: studioId, file: outPath, meta });
        } else {
          const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
          if (opts.grid && studioIds.length > 1) {
            captured.push({
              id: studioId,
              title: `${studioId} (${meta?.triangleCount ?? '?'} tris)`,
              base64: shot.data,
              meta,
            });
          } else {
            const outPath = path.join(opts.out, `studio_${studioId}.png`);
            fs.writeFileSync(outPath, Buffer.from(shot.data, 'base64'));
            outputFiles.push(outPath);
            captured.push({ id: studioId, file: outPath, meta });
          }
        }
      }

      if (opts.grid && opts.views === 1 && captured.length > 1) {
        await cdp.send('Page.navigate', { url: 'about:blank' });
        const gridBuf = await stitchContactSheet(cdp, captured, captured.length <= 3 ? captured.length : 3);
        const outPath = path.join(opts.out, 'studio_grid.png');
        fs.writeFileSync(outPath, gridBuf);
        outputFiles.push(outPath);
      }
    } else if (opts.shots) {
      const shotIds = opts.shots === 'all' ? ALL_SHOT_IDS : opts.shots.split(',').map((s) => s.trim()).filter(Boolean);
      for (const shotId of shotIds) {
        const q = commonQuery();
        q.set('shot', shotId);
        await cdp.send('Page.navigate', { url: `http://localhost:${httpPort}/?${q.toString()}` });
        const meta = await waitForSnapReady(cdp);
        const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
        if (opts.grid && shotIds.length > 1) {
          captured.push({
            id: shotId,
            title: meta?.label || shotId,
            base64: shot.data,
            meta,
          });
          if (opts.keepFrames) {
            const framePath = path.join(opts.out, `${shotId}.png`);
            fs.writeFileSync(framePath, Buffer.from(shot.data, 'base64'));
            outputFiles.push(framePath);
          }
        } else {
          const outPath = path.join(opts.out, `${shotId}.png`);
          fs.writeFileSync(outPath, Buffer.from(shot.data, 'base64'));
          outputFiles.push(outPath);
          captured.push({ id: shotId, file: outPath, meta });
        }
      }
      if (opts.grid && shotIds.length > 1) {
        await cdp.send('Page.navigate', { url: 'about:blank' });
        const cols = captured.length <= 3 ? captured.length : 2;
        const gridBuf = await stitchContactSheet(cdp, captured, cols);
        const outPath = path.join(opts.out, 'shots_grid.png');
        fs.writeFileSync(outPath, gridBuf);
        outputFiles.push(outPath);
      }
    } else if (opts.cam) {
      const q = commonQuery();
      q.set('cam', opts.cam);
      q.set('level', opts.level);
      await cdp.send('Page.navigate', { url: `http://localhost:${httpPort}/?${q.toString()}` });
      const meta = await waitForSnapReady(cdp);
      const shot = await cdp.send('Page.captureScreenshot', { format: 'png' });
      const outPath = path.join(opts.out, 'cam.png');
      fs.writeFileSync(outPath, Buffer.from(shot.data, 'base64'));
      outputFiles.push(outPath);
      captured.push({ id: 'cam', file: outPath, meta });
    }

    const summary = {
      ok: consoleErrors.length === 0,
      files: outputFiles,
      consoleErrors,
      shots: captured.map((c) => ({
        id: c.id,
        file: c.file,
        renderer: c.meta?.renderer,
        levelId: c.meta?.levelId,
        triangleCount: c.meta?.triangleCount,
        bounds: c.meta?.bounds?.size,
      })),
    };
    console.log(JSON.stringify(summary, null, 2));
    if (consoleErrors.length > 0) {
      process.exitCode = 1;
    }
  } finally {
    if (cdp) cdp.close();
    server.closeAllConnections?.();
    await new Promise((resolve) => server.close(resolve));
  }
}

main().catch((err) => {
  console.error('Snapshot failed:', err);
  process.exit(1);
});
