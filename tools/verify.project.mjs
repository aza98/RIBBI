// RIBBI-specific settings and checks for tools/verify.mjs. Each check receives the shared
// context ({ ROOT, fail, warn, rel, walk, pages, checkLocalReference }) and may return a summary.
import {
    readdirSync,
    readFileSync
} from 'node:fs';
import {
    join,
    resolve
} from 'node:path';
import vm from 'node:vm';
import {
    brotliDecompressSync
} from 'node:zlib';

function woff2Codepoints(file) {
    const buffer = readFileSync(file);
    let at = 48;
    const base128 = () => {
        let value = 0;
        for (let i = 0; i < 5; i++) {
            const byte = buffer[at++];
            value = value * 128 + (byte & 127);
            if (!(byte & 128)) return value
        }
    };
    const tables = [];
    for (let i = 0; i < buffer.readUInt16BE(12); i++) {
        const flags = buffer[at++];
        const tag = (flags & 63) === 63 ? buffer.toString('latin1', at, at += 4) : flags & 63;
        const length = base128();
        const transformed = tag === 10 || tag === 11 ? flags >> 6 === 0 : flags >> 6 !== 0;
        tables.push([tag, transformed ? base128() : length])
    }
    const data = brotliDecompressSync(buffer.subarray(at, at + buffer.readUInt32BE(20)));
    let cmap = 0;
    for (const [tag, length] of tables) {
        if (tag === 0) break;
        cmap += length
    }
    const u16 = (o) => data.readUInt16BE(o);
    const u32 = (o) => data.readUInt32BE(o);
    const points = new Set();
    for (let i = 0; i < u16(cmap + 2); i++) {
        const sub = cmap + u32(cmap + 8 + i * 8);
        if (u16(sub) === 4) {
            const segments = u16(sub + 6) / 2;
            for (let s = 0; s < segments; s++) {
                const end = u16(sub + 14 + s * 2);
                for (let c = u16(sub + 16 + segments * 2 + s * 2); c <= end && c !== 0xffff; c++) points.add(c);
            }
        } else if (u16(sub) === 12) {
            for (let g = 0; g < u32(sub + 12); g++) {
                for (let c = u32(sub + 16 + g * 12); c <= u32(sub + 20 + g * 12); c++) points.add(c);
            }
        }
    }
    return points
}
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
            'app/offline.html': ['boot']
        }
    },
    checks: {
        churches({
            ROOT,
            fail,
            warn
        }) {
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
                        continue
                    }
                    const {
                        lat,
                        lng
                    } = record.location || {};
                    if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) fail(`churches: ${file} ${record.id} has no valid location`);
                }
            }
            return `${total} church records`
        },
        eventDates({
            ROOT,
            fail
        }) {
            const dates = (page) => [...readFileSync(join(ROOT, page), 'utf8').matchAll(/data-countdown=["']?([^"'\s>]+)/g)].map(([, date]) => date);
            const events = dates('pages/events.html');
            for (const date of dates('index.html')) {
                if (!events.includes(date)) fail(`event dates: index.html counts down to ${date}, which pages/events.html does not`);
            }
        },
        sharedStyles({
            ROOT,
            fail
        }) {
            const linked = (page) => [...readFileSync(join(ROOT, page), 'utf8').matchAll(/<link rel=stylesheet href=[^\s>]*?assets\/css\/((?:core|components)\/[\w-]+\.css)>/g)].map(([, sheet]) => sheet);
            const reference = linked('index.html');
            for (const dir of ['core', 'components']) {
                for (const name of readdirSync(join(ROOT, 'assets/css', dir))) {
                    if (name.endsWith('.css') && !reference.includes(`${dir}/${name}`)) fail(`shared styles: index.html does not link assets/css/${dir}/${name}`);
                }
            }
            for (const page of ['pages/network.html', 'pages/churches.html', 'pages/events.html', 'pages/privacy.html', 'app/settings.html', 'app/offline.html']) {
                if (linked(page).join() !== reference.join()) fail(`shared styles: ${page} links different shared stylesheets than index.html`);
            }
        },
        serviceWorkerConfig({
            ROOT,
            fail
        }) {
            const sandbox = {
                self: {
                    RIBBI_RELEASE: {
                        version: '0'
                    }
                }
            };
            vm.runInNewContext(readFileSync(join(ROOT, 'service-worker/config.js'), 'utf8'), sandbox);
            if (!sandbox.self.RIBBISW?.config?.caches) fail('service worker: service-worker/config.js did not define RIBBISW.config (the worker would not install)');
        },
        iconFonts({
            ROOT,
            fail
        }) {
            const css = readFileSync(join(ROOT, 'assets/css/core/icons.css'), 'utf8');
            const cut = css.indexOf('Font Awesome 7 Brands');
            for (const section of [css.slice(0, cut), css.slice(cut)]) {
                const font = section.match(/src:\s*url\(([^)]+)\)/)[1];
                const points = woff2Codepoints(resolve(ROOT, 'assets/css/core', font));
                for (const [, name, hex] of section.matchAll(/\.(fa-[a-z0-9-]+)\s*\{\s*--fa:\s*"\\([0-9a-f]+)"/g)) {
                    if (!points.has(parseInt(hex, 16))) fail(`icon fonts: .${name} has no glyph in ${font.replace(/^(\.\.\/)+/, '')}; regenerate the subset (docs/development.md)`);
                }
            }
        },
        vendorSubsets({
            ROOT,
            fail,
            walk,
            rel
        }) {
            const read = (path) => readFileSync(join(ROOT, path), 'utf8');
            const defines = (css, name) => new RegExp(`\\.${name}(?![\\w-])`).test(css);
            const full = ['bootstrap/5.3.9/css/bootstrap.min.css', 'fontawesome/7.3.1/css/fontawesome.min.css', 'fontawesome/7.3.1/css/brands.min.css'].map((path) => read(`vendor/${path}`)).join('');
            const subset = read('assets/css/core/bootstrap-subset.css') + read('assets/css/core/icons.css');
            for (const file of walk(ROOT, (path) => /\.(html|js|json)$/.test(path) && !path.endsWith('skills-lock.json'))) {
                const text = readFileSync(file, 'utf8');
                const used = new Set(text.match(/\bfa-[a-z0-9-]+/g) || []);
                for (const [, quoted, bare] of text.matchAll(/\bclass(?:Name)?\s*=\s*(?:\\?["'`]([^"'`]*)|([\w-]+))/g)) {
                    for (const name of (quoted ?? bare).split(/\s+/))
                        if (/^[a-z][\w-]*$/.test(name)) used.add(name);
                }
                for (const name of used) {
                    if (defines(full, name) && !defines(subset, name)) fail(`vendor subset: ${rel(file)} uses .${name}, missing in assets/css/core/`);
                }
            }
        }
    }
}