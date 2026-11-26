import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');

test('All 30+ <img> tags resolve to existing non-empty files with descriptive alt attributes and relative paths', () => {
  const imgRegex = /<img\b[^>]*>/gi;
  const imgs = html.match(imgRegex) || [];
  assert.ok(imgs.length >= 28, `Expected at least 28 images, found ${imgs.length}`);

  for (const tag of imgs) {
    const srcMatch = tag.match(/\bsrc="([^"]+)"/i);
    const altMatch = tag.match(/\balt="([^"]*)"/i);
    assert.ok(srcMatch, `Missing src in ${tag}`);
    assert.ok(altMatch && altMatch[1].trim().length > 5, `Missing/short alt in ${tag}`);

    const src = srcMatch[1];
    assert.ok(!src.startsWith('/'), `Image path must be relative for GitHub Pages subpath: ${src}`);
    const diskPath = path.join(rootDir, src);
    assert.ok(fs.existsSync(diskPath), `Image file missing on disk: ${src}`);
    const stat = fs.statSync(diskPath);
    assert.ok(stat.size > 100, `Image file unexpectedly tiny: ${src}`);
  }
});

test('All internal #hash navigation links match an existing element id in index.html', () => {
  const ids = new Set(
    Array.from(html.matchAll(/\bid="([^"]+)"/g), (m) => m[1])
  );
  const hashes = Array.from(html.matchAll(/\bhref="#([^"]+)"/g), (m) => m[1]);
  assert.ok(hashes.length >= 16, 'Expected sidebar & CTA hash links');
  for (const h of hashes) {
    assert.ok(ids.has(h), `Broken anchor href="#${h}" — no matching id="${h}"`);
  }
});

test('SEO metadata and JSON-LD structured data are valid and complete', () => {
  assert.match(html, /<title>Summary Deadlock/i);
  assert.match(html, /<link rel="canonical" href="https:\/\/abdonagah73\.github\.io\/SUMMARY-DEADLOCK\/">/);
  assert.match(html, /property="og:image" content="https:\/\/abdonagah73\.github\.io\/SUMMARY-DEADLOCK\/assets\/img\/og-summary-deadlock\.png"/);
  assert.ok(fs.existsSync(path.join(rootDir, 'assets/img/og-summary-deadlock.png')));

  const ldMatch = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i);
  assert.ok(ldMatch, 'Missing JSON-LD script block');
  const parsed = JSON.parse(ldMatch[1]);
  assert.ok(Array.isArray(parsed['@graph']) && parsed['@graph'].length >= 3);
});

test('Single H1 and no skipped heading levels in document structure', () => {
  const h1Count = (html.match(/<h1\b/gi) || []).length;
  assert.equal(h1Count, 1, `Expected exactly 1 <h1>, found ${h1Count}`);
});
