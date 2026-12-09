import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createNameIndex, defaultRealismDir, headerFields, loadRealism, loadRealismMap } from './realism.js';

test('finds creature names only as whole words', () => {
  const names = createNameIndex([{ name: 'Achillobator', id: 'achillobator' }, { name: 'Tenontosaurus', id: 'tenontosaurus' }]);
  assert.deepEqual(names.find('Vorschlag: Tenontosaurus, Beute in Achillobator-Größe').map(found => found.id), ['tenontosaurus']);
  assert.deepEqual(names.find('der Achillobator jagt').map(found => found.id), ['achillobator']);
});

test('reads the header fields of a page up to the first section', () => {
  assert.deepEqual(headerFields('# Rex\n\n**Rolle:** Apex-Jäger\n**Beute:** am liebsten X\n\n## Werte\n**Nicht:** gezählt'), { Rolle: 'Apex-Jäger', Beute: 'am liebsten X' });
});

async function fixture() {
  const dir = await mkdtemp(join(tmpdir(), 'realism-test-'));
  await mkdir(join(dir, 'kreaturen'));
  await mkdir(join(dir, 'oekosysteme'));
  await mkdir(join(dir, 'karte'));
  await writeFile(join(dir, 'README.md'), [
    '# Eigener Server', '', '## Grundidee', '', '- **Werte statt Text.** Kurz.', '',
    '## Kreaturen', '', '| Kreatur | Ökosysteme | Rolle | Lebt wie |', '|---|---|---|---|',
    '| [Rex](kreaturen/rex.md) | Wald | Apex-Jäger | Grizzlybär |',
    '| [Hirsch](kreaturen/hirsch.md) | Wald | Pflanzenfresser | offen |',
    '| [Gnu](kreaturen/gnu.md) | alle außer Wüste | Wanderer | Gnu |', '',
    '## Wasser-Kreaturen', '', '| Kreatur | Wasser-Ökosysteme | Rolle | Lebt wie |', '|---|---|---|---|',
    '| Hai | Ozean | Apex-Jäger im Meer | Weißer Hai |', '',
    '## Geparkt', '', '- [Allo](kreaturen/allo.md) als Jaguar, wegen der Feindschaft mit dem Hirsch', '- Bewusst ausgelassen: Dilo', '',
  ].join('\n'));
  await writeFile(join(dir, 'kreaturen', 'rex.md'), '# Rex\n\n**Rolle:** Apex-Jäger\n**Beute:** am liebsten [Hirsch](hirsch.md), dazu [Gnu](gnu.md) und Aas\n**Lebt wie:** Grizzlybär\n\n## Werte: so soll er sich anfühlen\n\n- **Biss:** riesig.\n\n## So funktionierst du am besten\n\n- **Allein.** Ja.\n- **Revier.** Groß, Größe noch offen.\n');
  await writeFile(join(dir, 'kreaturen', 'hirsch.md'), '# Hirsch\n\n**Rolle:** Pflanzenfresser\n**Gefahr:** [Rex](rex.md)\n**Lebt wie:** offen\n\n## Werte: so soll er sich anfühlen\n\noffen\n');
  await writeFile(join(dir, 'kreaturen', 'gnu.md'), '# Gnu\n\n**Rolle:** Wanderer\n**Lebt wie:** Gnu\n');
  await writeFile(join(dir, 'kreaturen', 'allo.md'), '# Allo\n\n> **Geparkt:** Noch nicht entschieden.\n\n**Rolle:** Jäger\n**Lebt wie:** Jaguar\n');
  await writeFile(join(dir, 'oekosysteme', 'wald.md'), [
    '# Wald', '', 'Viel Deckung.', '', '**Gebiete:** Redwoods · Hollow Hills', '**Fläche:** 33 % der Landfläche', '',
    '## Nahrungskette', '', '| Rang | Kreatur | Auch in |', '|---|---|---|',
    '| Apex-Jäger | [Rex](../kreaturen/rex.md) | |', '| Weitere Pflanzenfresser | [Hirsch](../kreaturen/hirsch.md); Vorschlag: Dilo | |',
    '| Kleintiere & Aasfresser | offen | |', '| Durchzug | [Gnu](../kreaturen/gnu.md) | |', '',
    '**Rivalität:** Rex gegen Hirsch.',
  ].join('\n'));
  await writeFile(join(dir, 'nahrungskette.md'), [
    '# Nahrungskette', '', '## Wald', '', '| Jäger | CW | Jagt wie | Bevorzugte Beute |', '|---|---|---|---|',
    '| [Rex](kreaturen/rex.md) | 6000 | Grizzly | **Hirsch** als Alltagsbeute. Dazu junge Gnu. Allo ist ihm zu flink. |', '',
    '## Lücken', '', '- **Wald: Es fehlt Kleinzeug.** Vorschlag folgt.',
  ].join('\n'));
  // The game's roster: names the documents may use without a page of their own.
  await writeFile(join(dir, 'catalog.json'), JSON.stringify({ profiles: [{ name: 'Dilo', classification: { diet: 'Carnivore' } }] }));
  await writeFile(join(dir, 'karte', 'zonen-land.json'), JSON.stringify({ zonen: [{ id: 'wald', name: 'Wald', farbe: '#6cc65a', teile: [] }] }));
  await writeFile(join(dir, 'karte', 'zonen-wasser.json'), JSON.stringify({ zonen: [{ id: 'ozean', name: 'Ozean', farbe: '#2f66d8', teile: [] }] }));
  return dir;
}

