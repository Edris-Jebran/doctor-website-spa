#!/usr/bin/env node
/*
 * Runs after `react-scripts build`. Renders the app to static HTML:
 *   build/index.html     -> Dari  (https://drjebran.com/)
 *   build/ps/index.html  -> Pashto (https://drjebran.com/ps/)
 *   build/en/index.html  -> English (https://drjebran.com/en/)
 *   build/[locale/]treatments/<slug>/index.html -> localized static guides
 * so search engines and link previews see the full page without running JavaScript.
 *
 * The src/ files are transpiled with Babel into node_modules/.cache/prerender and required from there.
 */
const fs = require('fs');
const path = require('path');
const babel = require('@babel/core');

const root = path.resolve(__dirname, '..');
const srcDir = path.join(root, 'src');
const buildDir = path.join(root, 'build');
// Inside the project so the transpiled files can resolve react, react-dom, etc.
const outDir = path.join(root, 'node_modules', '.cache', 'prerender');

function transpileTree(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const src = path.join(from, entry.name);
    if (entry.isDirectory()) {
      transpileTree(src, path.join(to, entry.name));
    } else if (/\.(js|jsx)$/.test(entry.name) && !/\.test\./.test(entry.name)) {
      const { code } = babel.transformFileSync(src, {
        babelrc: false,
        configFile: false,
        presets: [
          [require.resolve('@babel/preset-env'), { targets: { node: 'current' }, modules: 'commonjs' }],
          [require.resolve('@babel/preset-react'), { runtime: 'automatic' }],
        ],
      });
      // Imports keep their ".jsx" extension, so write the output under the same name.
      fs.writeFileSync(path.join(to, entry.name), code);
    } else if (entry.name.endsWith('.json')) {
      fs.copyFileSync(src, path.join(to, entry.name));
    }
    // CSS and other assets are ignored: the browser bundle provides them.
  }
}

function main() {
  fs.rmSync(outDir, { recursive: true, force: true });
  transpileTree(srcDir, outDir);
  require.extensions['.jsx'] = require.extensions['.js'];
  process.env.PUBLIC_URL = process.env.PUBLIC_URL || '';
  const { renderPage } = require(path.join(outDir, 'seo', 'renderPage.js'));

  const template = fs.readFileSync(path.join(buildDir, 'index.html'), 'utf8');
  const { languages, pathForLang, htmlLang } = require(path.join(outDir, 'seo', 'languages.js'));
  const { SITE_URL } = require(path.join(outDir, 'seo', 'pageMeta.js'));
  const { treatmentPath } = require(path.join(outDir, 'seo', 'treatmentPaths.js'));
  const ids = Object.keys(require(path.join(outDir, 'data', 'treatmentSlugs.json')));
  const paths = new Set();
  const sitemap = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
  ];
  for (const id of [null, ...ids]) {
    const route = (lang) => id ? treatmentPath(lang, id) : pathForLang(lang);
    const alternate = (tag, lang) =>
      `    <xhtml:link rel="alternate" hreflang="${tag}" href="${SITE_URL}${route(lang)}" />`;
    for (const lang of languages) {
      const pathname = route(lang);
      if (paths.has(pathname)) throw new Error('Duplicate path ' + pathname);
      paths.add(pathname);
      const file = path.join(buildDir, pathname, 'index.html');
      const html = renderPage(lang, template, id);
      if (!html.includes('<div id="root"><')) throw new Error('Empty page ' + pathname);
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, html);
      sitemap.push('  <url>', `    <loc>${SITE_URL}${pathname}</loc>`,
        ...languages.map((key) => alternate(htmlLang(key), key)),
        alternate('x-default', 'fa'), '  </url>');
    }
  }
  fs.writeFileSync(path.join(buildDir, 'sitemap.xml'), [...sitemap, '</urlset>', ''].join('\n'));
  console.log(`Prerendered ${paths.size} documents and their sitemap`);
  fs.rmSync(outDir, { recursive: true, force: true });
}

main();
