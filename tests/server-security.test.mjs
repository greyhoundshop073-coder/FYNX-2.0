import test from 'node:test';
import assert from 'node:assert/strict';
import { escapeHtml, inline, renderMarkdown, resolveTarget, safeLinkTarget } from '../server.mjs';

test('escapes HTML in inline code and fenced code blocks', () => {
  assert.match(inline(escapeHtml('`<img src=x onerror=alert(1)>`')), /&lt;img/);
  const html = renderMarkdown('```html\n<script>alert(1)</script>\n```');
  assert.match(html, /&lt;script&gt;/);
  assert.doesNotMatch(html, /<script>/);
});

test('rejects unsafe Markdown URL schemes and protocol-relative links', () => {
  for (const value of ['javascript:alert(1)', 'data:text/html,hi', '//evil.example', 'https://good.example&amp;x']) assert.equal(safeLinkTarget(value), null);
  assert.equal(safeLinkTarget('https://example.com/docs'), 'https://example.com/docs');
  assert.equal(safeLinkTarget('/docs/readme.md'), '/docs/readme.md');
});

test('unsafe Markdown links render as plain text', () => {
  assert.equal(inline(escapeHtml('[open](javascript:alert)')), 'open');
});

test('rejects traversal and malformed percent encoding', () => {
  assert.equal(resolveTarget('/%2e%2e/%2e%2e/etc/passwd'), null);
  assert.equal(resolveTarget('/%E0%A4%A'), null);
  assert.equal(resolveTarget('/docs/readme.md')?.endsWith('/docs/readme.md'), true);
});
