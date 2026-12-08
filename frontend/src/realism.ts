// Eigener Realism-Server: the user's own server concept, served live from the Markdown in
// projects/realism-server/ by /api/realism. The planning logic (who is where in which season,
// who finds prey, where the gaps are) lives here, so the view can recompute it on every switch.
import { ApiError } from './api';

export type Tier = 'apex-hunter' | 'apex-herbivore' | 'hunter' | 'herbivore' | 'small' | 'flyer' | 'rainy-home' | 'passing' | 'nesting' | 'juvenile' | 'other';
export type Season = 'alle' | 'regenzeit' | 'trockenzeit' | 'kaeltezeit';
export type Status = 'seite' | 'geparkt' | 'idee' | 'vorschlag' | 'ausgelassen' | 'erwähnt';
export type Diet = 'carnivore' | 'herbivore' | 'omnivore' | 'filter' | null;

export type RBlock =
  | { type: 'heading'; level: number; text: string; id: string }
  | { type: 'paragraph'; text: string }
  | { type: 'list'; ordered: boolean; items: RListItem[] }
  | { type: 'table'; header: string[]; rows: string[][] };
export type RListItem = { text: string; children?: { type: 'list'; ordered: boolean; items: RListItem[] } };

export interface RMember { id: string; tiers: Tier[]; proposed: boolean; tentative: boolean; notes: string[] }
export interface REcosystem {
  id: string; name: string; kind: 'land' | 'water'; intro: string; color: string;
  areas: string[]; pois: Array<{ id: string; name: string }>; share: number | null; shareText: string; neighbours: string;
  landscape: { header: string[]; rows: string[][] } | null; water: RBlock[];
  members: RMember[]; openRanks: Array<{ rank: string; tier: Tier }>;
  highlights: Array<{ title: string; text: string }>; extra: Array<{ title: string; blocks: RBlock[] }>;
}
export type RelationKind = 'jagt' | 'gefahr' | 'rivale' | 'konkurrent';
// onlyIn / primaryIn: a species with variants (rows in several sections of nahrungskette.md) hunts,
// or prefers its prey, only in these ecosystems. Without them a relation holds everywhere.
export interface RRelation { from: string; to: string; kind: RelationKind; primary: boolean; proposed: boolean; stage: 'jung' | 'eier' | 'subadult' | 'geschwächt' | null; sources: string[]; onlyIn?: string[]; primaryIn?: string[] }
export interface RCheck { id: string; label: string; state: 'ja' | 'teils' | 'nein' }
export interface RCreature {
  id: string; name: string; status: Status; hasPage: boolean; water: boolean;
  role: string; analog: string; diet: Diet; flyer: boolean; apex: boolean; small: boolean;
  fields: Record<string, string>; parked: string | null; parkedNote: string | null;
  readme: { ecosText: string; role: string; analog: string; note: string | null; water: boolean } | null;
  ideas: Array<{ source: string; text: string }>;
  ecosystems: Array<{ id: string; kind: 'land' | 'water'; tiers: Tier[]; proposed: boolean; tentative: boolean; notes: string[] }>;
  ecosText: string; checks: RCheck[]; open: Array<{ where: string; text: string; kind: 'offen' | 'vorschlag' | 'prüfen' }>;
  intro: RBlock[]; sections: Array<{ title: string; blocks: RBlock[] }>;
  mentions: Array<{ file: string; label: string; text: string }>;
  cw: number | null; huntStyle: string | null; catalog: boolean;
}
export interface RealismData {
  title: string; intro: string; principles: string[]; waterNote: string;
  migrants: string[]; ecosystems: REcosystem[]; creatures: RCreature[]; relations: RRelation[];
  foods: Record<string, string>;
  foodChain: { intro: string; method: RBlock[]; gaps: Array<{ ecosystems: string[]; text: string }>; hunters: Array<{ id: string; section: string; ecosystems: string[]; variant: string | null; cw: number | null; style: string; text: string }> };
  unplaced: string[];
}
export interface RZonePath { id: string; color: string; d: string; label: { x: number; y: number } | null }
export interface RealismMap { viewBox: string; land: { outside: string | null; holes: string | null; zones: RZonePath[] }; water: { mask: string | null; zones: RZonePath[] } }

