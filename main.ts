// Melody in Frame entry: publish the rendered "Your Melody" image.
// Node 22, standard library only. The grader runs this once; it must finish
// quickly and exit (never a server). Outside the grader, set
// MAKEFUN_OUTPUT_DIR to a scratch dir to check the copy.
import { closeSync, copyFileSync, mkdirSync, openSync, readSync, statSync } from 'node:fs';
import { join } from 'node:path';

const destDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const src = new URL('./entry.png', import.meta.url);
const dst = join(destDir, 'entry.png');

mkdirSync(destDir, { recursive: true });
copyFileSync(src, dst);
const info = statSync(dst);
console.error(`published entry.png (${info.size} bytes) to ${dst}`);

// The gate only accepts a whole PNG no bigger than 1 MiB and 1024x1024.
// Refuse loudly (non-zero exit) if the image ever breaks those caps.
const head = new Uint8Array(33);
{
  const fd = openSync(src, 'r');
  try {
    readSync(fd, head, 0, head.length, 0);
  } finally {
    closeSync(fd);
  }
}
const isPng =
  head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
const width = (head[16] << 24) | (head[17] << 16) | (head[18] << 8) | head[19];
const height = (head[20] << 24) | (head[21] << 16) | (head[22] << 8) | head[23];
const problems = [];
if (!isPng) problems.push('entry.png is not a PNG');
if (info.size > 1048576) problems.push(`entry.png is ${info.size} bytes (max 1048576)`);
if (width > 1024 || height > 1024) problems.push(`entry.png is ${width}x${height} (max 1024x1024)`);
if (problems.length > 0) {
  for (const p of problems) console.error('gate refusal: ' + p);
  process.exit(1);
}
console.error(`entry.png is ${width}x${height}, within the gate`);
