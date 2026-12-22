import assert from 'node:assert/strict';
import { test } from 'node:test';
import { cleanSvg, MAX_SVG_LENGTH } from '../src/svg.ts';

const wrap = (content: string) => `<svg viewBox="0 0 24 24">${content}</svg>`;
const clean = (content: string) =>
  cleanSvg(wrap(content))?.replace('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">', '').replace('</svg>', '');

test('keeps the drawing of common icons', () => {
  const icon = `<?xml version="1.0"?><!-- lucide --><svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"
    viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="lucide"><title>Ampulheta</title>
    <path d="M5 22h14"/><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"/></svg>`;
  assert.equal(
    cleanSvg(icon)?.replace(/>\s+</g, '><'),
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">' +
      '<path d="M5 22h14"/><path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22"/></svg>'
  );
  assert.equal(clean('<path d="M1 1a1 1 0 01.5.5z"/>'), '<path d="M1 1a1 1 0 01.5.5z"/>');
  assert.equal(clean('<path style="fill:#ff0000;position:fixed" d="M0 0L1 1"/>'), '<path fill="#ff0000" d="M0 0L1 1"/>');
  assert.equal(
    clean('<g transform="translate(1 2) rotate(45)"><rect width="5" height="5" fill="url(#a)"/></g>'),
    '<g transform="translate(1 2) rotate(45)"><rect width="5" height="5" fill="url(#a)"/></g>'
  );
});

test('uses the size when there is no viewBox', () => {
  assert.match(cleanSvg('<svg width="32px" height="16"><circle r="3"/></svg>')!, /viewBox="0 0 32 16"><circle r="3"\/>/);
  assert.equal(cleanSvg('<svg><circle r="3"/></svg>'), null);
});

test('leaves out scripts, links and events', () => {
  assert.equal(clean('<circle r="3" onclick="alert(1)" fill="url(https://example.com/a)"/>'), '<circle r="3"/>');
  for (const content of [
    '<script>alert(1)</script><circle r="3"/>',
    '<image href="https://example.com/a.png"/><circle r="3"/>',
    '<foreignObject><div/></foreignObject><circle r="3"/>',
    '<style>circle{fill:red}</style><circle r="3"/>',
    '<a href="https://example.com"><circle r="3"/></a>',
  ]) {
    assert.equal(cleanSvg(wrap(content)), null, content);
  }
});

test('refuses broken drawings, which could close the app', () => {
  for (const content of [
    '', '<g></g>', 'texto', '<path d="M1"/>', '<path d="L1 1"/>', '<path d="M1 1 C 1 2 3"/>', '<path d="M1 1 X"/>',
    '<path d="M1 1a1 1 0 2 1 1 1"/>', '<polygon points="1 2 3"/>', '<g><circle r="3"/>', '<circle r="3"></g>',
    '<svg viewBox="0 0 1 1"><circle r="3"/></svg>',
  ]) {
    assert.equal(cleanSvg(wrap(content)), null, content);
  }
  assert.equal(cleanSvg('<svg viewBox="0 0 24 24"><circle r="3"/>'), null);
  assert.equal(cleanSvg(`${wrap('<circle r="3"/>')}<script>`), null);
  assert.equal(cleanSvg(wrap('<circle r="3"/>'.repeat(MAX_SVG_LENGTH))), null);
});

test('answers fast even with text made to slow it down', () => {
  const started = performance.now();
  const texts = [' '.repeat(19_000), '1'.repeat(19_000), `${'1'.repeat(19_000)}x`, `${' '.repeat(19_000)}x`, '1 '.repeat(9_000) + 'x', '<g '.repeat(6_000), 'a="" '.repeat(3_800)];
  for (const text of texts) {
    cleanSvg(wrap(text));
    cleanSvg(wrap(`<path d="M${text}"/>`));
    cleanSvg(wrap(`<polygon points="${text}"/>`));
    cleanSvg(wrap(`<g transform="scale(${text}"/>`));
    cleanSvg(wrap(`<circle r="${text}" fill="rgb(${text}" style="${text}"/>`));
  }
  assert.ok(performance.now() - started < 2_000);
});

test('cleaning again changes nothing', () => {
  const once = cleanSvg(wrap('<g style="opacity:.5"><circle r="3" fill="red"/></g>'))!;
  assert.equal(cleanSvg(once), once);
});
