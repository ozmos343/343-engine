// generate-manifest.js
// Pure Node.js script (Zero dependencies) to index all glitch-art images and categorize by dimensions & aspect ratio

const fs = require('fs');
const path = require('path');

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

const imagesDir = path.join(__dirname, 'images');
const files = fs.readdirSync(imagesDir).filter(f => /\.(jpe?g|png)$/i.test(f));

console.log(`Scanning ${files.length} images...`);

const manifest = [];
let landscapeCount = 0;
let portraitCount = 0;
let squareCount = 0;

for (const file of files) {
  const filePath = path.join(imagesDir, file);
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
    path: `images/${file}`,
    width: size.width,
    height: size.height,
    ratio: ratio,
    orientation: orientation,
    bytes: stats.size
  });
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

fs.writeFileSync(path.join(__dirname, 'manifest.json'), JSON.stringify(output, null, 2));
console.log(`Manifest created with ${manifest.length} items:`);
console.log(`- Landscape: ${landscapeCount}`);
console.log(`- Portrait:  ${portraitCount}`);
console.log(`- Square:    ${squareCount}`);
