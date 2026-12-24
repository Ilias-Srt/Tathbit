'use strict';

const http = require('node:http');
const os = require('node:os');
const zlib = require('node:zlib');
const { spawn } = require('node:child_process');
const sea = require('node:sea');

function loadEmbeddedAssets() {
  const gzArrayBuffer = sea.getRawAsset('assets.bundle.gz');
  const raw = zlib.gunzipSync(Buffer.from(gzArrayBuffer));
  const indexLen = raw.readUInt32BE(0);
  const indexJson = raw.subarray(4, 4 + indexLen).toString('utf8');
  const entries = JSON.parse(indexJson);
  const dataBase = 4 + indexLen;

  const files = new Map();
  for (const e of entries) {
    const buf = raw.subarray(dataBase + e.offset, dataBase + e.offset + e.length);
    files.set(e.path, { buf, mime: e.mime });
  }
  return files;
}

function getLanIps() {
  const ips = [];
  const ifaces = os.networkInterfaces();
  for (const name of Object.keys(ifaces)) {
    for (const info of ifaces[name] || []) {
      if (info.family === 'IPv4' && !info.internal) {
        ips.push(info.address);
      }
    }
  }
  return ips;
}

function openBrowser(url) {
  try {
    if (process.platform === 'win32') {
      spawn('cmd.exe', ['/c', 'start', '', url], { detached: true, stdio: 'ignore' }).unref();
    } else if (process.platform === 'darwin') {
      spawn('open', [url], { detached: true, stdio: 'ignore' }).unref();
    } else {
      spawn('xdg-open', [url], { detached: true, stdio: 'ignore' }).unref();
    }
  } catch {
    // Non-fatal if browser cannot be opened automatically
  }
}

function startServer(files, preferredPort, shouldOpen) {
  const server = http.createServer((req, res) => {
    const rawUrl = (req.url || '/').split('?')[0];
    let pathname = rawUrl;
    try {
      pathname = decodeURIComponent(rawUrl);
    } catch {
      // keep rawUrl
    }
    if (pathname === '/') pathname = '/index.html';

    let asset = files.get(pathname);
    if (!asset && !pathname.includes('.')) {
      asset = files.get('/index.html');
    }

    if (!asset) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not Found');
      return;
    }

    const isImmutable =
      pathname.startsWith('/assets/') ||
      pathname.startsWith('/fonts/') ||
      (pathname.startsWith('/data/') && pathname !== '/data/riwayat/manifest.json');

    res.writeHead(200, {
      'Content-Type': asset.mime,
      'Content-Length': asset.buf.length,
      'Cache-Control': isImmutable
        ? 'public, max-age=86400'
        : 'no-cache, no-store, must-revalidate',
    });
    res.end(asset.buf);
  });

  const tryListen = (port) => {
    server.once('error', (err) => {
      if (err && err.code === 'EADDRINUSE' && port < preferredPort + 30) {
        tryListen(port + 1);
      } else {
        console.error('[ERROR] Could not bind local port:', err.message);
        process.exit(1);
      }
    });

    server.listen(port, '0.0.0.0', () => {
      const addr = server.address();
      const actualPort = typeof addr === 'object' && addr ? addr.port : port;
      const localUrl = `http://localhost:${actualPort}/`;

      console.log('============================================================');
      console.log('  Tathbit · تثبيت  |  Offline PWA Server');
      console.log('============================================================');
      console.log(`  Local (PC):     ${localUrl}`);
      const lanIps = getLanIps();
      for (const ip of lanIps) {
        console.log(`  WLAN (Mobile):  http://${ip}:${actualPort}/`);
      }
      console.log('');
      console.log('  All 8 Riwayat, fonts & notebook run 100% offline.');
      console.log('  Close this window (or press Ctrl+C) to stop.');
      console.log('============================================================');

      if (shouldOpen) {
        openBrowser(localUrl);
      }
    });
  };

  tryListen(preferredPort);
}

const args = process.argv.slice(2);
const noOpen = args.includes('--no-open');
const portArg = args.find((a) => a.startsWith('--port='));
const preferredPort = portArg ? Number(portArg.slice('--port='.length)) || 4173 : 4173;

const files = loadEmbeddedAssets();
startServer(files, preferredPort, !noOpen);
