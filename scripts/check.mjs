import fs from 'node:fs';
import assert from 'node:assert/strict';
const html = fs.readFileSync('index.html','utf8');
assert.match(html, /lang="en-GB"/);
assert.match(html, /name="robots" content="noindex, nofollow"/);
assert.equal((html.match(/<h1[ >]/g)||[]).length, 1);
const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match=>match[1]);
assert.equal(ids.length, new Set(ids).size, 'IDs must be unique');
for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  const target = match[1];
  if (target.startsWith('#')) assert(ids.includes(target.slice(1)), `Missing anchor ${target}`);
  else if (!target.startsWith('http')) assert(fs.existsSync(target), `Missing asset ${target}`);
}
assert(!html.includes('wa.me/4'), 'Do not publish the incomplete WhatsApp number');
for (const file of ['barlow-800.ttf','dm-sans-400.ttf','dm-sans-600.ttf']) assert(fs.existsSync(`assets/fonts/${file}`));
console.log('Static content, assets, anchor targets and demo safeguards passed.');
