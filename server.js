// server.js - Zero-dependency local development server & dynamic image indexer
const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3000;
const IMAGES_DIR = path.join(__dirname, 'images');
const MANIFEST_PATH = path.join(__dirname, 'manifest.json');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon'
};

// Fast zero-dependency JPEG dimension reader
function getJpegSize(buf) {
  let i = 2;
  while (i < buf.length) {
    if (buf[i] !== 0xFF) { i++; continue; }
    const marker = buf[i + 1];
    if (marker === 0xD9 || marker === 0xDA) break;
    if (i + 4 > buf.length) break;
    const len = buf.readUInt16BE(i + 2);
    if ((marker >= 0xC0 && marker <= 0xC3) || (marker >= 0xC9 && marker <= 0xCB)) {
      if (i + 9 <= buf.length) {
        const height = buf.readUInt16BE(i + 5);
        const width = buf.readUInt16BE(i + 7);
        return { width, height };
      }
    }
    i += 2 + len;
  }
  return null;
}

// Scans images/ directory and produces fresh manifest catalog
function scanManifest() {
  if (!fs.existsSync(IMAGES_DIR)) {
    fs.mkdirSync(IMAGES_DIR, { recursive: true });
  }

  const files = fs.readdirSync(IMAGES_DIR).filter(f => /\.(jpe?g|png|webp|gif)$/i.test(f));
  const manifest = [];
  let landscapeCount = 0;
  let portraitCount = 0;
  let squareCount = 0;

  for (const file of files) {
    const filePath = path.join(IMAGES_DIR, file);
    try {
      const stats = fs.statSync(filePath);
      const buf = fs.readFileSync(filePath);
      const size = getJpegSize(buf) || { width: 1080, height: 1080 };
      const ratio = parseFloat((size.width / size.height).toFixed(3));
      let orientation = 'square';
      if (ratio > 1.15) {
        orientation = 'landscape';
        landscapeCount++;
      } else if (ratio < 0.88) {
        orientation = 'portrait';
        portraitCount++;
      } else {
        squareCount++;
      }

      manifest.push({
        filename: file,
        path: `images/${encodeURIComponent(file)}`,
        width: size.width,
        height: size.height,
        ratio: ratio,
        orientation: orientation,
        bytes: stats.size
      });
    } catch (e) {
      // skip unreadable files
    }
  }

  const output = {
    total: manifest.length,
    stats: {
      landscape: landscapeCount,
      portrait: portraitCount,
      square: squareCount
    },
    images: manifest
  };

  try {
    fs.writeFileSync(MANIFEST_PATH, JSON.stringify(output, null, 2));
  } catch (e) {
    // ignore if write fails
  }

  return output;
}

// Initial index on server boot
const currentManifest = scanManifest();
console.log(`[Indexer] Indexed ${currentManifest.total} images in ${IMAGES_DIR}`);

const server = http.createServer((req, res) => {
  let reqPath = decodeURI(req.url.split('?')[0]);

  // Dynamic Manifest API & Auto-Refresh Endpoint
  if (reqPath === '/manifest.json' || reqPath === '/api/manifest') {
    const data = scanManifest();
    res.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-cache',
      'Access-Control-Allow-Origin': '*'
    });
    res.end(JSON.stringify(data, null, 2));
    return;
  }

  // Drag & Drop Direct Upload Endpoint
  if (reqPath === '/api/upload' && req.method === 'POST') {
    const filenameHeader = req.headers['x-filename'];
    const safeFilename = (filenameHeader ? decodeURIComponent(filenameHeader) : `drop-${Date.now()}.jpg`).replace(/[^a-zA-Z0-9_.-]/g, '_');
    const targetFile = path.join(IMAGES_DIR, safeFilename);

    const fileStream = fs.createWriteStream(targetFile);
    req.pipe(fileStream);

    fileStream.on('finish', () => {
      const updated = scanManifest();
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Access-Control-Allow-Origin': '*'
      });
      res.end(JSON.stringify({ success: true, filename: safeFilename, total: updated.total }));
    });

    fileStream.on('error', (err) => {
      res.writeHead(500, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: err.message }));
    });
    return;
  }

  // Static File Serving
  if (reqPath === '/' || reqPath === '') reqPath = '/index.html';
  const filePath = path.join(__dirname, reqPath);

  fs.stat(filePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('404 Not Found');
      return;
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'no-cache',
      'Access-Control-Allow-Origin': '*'
    });

    const stream = fs.createReadStream(filePath);
    stream.pipe(res);
  });
});

server.listen(PORT, () => {
  console.log(`343·Eternity Engine (343·E²) running at http://localhost:${PORT}`);
  console.log(`Drop images into ${IMAGES_DIR} or drag-and-drop onto the browser window.`);
});
