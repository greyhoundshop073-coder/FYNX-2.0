import http from 'node:http';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '0.0.0.0';

const MIME = {
  '.md': 'text/html; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.yml': 'text/plain; charset=utf-8',
  '.yaml': 'text/plain; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

function safeLinkTarget(target) {
  if (!target || /[&\\\s\u0000-\u001f]/.test(target) || target.startsWith('//')) return null;
  if (/^(https?:|mailto:)/i.test(target)) {
    try {
      const parsed = new URL(target);
      if (['http:', 'https:', 'mailto:'].includes(parsed.protocol)) return target;
    } catch { return null; }
    return null;
  }
  if (/^[a-z][a-z0-9+.-]*:/i.test(target)) return null;
  return target.startsWith('/') || target.startsWith('#') || !target.startsWith('.') ? target : null;
}

function inline(text) {
  return text
    .replace(/[\x60]([^\x60]+)[\x60]/g, (_m, code) => '<code>' + code + '</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, label, target) => {
      const safe = safeLinkTarget(target);
      return safe ? '<a href="' + safe + '" rel="noopener noreferrer">' + label + '</a>' : label;
    });
}

function renderMarkdown(source) {
  const codeBlocks = [];
  let text = String(source).replace(/```[^\n]*\n?([\s\S]*?)```/g, (_match, code) => {
    codeBlocks.push(code);
    return `\u0000CODEBLOCK${codeBlocks.length - 1}\u0000`;
  });

  text = escapeHtml(text);

  const lines = text.split(/\r?\n/);
  const html = [];
  let list = null;
  let paragraph = [];

  const closeList = () => {
    if (list) {
      html.push(`</${list}>`);
      list = null;
    }
  };

  const flushParagraph = () => {
    if (paragraph.length) {
      html.push(`<p>${inline(paragraph.join(' '))}</p>`);
      paragraph = [];
    }
  };

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i].trim();

    const codeMatch = line.match(/^\u0000CODEBLOCK(\d+)\u0000$/);
    if (codeMatch) {
      flushParagraph();
      closeList();
      html.push(`<pre><code>${escapeHtml(codeBlocks[Number(codeMatch[1])])}</code></pre>`);
      continue;
    }

    if (!line) {
      flushParagraph();
      closeList();
      continue;
    }

    const heading = line.match(/^(#{1,6})\s+(.*)$/);
    if (heading) {
      flushParagraph();
      closeList();
      const level = heading[1].length;
      html.push(`<h${level}>${inline(heading[2])}</h${level}>`);
      continue;
    }

    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line)) {
      flushParagraph();
      closeList();
      html.push('<hr />');
      continue;
    }

    if (/^\|.*\|$/.test(line)) {
      flushParagraph();
      closeList();
      const rows = [];
      while (i < lines.length && /^\|.*\|$/.test(lines[i].trim())) {
        rows.push(lines[i].trim());
        i += 1;
      }
      i -= 1;
      const cells = (row) =>
        row.replace(/^\|/, '').replace(/\|$/, '').split('|').map((cell) => cell.trim());
      const isSeparator = (row) => /^\|[\s:|-]+\|$/.test(row);
      const dataRows = rows.filter((row) => !isSeparator(row));
      let table = '';
      if (dataRows.length) {
        const [head, ...rest] = dataRows;
        table += `<thead><tr>${cells(head).map((c) => `<th>${inline(c)}</th>`).join('')}</tr></thead>`;
        table += `<tbody>${rest
          .map((row) => `<tr>${cells(row).map((c) => `<td>${inline(c)}</td>`).join('')}</tr>`)
          .join('')}</tbody>`;
      }
      html.push(`<table>${table}</table>`);
      continue;
    }

    const unordered = line.match(/^[-*+]\s+(.*)$/);
    if (unordered) {
      flushParagraph();
      if (list !== 'ul') {
        closeList();
        html.push('<ul>');
        list = 'ul';
      }
      html.push(`<li>${inline(unordered[1])}</li>`);
      continue;
    }

    const ordered = line.match(/^\d+\.\s+(.*)$/);
    if (ordered) {
      flushParagraph();
      if (list !== 'ol') {
        closeList();
        html.push('<ol>');
        list = 'ol';
      }
      html.push(`<li>${inline(ordered[1])}</li>`);
      continue;
    }

    const quote = line.match(/^&gt;\s?(.*)$/);
    if (quote) {
      flushParagraph();
      closeList();
      html.push(`<blockquote>${inline(quote[1])}</blockquote>`);
      continue;
    }

    paragraph.push(line);
  }

  flushParagraph();
  closeList();
  return html.join('\n');
}

