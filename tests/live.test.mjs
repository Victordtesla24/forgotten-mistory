// Browser-free smoke test of the production site: every page in out/ is served
// with status 200 and carries the same <title> and first <h1> as the build.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const LIVE_URL = (process.env.LIVE_URL || 'https://forgotten-mistory.web.app/').replace(/\/$/, '');
const OUT = new URL('../out/', import.meta.url).pathname;

function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return htmlFiles(path);
    return name.endsWith('.html') && name !== '404.html' ? [path] : [];
  });
}

function route(file) {
  const rel = relative(OUT, file).replace(/index\.html$/, '').replace(/\.html$/, '');
  return '/' + rel;
}

const pick = (html, re) => (html.match(re)?.[1] ?? '').replace(/<[^>]+>/g, '').trim();
const title = (html) => pick(html, /<title[^>]*>([\s\S]*?)<\/title>/i);
const heading = (html) => pick(html, /<h1[^>]*>([\s\S]*?)<\/h1>/i);

const pages = htmlFiles(OUT);
test('out/ contains pages', () => assert.ok(pages.length > 0, 'run npm run build first'));

for (const file of pages) {
  const path = route(file);
  test(`live ${path} is served with the built title and heading`, async () => {
    const built = readFileSync(file, 'utf8');
    const res = await fetch(LIVE_URL + path, { redirect: 'follow' });
    assert.equal(res.status, 200);
    const served = await res.text();
    assert.ok(title(built), `${path}: build has no <title>`);
    assert.equal(title(served), title(built));
    if (heading(built)) assert.equal(heading(served), heading(built));
  });
}
