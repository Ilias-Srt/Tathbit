import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const DIST_DIR = path.join(ROOT, 'dist');
const BUILD_SEA_DIR = path.join(ROOT, 'build-sea');
const RELEASE_DIR = path.join(ROOT, 'release');
const OUTPUT_EXE = path.join(RELEASE_DIR, 'Tathbit.exe');

const MIME_BY_EXT = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.xml': 'application/xml; charset=utf-8',
  '.ico': 'image/x-icon',
};

function walkFiles(dir, baseDir = dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, baseDir));
    } else {
      const rel = '/' + path.relative(baseDir, full).replace(/\\/g, '/');
      results.push({ full, rel });
    }
  }
  return results;
}

function main() {
  if (!fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
    throw new Error('dist/index.html not found. Run "npm run build" first.');
  }

  fs.mkdirSync(BUILD_SEA_DIR, { recursive: true });
  fs.mkdirSync(RELEASE_DIR, { recursive: true });

  console.log('1/3 Packing all dist/ files (UI, 8 Riwayat, Moroccan & KFGQPC offline fonts, PWA assets)...');
  const fileList = walkFiles(DIST_DIR);
  const index = [];
  const chunks = [];
  let offset = 0;

  for (const f of fileList) {
    const buf = fs.readFileSync(f.full);
    const ext = path.extname(f.full).toLowerCase();
    const mime = MIME_BY_EXT[ext] || 'application/octet-stream';
    index.push({ path: f.rel, offset, length: buf.length, mime });
    chunks.push(buf);
    offset += buf.length;
  }

  const indexBuf = Buffer.from(JSON.stringify(index), 'utf8');
  const headerBuf = Buffer.alloc(4);
  headerBuf.writeUInt32BE(indexBuf.length, 0);
  const combined = Buffer.concat([headerBuf, indexBuf, ...chunks]);
  const compressed = zlib.gzipSync(combined, { level: 9 });

  const bundlePath = path.join(BUILD_SEA_DIR, 'assets.bundle.gz');
  fs.writeFileSync(bundlePath, compressed);
  console.log(
    `    Packed ${fileList.length} files: ${(combined.length / 1024 / 1024).toFixed(2)} MB raw -> ${(compressed.length / 1024 / 1024).toFixed(2)} MB gzipped.`,
  );

  console.log('2/3 Writing Node.js Single Executable Application (SEA) config...');
  const seaConfigPath = path.join(BUILD_SEA_DIR, 'sea-config.json');
  let targetExe = OUTPUT_EXE;
  if (fs.existsSync(OUTPUT_EXE)) {
    try {
      fs.unlinkSync(OUTPUT_EXE);
    } catch {
      targetExe = path.join(RELEASE_DIR, 'Tathbit-new.exe');
      if (fs.existsSync(targetExe)) {
        try {
          fs.unlinkSync(targetExe);
        } catch {
          targetExe = path.join(RELEASE_DIR, `Tathbit-${Date.now()}.exe`);
        }
      }
      console.log(
        `    Note: ${path.basename(OUTPUT_EXE)} is currently open/in use — writing updated build to ${path.basename(targetExe)}.`,
      );
    }
  }

  const seaConfig = {
    main: path.join(ROOT, 'scripts', 'sea-server.cjs'),
    mainFormat: 'commonjs',
    output: targetExe,
    disableExperimentalSEAWarning: true,
    useSnapshot: false,
    useCodeCache: false,
    assets: {
      'assets.bundle.gz': bundlePath,
    },
  };
  fs.writeFileSync(seaConfigPath, JSON.stringify(seaConfig, null, 2), 'utf8');

  console.log('3/3 Building standalone Windows executable with node --build-sea...');
  execFileSync(process.execPath, ['--build-sea', seaConfigPath], {
    cwd: ROOT,
    stdio: 'inherit',
  });

  const stats = fs.statSync(targetExe);
  console.log(
    `\n✓ Standalone executable ready: ${targetExe} (${(stats.size / 1024 / 1024).toFixed(2)} MB)`,
  );
}

main();
