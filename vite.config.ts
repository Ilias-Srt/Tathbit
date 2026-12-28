import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Serves `/data/*` and `/version.json` during dev & preview, copies `/data` into `dist/data`,
 * and writes `dist/version.json` for Service Worker / Cloudflare update detection.
 */
function tathbitBuildPlugin(): Plugin {
  const dataRoot = path.resolve(__dirname, 'data');
  const pkg = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'package.json'), 'utf8')) as {
    version: string;
  };
  const versionPayload = JSON.stringify(
    { version: pkg.version, builtAt: new Date().toISOString() },
    null,
    2,
  );

  const middleware = (
    req: { url?: string },
    res: {
      statusCode: number;
      setHeader: (k: string, v: string) => void;
      end: (chunk?: Buffer | string) => void;
    },
    next: () => void,
  ) => {
    const reqUrl = (req.url ?? '').split('?')[0];

    if (reqUrl.endsWith('/version.json') || reqUrl === '/version.json') {
      res.statusCode = 200;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
      res.end(versionPayload);
      return;
    }

    const dataIdx = reqUrl.indexOf('/data/');
    if (dataIdx === -1) {
      next();
      return;
    }
    const rel = reqUrl.slice(dataIdx + '/data/'.length);
    const resolved = path.resolve(dataRoot, rel);
    if (!resolved.startsWith(dataRoot) || !fs.existsSync(resolved) || fs.statSync(resolved).isDirectory()) {
      next();
      return;
    }
    const ext = path.extname(resolved).toLowerCase();
    const mime =
      ext === '.json'
        ? 'application/json; charset=utf-8'
        : ext === '.xml'
          ? 'application/xml; charset=utf-8'
          : 'application/octet-stream';
    res.statusCode = 200;
    res.setHeader('Content-Type', mime);
    const isManifest = rel === 'riwayat/manifest.json';
    res.setHeader(
      'Cache-Control',
      isManifest ? 'no-cache, no-store, must-revalidate' : 'public, max-age=3600',
    );
    res.end(fs.readFileSync(resolved));
  };

  return {
    name: 'tathbit-build-plugin',
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      const distData = path.resolve(distDir, 'data');
      if (fs.existsSync(dataRoot)) {
        fs.cpSync(dataRoot, distData, { recursive: true });
      }
      fs.writeFileSync(path.resolve(distDir, 'version.json'), versionPayload, 'utf8');

      // Inject every built hashed JS/CSS bundle into dist/sw.js PRECACHE_REL_PATHS so
      // offline reloads work 100% reliably right after the very first visit or app update!
      const swPath = path.resolve(distDir, 'sw.js');
      const assetsDir = path.resolve(distDir, 'assets');
      if (fs.existsSync(swPath)) {
        const precacheList = [
          './',
          './manifest.json',
          './fonts/fonts.css',
          './icons/app-icon.svg',
          './data/preloaded-mutashabihat/hafs.json',
          './icons/icon-192.png',
          './icons/icon-512.png',
          './data/riwayat/manifest.json',
        ];
        if (fs.existsSync(assetsDir)) {
          for (const file of fs.readdirSync(assetsDir).sort()) {
            if (file.endsWith('.js') || file.endsWith('.css')) {
              precacheList.push(`./assets/${file}`);
            }
          }
        }
        const swSrc = fs.readFileSync(swPath, 'utf8');
        const injected = swSrc.replace(
          /const PRECACHE_REL_PATHS = \/\*__TATHBIT_PRECACHE__\*\/ \[[\s\S]*?\];/,
          `const PRECACHE_REL_PATHS = /*__TATHBIT_PRECACHE__*/ ${JSON.stringify(precacheList, null, 2)};`,
        );
        fs.writeFileSync(swPath, injected, 'utf8');
      }
    },
  };
}

/**
 * Injects cookie-free Cloudflare Web Analytics beacon ONLY when `VITE_CF_ANALYTICS_TOKEN` is set.
 */
function cloudflareAnalyticsPlugin(token: string): Plugin {
  const cleanToken = token.trim();
  return {
    name: 'tathbit-cf-analytics',
    transformIndexHtml(html) {
      if (!cleanToken) return html;
      const escaped = cleanToken.replace(/[^a-zA-Z0-9_-]/g, '');
      if (!escaped) return html;
      const scriptTag = `    <!-- Cookie-free Cloudflare Web Analytics -->\n    <script defer src="https://static.cloudflareinsights.com/beacon.min.js" data-cf-beacon='{"token": "${escaped}"}'></script>\n  </body>`;
      return html.replace('  </body>', scriptTag);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  return {
    base: './',
    plugins: [
      react(),
      tathbitBuildPlugin(),
      cloudflareAnalyticsPlugin(env.VITE_CF_ANALYTICS_TOKEN ?? ''),
    ],
    resolve: {
      preserveSymlinks: true,
    },
    server: {
      port: 5173,
      strictPort: false,
    },
    worker: {
      format: 'es',
    },
    build: {
      target: 'es2022',
      sourcemap: false,
    },
  };
});
