/*
 * Church and missionary records from assets/data/*.json.
 * Image paths in the JSON are relative to the site root; they are resolved here so
 * pages in subfolders can use them as they are.
 * Missionaries share the church shape (id, name, location) so the map and cards treat
 * them alike; `kind: 'mission'` tells them apart. A record in churches.json may carry
 * `kind: 'mission'` too: it keeps its church card but shows and counts as a missionary.
 * RIBBI.churches { list(), missionaries(), countChurches(records), countLabel(total) }.
 */
(function(RIBBI) {
    'use strict';

    function resolveImages(record, fields) {
        const copy = Object.assign({}, record);
        for (const field of fields) {
            if (copy[field]) copy[field] = RIBBI.url(copy[field]);
        }
        return copy;
    }

    async function load(file) {
        const response = await fetch(RIBBI.url(`assets/data/${file}`));
        if (!response.ok) throw new Error(`${file} ${response.status}`);
        return response.json();
    }

    RIBBI.churches = {
        async list() {
            return (await load('churches.json')).map((church) => resolveImages(church, ['photo', 'pastorPhoto']));
        },
        async missionaries() {
            return (await load('missionaries.json')).map((missionary) => Object.assign(resolveImages(missionary, ['image']), {
                id: `mision-${missionary.id}`,
                kind: 'mission'
            }));
        },
        countChurches(records) {
            return records.filter((record) => record.kind !== 'mission').length;
        },
        countLabel(total) {
            return `${total} iglesias`;
        }
    };
})(self.RIBBI = self.RIBBI || {});