const STYLES = `
  :root { color-scheme: light dark; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    line-height: 1.6;
    background: #f6f7f9;
    color: #16181d;
  }
  header {
    border-bottom: 1px solid #e2e5ea;
    background: #fff;
    padding: 14px 20px;
    position: sticky;
    top: 0;
  }
  header a {
    color: #16181d;
    font-weight: 650;
    text-decoration: none;
    letter-spacing: -0.01em;
  }
  main {
    max-width: 900px;
    margin: 0 auto;
    padding: 28px 20px 64px;
  }
  h1 { font-size: 1.6rem; line-height: 1.25; letter-spacing: -0.02em; margin: 0 0 18px; }
  h2 { font-size: 1.15rem; margin: 28px 0 10px; letter-spacing: -0.01em; }
  h3 { font-size: 1rem; margin: 22px 0 8px; }
  p, li { font-size: 0.95rem; }
  a { color: #1b5fd9; }
  ul.docs { list-style: none; padding: 0; margin: 0; }
  ul.docs li {
    background: #fff;
    border: 1px solid #e2e5ea;
    border-radius: 8px;
    padding: 10px 14px;
    margin-bottom: 8px;
  }
  ul.docs li a { text-decoration: none; font-weight: 550; }
  ul.docs li a:hover { text-decoration: underline; }
  .path { color: #6b7280; font-size: 0.8rem; display: block; font-weight: 400; }
  table { border-collapse: collapse; width: 100%; margin: 14px 0; font-size: 0.9rem; }
  th, td { border: 1px solid #e2e5ea; padding: 7px 10px; text-align: left; vertical-align: top; }
  th { background: #eef1f5; }
  pre {
    background: #16181d;
    color: #f6f7f9;
    padding: 14px 16px;
    border-radius: 8px;
    overflow-x: auto;
    font-size: 0.85rem;
  }
  code {
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 0.87em;
    background: #eef1f5;
    padding: 1px 5px;
    border-radius: 4px;
  }
  pre code { background: none; padding: 0; color: inherit; }
  blockquote {
    margin: 14px 0;
    padding: 6px 16px;
    border-left: 3px solid #c8ced8;
    color: #4b5563;
  }
  .back { display: inline-block; margin-bottom: 20px; font-size: 0.85rem; text-decoration: none; }
  footer { max-width: 900px; margin: 0 auto; padding: 0 20px 40px; color: #6b7280; font-size: 0.8rem; }
  @media (prefers-color-scheme: dark) {
    body { background: #101216; color: #e7e9ee; }
    header { background: #171a20; border-color: #2a2f39; }
    header a { color: #e7e9ee; }
    ul.docs li { background: #171a20; border-color: #2a2f39; }
    th { background: #1d2129; }
    th, td { border-color: #2a2f39; }
    code { background: #1d2129; }
    a { color: #7aa8ff; }
    .path, footer { color: #9aa2b1; }
  }
`;

