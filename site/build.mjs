#!/usr/bin/env node
// Copyright (c) Microsoft Corporation.
// SPDX-License-Identifier: MIT
//
// Builds the participant lab guide (GitHub Pages) from labs/ and docs/ into _site/.
// The Markdown files stay the single source; this script only renders and links them.
// Run: cd site && npm install --no-package-lock && npm run build

import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, posix, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Marked } from 'marked';

const SITE = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(SITE, '..');
const OUT = join(ROOT, '_site');
const REPO = 'https://github.com/daeungo1/sk-ax-githubcopilot';
const BRANCH = 'main';
const LAB_NAME = 'Github-Copilot Lab';

/** Pages in reading order. `lab` marks steps included in the progress count. */
export const PAGES = [
  { source: 'labs/README.md', out: 'index.html', nav: '시작 · Lab guide', kicker: 'GUIDE' },
  { source: 'labs/00-setup.md', out: '00-setup.html', nav: '00 · 준비', kicker: 'LAB 00', lab: true },
  { source: 'labs/01-run-a.md', out: '01-run-a.html', nav: '01 · Run A', kicker: 'LAB 01', lab: true },
  { source: 'labs/02-team-plugin.md', out: '02-team-plugin.html', nav: '02 · Team Plugin', kicker: 'LAB 02', lab: true },
  { source: 'labs/03-spec-plan-tasks.md', out: '03-spec-plan-tasks.html', nav: '03 · Specify, Plan, Tasks', kicker: 'LAB 03', lab: true },
  { source: 'labs/04-implement.md', out: '04-implement.html', nav: '04 · Implement', kicker: 'LAB 04', lab: true },
  { source: 'labs/05-verify.md', out: '05-verify.html', nav: '05 · 확인과 비교', kicker: 'LAB 05', lab: true },
  { source: 'labs/06-standard-change.md', out: '06-standard-change.html', nav: '06 · 모델 바꿔 보기 (선택)', kicker: 'LAB 06 · OPTIONAL' },
  { source: 'docs/model-comparison.md', out: 'model-comparison.html', nav: 'Model comparison', kicker: 'EVIDENCE' },
  { source: 'docs/concepts.md', out: 'concepts.html', nav: 'Concepts', kicker: 'BACKGROUND' },
];

const bySource = new Map(PAGES.map((page) => [page.source, page]));
/** Cache-busting version for the shared CSS and JS, so a redeploy is picked up at once. */
const ASSET_VERSION = createHash('sha256')
  .update(readFileSync(join(SITE, 'assets', 'site.css')))
  .update(readFileSync(join(SITE, 'assets', 'site.js')))
  .digest('hex')
  .slice(0, 10);
const escapeHtml = (text) =>
  String(text).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);

/** GitHub-compatible heading id, so links such as README.md#30명이-함께-볼-결과 keep working. */
export function slugify(text) {
  return text
    .toLowerCase()
    .trim()
    .replace(/<[^>]+>/g, '')
    .replace(/[^\p{L}\p{N}\s_-]/gu, '')
    .replace(/\s/g, '-');
}