async function request<T>(url: string): Promise<T> {
  const response = await fetch(url);
  if (!response.ok) throw new ApiError(response.status, (await response.json().catch(() => null))?.error || response.statusText);
  return response.json() as Promise<T>;
}
export const realismApi = {
  data: () => request<RealismData>('/api/realism'),
  map: () => request<RealismMap>('/api/realism/map'),
  baseImage: '/api/realism/map/base',
};

// ---------------------------------------------------------------------------------------------
// Labels.

export const SEASONS: Array<{ id: Season; label: string; short: string }> = [
  { id: 'alle', label: 'Ganzes Jahr', short: 'Jahr' },
  { id: 'regenzeit', label: 'Regenzeit', short: 'Regen' },
  { id: 'trockenzeit', label: 'Trockenzeit', short: 'Trocken' },
  { id: 'kaeltezeit', label: 'Kältezeit', short: 'Kälte' },
];
export const YEAR: Season[] = ['regenzeit', 'trockenzeit', 'kaeltezeit'];

export const tierLabels: Record<Tier, string> = {
  'apex-hunter': 'Apex-Jäger', 'apex-herbivore': 'Apex-Pflanzenfresser', hunter: 'Jäger', herbivore: 'Pflanzenfresser',
  small: 'Kleintier', flyer: 'Flieger', 'rainy-home': 'Zuhause in der Regenzeit', passing: 'Durchzug', nesting: 'Zum Nisten', juvenile: 'Jungtiere', other: 'Sonstiges',
};
export const statusLabels: Record<Status, string> = {
  seite: 'Seite', geparkt: 'Geparkt', idee: 'Nur Idee', vorschlag: 'Vorschlag', ausgelassen: 'Ausgelassen', 'erwähnt': 'Nur erwähnt',
};
export const dietLabels: Record<string, string> = { carnivore: 'Fleischfresser', herbivore: 'Pflanzenfresser', omnivore: 'Allesfresser', filter: 'Filtrierer' };
export const stageLabels: Record<string, string> = { jung: 'Jungtiere', eier: 'Eier', subadult: 'Subadulte', 'geschwächt': 'Geschwächte' };

// ---------------------------------------------------------------------------------------------
// Presence: who is in an ecosystem in which season.

export type How = 'resident' | 'home' | 'nesting' | 'juvenile' | 'passing' | 'winterschlaf';
export const howLabels: Record<How, string> = { resident: 'lebt hier', home: 'Zuhause (Regenzeit)', nesting: 'nistet hier', juvenile: 'Jungtiere', passing: 'auf Durchzug', winterschlaf: 'Winterschlaf' };
const RESIDENT: Tier[] = ['apex-hunter', 'apex-herbivore', 'hunter', 'herbivore', 'small', 'flyer', 'other'];

// How a member is here in one season, or null if it is away.
export function presence(member: RMember, season: Season, ctx: { migrants: Set<string>; hibernators: Set<string> }): How | null {
  const ways: How[] = [];
  const inSeason = (seasons: Season[]) => season === 'alle' || seasons.includes(season);
  for (const tier of member.tiers) {
    if (RESIDENT.includes(tier)) ways.push(season === 'kaeltezeit' && ctx.hibernators.has(member.id) ? 'winterschlaf' : 'resident');
    else if (tier === 'juvenile') ways.push('juvenile');
    else if (tier === 'rainy-home' && inSeason(['regenzeit'])) ways.push('home');
    else if (tier === 'nesting' && inSeason(['regenzeit'])) ways.push('nesting');
    // The five migrants roam in the dry season and pass through on the way home in the cold season.
    else if (tier === 'passing' && (!ctx.migrants.has(member.id) || inSeason(['trockenzeit', 'kaeltezeit']))) ways.push('passing');
  }
  const order: How[] = ['resident', 'home', 'nesting', 'juvenile', 'winterschlaf', 'passing'];
  return order.find(way => ways.includes(way)) || null;
}

export const reliable = (how: How | null) => how === 'resident' || how === 'home' || how === 'nesting' || how === 'juvenile';

