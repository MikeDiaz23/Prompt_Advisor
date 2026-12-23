import { BRIO_INK } from '../packages/ui/brand-mark';
import { build } from 'esbuild';
import { mkdir, readFile, writeFile, copyFile, rm } from 'node:fs/promises';
import { deflateSync } from 'node:zlib';
import path from 'node:path';

const root = process.cwd();
const out = path.join(root, 'dist/extension');
const apiOrigin = new URL(process.env.BRIO_API_ORIGIN || 'http://127.0.0.1:4318').origin;
const websiteOrigin = new URL(process.env.BRIO_WEBSITE_ORIGIN || 'http://127.0.0.1:5173').origin;
for (const value of [apiOrigin, websiteOrigin]) {
  const url = new URL(value);
  if (
    url.protocol !== 'https:' &&
    !(url.protocol === 'http:' && ['localhost', '127.0.0.1'].includes(url.hostname))
  )
    throw new Error('Use HTTPS origins, or loopback HTTP for local development.');
}
await rm(out, { recursive: true, force: true });
await mkdir(path.join(out, 'icons'), { recursive: true });
await build({
  entryPoints: {
    panel: 'apps/extension/src/panel.tsx',
    background: 'apps/extension/src/background.ts',
    content: 'apps/extension/src/content.ts',
  },
  outdir: out,
  bundle: true,
  minify: true,
  target: 'chrome116',
  format: 'iife',
  jsx: 'automatic',
  define: {
    BRIO_API_ORIGIN: JSON.stringify(apiOrigin),
    BRIO_WEBSITE_ORIGIN: JSON.stringify(websiteOrigin),
    'process.env.NODE_ENV': '"production"',
  },
  legalComments: 'none',
});
const manifest = JSON.parse(await readFile('apps/extension/manifest.json', 'utf8'));
manifest.host_permissions = [`${apiOrigin}/*`];
await writeFile(path.join(out, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
await copyFile('apps/extension/panel.html', path.join(out, 'panel.html'));

// Small first-party icon generated locally, with no remote assets in the extension.
function crc32(bytes: Buffer) {
  let crc = -1;
  for (const byte of bytes) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
  }
  return (crc ^ -1) >>> 0;
}
function chunk(type: string, data: Buffer) {
  const name = Buffer.from(type);
  const size = Buffer.alloc(4);
  size.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([name, data])));
  return Buffer.concat([size, name, data, crc]);
}
// Rasterize the same rounded stem, open bowl, and rising accent as BrioMark.
function inside(x: number, y: number) {
  const stem = Math.hypot(x - 11.5, y - Math.max(8.5, Math.min(31.5, y))) <= 3.5;
  const radius = Math.hypot(x - 21, y - 24);
  const bowl = radius <= 11 && radius >= 4.5;
  const angle = (35 * Math.PI) / 180;
  const dx = x - 26,
    dy = y - 7;
  const leafX = dx * Math.cos(angle) - dy * Math.sin(angle);
  const leafY = dx * Math.sin(angle) + dy * Math.cos(angle);
  const accent = (leafX / 6) ** 2 + (leafY / 2.8) ** 2 <= 1;
  return stem || bowl || accent;
}
const ink = [1, 3, 5].map((offset) => parseInt(BRIO_INK.slice(offset, offset + 2), 16));
for (const size of [16, 32, 48, 128]) {
  const data = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const colors = [0, 0, 0];
      for (let dy = 0; dy < 4; dy++)
        for (let dx = 0; dx < 4; dx++) {
          const px = ((x + (dx + 0.5) / 4) / size) * 44 - 2;
          const py = ((y + (dy + 0.5) / 4) / size) * 44 - 2;
          const color = inside(px, py) ? ink : [247, 248, 255];
          color.forEach((value, index) => (colors[index] += value / 16));
        }
      const offset = y * (size * 4 + 1) + 1 + x * 4;
      data.set([...colors.map(Math.round), 255], offset);
    }
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(size, 0);
  header.writeUInt32BE(size, 4);
  header[8] = 8;
  header[9] = 6;
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', header),
    chunk('IDAT', deflateSync(data)),
    chunk('IEND', Buffer.alloc(0)),
  ]);
  await writeFile(path.join(out, `icons/${size}.png`), png);
}
console.log(
  `Extension built: ${out}\nReview API: ${apiOrigin}\nLoad this folder through chrome://extensions → Load unpacked.`,
);
