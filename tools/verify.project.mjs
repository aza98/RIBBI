// RIBBI-specific settings and checks for tools/verify.mjs. Each check receives the shared
// context ({ ROOT, fail, warn, rel, walk, pages, checkLocalReference }) and may return a summary.
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';

const ALL = ['skip link', 'header', 'settings popover', 'tabbar', 'footer', 'boot'];
export default {
  namespace: 'RIBBI',
  chrome: {
    reference: 'index.html',
    blocks: {
      'skip link': /<a class=skip-link[^>]*>[\s\S]*?<\/a>/,
      header: /<header class=site-nav>[\s\S]*?<\/header>/,
      'settings popover': /<div class=settings-popover[^>]*>\s*<div data-settings-panel><\/div>\s*<\/div>/,
      tabbar: /<nav class=tabbar[\s\S]*?<\/nav>/,
      footer: /<footer class=site-footer><\/footer>/,
      boot: /<script src=[^>]*boot\/theme\.js><\/script>\s*<script src=[^>]*boot\/pwa-launch\.js><\/script>/
    },
    pages: {
      'pages/network.html': ALL,
      'pages/churches.html': ALL,
      'pages/events.html': ALL,
      'pages/privacy.html': ALL,
      'app/settings.html': ALL.filter((name) => name !== 'footer'),
      'app/offline.html': ['boot'],
      '404.html': ['boot']
    }
  },
  checks: {
    churches({ ROOT, fail, warn }) {
      let total = 0;
      for (const file of ['churches.json', 'missionaries.json']) {
        const records = JSON.parse(readFileSync(join(ROOT, 'assets', 'data', file), 'utf8'));
        const ids = new Set();
        for (const record of records) {
          total++;
          if (!record.id || ids.has(record.id)) fail(`churches: ${file} has a missing or repeated id (${record.id})`);
          ids.add(record.id);
          if (!record.name) fail(`churches: ${file} ${record.id} has no name`);
          if (record.location === null) {
            warn(`churches: ${file} ${record.id} has no location (no map pin)`);
            continue;
          }
          const { lat, lng } = record.location || {};
          if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180)
            fail(`churches: ${file} ${record.id} has no valid location`);
        }
      }
      return `${total} church records`;
    },
    eventDates({ ROOT, fail }) {
      const dates = (page) =>
        [...readFileSync(join(ROOT, page), 'utf8').matchAll(/data-countdown=["']?([^"'\s>]+)/g)].map(
          ([, date]) => date
        );
      const events = dates('pages/events.html');
      for (const date of dates('index.html')) {
        if (!events.includes(date))
          fail(`event dates: index.html counts down to ${date}, which pages/events.html does not`);
      }
    },
    sharedStyles({ ROOT, fail }) {
      const linked = (page) =>
        [
          ...readFileSync(join(ROOT, page), 'utf8').matchAll(
            /<link rel=stylesheet href=[^\s>]*?assets\/css\/((?:core|components)\/[\w-]+\.css)>/g
          )
        ].map(([, sheet]) => sheet);
      const reference = linked('index.html');
      for (const dir of ['core', 'components']) {
        for (const name of readdirSync(join(ROOT, 'assets/css', dir))) {
          if (name.endsWith('.css') && !reference.includes(`${dir}/${name}`))
            fail(`shared styles: index.html does not link assets/css/${dir}/${name}`);
        }
      }
      for (const page of [
        'pages/network.html',
        'pages/churches.html',
        'pages/events.html',
        'pages/privacy.html',
        'app/settings.html',
        'app/offline.html',
        '404.html'
      ]) {
        if (linked(page).join() !== reference.join())
          fail(`shared styles: ${page} links different shared stylesheets than index.html`);
      }
    },
    serviceWorkerConfig({ ROOT, fail }) {
      const sandbox = { self: { RIBBI_RELEASE: { version: '0' } } };
      vm.runInNewContext(readFileSync(join(ROOT, 'service-worker/config.js'), 'utf8'), sandbox);
      if (!sandbox.self.RIBBISW?.config?.caches)
        fail('service worker: service-worker/config.js did not define RIBBISW.config (the worker would not install)');
    },
    icons({ ROOT, fail, walk, rel }) {
      const svg = readFileSync(join(ROOT, 'assets/icons/ui.svg'), 'utf8');
      // One "--" inside a comment makes the file invalid XML, and every icon disappears without an error.
      if (/<!--(?:(?!-->)[\s\S])*?--(?!>)/.test(svg))
        fail('icons: assets/icons/ui.svg has "--" inside a comment (invalid XML)');
      if (!readFileSync(join(ROOT, 'service-worker/precache-manifest.js'), 'utf8').includes('"assets/icons/ui.svg": '))
        fail('icons: assets/icons/ui.svg is not precached (offline pages would lose every icon)');
      const drawn = new Set([...svg.matchAll(/<symbol id="([\w-]+)"/g)].map(([, name]) => name));
      const used = new Set();
      for (const file of walk(ROOT, (path) => /\.(html|js)$/.test(path))) {
        const text = readFileSync(file, 'utf8');
        for (const [, name] of text.matchAll(/ui\.svg#([\w-]+)/g)) {
          used.add(name);
          if (!drawn.has(name)) fail(`icons: ${rel(file)} uses "${name}", missing in assets/icons/ui.svg`);
        }
        // Scripts also pass names around: any quoted icon name counts as a use.
        for (const [, name] of text.matchAll(/'([a-z-]+)'/g)) if (drawn.has(name)) used.add(name);
        for (const [, name] of text.matchAll(/\bicon\('([a-z-]+)'\)/g))
          if (!drawn.has(name)) fail(`icons: ${rel(file)} asks for "${name}", missing in assets/icons/ui.svg`);
      }
      for (const name of drawn)
        if (!used.has(name)) fail(`icons: "${name}" in assets/icons/ui.svg is not used; remove it`);
      return `${drawn.size} icons`;
    },
    vendorSubsets({ ROOT, fail, walk, rel }) {
      const read = (path) => readFileSync(join(ROOT, path), 'utf8');
      const defines = (css, name) => new RegExp(`\\.${name}(?![\\w-])`).test(css);
      const full = read('vendor/bootstrap/5.3.9/css/bootstrap.min.css');
      const subset = read('assets/css/core/bootstrap-subset.css');
      for (const file of walk(ROOT, (path) => /\.(html|js|json)$/.test(path) && !path.endsWith('skills-lock.json'))) {
        const text = readFileSync(file, 'utf8');
        const used = new Set();
        for (const [, quoted, bare] of text.matchAll(/\bclass(?:Name)?\s*=\s*(?:\\?["'`]([^"'`]*)|([\w-]+))/g)) {
          for (const name of (quoted ?? bare).split(/\s+/)) if (/^[a-z][\w-]*$/.test(name)) used.add(name);
        }
        for (const name of used) {
          if (defines(full, name) && !defines(subset, name))
            fail(`vendor subset: ${rel(file)} uses .${name}, missing in assets/css/core/`);
        }
      }
    }
  }
};