export interface Planner {
  data: RealismData;
  creature: Map<string, RCreature>;
  ecosystem: Map<string, REcosystem>;
  migrants: Set<string>;
  hibernators: Set<string>;
  name: (id: string) => string;
}

export function createPlanner(data: RealismData): Planner {
  const creature = new Map(data.creatures.map(entry => [entry.id, entry]));
  const hibernators = new Set(data.creatures.filter(entry => /Winterschlaf/.test(`${entry.role} ${entry.ecosText}`)).map(entry => entry.id));
  return {
    data,
    creature,
    ecosystem: new Map(data.ecosystems.map(eco => [eco.id, eco])),
    migrants: new Set(data.migrants),
    hibernators,
    name: id => data.foods[id] || creature.get(id)?.name || id,
  };
}

const HUNTER_TIERS: Tier[] = ['apex-hunter', 'hunter'];
export function isHunterIn(planner: Planner, member: RMember) {
  if (member.tiers.some(tier => HUNTER_TIERS.includes(tier))) return true;
  const diet = planner.creature.get(member.id)?.diet;
  return (member.tiers.includes('flyer') || member.tiers.includes('small')) && (diet === 'carnivore' || diet === 'omnivore');
}

// ---------------------------------------------------------------------------------------------
// Analysis of one ecosystem in one season.

export type Level = 'ok' | 'knapp' | 'fehlt' | 'unklar';
export const levelLabels: Record<Level, string> = { ok: 'Beute da', knapp: 'knapp', fehlt: 'keine Beute', unklar: 'Beute offen' };

export interface PreyHere { id: string; primary: boolean; how: How | 'futter'; stage: RRelation['stage']; proposed: boolean }
export interface HunterCheck { id: string; level: Level; prey: PreyHere[]; missingPrimary: string[] }
export interface Gap { level: 'rot' | 'gelb' | 'info'; title: string; text: string; ids: string[] }

export interface EcoState {
  members: Array<RMember & { how: How | null }>;
  here: Map<string, How>;
  hunters: HunterCheck[];
  gaps: Gap[];
  // The relations as they hold in this ecosystem: those of other variants left out, their favourites not starred.
  relations: RRelation[];
}

// A species with variants lives differently in each ecosystem: there its food chain row names the
// variant and how it hunts ("Komodo-Drache: Komodowaran, am Tag, beißt und folgt").
export function variantIn(planner: Planner, id: string, ecoId: string): string | null {
  const rows = planner.data.foodChain.hunters.filter(row => row.id === id);
  if (rows.length < 2) return null;
  const row = rows.find(entry => entry.ecosystems.includes(ecoId));
  return row ? [row.variant, row.style].filter(Boolean).join(': ') : null;
}

export function relationsIn(planner: Planner, ecoId: string): RRelation[] {
  return planner.data.relations
    .filter(relation => !relation.onlyIn || relation.onlyIn.includes(ecoId))
    .map(relation => relation.primary && relation.primaryIn && !relation.primaryIn.includes(ecoId) ? { ...relation, primary: false } : relation);
}

