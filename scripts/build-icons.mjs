/**
 * Draws every raster icon from one crown. Run `node scripts/build-icons.mjs` after
 * changing the mark, and keep app/icon.svg and components/layout/Logo.tsx in step.
 * `sharp` comes with Next.js.
 */
import { writeFile } from 'node:fs/promises';
import sharp from 'sharp';

const BLUE = '#2740cf';
const GOLD = '#ffc93c';

/** `scale` grows the crown around the center; `radius` rounds the square. */
function mark({ scale = 1, radius = 0, background = BLUE, crown = GOLD, base = '#ffffff' } = {}) {
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="1024" height="1024">
  ${background ? `<rect width="64" height="64" rx="${radius}" fill="${background}"/>` : ''}
  <g transform="translate(32 32) scale(${scale}) translate(-32 -32.5)">
    <path d="M15 40 11 19l12.5 9L32 13l8.5 15L53 19l-4 21Z" fill="${crown}"/>
    <path d="M15 45h34v7H15z" fill="${base}"/>
  </g>
</svg>`);
}

const png = (svg, size) => sharp(svg).resize(size, size).png({ compressionLevel: 9 }).toBuffer();

/** An .ico holding PNG images, which every current browser reads. */
function ico(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = 6 + images.length * 16;
  const entries = images.map(({ size, data }) => {
    const e = Buffer.alloc(16);
    e.writeUInt8(size, 0);
    e.writeUInt8(size, 1);
    e.writeUInt16LE(1, 4);
    e.writeUInt16LE(32, 6);
    e.writeUInt32LE(data.length, 8);
    e.writeUInt32LE(offset, 12);
    offset += data.length;
    return e;
  });
  return Buffer.concat([header, ...entries, ...images.map((i) => i.data)]);
}

// Bigger crown at tab size, where the margin is wasted pixels.
const small = mark({ scale: 1.24, radius: 6 });
const favicon = await Promise.all(
  [16, 32, 48].map(async (size) => ({ size, data: await png(small, size) }))
);

await Promise.all([
  writeFile('app/favicon.ico', ico(favicon)),
  // iOS and Android cut their own corners, so these two fill the square.
  writeFile('app/apple-icon.png', await png(mark(), 180)),
  writeFile('public/icons/maskable-512.png', await png(mark({ scale: 0.95 }), 512)),
  writeFile('public/icons/icon-192.png', await png(mark({ radius: 6 }), 192)),
  writeFile('public/icons/icon-512.png', await png(mark({ radius: 6 }), 512)),
  // Android tints this one to match the user's wallpaper; only its shape matters.
  writeFile(
    'public/icons/monochrome-512.png',
    await png(mark({ scale: 0.95, background: null, crown: '#ffffff' }), 512)
  ),
]);
