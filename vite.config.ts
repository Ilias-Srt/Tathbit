import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

/**
 * Serves the root /data directory at /data/* during dev & preview,
 * and copies /data into dist/data during production build so the
 * single source of truth lives cleanly at /data/riwayat/.
 */
function serveAndCopyDataDir(): Plugin {
  const dataRoot = path.resolve(__dirname, 'data');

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
    name: 'serve-and-copy-data-dir',
    configureServer(server) {
      server.middlewares.use(middleware);
    },
    configurePreviewServer(server) {
      server.middlewares.use(middleware);
    },
    closeBundle() {
      const distData = path.resolve(__dirname, 'dist', 'data');
      if (fs.existsSync(dataRoot)) {
        fs.cpSync(dataRoot, distData, { recursive: true });
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), serveAndCopyDataDir()],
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
});