export function analyse(planner: Planner, eco: REcosystem, season: Season, withProposals: boolean): EcoState {
  const ctx = { migrants: planner.migrants, hibernators: planner.hibernators };
  const members = eco.members.map(member => ({ ...member, how: member.proposed && !withProposals ? null : presence(member, season, ctx) }));
  const here = new Map<string, How>();
  for (const member of members) if (member.how) here.set(member.id, member.how);
  const relations = relationsIn(planner, eco.id);

  // For "Ganzes Jahr" a prey counts as reliable if it is reliably here in at least one season.
  const howFor = (id: string): How | null => {
    if (season !== 'alle') return here.get(id) || null;
    const member = members.find(entry => entry.id === id);
    if (!member || (member.proposed && !withProposals)) return null;
    const ways = YEAR.map(year => presence(member, year, ctx)).filter((way): way is How => Boolean(way));
    return ways.find(reliable) || ways[0] || null;
  };

  const hunters: HunterCheck[] = members.filter(member => member.how && isHunterIn(planner, member)).map(member => {
    const hunts = relations.filter(relation => relation.kind === 'jagt' && relation.from === member.id);
    const prey: PreyHere[] = [];
    const missingPrimary: string[] = [];
    for (const relation of hunts) {
      if (relation.to.startsWith('food:')) { prey.push({ id: relation.to, primary: relation.primary, how: 'futter', stage: null, proposed: relation.proposed }); continue; }
      const how = howFor(relation.to);
      if (how && how !== 'winterschlaf') prey.push({ id: relation.to, primary: relation.primary, how, stage: relation.stage, proposed: relation.proposed });
      else if (relation.primary) missingPrimary.push(relation.to);
    }
    const species = prey.filter(item => item.how !== 'futter');
    // Fish and critters are part of the game everywhere: a fish hunter lives on them all year.
    // Carrion and eggs depend on others and only stretch a hunt.
    const steadyFood = prey.some(item => (item.id === 'food:fisch' || item.id === 'food:kleintiere') && (item.primary || !hunts.some(relation => !relation.to.startsWith('food:'))));
    // An omnivore falls back on plants whenever its prey is away.
    const omnivore = planner.creature.get(member.id)?.diet === 'omnivore';
    let level: Level = 'fehlt';
    if (!hunts.length) level = 'unklar';
    else if (steadyFood || omnivore || species.some(item => reliable(item.how as How) && item.stage !== 'eier')) level = 'ok';
    else if (prey.length) level = 'knapp';
    prey.sort((a, b) => Number(b.primary) - Number(a.primary) || Number(a.how === 'futter') - Number(b.how === 'futter'));
    return { id: member.id, level, prey, missingPrimary };
  });

  const gaps: Gap[] = [];
  const name = planner.name;
  const list = (ids: string[]) => {
    const names = ids.map(name);
    return names.length > 1 ? `${names.slice(0, -1).join(', ')} und ${names.at(-1)}` : names.join('');
  };
  // Apex pair.
  if (eco.kind === 'land') {
    for (const [tier, label] of [['apex-hunter', 'Apex-Jäger'], ['apex-herbivore', 'Apex-Pflanzenfresser']] as const) {
      const apex = eco.members.filter(member => member.tiers.includes(tier) && !member.proposed);
      if (!apex.length) gaps.push({ level: 'rot', title: `Kein ${label}`, text: `Jedes Ökosystem soll einen eigenen ${label} haben.`, ids: [] });
      else if (apex.every(member => member.tentative)) gaps.push({ level: 'info', title: `${label} nur als Vorschlag`, text: `${list(apex.map(member => member.id))} ist noch nicht entschieden.`, ids: apex.map(member => member.id) });
    }
  } else if (!eco.members.some(member => member.tiers.includes('apex-hunter'))) {
    gaps.push({ level: 'gelb', title: 'Kein Apex-Jäger', text: 'Für dieses Wasser-Ökosystem ist noch kein Apex-Jäger eingetragen.', ids: [] });
  }
  for (const open of eco.openRanks) gaps.push({ level: 'gelb', title: `${open.rank}: offen`, text: 'Diese Stelle der Nahrungskette ist noch leer.', ids: [] });
  // Hunters.
  for (const hunter of hunters) {
    const available = hunter.prey.map(item => name(item.id)).join(', ');
    if (hunter.level === 'fehlt') gaps.push({ level: 'rot', title: `${name(hunter.id)} findet keine Beute`, text: hunter.missingPrimary.length ? `Die Lieblingsbeute (${list(hunter.missingPrimary)}) ist in dieser Zeit nicht hier.` : 'Keine seiner Beutetiere ist in dieser Zeit hier.', ids: [hunter.id, ...hunter.missingPrimary] });
    else if (hunter.level === 'knapp') gaps.push({ level: 'gelb', title: `${name(hunter.id)}: Beute knapp`, text: `Nur Durchzügler, Eier oder Ersatzfutter: ${available}.`, ids: [hunter.id] });
    else if (hunter.level === 'unklar') gaps.push({ level: 'gelb', title: `${name(hunter.id)}: Beute nicht festgelegt`, text: 'Weder Profil noch Nahrungskette nennen seine Beute.', ids: [hunter.id] });
    else if (hunter.missingPrimary.length) gaps.push({ level: 'info', title: `${name(hunter.id)}: Lieblingsbeute fehlt`, text: `${list(hunter.missingPrimary)} ist in dieser Zeit nicht hier, er weicht aus auf ${available}.`, ids: [hunter.id, ...hunter.missingPrimary] });
  }
  // Prey without a hunter, and prey everyone depends on.
  const preyTiers: Tier[] = ['apex-herbivore', 'herbivore', 'small'];
  const hunterIds = new Set(hunters.map(hunter => hunter.id));
  const pressure = new Map<string, { all: string[]; primary: string[] }>();
  for (const relation of relations) {
    if ((relation.kind !== 'jagt' && relation.kind !== 'gefahr') || !hunterIds.has(relation.from) || !here.has(relation.to)) continue;
    const entry = pressure.get(relation.to) || { all: [], primary: [] };
    if (!entry.all.includes(relation.from)) entry.all.push(relation.from);
    if (relation.kind === 'jagt' && relation.primary && !entry.primary.includes(relation.from)) entry.primary.push(relation.from);
    pressure.set(relation.to, entry);
  }
  const unhunted = members.filter(member => member.how && member.how !== 'winterschlaf' && member.tiers.some(tier => preyTiers.includes(tier)) && !pressure.get(member.id)?.all.length).map(member => member.id);
  if (unhunted.length) gaps.push({ level: 'info', title: 'Ohne Jäger', text: `${list(unhunted)} ${unhunted.length === 1 ? 'hat' : 'haben'} hier noch keinen Jäger, der ${unhunted.length === 1 ? 'ihn' : 'sie'} als Beute nennt.`, ids: unhunted });
  // A hunter depends on a prey only when it is his one favourite prey here: a second favourite is his way out.
  const favourites = new Map(hunters.map(hunter => [hunter.id, hunter.prey.filter(item => item.primary && item.how !== 'futter').map(item => item.id)]));
  for (const [id, entry] of pressure) {
    const dependent = entry.primary.filter(hunterId => (favourites.get(hunterId) || []).every(prey => prey === id));
    if (dependent.length >= 2 && entry.all.length >= 3) gaps.push({ level: 'gelb', title: `Alles hängt an ${name(id)}`, text: `${entry.all.length} Jäger nehmen ihn, für ${list(dependent)} ist er die einzige Lieblingsbeute.`, ids: [id, ...entry.all] });
  }
  // Balance of resident species.
  const residentPrey = members.filter(member => member.how && reliable(member.how) && member.tiers.some(tier => preyTiers.includes(tier))).length;
  const residentHunters = hunters.length;
  if (residentHunters && residentPrey && residentHunters >= residentPrey) gaps.push({ level: 'info', title: 'Viele Jäger', text: `${residentHunters} Jägerarten auf ${residentPrey} Beutearten, die hier fest leben.`, ids: [] });
  const proposals = eco.members.filter(member => member.proposed).map(member => member.id);
  if (proposals.length) gaps.push({ level: 'info', title: 'Vorschläge offen', text: `${list(proposals)} ${proposals.length === 1 ? 'ist' : 'sind'} vorgeschlagen, aber noch nicht entschieden.${withProposals ? ' Hier mitgerechnet.' : ''}`, ids: proposals });

  const order = { rot: 0, gelb: 1, info: 2 };
  gaps.sort((a, b) => order[a.level] - order[b.level]);
  return { members, here, hunters, gaps, relations };
}

// Gap counts of an ecosystem over the whole year, for the overview chips.
export function yearSummary(planner: Planner, eco: REcosystem, withProposals: boolean) {
  const seasons = YEAR.map(season => analyse(planner, eco, season, withProposals));
  const titles = new Map<string, Gap>();
  for (const state of seasons) for (const gap of state.gaps) if (!titles.has(gap.title)) titles.set(gap.title, gap);
  const gaps = [...titles.values()];
  return { red: gaps.filter(gap => gap.level === 'rot').length, yellow: gaps.filter(gap => gap.level === 'gelb').length, seasons };
}

export const ecoMembersOf = (eco: REcosystem, tiers: Tier[]) => eco.members.filter(member => member.tiers.some(tier => tiers.includes(tier)));