/** Rewrites a Markdown link target found in `source` to a site page, a copied asset, or GitHub. */
function resolveLink(href, source, assets) {
  if (/^(https?:|mailto:|#)/.test(href)) {
    return href;
  }
  const [path, hash = ''] = href.split('#');
  const target = posix.normalize(posix.join(posix.dirname(source), path));
  const anchor = hash ? `#${hash}` : '';
  const page = bySource.get(target);
  if (page) {
    return `${page.out}${anchor}`;
  }
  if (/\.(svg|png|jpe?g|gif|webp)$/i.test(target) && existsSync(join(ROOT, target))) {
    assets.add(target);
    return target;
  }
  const kind = path.endsWith('/') || !/\.[a-z0-9]+$/i.test(target) ? 'tree' : 'blob';
  return `${REPO}/${kind}/${BRANCH}/${target}${anchor}`;
}

function render(markdown, source, assets) {
  const used = new Map();
  const headings = [];
  const ids = new Set();
  const links = [];
  const marked = new Marked({ gfm: true });
  marked.use({
    renderer: {
      heading({ tokens, depth }) {
        const html = this.parser.parseInline(tokens);
        const base = slugify(html) || 'section';
        const count = used.get(base) ?? 0;
        used.set(base, count + 1);
        const id = count ? `${base}-${count}` : base;
        ids.add(id);
        if (depth === 2 || depth === 3) {
          headings.push({ id, depth, text: html.replace(/<[^>]+>/g, '') });
        }
        return `<h${depth} id="${id}"><a class="anchor" href="#${id}" aria-hidden="true" tabindex="-1">#</a>${html}</h${depth}>\n`;
      },
      strong({ tokens }) {
        const html = this.parser.parseInline(tokens);
        const badge = html.startsWith('입력할 곳:') ? 'input-label' : html.startsWith('예상 결과:') ? 'result-label' : '';
        return badge ? `<strong class="${badge}">${html}</strong>` : `<strong>${html}</strong>`;
      },
      link({ href, title, tokens }) {
        const text = this.parser.parseInline(tokens);
        const target = resolveLink(href, source, assets);
        const external = /^https?:/.test(target);
        if (!external && !target.startsWith('mailto:')) {
          links.push(target);
        }
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
        return `<a href="${escapeHtml(target)}"${titleAttr}${external ? ' target="_blank" rel="noopener"' : ''}>${text}</a>`;
      },
      image({ href, title, text }) {
        const target = resolveLink(href, source, assets);
        const titleAttr = title ? ` title="${escapeHtml(title)}"` : '';
        return `<img src="${escapeHtml(target)}" alt="${escapeHtml(text)}"${titleAttr} loading="lazy">`;
      },
      table(token) {
        const header = token.header.map((cell) => `<th${cell.align ? ` style="text-align:${cell.align}"` : ''}>${this.parser.parseInline(cell.tokens)}</th>`).join('');
        const rows = token.rows
          .map((row) => `<tr>${row.map((cell) => `<td${cell.align ? ` style="text-align:${cell.align}"` : ''}>${this.parser.parseInline(cell.tokens)}</td>`).join('')}</tr>`)
          .join('\n');
        return `<div class="table-wrap"><table><thead><tr>${header}</tr></thead><tbody>${rows}</tbody></table></div>\n`;
      },
    },
  });
  let html = marked.parse(markdown.replace(/^---\n[\s\S]*?\n---\n/, ''));
  // GitHub alerts: > [!NOTE] / [!TIP] / [!IMPORTANT] / [!WARNING] / [!CAUTION]
  html = html.replace(
    /<blockquote>\s*<p>\[!(NOTE|TIP|IMPORTANT|WARNING|CAUTION)\]\s*/g,
    (_, kind) => `<blockquote class="callout callout--${kind.toLowerCase()}"><p class="callout__title">${kind}</p><p>`,
  );
  if (bySource.get(source)?.lab) {
    html = html.replace(
      /<h2 id="([^"]+)">([\s\S]*?)<\/h2>([\s\S]*?)(?=<h2 id=|$)/g,
      (section, id, heading, content) => {
        if (id === '확인') return `<section class="step-result">${section}</section>`;
        if (!/^(?:막혔을-때|추가-설명|지금-일어나는-일|대기-중-설명)/.test(id)) return section;
        const label = heading.replace(/^<a[^>]*>#<\/a>/, '');
        return `<details class="step-extra" id="${id}"><summary>${label}</summary>${content}</details>`;
      },
    );
  }
  return { html, headings, ids, links };
}

