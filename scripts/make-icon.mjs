import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuf = Buffer.from(type);
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])));
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function png(width, height, rgba) {
  const raw = Buffer.alloc((width * 4 + 1) * height);
  for (let y = 0; y < height; y++) {
    const row = y * (width * 4 + 1);
    raw[row] = 0;
    rgba.copy(raw, row + 1, y * width * 4, (y + 1) * width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

function drawIcon(size) {
  const rgba = Buffer.alloc(size * size * 4);
  const cx = (size - 1) / 2;
  const cy = (size - 1) / 2;
  const radius = size / 2 - 4;

  function set(x, y, r, g, b, a) {
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    const i = (y * size + x) * 4;
    rgba[i] = r;
    rgba[i + 1] = g;
    rgba[i + 2] = b;
    rgba[i + 3] = a;
  }

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const d = Math.sqrt(dx * dx + dy * dy);
      if (d > radius) {
        set(x, y, 0, 0, 0, 0);
        continue;
      }
      const t = y / size;
      const r = Math.round(8 + t * 10);
      const g = Math.round(78 + t * 40);
      const b = Math.round(128 + t * 50);
      set(x, y, r, g, b, 255);
    }
  }

  function wave(yBase, amp, phase, color, thickness) {
    for (let x = 18; x < size - 18; x++) {
      const y = yBase + Math.sin((x / size) * Math.PI * 2 + phase) * amp;
      for (let k = -thickness; k <= thickness; k++) {
        const yy = Math.round(y + k);
        const dx = x - cx;
        const dy = yy - cy;
        if (Math.sqrt(dx * dx + dy * dy) < radius - 8) {
          set(x, yy, color[0], color[1], color[2], 255);
        }
      }
    }
  }

  wave(size * 0.42, size * 0.045, 0.2, [186, 236, 255], 3);
  wave(size * 0.56, size * 0.05, 1.4, [120, 214, 245], 4);
  wave(size * 0.70, size * 0.04, 2.5, [232, 248, 255], 3);
  return png(size, size, rgba);
}

const icon = drawIcon(248);
const targets = ["bip-max", "bip-6"];
for (const target of targets) {
  const dir = join(root, "assets", target);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "icon.png"), icon);
}
mkdirSync(join(root, "assets", "bip-max.w432-s"), { recursive: true });
writeFileSync(join(root, "assets", "bip-max.w432-s", "icon.png"), icon);
mkdirSync(join(root, "assets", "bip-max.w450-s"), { recursive: true });
writeFileSync(join(root, "assets", "bip-max.w450-s", "icon.png"), icon);
console.log("wrote app icons");
