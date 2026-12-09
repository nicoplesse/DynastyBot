// Eigener Realism-Server: the user's own server concept, read straight from the Markdown in
// projects/realism-server/ on every request, so the planning view always shows the files as they are.
//
// Sources and what they give:
//   README.md            the creature tables (land and water), the parked ideas and the principles
//   oekosysteme/*.md     one land ecosystem each: landscape, the "Nahrungskette" table with every
//                        creature by rank (resident, rainy-season home, passing through …)
//   kreaturen/*.md       one creature each: header fields (Rolle, Beute, Gefahr, Rivale …) and sections
//   nahrungskette.md     the preferred prey of every hunter (bold = preferred) and the known gaps
//   karte/*.json|html    zone assignment, colours and the finished vector maps
// Nothing here is curated by hand: the Markdown stays the single source.
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseBlocks, slug } from './aquatic.js';

export const defaultRealismDir = fileURLToPath(new URL('../../projects/realism-server/', import.meta.url));
export const defaultRegionsFile = fileURLToPath(new URL('../../data/map/regions.json', import.meta.url));
export const defaultCatalogFile = fileURLToPath(new URL('../../data/processed/index.json', import.meta.url));

const LINK = /\[([^\]]+)\]\(([^)]+)\)/g;
export const plain = text => String(text || '').replace(LINK, '$1').replace(/\*\*/g, '').replace(/`/g, '').trim();
const lines = markdown => markdown.replace(/\r\n/g, '\n').split('\n');

// Ranks of an ecosystem's "Nahrungskette" table, in the order the pages use them.
export const RANKS = {
  'Apex-Jäger': 'apex-hunter',
  'Apex-Pflanzenfresser': 'apex-herbivore',
  'Weitere Jäger': 'hunter',
  'Weitere Pflanzenfresser': 'herbivore',
  'Kleintiere & Aasfresser': 'small',
  Kleintiere: 'small',
  Flieger: 'flyer',
  'Zu Hause in der Regenzeit': 'rainy-home',
  Durchzug: 'passing',
  'Zum Nisten': 'nesting',
  Jungtiere: 'juvenile',
};

// Food that is no creature of its own: fish, carrion, critters, eggs, mushrooms, young of any kind.
export const FOODS = {
  fisch: { name: 'Fisch', pattern: /Fisch/ },
  aas: { name: 'Aas & Risse', pattern: /\bAas\b|Kadaver|\bRisse\b/ },
  kleintiere: { name: 'Kleintiere', pattern: /Kleintier|kleine Tiere/ },
  eier: { name: 'Eier & Nestlinge', pattern: /\bEier\b|Nestling|\bNester\b|\bNestern\b/ },
  pilze: { name: 'Pilze', pattern: /\bPilze\b/ },
  jungtiere: { name: 'Jungtiere', pattern: /\bJungtiere\b/ },
};

const WATER_ECOS = { Ozean: 'ozean', Küste: 'kueste', Brackwasser: 'brack', Süßwasser: 'suess' };
const LAND_ALIASES = { Wald: 'wald', Berge: 'berge', Tropisch: 'tropisch', Tropen: 'tropisch', Savanne: 'savanne', Wüste: 'wueste', Delta: 'delta' };

// ---------------------------------------------------------------------------------------------
// Names: every creature the documents could mean, so free text ("Vorschlag: Tenontosaurus und
// Kentrosaurus") still finds its creatures.

export function createNameIndex(entries) {
  const byName = new Map();
  for (const { name, id } of entries) if (name && id && !byName.has(name)) byName.set(name, id);
  const names = [...byName.keys()].sort((a, b) => b.length - a.length);
  const escaped = names.map(name => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  // A name stands alone: no letter before it, no lowercase letter or "-Größe" style word after it.
  const pattern = escaped.length ? new RegExp(`(?<![A-Za-zÄÖÜäöüß])(${escaped.join('|')})(?![a-zäöüß]|-[A-Za-zÄÖÜäöüß])`, 'g') : null;
  return {
    byName,
    find(text) {
      if (!pattern) return [];
      const found = [];
      for (const match of String(text).matchAll(pattern)) found.push({ id: byName.get(match[1]), name: match[1], index: match.index });
      return found;
    },
  };
}

// Group words the pages use for several creatures at once.
const GROUPS = {
  Sauropoden: ['argentinosaurus', 'apatosaurus'],
};

// What part of a creature is meant, read from the words just before its name within the same list
// item: "junge Sauropoden, Barsboldia" means adult Barsboldia, "Nestern von X und Y" the eggs of both.
function stageBefore(text) {
  let near = text.slice(-40).split(/[,;(]/).pop();
  const parts = near.split(/\s+und\s+/);
  if (parts.length > 1 && parts.at(-1).trim()) near = parts.at(-1);
  if (/Nest|\bEier/.test(near)) return 'eier';
  if (/[Jj]unge|Jungtier|Kälber|Kälbern|Kalb/.test(near)) return 'jung';
  if (/subadult/i.test(near)) return 'subadult';
  if (/geschwächt/.test(near)) return 'geschwächt';
  return null;
}

const NEGATION = /\b(nicht|kein|keine|keinen|zu flink)\b/;

// Creatures and foods mentioned in a prey text. `primaryOf(index, sentence)` decides which mentions
// are the preferred prey (index into the visible text). Sentences that deny something
// ("Pachys sind ihm zu flink") name no prey.
const visibleText = markdown => markdown.replace(/\r\n/g, ' ').replace(LINK, '$1');

function mentionsInPrey(markdown, names, primaryOf, { selfId = null, migrants = [] } = {}) {
  const out = new Map();
  const add = (id, data) => {
    if (!id || id === selfId) return;
    const current = out.get(id);
    if (!current) { out.set(id, { ...data }); return; }
    current.primary ||= data.primary;
    current.proposed &&= data.proposed;
  };
  const text = visibleText(markdown);
  const bounds = [];
  let start = 0;
  for (const match of text.matchAll(/(?<=[.!?])\s+(?=[A-ZÄÖÜ*])/g)) { bounds.push([start, match.index]); start = match.index + match[0].length; }
  bounds.push([start, text.length]);
  bounds.forEach(([from, to], index) => {
    const sentence = text.slice(from, to);
    const clean = plain(sentence);
    const context = { text, from, to, index };
    const proposed = /Vorschlag/.test(clean);
    if (!NEGATION.test(clean)) {
      for (const found of names.find(sentence)) {
        add(found.id, { primary: primaryOf(from + found.index, context), stage: stageBefore(sentence.slice(0, found.index)), proposed });
      }
      for (const [word, ids] of Object.entries(GROUPS)) {
        const at = sentence.indexOf(word);
        if (at >= 0) for (const id of ids) add(id, { primary: primaryOf(from + at, context), stage: stageBefore(sentence.slice(0, at)), proposed });
      }
      if (/\bWanderer\b/.test(sentence)) for (const id of migrants) add(id, { primary: false, stage: null, proposed });
    }
    // "Ein echtes Kleintier fehlt" names a gap, not food.
    if (!/\bfehl(t|en)\b/.test(clean)) {
      for (const [id, food] of Object.entries(FOODS)) {
        const at = sentence.search(food.pattern);
        if (at >= 0) add(`food:${id}`, { primary: primaryOf(from + at, context), stage: null, proposed });
      }
    }
  });
  return out;
}

// Bold text marks the preferred prey in nahrungskette.md. A bold phrase that names no creature
// ("**Große Herdentiere, die nachts ruhen:**") makes the creatures of its first sentence preferred.
function boldPrimary(names) {
  return (at, { text, from, to, index }) => {
    const spans = [...text.matchAll(/\*\*([^*]+)\*\*/g)];
    if (spans.some(span => at >= span.index && at < span.index + span[0].length)) return true;
    const own = spans.filter(span => span.index >= from && span.index < to);
    // Only a phrase that is neither creature nor food: "**Fisch**, dazu junge Lurdusaurus" keeps Lurdusaurus secondary.
    return index === 0 && own.length > 0 && own.every(span => !names.find(span[1]).length && !Object.keys(GROUPS).some(word => span[1].includes(word))
      && !Object.values(FOODS).some(food => food.pattern.test(span[1])));
  };
}

// "am liebsten X, dazu Y" in a creature page's Beute field: everything up to "dazu" is preferred.
function likedPrimary(field) {
  const text = visibleText(field);
  const start = text.search(/am liebsten/);
  if (start < 0) return () => false;
  const stop = text.slice(start).search(/\b[Dd]azu\b|\.\s/);
  const end = stop < 0 ? text.length : start + stop;
  return at => at >= start && at < end;
}

// ---------------------------------------------------------------------------------------------
// Markdown pieces.

// "**Key:** value" lines at the top of a page, before the first "##" section.
export function headerFields(markdown) {
  const fields = {};
  for (const line of lines(markdown)) {
    if (/^##\s/.test(line)) break;
    const match = line.match(/^\*\*([^*]+):\*\*\s*(.*)$/);
    if (match) fields[match[1].trim()] = match[2].trim();
  }
  return fields;
}

// Level-2 sections with their blocks; text before the first section is the intro.
export function sections(markdown) {
  const out = [];
  let current = { title: '', lines: [] };
  for (const line of lines(markdown)) {
    if (/^#\s/.test(line)) continue;
    const heading = line.match(/^##\s+(.*)$/);
    if (heading) { out.push(current); current = { title: heading[1].trim(), lines: [] }; continue; }
    current.lines.push(line);
  }
  out.push(current);
  return out.map(section => ({ title: section.title, markdown: section.lines.join('\n').trim(), blocks: parseBlocks(section.lines.join('\n')) }))
    .filter(section => section.title || section.markdown);
}

const tablesOf = blocks => blocks.filter(block => block.type === 'table');
const titleOf = markdown => markdown.match(/^#\s+(.+)$/m)?.[1].trim() || '';
const linkTarget = (cell, folder) => {
  const match = [...String(cell).matchAll(LINK)].find(link => link[2].includes(folder) || (!link[2].includes('/') && link[2].endsWith('.md')));
  return match ? match[2].split('/').pop().replace(/\.md(#.*)?$/, '') : null;
};

// Every sentence of a text that matches a test, for the open points of a page.
function matchingSentences(text, test) {
  return text.split(/(?<=[.!?])\s+/).map(sentence => sentence.trim()).filter(sentence => sentence && test.test(sentence));
}

const OPEN = /\boffen\b|\bOffen\b|Vorschlag|unklar|ungetestet|muss .*getestet|geprüft werden|noch nicht entschieden|noch nicht|später/;
function openPoints(page) {
  const points = [];
  const kind = text => (/\boffen\b|\bOffen\b|noch nicht/.test(text) ? 'offen' : /Vorschlag/.test(text) ? 'vorschlag' : 'prüfen');
  for (const [key, value] of Object.entries(page.fields)) {
    if (OPEN.test(value)) points.push({ where: key, text: plain(value), kind: kind(value) });
  }
  for (const section of page.sections) {
    if (/^Hintergrund/.test(section.title)) continue;
    const visit = text => {
      const clean = plain(text);
      if (!OPEN.test(clean)) return;
      for (const sentence of matchingSentences(clean, OPEN)) points.push({ where: section.title || 'Einleitung', text: sentence, kind: kind(sentence) });
    };
    for (const block of section.blocks) {
      if (block.type === 'paragraph') visit(block.text);
      if (block.type === 'list') {
        const walk = items => items.forEach(item => { visit(item.text); if (item.children) walk(item.children.items); });
        walk(block.items);
      }
    }
  }
  const seen = new Set();
  return points.filter(point => !seen.has(point.text) && seen.add(point.text));
}

// ---------------------------------------------------------------------------------------------
// The documents.

function parseReadme(markdown) {
  const parts = sections(markdown);
  const section = title => parts.find(part => part.title === title);
  const listItems = part => (part?.blocks || []).filter(block => block.type === 'list').flatMap(block => block.items.map(item => item.text));
  const rowsOf = (part, firstHeader) => tablesOf(part?.blocks || []).find(table => table.header[0] === firstHeader && table.header.length >= 4);
  const creatureRows = (table, water) => (table?.rows || []).map(row => {
    const [nameCell, ecoCell, role, analog] = row;
    const label = plain(nameCell);
    const name = label.replace(/\s*\(.*\)\s*$/, '').trim();
    const note = label.match(/\((.*)\)/)?.[1] || null;
    return { id: linkTarget(nameCell, 'kreaturen') || slug(name), name, note, ecosText: plain(ecoCell), role: plain(role), analog: plain(analog), water, linked: Boolean(linkTarget(nameCell, 'kreaturen')) };
  });
  return {
    title: titleOf(markdown),
    intro: section('')?.markdown || '',
    principles: listItems(section('Grundidee')),
    land: creatureRows(rowsOf(section('Kreaturen'), 'Kreatur'), false),
    water: creatureRows(rowsOf(section('Wasser-Kreaturen'), 'Kreatur'), true),
    waterNote: (section('Wasser-Kreaturen')?.blocks || []).find(block => block.type === 'paragraph')?.text || '',
    waterTable: parts.flatMap(part => tablesOf(part.blocks)).find(table => table.header[0] === 'Wasser-Ökosystem') || null,
    parked: listItems(section('Geparkt')),
  };
}

function parseEcosystem(id, markdown, names) {
  const fields = headerFields(markdown);
  const parts = sections(markdown);
  const intro = (parts.find(part => !part.title)?.blocks || []).find(block => block.type === 'paragraph' && !/^\*\*/.test(block.text))?.text || '';
  const chain = parts.find(part => part.title === 'Nahrungskette');
  const table = tablesOf(chain?.blocks || []).find(candidate => candidate.header[0] === 'Rang');
  const members = new Map();
  const openRanks = [];
  for (const [rankCell, cell] of table?.rows || []) {
    const rank = plain(rankCell);
    const tier = RANKS[rank] || 'other';
    if (/^offen\.?$/i.test(plain(cell))) { openRanks.push({ rank, tier }); continue; }
    for (const segment of cell.split(/;\s*/)) {
      const visible = segment.replace(LINK, '$1');
      // "Vorschlag: X und Y" proposes creatures for a gap; "X (Vorschlag)" places a creature tentatively.
      const candidate = /Vorschlag:/.test(visible);
      const tentative = /\(Vorschlag\)/.test(visible);
      const note = plain(segment).replace(/^Vorschlag:\s*/, '');
      for (const found of names.find(visible)) {
        const member = members.get(found.id) || { id: found.id, tiers: [], proposed: true, tentative: false, notes: [] };
        if (!member.tiers.includes(tier)) member.tiers.push(tier);
        if (!candidate) member.proposed = false;
        if (tentative) member.tentative = true;
        if (note && note !== found.name && !member.notes.includes(note)) member.notes.push(note);
        members.set(found.id, member);
      }
    }
  }
  // Everything around the table: rivalries, seasons, special rules.
  const highlights = (chain?.blocks || []).filter(block => block.type === 'paragraph' && /^\*\*/.test(block.text)).map(block => {
    const match = block.text.match(/^\*\*([^*]+?):?\*\*:?\s*(.*)$/);
    return { title: match ? match[1].replace(/:$/, '') : '', text: match ? match[2] : block.text };
  });
  const extra = parts.filter(part => part.title && !['Landschaft', 'Wasser', 'Nahrungskette'].includes(part.title));
  const landscape = tablesOf(parts.find(part => part.title === 'Landschaft')?.blocks || [])[0] || null;
  const water = parts.find(part => part.title === 'Wasser')?.blocks || [];
  const share = Number((fields['Fläche'] || '').match(/(\d+(?:[.,]\d+)?)\s*%/)?.[1]?.replace(',', '.')) || null;
  return {
    id,
    name: titleOf(markdown),
    kind: 'land',
    intro,
    areas: (fields.Gebiete || '').split('·').map(part => plain(part)).filter(Boolean),
    share,
    shareText: plain(fields['Fläche'] || ''),
    neighbours: plain(fields.Nachbarn || ''),
    landscape: landscape ? { header: landscape.header.map(plain), rows: landscape.rows.map(row => row.map(plain)) } : null,
    water,
    members: [...members.values()],
    openRanks,
    highlights,
    extra: extra.map(part => ({ title: part.title, blocks: part.blocks })),
  };
}

// The land ecosystems a heading names: "Wald und Berge" → wald, berge.
const landEcosIn = text => [...new Set(Object.entries(LAND_ALIASES).filter(([word]) => new RegExp(`\\b${word}\\b`).test(text)).map(([, eco]) => eco))];

function parseFoodChain(markdown, names, migrants) {
  const parts = sections(markdown);
  const hunters = [];
  for (const part of parts) {
    const table = tablesOf(part.blocks).find(candidate => candidate.header[0] === 'Jäger');
    if (!table) continue;
    for (const [hunterCell, cw, style, preyCell] of table.rows) {
      const id = linkTarget(hunterCell, 'kreaturen') || slug(plain(hunterCell));
      const prey = mentionsInPrey(preyCell, names, boldPrimary(names), { selfId: id, migrants });
      // "[Megalania](…), Komodo-Drache": the words after the name name the variant of this row.
      const variant = plain(hunterCell).replace(/^[^,]*,?\s*/, '') || null;
      hunters.push({ id, section: part.title, ecosystems: landEcosIn(part.title), variant, cw: Number(String(cw).replace(/\D/g, '')) || null, style: plain(style), text: preyCell, prey: [...prey].map(([target, data]) => ({ target, ...data })) });
    }
  }
  const method = parts.find(part => /So ist sie geschätzt/.test(part.title))?.blocks || [];
  const gapsPart = parts.find(part => part.title === 'Lücken');
  const gaps = (gapsPart?.blocks || []).filter(block => block.type === 'list').flatMap(block => block.items).map(item => {
    const head = item.text.match(/^\*\*([^*]+)\*\*/)?.[1] || '';
    return { ecosystems: landEcosIn(head), text: item.text };
  });
  return { intro: (parts.find(part => !part.title)?.blocks || []).find(block => block.type === 'paragraph')?.text || '', method, hunters, gaps };
}

function parseCreaturePage(id, markdown) {
  const fields = headerFields(markdown);
  const parts = sections(markdown);
  const parkedLine = lines(markdown).find(line => /^>\s*\*\*Geparkt:?\*\*/.test(line));
  return {
    id,
    name: titleOf(markdown),
    fields,
    parked: parkedLine ? plain(parkedLine.replace(/^>\s*/, '').replace(/^\*\*Geparkt:?\*\*:?\s*/, '')) : null,
    sections: parts.filter(part => part.title).map(part => ({ title: part.title, blocks: part.blocks })),
    intro: parts.find(part => !part.title)?.blocks.filter(block => !(block.type === 'paragraph' && /^(\*\*[^*]+:\*\*|>)/.test(block.text))) || [],
    markdown: markdown.replace(/\r\n/g, '\n'),
  };
}

// Role words decide what a creature eats and how it is drawn.
const HUNTER_WORDS = /Jäger|Lauerer|Greifvogel|Aasfresser|Vampir/;
function classify(role, catalogDiet) {
  const text = role || '';
  let diet = null;
  if (/Allesfresser/.test(text)) diet = 'omnivore';
  else if (HUNTER_WORDS.test(text)) diet = 'carnivore';
  else if (/Filtrierer/.test(text)) diet = 'filter';
  else if (/Pflanzenfresser|Wanderer|Kleintier/.test(text)) diet = 'herbivore';
  if (!diet && catalogDiet) diet = catalogDiet === 'Carnivore' ? 'carnivore' : catalogDiet === 'Herbivore' ? 'herbivore' : 'omnivore';
  return { diet, flyer: /Flieger/.test(text), apex: /Apex/.test(text), small: /Kleintier/.test(text) };
}

const waterEcosOf = text => Object.entries(WATER_ECOS).filter(([word]) => text.includes(word)).map(([, id]) => id);

async function readJson(file, fallback) {
  try { return JSON.parse(await readFile(file, 'utf8')); } catch { return fallback; }
}

// ---------------------------------------------------------------------------------------------

export async function loadRealism(dir = defaultRealismDir, { regionsFile = defaultRegionsFile, catalogFile = defaultCatalogFile } = {}) {
  const read = name => readFile(join(dir, name), 'utf8');
  const readme = parseReadme(await read('README.md'));
  const landZones = await readJson(join(dir, 'karte', 'zonen-land.json'), { zonen: [] });
  const waterZones = await readJson(join(dir, 'karte', 'zonen-wasser.json'), { zonen: [] });
  const regions = await readJson(regionsFile, { regions: [] });
  const regionName = new Map((regions.regions || []).map(region => [region.id, region.name]));
  const catalog = await readJson(catalogFile, { profiles: [] });
  const catalogByName = new Map();
  for (const profile of catalog.profiles || []) {
    const base = String(profile.name || '').replace(/\s*\(.*\)\s*$/, '').trim();
    if (base && !catalogByName.has(base)) catalogByName.set(base, { id: slug(base), diet: profile.classification?.diet || null });
  }

  // Creature pages.
  const pageFiles = (await readdir(join(dir, 'kreaturen'))).filter(file => file.endsWith('.md') && !file.startsWith('_')).sort();
  const pages = new Map();
  for (const file of pageFiles) {
    const id = file.replace(/\.md$/, '');
    pages.set(id, parseCreaturePage(id, await read(join('kreaturen', file))));
  }

  // Every name the documents could mean: pages first, then the README tables, then the game's roster.
  const nameEntries = [
    ...[...pages.values()].map(page => ({ name: page.name, id: page.id })),
    ...readme.land.map(row => ({ name: row.name, id: row.id })),
    ...readme.water.map(row => ({ name: row.name, id: row.id })),
    ...[...catalogByName].map(([name, entry]) => ({ name, id: entry.id })),
  ];
  const names = createNameIndex(nameEntries);
  const nameOf = id => nameEntries.find(entry => entry.id === id)?.name || id;

  // The five migrants: "alle außer Wüste" in the README.
  const migrants = readme.land.filter(row => /alle außer Wüste/.test(row.ecosText)).map(row => row.id);

  // Land ecosystems, in the order of the zone file.
  const ecoFiles = new Set((await readdir(join(dir, 'oekosysteme'))).filter(file => file.endsWith('.md') && !file.startsWith('_')).map(file => file.replace(/\.md$/, '')));
  const landOrder = (landZones.zonen || []).map(zone => zone.id).filter(id => ecoFiles.has(id));
  for (const id of ecoFiles) if (!landOrder.includes(id)) landOrder.push(id);
  const ecosystems = [];
  for (const id of landOrder) {
    const eco = parseEcosystem(id, await read(join('oekosysteme', `${id}.md`)), names);
    const zone = (landZones.zonen || []).find(candidate => candidate.id === id);
    ecosystems.push({ ...eco, color: zone?.farbe || '#8aa18f', pois: (zone?.teile || []).map(part => ({ id: part.poi, name: regionName.get(part.poi) || part.poi })) });
  }

  // Water ecosystems: the zone file and the README table; members from the water creature table.
  const shareRows = new Map((readme.waterTable?.rows || []).map(row => [plain(row[0]), row]));
  for (const zone of waterZones.zonen || []) {
    const row = shareRows.get(zone.name);
    const members = readme.water.filter(creature => waterEcosOf(creature.ecosText).includes(zone.id)).map(creature => {
      const flyer = /Flieger/.test(creature.role);
      const hunter = HUNTER_WORDS.test(creature.role);
      const tier = flyer ? 'flyer' : hunter ? (/Apex/.test(creature.role) ? 'apex-hunter' : 'hunter') : 'herbivore';
      const onlyZones = /^(Küste|Ozean|Brackwasser|Süßwasser)(,\s*(Küste|Ozean|Brackwasser|Süßwasser))*$/.test(creature.ecosText);
      return { id: creature.id, tiers: [tier], proposed: false, tentative: false, notes: onlyZones ? [] : [creature.ecosText] };
    });
    ecosystems.push({
      id: zone.id, name: zone.name, kind: 'water', intro: zone.text || '', color: zone.farbe,
      areas: (zone.teile || []).map(part => regionName.get(part.poi) || part.poi),
      pois: (zone.teile || []).map(part => ({ id: part.poi, name: regionName.get(part.poi) || part.poi })),
      share: Number(String(row?.[2] || '').match(/\d+/)?.[0]) || null, shareText: row ? `${plain(row[2])} der Wasserfläche` : '',
      neighbours: '', landscape: null, water: [], members, openRanks: [], highlights: [], extra: [],
    });
  }

  // Creatures: pages, README rows, parked ideas and every other mention.
  const creatures = new Map();
  const ensure = (id, name) => {
    if (!creatures.has(id)) creatures.set(id, { id, name: name || nameOf(id), status: null, page: null, readme: null, parkedNote: null, ideas: [] });
    return creatures.get(id);
  };
  for (const page of pages.values()) {
    const creature = ensure(page.id, page.name);
    creature.page = page;
    creature.status = page.parked ? 'geparkt' : 'seite';
  }
  for (const row of [...readme.land, ...readme.water]) {
    const creature = ensure(row.id, row.name);
    creature.readme = row;
    if (!creature.page) creature.status = 'idee';
    if (!creature.page) creature.ideas.push({ source: 'README', text: [row.water ? `Wasser: ${row.ecosText}` : row.ecosText, row.role, row.analog && `lebt wie ${row.analog}`, row.note].filter(Boolean).join(' · ') });
  }
  for (const item of readme.parked) {
    const found = [...new Set(names.find(item.replace(LINK, '$1')).map(entry => entry.id))];
    const status = /^Bewusst ausgelassen/.test(plain(item)) ? 'ausgelassen' : /Vorgeschlagen|Vorschlag/.test(item) ? 'vorschlag' : 'geparkt';
    // "Allosaurus als Jaguar, wegen der Feindschaft mit dem Stegosaurus" parks the Allosaurus only.
    for (const id of status === 'vorschlag' ? found : found.slice(0, 1)) {
      const creature = ensure(id);
      creature.parkedNote = plain(item);
      if (!creature.page) creature.status = status;
      else if (status === 'geparkt') creature.status = 'geparkt';
    }
  }
  // Proposals inside ecosystem tables (members without a page) become ideas as well.
  for (const eco of ecosystems) for (const member of eco.members) {
    const creature = ensure(member.id);
    if (!creature.page && !creature.status) creature.status = 'vorschlag';
  }

  // Relations. Most hold wherever both creatures meet. `data.onlyIn` limits one to some ecosystems:
  // the relation then carries `onlyIn` (where it holds) and, if preferred, `primaryIn` (where it is
  // preferred). A relation named without a limit holds, or is preferred, everywhere.
  const relations = [];
  const relationKey = new Map();
  const union = (a, b) => [...new Set([...a, ...b])];
  const relate = (from, to, kind, data) => {
    if (!from || !to || from === to) return;
    const key = `${from}|${to}|${kind}`;
    const existing = relationKey.get(key);
    const where = data.onlyIn?.length ? data.onlyIn : null;
    if (existing) {
      if (data.primary) {
        if (!where || (existing.primary && !existing.primaryIn)) delete existing.primaryIn;
        else existing.primaryIn = union(existing.primary ? existing.primaryIn : [], where);
      }
      if (existing.onlyIn && where) existing.onlyIn = union(existing.onlyIn, where);
      else delete existing.onlyIn;
      existing.primary ||= Boolean(data.primary);
      existing.proposed &&= Boolean(data.proposed);
      if (!existing.stage && data.stage) existing.stage = data.stage;
      if (data.source && !existing.sources.includes(data.source)) existing.sources.push(data.source);
      return;
    }
    const relation = { from, to, kind, primary: Boolean(data.primary), proposed: Boolean(data.proposed), stage: data.stage || null, sources: data.source ? [data.source] : [] };
    if (where) {
      relation.onlyIn = [...where];
      if (relation.primary) relation.primaryIn = [...where];
    }
    relationKey.set(key, relation);
    relations.push(relation);
    if (!to.startsWith('food:')) ensure(to);
  };
  const foodChain = parseFoodChain(await read('nahrungskette.md'), names, migrants);
  // A hunter with rows in several sections lives there as different variants (the Megalania as
  // desert, Komodo and tree dragon): each row then holds only in the ecosystems of its section.
  const rowCount = new Map();
  for (const hunter of foodChain.hunters) rowCount.set(hunter.id, (rowCount.get(hunter.id) || 0) + 1);
  for (const hunter of foodChain.hunters) {
    const onlyIn = rowCount.get(hunter.id) > 1 ? hunter.ecosystems : null;
    for (const prey of hunter.prey) relate(hunter.id, prey.target, 'jagt', { ...prey, source: 'Nahrungskette', onlyIn });
  }
  for (const page of pages.values()) {
    const prey = page.fields.Beute || page.fields.Nahrung;
    if (prey) for (const [target, data] of mentionsInPrey(prey, names, likedPrimary(prey), { selfId: page.id, migrants })) relate(page.id, target, 'jagt', { ...data, source: 'Profil' });
    if (page.fields.Gefahr) {
      for (const found of names.find(page.fields.Gefahr.replace(LINK, '$1'))) {
        const before = page.fields.Gefahr.replace(LINK, '$1').slice(0, found.index);
        relate(found.id, page.id, 'gefahr', { proposed: /Vorschlag/.test(page.fields.Gefahr), stage: stageBefore(before), source: 'Profil' });
      }
    }
    for (const key of ['Rivale', 'Rivalen', 'Erzfeind', 'Konkurrent']) {
      const value = page.fields[key];
      if (!value) continue;
      const kind = key === 'Konkurrent' ? 'konkurrent' : 'rivale';
      for (const found of names.find(value.replace(LINK, '$1'))) {
        const [from, to] = [page.id, found.id].sort();
        relate(from, to, kind, { proposed: /Vorschlag/.test(value), source: key === 'Erzfeind' ? 'Erzfeind' : 'Profil' });
      }
    }
  }

  // Where every creature is mentioned: the smallest idea still shows up.
  const documents = [
    { file: 'README.md', label: 'README', text: await read('README.md') },
    { file: 'nahrungskette.md', label: 'Nahrungskette', text: await read('nahrungskette.md') },
    ...await Promise.all(landOrder.map(async id => ({ file: `oekosysteme/${id}.md`, label: ecosystems.find(eco => eco.id === id)?.name || id, text: await read(join('oekosysteme', `${id}.md`)) }))),
    ...[...pages.values()].map(page => ({ file: `kreaturen/${page.id}.md`, label: page.name, text: page.markdown, owner: page.id })),
  ];
  const mentions = new Map();
  for (const doc of documents) {
    for (const rawLine of lines(doc.text)) {
      const visible = plain(rawLine.replace(/^\s*[-*>]\s*|^#+\s*|^\|/g, '')).replace(/\s*\|\s*/g, ' · ');
      if (!visible) continue;
      for (const id of new Set(names.find(visible).map(found => found.id))) {
        if (doc.owner === id) continue;
        const list = mentions.get(id) || [];
        if (list.length < 40 && !list.some(item => item.file === doc.file && item.text === visible)) list.push({ file: doc.file, label: doc.label, text: visible.length > 320 ? `${visible.slice(0, 317)}…` : visible });
        mentions.set(id, list);
      }
    }
  }
  // Mentioned somewhere, but no page, no README row and no placement: only "erwähnt".
  for (const id of mentions.keys()) ensure(id);
  for (const creature of creatures.values()) if (!creature.status) creature.status = 'erwähnt';

  // The finished creature records.
  const ecoMembership = id => ecosystems.flatMap(eco => eco.members.filter(member => member.id === id).map(member => ({ id: eco.id, kind: eco.kind, tiers: member.tiers, proposed: member.proposed, tentative: Boolean(member.tentative), notes: member.notes })));
  const out = [...creatures.values()].map(creature => {
    const page = creature.page;
    const fields = page?.fields || {};
    const role = plain(fields.Rolle || creature.readme?.role || '');
    const catalogEntry = catalogByName.get(creature.name);
    const kind = classify(role, catalogEntry?.diet);
    const analog = plain(fields['Lebt wie'] || creature.readme?.analog || '');
    const hunts = relations.filter(relation => relation.kind === 'jagt' && relation.from === creature.id);
    if (!kind.diet && hunts.length) kind.diet = 'carnivore';
    const werte = page?.sections.find(section => /^Werte/.test(section.title));
    const werteText = werte ? werte.blocks.map(block => block.type === 'list' ? block.items.map(item => plain(item.text)).join(' ') : plain(block.text || '')).join(' ').replace(/^Die Werte tragen das Gefühl, damit das Profil wenig erklären muss\.\s*/, '') : '';
    const guide = page?.sections.find(section => /^So funktionierst du/.test(section.title));
    const guideItems = guide ? guide.blocks.filter(block => block.type === 'list').reduce((sum, block) => sum + block.items.length, 0) : 0;
    const memberships = ecoMembership(creature.id);
    const huntedBy = relations.filter(relation => (relation.kind === 'jagt' || relation.kind === 'gefahr') && relation.to === creature.id);
    const checks = page ? [
      { id: 'oeko', label: 'Ökosystem', state: memberships.some(item => !item.proposed && !item.tentative) ? 'ja' : memberships.length ? 'teils' : 'nein' },
      { id: 'analog', label: 'Lebt wie', state: !analog || /^offen/.test(analog) ? 'nein' : /Vorschlag|offen/.test(analog) ? 'teils' : 'ja' },
      { id: 'werte', label: 'Werte', state: !werteText || /^offen\.?$/.test(werteText.trim()) ? 'nein' : /\boffen\b|Vorschlag/.test(werteText) ? 'teils' : 'ja' },
      { id: 'leben', label: 'Lebensweise', state: guideItems >= 2 ? 'ja' : guideItems ? 'teils' : 'nein' },
      kind.diet === 'herbivore'
        ? { id: 'kette', label: 'Feinde', state: huntedBy.length ? 'ja' : 'nein' }
        : { id: 'kette', label: 'Beute', state: hunts.some(relation => !relation.proposed) ? 'ja' : hunts.length ? 'teils' : 'nein' },
    ] : [];
    return {
      id: creature.id,
      name: creature.name,
      status: creature.status,
      hasPage: Boolean(page),
      water: Boolean(creature.readme?.water) || memberships.some(item => item.kind === 'water'),
      role,
      analog,
      ...kind,
      fields,
      parked: page?.parked || null,
      parkedNote: creature.parkedNote,
      readme: creature.readme,
      ideas: creature.ideas,
      ecosystems: memberships,
      ecosText: creature.readme?.ecosText || plain(fields['Ökosysteme'] || ''),
      checks,
      open: page ? openPoints(page) : [],
      intro: page?.intro || [],
      sections: page?.sections || [],
      mentions: mentions.get(creature.id) || [],
      cw: foodChain.hunters.find(hunter => hunter.id === creature.id)?.cw || null,
      huntStyle: foodChain.hunters.find(hunter => hunter.id === creature.id)?.style || null,
      catalog: Boolean(catalogEntry),
    };
  });

  const order = { seite: 0, geparkt: 1, idee: 2, vorschlag: 3, ausgelassen: 4, 'erwähnt': 5 };
  out.sort((a, b) => (order[a.status] ?? 9) - (order[b.status] ?? 9) || a.name.localeCompare(b.name, 'de'));
  const mentioned = new Set(out.map(creature => creature.name));

  const unplaced = [...catalogByName.keys()].filter(name => !mentioned.has(name)).sort((a, b) => a.localeCompare(b, 'de'));

  return {
    title: readme.title,
    intro: readme.intro,
    principles: readme.principles,
    waterNote: readme.waterNote,
    seasons: ['regenzeit', 'trockenzeit', 'kaeltezeit'],
    migrants,
    ecosystems,
    creatures: out,
    relations,
    foods: Object.fromEntries(Object.entries(FOODS).map(([id, food]) => [`food:${id}`, food.name])),
    foodChain: { intro: foodChain.intro, method: foodChain.method, gaps: foodChain.gaps, hunters: foodChain.hunters.map(({ id, section, ecosystems, variant, cw, style, text }) => ({ id, section, ecosystems, variant, cw, style, text })) },
    unplaced,
  };
}

// ---------------------------------------------------------------------------------------------
// The two finished maps (karte/oekosysteme-*.html): zone outlines as SVG paths and the base image.

const pathIn = (html, pattern) => html.match(pattern)?.[1] || null;

export async function loadRealismMap(dir = defaultRealismDir) {
  const land = await readFile(join(dir, 'karte', 'oekosysteme-land.html'), 'utf8');
  const water = await readFile(join(dir, 'karte', 'oekosysteme-wasser.html'), 'utf8');
  const landZones = await readJson(join(dir, 'karte', 'zonen-land.json'), { zonen: [] });
  const waterZones = await readJson(join(dir, 'karte', 'zonen-wasser.json'), { zonen: [] });
  const viewBox = pathIn(land, /<svg viewBox="([^"]+)"/) || '0 0 948 874';
  const zonesLand = (landZones.zonen || []).map(zone => ({ id: zone.id, color: zone.farbe, d: pathIn(land, new RegExp(`<clipPath id="clip-${zone.id}"><path d="([^"]+)"`)), label: zone.label || null })).filter(zone => zone.d);
  const soft = water.match(/<g filter="url\(#soft\)">([\s\S]*?)<\/g>/)?.[1] || '';
  const zonesWater = (waterZones.zonen || []).map(zone => ({ id: zone.id, color: zone.farbe, d: pathIn(soft, new RegExp(`<path d="([^"]+)" fill="${zone.farbe}"`, 'i')), label: zone.label || null })).filter(zone => zone.d);
  return {
    viewBox,
    land: {
      outside: pathIn(land, /<path d="(M0 0H[^"]+)" fill="#0e1116"/),
      holes: pathIn(land, /<mask id="land"[^>]*>\s*<rect[^>]*\/>\s*<path d="([^"]+)"/),
      zones: zonesLand,
    },
    water: {
      mask: pathIn(water, /<mask id="water"[^>]*>\s*<path d="([^"]+)"/),
      zones: zonesWater,
    },
  };
}

// The base image of the land map, already without the Dynasty logo (see build_map.py).
export async function loadRealismBaseImage(dir = defaultRealismDir) {
  const land = await readFile(join(dir, 'karte', 'oekosysteme-land.html'), 'utf8');
  const match = land.match(/<image href="data:image\/(jpeg|png);base64,([A-Za-z0-9+/=]+)"/);
  if (!match) return null;
  return { type: match[1] === 'png' ? 'image/png' : 'image/jpeg', data: Buffer.from(match[2], 'base64') };
}
