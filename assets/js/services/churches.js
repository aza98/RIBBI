/*
 * Church and missionary records share one shape. `kind: 'mission'` marks missionaries, and a church
 * that carries it counts as both.
 */
(function (RIBBI) {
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
      return (await load('churches.json')).map((church) =>
        resolveImages(church, ['photo', 'pastorPhoto', 'illustration'])
      );
    },
    async missionaries() {
      return (await load('missionaries.json')).map((missionary) =>
        Object.assign(resolveImages(missionary, ['image', 'pastorPhoto', 'illustration']), {
          id: `mision-${missionary.id}`,
          kind: 'mission'
        })
      );
    },
    countLabel(total) {
      return `${total} iglesias`;
    }
  };
})((self.RIBBI = self.RIBBI || {}));