test('turns the Markdown into creatures, ecosystems and hunting relations', async () => {
  const dir = await fixture();
  try {
    const data = await loadRealism(dir, { regionsFile: join(dir, 'none.json'), catalogFile: join(dir, 'catalog.json') });
    const byId = Object.fromEntries(data.creatures.map(creature => [creature.id, creature]));
    assert.equal(byId.rex.status, 'seite');
    assert.equal(byId.allo.status, 'geparkt');
    // The parked line names the Hirsch only as context: it stays a normal page.
    assert.equal(byId.hirsch.status, 'seite');
    assert.equal(byId.hai.status, 'idee');
    assert.equal(byId.dilo.status, 'ausgelassen');
    assert.deepEqual(data.migrants, ['gnu']);

    const wald = data.ecosystems.find(eco => eco.id === 'wald');
    assert.equal(wald.share, 33);
    assert.deepEqual(wald.areas, ['Redwoods', 'Hollow Hills']);
    assert.deepEqual(wald.openRanks.map(rank => rank.tier), ['small']);
    assert.deepEqual(wald.members.find(member => member.id === 'gnu').tiers, ['passing']);
    assert.equal(wald.members.find(member => member.id === 'dilo').proposed, true);
    assert.equal(wald.highlights[0].title, 'Rivalität');
    assert.deepEqual(data.ecosystems.find(eco => eco.id === 'ozean').members.map(member => [member.id, member.tiers[0]]), [['hai', 'apex-hunter']]);

    const hunts = data.relations.filter(relation => relation.kind === 'jagt' && relation.from === 'rex');
    const prey = Object.fromEntries(hunts.map(relation => [relation.to, relation]));
    assert.equal(prey.hirsch.primary, true);
    assert.equal(prey.gnu.primary, false);
    assert.equal(prey['food:aas'].primary, false);
    // "Allo ist ihm zu flink" denies, it names no prey.
    assert.equal(prey.allo, undefined);
    assert.ok(data.relations.some(relation => relation.kind === 'gefahr' && relation.from === 'rex' && relation.to === 'hirsch'));

    assert.deepEqual(byId.hirsch.checks.map(check => check.state), ['ja', 'nein', 'nein', 'nein', 'ja']);
    assert.ok(byId.rex.open.some(point => /noch offen/.test(point.text)));
    assert.deepEqual(data.foodChain.gaps[0].ecosystems, ['wald']);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('a hunter with rows in several food chain sections hunts by variant, each row only in its ecosystems', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'realism-variants-'));
  try {
    await mkdir(join(dir, 'kreaturen'));
    await mkdir(join(dir, 'oekosysteme'));
    await mkdir(join(dir, 'karte'));
    await writeFile(join(dir, 'README.md'), [
      '# Eigener Server', '', '## Kreaturen', '', '| Kreatur | Ökosysteme | Rolle | Lebt wie |', '|---|---|---|---|',
      '| [Rex](kreaturen/rex.md) | Wald | Apex-Jäger | Grizzlybär |',
      '| [Waran](kreaturen/waran.md) | Wald, Wüste, je nach Variante | Lauerer | Komodowaran oder Perentie |',
      '| [Hirsch](kreaturen/hirsch.md) | Wald | Pflanzenfresser | Rothirsch |',
      '| [Maus](kreaturen/maus.md) | Wüste | Kleintier | Wüstenmaus |', '',
    ].join('\n'));
    await writeFile(join(dir, 'kreaturen', 'waran.md'), '# Waran\n\n**Rolle:** Lauerer\n**Beute:** je nach Variante, Aas frisst jede\n**Lebt wie:** Komodowaran oder Perentie\n');
    await writeFile(join(dir, 'oekosysteme', 'wald.md'), [
      '# Wald', '', '## Nahrungskette', '', '| Rang | Kreatur | Auch in |', '|---|---|---|',
      '| Apex-Jäger | [Rex](../kreaturen/rex.md) | |', '| Weitere Jäger | [Waran](../kreaturen/waran.md) | Wüste |', '| Weitere Pflanzenfresser | [Hirsch](../kreaturen/hirsch.md) | |',
    ].join('\n'));
    await writeFile(join(dir, 'oekosysteme', 'wueste.md'), [
      '# Wüste', '', '## Nahrungskette', '', '| Rang | Kreatur | Auch in |', '|---|---|---|',
      '| Weitere Jäger | [Waran](../kreaturen/waran.md) | Wald |', '| Kleintiere | [Maus](../kreaturen/maus.md) | |',
    ].join('\n'));
    await writeFile(join(dir, 'nahrungskette.md'), [
      '# Nahrungskette', '', '## Wald', '', '| Jäger | CW | Jagt wie | Bevorzugte Beute |', '|---|---|---|---|',
      '| [Rex](kreaturen/rex.md) | 6000 | Grizzly | **Hirsch** das ganze Jahr. |',
      '| [Waran](kreaturen/waran.md), Komodo-Drache | 2600 | Komodowaran | **Hirsch** und **Aas**. |', '',
      '## Wüste', '', '| Jäger | CW | Jagt wie | Bevorzugte Beute |', '|---|---|---|---|',
      '| [Waran](kreaturen/waran.md), Wüstendrache | 2600 | Perentie | **Maus** an den Felsen, dazu Aas. |',
    ].join('\n'));
    await writeFile(join(dir, 'catalog.json'), JSON.stringify({ profiles: [] }));
    await writeFile(join(dir, 'karte', 'zonen-land.json'), JSON.stringify({ zonen: [{ id: 'wald', name: 'Wald', farbe: '#6cc65a', teile: [] }, { id: 'wueste', name: 'Wüste', farbe: '#e0b45a', teile: [] }] }));
    await writeFile(join(dir, 'karte', 'zonen-wasser.json'), JSON.stringify({ zonen: [] }));
    const data = await loadRealism(dir, { regionsFile: join(dir, 'none.json'), catalogFile: join(dir, 'catalog.json') });
    const hunt = (from, to) => data.relations.find(relation => relation.kind === 'jagt' && relation.from === from && relation.to === to);

    // One row only: the relation holds wherever both meet.
    assert.equal(hunt('rex', 'hirsch').onlyIn, undefined);
    assert.equal(hunt('rex', 'hirsch').primaryIn, undefined);
    // Two rows: each variant hunts and prefers its own prey.
    assert.deepEqual(hunt('waran', 'hirsch').onlyIn, ['wald']);
    assert.deepEqual(hunt('waran', 'hirsch').primaryIn, ['wald']);
    assert.deepEqual(hunt('waran', 'maus').onlyIn, ['wueste']);
    assert.deepEqual(hunt('waran', 'maus').primaryIn, ['wueste']);
    // Carrion: the page names it without a limit, so every variant eats it, but only the forest one prefers it.
    const carrion = hunt('waran', 'food:aas');
    assert.equal(carrion.primary, true);
    assert.equal(carrion.onlyIn, undefined);
    assert.deepEqual(carrion.primaryIn, ['wald']);
    assert.equal(data.creatures.find(creature => creature.id === 'waran').cw, 2600);
    // Each row names its variant and the ecosystems of its section.
    assert.deepEqual(data.foodChain.hunters.map(row => [row.id, row.variant, row.ecosystems]), [['rex', null, ['wald']], ['waran', 'Komodo-Drache', ['wald']], ['waran', 'Wüstendrache', ['wueste']]]);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('reads the real project and its maps', async () => {
  const data = await loadRealism(defaultRealismDir);
  assert.ok(data.creatures.length > 30);
  assert.ok(data.ecosystems.filter(eco => eco.kind === 'land').every(eco => eco.members.length > 0));
  const map = await loadRealismMap(defaultRealismDir);
  assert.equal(map.land.zones.length, data.ecosystems.filter(eco => eco.kind === 'land').length);
  assert.ok(map.water.zones.length >= 4);
});