function titleOf(markdown, fallback) {
  const match = /^#\s+(.+)$/m.exec(markdown);
  return match ? match[1].replace(/[`*]/g, '').trim() : fallback;
}

function layout({ page, title, html, headings, index }) {
  const previous = PAGES[index - 1];
  const next = PAGES[index + 1];
  const nav = PAGES.map(
    (item) =>
      `<li><a href="${item.out}" data-page="${item.out}"${item === page ? ' aria-current="page"' : ''}${item.lab ? ' data-lab' : ''}><span class="nav__label">${escapeHtml(item.nav)}</span><span class="nav__done" aria-hidden="true">✓</span></a></li>`,
  ).join('\n');
  const toc = headings.filter((heading) => heading.depth === 2);
  return `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)} · ${LAB_NAME}</title>
<meta name="description" content="GitHub Copilot으로 팀 개발 표준을 적용하고, 작업에 맞는 모델과 추론 강도를 선택해 결과·시간·사용량을 검증하는 60분 실습 워크숍">
<link rel="stylesheet" href="assets/site.css?v=${ASSET_VERSION}">
<script>document.documentElement.dataset.theme = localStorage.getItem('hol-theme') || '';</script>
</head>
<body data-page="${page.out}">
<a class="skip" href="#content">본문으로 건너뛰기</a>
<header class="top">
  <div class="top__brand">
    <span class="top__logo" aria-hidden="true">C</span>
    <div><p class="top__org">${LAB_NAME} · 60분</p><p class="top__title">Copilot Harness Hands-on</p></div>
  </div>
  <div class="timer" role="group" aria-label="실습 경과 시간">
    <span class="timer__clock" aria-live="off">00:00</span>
    <button type="button" class="timer__toggle">시작</button>
    <button type="button" class="timer__reset" aria-label="타이머 초기화">↺</button>
  </div>
  <div class="top__actions">
    <button type="button" class="theme-toggle" aria-label="밝게/어둡게 전환">◐</button>
    <a class="top__repo" href="${REPO}" target="_blank" rel="noopener">GitHub</a>
  </div>
</header>
<div class="frame">
  <nav class="side" aria-label="Lab 목차">
    <p class="side__progress"><span class="side__count">0</span> / ${PAGES.filter((item) => item.lab).length} Lab 완료</p>
    <ol>${nav}</ol>
  </nav>
  <main id="content" class="doc" tabindex="-1">
    <p class="doc__kicker">${escapeHtml(page.kicker)}</p>
    ${toc.length > 2 ? `<details class="toc"><summary>이 페이지</summary><ol>${toc.map((heading) => `<li><a href="#${heading.id}">${escapeHtml(heading.text)}</a></li>`).join('')}</ol></details>` : ''}
    <article class="markdown">${html}</article>
    <nav class="pager" aria-label="이전, 다음 페이지">
      ${previous ? `<a class="pager__prev" href="${previous.out}"><span>이전</span>${escapeHtml(previous.nav)}</a>` : '<span></span>'}
      ${next ? `<a class="pager__next" href="${next.out}"><span>다음</span>${escapeHtml(next.nav)}</a>` : '<span></span>'}
    </nav>
    <footer class="foot">
      <span>Source: <a href="${REPO}/blob/${BRANCH}/${page.source}" target="_blank" rel="noopener">${page.source}</a></span>
      <span>진행 체크는 이 브라우저에만 저장됩니다.</span>
    </footer>
  </main>
</div>
<script src="assets/site.js?v=${ASSET_VERSION}" defer></script>
</body>
</html>
`;
}

export function build(out = OUT) {
  rmSync(out, { recursive: true, force: true });
  mkdirSync(join(out, 'assets'), { recursive: true });
  const assets = new Set();
  const rendered = new Map();
  PAGES.forEach((page, index) => {
    const markdown = readFileSync(join(ROOT, page.source), 'utf8').replace(/\r\n/g, '\n');
    const { html, headings, ids, links } = render(markdown, page.source, assets);
    rendered.set(page.out, { ids, links });
    writeFileSync(join(out, page.out), layout({ page, title: titleOf(markdown, page.nav), html, headings, index }));
  });
  for (const asset of assets) {
    mkdirSync(dirname(join(out, asset)), { recursive: true });
    copyFileSync(join(ROOT, asset), join(out, asset));
  }
  for (const file of ['site.css', 'site.js']) {
    copyFileSync(join(SITE, 'assets', file), join(out, 'assets', file));
  }
  writeFileSync(join(out, '.nojekyll'), '');
  const broken = [];
  for (const [from, { links }] of rendered) {
    for (const link of links) {
      const [path, hash] = link.split('#');
      const file = path || from;
      if (!existsSync(join(out, file))) {
        broken.push(`${from} -> ${link} (file)`);
      } else if (hash && rendered.has(file) && !rendered.get(file).ids.has(decodeURIComponent(hash))) {
        broken.push(`${from} -> ${link} (anchor)`);
      }
    }
  }
  return { pages: PAGES.length, assets: assets.size, broken, out: relative(ROOT, out) || out };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const target = process.argv.slice(2).find((arg) => !arg.startsWith('--'));
  const result = build(target ? resolve(target) : OUT);
  console.log(`built ${result.pages} pages and ${result.assets} assets into ${result.out}`);
  for (const item of result.broken) {
    console.error(`broken link: ${item}`);
  }
  if (result.broken.length > 0 && process.argv.includes('--check')) {
    process.exitCode = 1;
  }
}
