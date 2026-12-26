import { defineConfig, loadEnv, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

/**
 * 1. Serves `/data/*` and `/version.json` during dev & preview, copies `/data` into `dist/data`,
 *    writes `dist/version.json` for Service Worker / Cloudflare Pages update detection,
 *    and strips unused >20 MiB local ONNX WASM fallback binaries so `dist/` stays well below
 *    Cloudflare Pages' 25 MiB per-file asset limit (`transformers.web.js` loads & caches WASM from CDN).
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

      // Remove oversized unreferenced onnxruntime-web fallback .wasm (> 20 MiB) so Cloudflare Pages
      // (25 MiB per-file limit) always succeeds cleanly (`transformers.web.js` fetches & caches WASM via CDN).
      const assetsDir = path.resolve(distDir, 'assets');
      if (fs.existsSync(assetsDir)) {
        for (const file of fs.readdirSync(assetsDir)) {
          if (file.startsWith('ort-wasm-') && file.endsWith('.wasm')) {
            const full = path.join(assetsDir, file);
            if (fs.statSync(full).size > 20 * 1024 * 1024) {
              fs.unlinkSync(full);
            }
          }
        }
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
