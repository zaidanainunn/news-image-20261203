// news-image-20261203 — "THE WORLD TODAY", Thursday 3 December 2026.
// Node 22, standard library only, no network. The entry is the image in
// entry.png beside this file; this program copies it to the output
// directory as entry.png, after checking it is a whole JPEG/PNG inside
// the gate limits (at most 1 MiB, at most 1024x1024). Deterministic:
// the same input bytes always produce the same output bytes.
//
// Local check: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// (outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output).

import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SOURCE = fileURLToPath(new URL('./entry.png', import.meta.url));
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const OUT = join(OUT_DIR, 'entry.png');

const MAX_BYTES = 1_048_576;
const MAX_SIDE = 1024;

function fail(message: string): never {
  console.error(`main.ts: ${message}`);
  process.exit(1);
}

// --- read + validate the image before anything is written ---

const bytes = readFileSync(SOURCE);
const stat = statSync(SOURCE);
if (stat.size !== bytes.length) fail(`entry.png changed size while reading (${stat.size} vs ${bytes.length} bytes)`);
if (bytes.length > MAX_BYTES) fail(`entry.png is ${bytes.length} bytes, over the ${MAX_BYTES} byte cap`);

const isPng = bytes.length >= 8
  && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47
  && bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a;
const isJpeg = bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
if (!isPng && !isJpeg) fail('entry.png is neither a PNG nor a JPEG (checked by its first bytes)');

// Completeness: a truncated file can pass a header check yet render broken
// for the judge, so require the file's proper ending too — JPEG end marker
// (ff d9) as the last two bytes, PNG IEND chunk somewhere in the tail.
if (isJpeg && (bytes.length < 2 || bytes[bytes.length - 2] !== 0xff || bytes[bytes.length - 1] !== 0xd9)) {
  fail('entry.png is a truncated JPEG (no ff d9 end marker)');
}
if (isPng && !bytes.includes(Buffer.from('IEND', 'ascii'))) fail('entry.png is a truncated PNG (no IEND chunk)');

// Width/height from the PNG IHDR chunk, or by walking the JPEG segments
// to the first frame header. Returns null when the size cannot be read.
function dimensions(buf: Buffer): { width: number; height: number } | null {
  if (isPng) {
    if (buf.length < 24 || buf.toString('ascii', 12, 16) !== 'IHDR') return null;
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  let pos = 2;
  while (pos + 9 <= buf.length && buf[pos] === 0xff) {
    const marker = buf[pos + 1]!;
    if (marker === 0xff) { pos += 1; continue; }
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8)) { pos += 2; continue; }
    if (marker === 0xd9 || marker === 0xda) return null;
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { width: buf.readUInt16BE(pos + 7), height: buf.readUInt16BE(pos + 5) };
    }
    pos += 2 + buf.readUInt16BE(pos + 2);
  }
  return null;
}

const size = dimensions(bytes);
if (size === null) fail('entry.png size could not be read from its header');
if (size.width < 1 || size.height < 1) fail(`entry.png has zero dimensions (${size.width}x${size.height})`);
if (size.width > MAX_SIDE || size.height > MAX_SIDE) {
  fail(`entry.png is ${size.width}x${size.height}, over the ${MAX_SIDE}x${MAX_SIDE} cap`);
}

// --- copy, byte for byte, and confirm the copy matches ---

mkdirSync(OUT_DIR, { recursive: true });
copyFileSync(SOURCE, OUT);
const copied = readFileSync(OUT);
if (!copied.equals(bytes)) fail('output differs from entry.png after copying');

console.log(
  `main.ts: wrote ${OUT} (${isJpeg ? 'JPEG' : 'PNG'}, ${size.width}x${size.height}, ${bytes.length} bytes)`,
);