function page(title, body) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(title)}</title>
<style>${STYLES}</style>
</head>
<body>
<header><a href="/">FYNX 2.0 — Governing Documentation</a></header>
<main>
${body}
</main>
<footer>Read-only documentation browser for the FYNX 2.0 repository.</footer>
</body>
</html>`;
}

async function collectMarkdown(dir, prefix = '') {
  let entries;
  try {
    entries = await fs.readdir(dir, { withFileTypes: true });
  } catch {
    return [];
  }

  const files = [];
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    if (entry.name.startsWith('.')) continue;
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      files.push(...(await collectMarkdown(path.join(dir, entry.name), rel)));
    } else if (entry.name.toLowerCase().endsWith('.md')) {
      files.push(rel);
    }
  }
  return files;
}

function docLink(relPath) {
  const name = relPath.split('/').pop();
  const dir = relPath.slice(0, relPath.length - name.length);
  return `<li><a href="/${encodeURI(relPath)}">${escapeHtml(name)}</a><span class="path">${escapeHtml(dir || '/')}</span></li>`;
}

async function indexPage() {
  const rootFiles = (await collectMarkdown(ROOT)).filter((file) => !file.includes('/'));
  const docFiles = (await collectMarkdown(path.join(ROOT, 'docs'))).map((file) => `docs/${file}`);
  const topLevel = docFiles.filter((file) => !file.slice('docs/'.length).includes('/'));
  const nested = docFiles.filter((file) => file.slice('docs/'.length).includes('/'));

  const sections = [];
  if (rootFiles.length) {
    sections.push(`<section><h2>Start here</h2><ul class="docs">${rootFiles.map(docLink).join('')}</ul></section>`);
  }
  if (topLevel.length) {
    sections.push(`<section><h2>Governing documents</h2><ul class="docs">${topLevel.map(docLink).join('')}</ul></section>`);
  }
  if (nested.length) {
    sections.push(`<section><h2>Research and audits</h2><ul class="docs">${nested.map(docLink).join('')}</ul></section>`);
  }

  const total = rootFiles.length + docFiles.length;
  const body = `<h1>FYNX 2.0 documentation</h1>
<p>${total} governing document${total === 1 ? '' : 's'} from the FYNX 2.0 repository, rendered read-only. Every document is served from the repository itself.</p>
${sections.join('\n')}`;

  return page('FYNX 2.0 — Governing Documentation', body);
}

function resolveTarget(pathname) {
  let decoded;
  try { decoded = decodeURIComponent(pathname); } catch { return null; }
  if (decoded.split(/[\\\\/]+/).includes('..')) return null;
  const normalised = path.normalize(decoded).replace(/^([/\\])+/, '');
  const target = path.join(ROOT, normalised);
  if (target !== ROOT && !target.startsWith(ROOT + path.sep)) return null;
  return target;
}

const server = http.createServer(async (req, res) => {
  try {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8', Allow: 'GET, HEAD' });
      res.end('Method not allowed');
      return;
    }

    const pathname = new URL(req.url, 'http://localhost').pathname;

    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Content-Security-Policy', "default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:; base-uri 'none'; frame-ancestors 'none'; form-action 'none'");

    // Hosting ingress may rewrite /healthz to /health, so accept both spellings.
    const normalisedPath = pathname.replace(/\/+$/, '') || '/';
    if (normalisedPath === '/health' || normalisedPath === '/healthz') {
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('ok');
      return;
    }

    if (pathname === '/' || pathname === '/index.html') {
      const body = await indexPage();
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(req.method === 'HEAD' ? undefined : body);
      return;
    }

    const target = resolveTarget(pathname);
    if (!target) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Forbidden');
      return;
    }

    let stat;
    try {
      const [rootReal, targetReal] = await Promise.all([fs.realpath(ROOT), fs.realpath(target)]);
      if (targetReal !== rootReal && !targetReal.startsWith(rootReal + path.sep)) {
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Forbidden');
        return;
      }
      stat = await fs.stat(targetReal);
    } catch {
      stat = null;
    }

    if (!stat || !stat.isFile()) {
      const body = page(
        'Not found',
        `<h1>Document not found</h1><p>Nothing is published at <code>${escapeHtml(pathname)}</code>.</p><p><a href="/">Browse all documents</a></p>`,
      );
      res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(req.method === 'HEAD' ? undefined : body);
      return;
    }

    const ext = path.extname(target).toLowerCase();
    const raw = await fs.readFile(target, 'utf8');

    if (ext === '.md') {
      const name = path.basename(target);
      const body = page(
        `${name} — FYNX 2.0`,
        `<a class="back" href="/">&larr; All documents</a>\n<article>\n${renderMarkdown(raw)}\n</article>`,
      );
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(req.method === 'HEAD' ? undefined : body);
      return;
    }

    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(req.method === 'HEAD' ? undefined : raw);
  } catch (error) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(`Internal error: ${error && error.message ? error.message : 'unknown'}`);
  }
});

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  server.listen(PORT, HOST, () => console.log(`FYNX documentation server listening on http://${HOST}:${PORT}`));
}

export { escapeHtml, inline, renderMarkdown, resolveTarget, safeLinkTarget };

for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
  });
}
