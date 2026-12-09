import { Fragment, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  SEASONS, YEAR, analyse, createPlanner, dietLabels, howLabels, isHunterIn, levelLabels, presence, realismApi, relationsIn, stageLabels, variantIn, statusLabels, tierLabels, yearSummary,
  type EcoState, type Gap, type How, type Planner, type RBlock, type RCreature, type REcosystem, type RListItem, type RMember, type RRelation, type RealismData, type RealismMap, type Season, type Status, type Tier,
} from './realism';
import { ExplorerTopline, PageError, PageLoading, go } from './ui';
import './realism.css';

// Eigener Realism-Server: the user's own server concept, kept apart from the Dynasty archive.
// Everything shown here is read live from projects/realism-server/; "Neu laden" picks up edits.

type View = 'oekosysteme' | 'kreaturen' | 'netz' | 'luecken';
const VIEWS: Array<{ id: View; label: string; hint: string }> = [
  { id: 'oekosysteme', label: 'Ökosysteme', hint: 'Karte, Bewohner und Nahrungsnetz je Ökosystem' },
  { id: 'kreaturen', label: 'Kreaturen', hint: 'Jede Idee, auch die kleinste' },
  { id: 'netz', label: 'Jagdnetz', hint: 'Wer jagt wen, als Matrix' },
  { id: 'luecken', label: 'Lücken', hint: 'Was in welchem Ökosystem und Profil noch fehlt' },
];

export function RealismPage({ route }: { route: string }) {
  const parts = route.split('/');
  const view = (VIEWS.find(entry => entry.id === parts[2])?.id || 'oekosysteme') as View;
  const id = parts[3] || null;
  const [data, setData] = useState<RealismData | null>(null);
  const [map, setMap] = useState<RealismMap | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [season, setSeason] = useState<Season>(() => (localStorage.getItem('realism.season') as Season) || 'alle');
  const [withProposals, setWithProposals] = useState(() => localStorage.getItem('realism.proposals') === '1');
  useEffect(() => { localStorage.setItem('realism.season', season); }, [season]);
  useEffect(() => { localStorage.setItem('realism.proposals', withProposals ? '1' : '0'); }, [withProposals]);

  const load = () => {
    setLoading(true);
    Promise.all([realismApi.data(), realismApi.map()])
      .then(([nextData, nextMap]) => { setData(nextData); setMap(nextMap); setError(''); })
      .catch(cause => setError((cause as Error).message))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);
  const planner = useMemo(() => (data ? createPlanner(data) : null), [data]);

  if (error && !data) return <PageError message={error} />;
  if (!data || !planner || !map) return <PageLoading label="Lade den eigenen Realism-Server…" />;

  const ideas = data.creatures.filter(creature => creature.status !== 'erwähnt');
  const count = (status: Status) => data.creatures.filter(creature => creature.status === status).length;
  const showControls = view !== 'kreaturen' || Boolean(id);

  return <div className="realism" lang="de">
    <ExplorerTopline section="EIGENER SERVER · PROJEKT" count={`${ideas.length} KREATUREN-IDEEN`} />
    <header className="rs-head">
      <div>
        <div className="rs-eyebrow">PROJEKT · EIGENER REALISM-SERVER</div>
        <h1>Planungstafel</h1>
        <p className="rs-sub">
          {data.ecosystems.filter(eco => eco.kind === 'land').length} Land- und {data.ecosystems.filter(eco => eco.kind === 'water').length} Wasser-Ökosysteme ·{' '}
          {count('seite')} Kreaturen mit Seite · {count('idee')} Ideen ohne Seite · {count('vorschlag')} Vorschläge · {count('geparkt')} geparkt
        </p>
      </div>
      <div className="rs-head-side">
        <button type="button" className="rs-reload" onClick={load} disabled={loading} title="Liest die Markdown-Dateien in projects/realism-server neu ein">{loading ? 'Lädt…' : '↻ Neu laden'}</button>
        <span>Quelle: projects/realism-server</span>
      </div>
    </header>
    <nav className="rs-tabs" aria-label="Ansichten">
      {VIEWS.map(entry => <button key={entry.id} type="button" className={view === entry.id ? 'active' : ''} aria-current={view === entry.id ? 'page' : undefined} title={entry.hint} onClick={() => go(`/realism/${entry.id}`)}>{entry.label}</button>)}
    </nav>
    {showControls && <Controls season={season} setSeason={setSeason} withProposals={withProposals} setWithProposals={setWithProposals} />}
    {error && <div className="rs-warning">Neu laden fehlgeschlagen: {error}</div>}
    {view === 'oekosysteme' && <EcosystemsView planner={planner} map={map} ecoId={id} season={season} withProposals={withProposals} />}
    {view === 'kreaturen' && (id ? <CreatureDetail planner={planner} id={id} season={season} /> : <CreaturesView planner={planner} />)}
    {view === 'netz' && <MatrixView planner={planner} season={season} withProposals={withProposals} />}
    {view === 'luecken' && <GapsView planner={planner} withProposals={withProposals} />}
  </div>;
}

function Controls({ season, setSeason, withProposals, setWithProposals }: { season: Season; setSeason: (season: Season) => void; withProposals: boolean; setWithProposals: (value: boolean) => void }) {
  return <div className="rs-controls">
    <div className="rs-seg" role="group" aria-label="Jahreszeit">
      {SEASONS.map(entry => <button key={entry.id} type="button" className={`rs-season-${entry.id} ${season === entry.id ? 'active' : ''}`} aria-pressed={season === entry.id} onClick={() => setSeason(entry.id)}>{entry.label}</button>)}
    </div>
    <label className="rs-toggle" title="Vorgeschlagene, noch nicht entschiedene Kreaturen so rechnen, als wären sie schon da">
      <input type="checkbox" checked={withProposals} onChange={event => setWithProposals(event.target.checked)} />
      <span>Vorschläge mitrechnen</span>
    </label>
  </div>;
}

// ---------------------------------------------------------------------------------------------
// Text: the small Markdown subset of the pages, with links turned into links inside this view.

function hrefFor(target: string, planner: Planner): { href: string; external: boolean } | null {
  if (/^https?:/.test(target)) return { href: target, external: true };
  const base = target.split('/').pop()?.replace(/#.*$/, '').replace(/\.md$/, '') || '';
  if (base === 'nahrungskette') return { href: '#/realism/netz', external: false };
  if (base === 'README') return { href: '#/realism/kreaturen', external: false };
  if (planner.ecosystem.has(base)) return { href: `#/realism/oekosysteme/${base}`, external: false };
  if (planner.creature.has(base)) return { href: `#/realism/kreaturen/${base}`, external: false };
  return null;
}

function Inline({ text, planner }: { text: string; planner: Planner }) {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g);
  return <>{parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) return <strong key={index}><Inline text={part.slice(2, -2)} planner={planner} /></strong>;
    if (part.startsWith('`') && part.endsWith('`')) return <code key={index}>{part.slice(1, -1)}</code>;
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      const target = hrefFor(link[2], planner);
      if (!target) return <Fragment key={index}>{link[1]}</Fragment>;
      return target.external ? <a key={index} href={target.href} target="_blank" rel="noreferrer">{link[1]}</a> : <a key={index} href={target.href}>{link[1]}</a>;
    }
    return <Fragment key={index}>{part}</Fragment>;
  })}</>;
}

function List({ items, ordered, planner }: { items: RListItem[]; ordered: boolean; planner: Planner }) {
  const content = items.map((item, index) => <li key={index}><Inline text={item.text} planner={planner} />{item.children && <List items={item.children.items} ordered={item.children.ordered} planner={planner} />}</li>);
  return ordered ? <ol>{content}</ol> : <ul>{content}</ul>;
}

function Blocks({ blocks, planner }: { blocks: RBlock[]; planner: Planner }) {
  return <>{blocks.map((block, index) => {
    if (block.type === 'heading') return block.level <= 3 ? <h4 key={index} className="rs-h4">{block.text}</h4> : <h5 key={index}>{block.text}</h5>;
    if (block.type === 'paragraph') return <p key={index}><Inline text={block.text} planner={planner} /></p>;
    if (block.type === 'list') return <List key={index} items={block.items} ordered={block.ordered} planner={planner} />;
    return <div key={index} className="rs-table-wrap"><table className="rs-table">
      <thead><tr>{block.header.map((cell, cellIndex) => <th key={cellIndex}><Inline text={cell} planner={planner} /></th>)}</tr></thead>
      <tbody>{block.rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => <td key={cellIndex}><Inline text={cell} planner={planner} /></td>)}</tr>)}</tbody>
    </table></div>;
  })}</>;
}

// ---------------------------------------------------------------------------------------------
// Small parts.

function EcoChip({ planner, id, tiers, proposed, tentative }: { planner: Planner; id: string; tiers?: Tier[]; proposed?: boolean; tentative?: boolean }) {
  const eco = planner.ecosystem.get(id);
  if (!eco) return null;
  const tier = tiers?.find(entry => entry === 'apex-hunter' || entry === 'apex-herbivore') ? 'Apex'
    : tiers?.includes('rainy-home') ? 'Regenzeit' : tiers?.includes('nesting') ? 'Nisten' : tiers?.length && tiers.every(entry => entry === 'passing') ? 'Durchzug' : null;
  return <a className={`rs-eco-chip ${proposed ? 'proposed' : ''}`} href={`#/realism/oekosysteme/${id}`} style={{ ['--eco' as string]: eco.color }} title={tiers?.map(entry => tierLabels[entry]).join(', ')}>
    <i />{eco.name}{tier && <small>{tier}</small>}{(proposed || tentative) && <small>Vorschlag</small>}
  </a>;
}

function StatusBadge({ status }: { status: Status }) {
  return <span className={`rs-status rs-status-${status === 'erwähnt' ? 'erwaehnt' : status}`}>{statusLabels[status]}</span>;
}

function CreatureLink({ planner, id, children }: { planner: Planner; id: string; children?: ReactNode }) {
  if (id.startsWith('food:')) return <span className="rs-food-name">{planner.name(id)}</span>;
  return <a href={`#/realism/kreaturen/${id}`} className="rs-creature-link">{children ?? planner.name(id)}</a>;
}

function Checks({ creature }: { creature: RCreature }) {
  if (!creature.checks.length) return null;
  return <span className="rs-checks" aria-label="Planungsstand">
    {creature.checks.map(check => <span key={check.id} className={`rs-check rs-check-${check.state}`} title={`${check.label}: ${check.state === 'ja' ? 'steht' : check.state === 'teils' ? 'teilweise / Vorschlag' : 'offen'}`} />)}
  </span>;
}

const levelClass = (level: string) => `rs-level rs-level-${level}`;
const gapIcon = { rot: '●', gelb: '▲', info: 'ℹ' } as const;

function GapList({ gaps, planner }: { gaps: Gap[]; planner: Planner }) {
  if (!gaps.length) return <p className="rs-empty">Keine Lücken gefunden.</p>;
  return <ul className="rs-gaps">
    {gaps.map((gap, index) => <li key={index} className={`rs-gap rs-gap-${gap.level}`}>
      <span className="rs-gap-icon" aria-hidden="true">{gapIcon[gap.level]}</span>
      <div><strong>{gap.title}</strong><p>{gap.text}</p>
        {gap.ids.length > 0 && <div className="rs-gap-links">{[...new Set(gap.ids)].map(id => <CreatureLink key={id} planner={planner} id={id} />)}</div>}
      </div>
    </li>)}
  </ul>;
}

// ---------------------------------------------------------------------------------------------
// Map.

function EcoMap({ map, mode, planner, selected, hovered, setHovered, summaries }: {
  map: RealismMap; mode: 'land' | 'water'; planner: Planner; selected: string; hovered: string | null; setHovered: (id: string | null) => void;
  summaries: Map<string, { red: number; yellow: number }>;
}) {
  const [, , width, height] = map.viewBox.split(/\s+/).map(Number);
  const zones = mode === 'land' ? map.land.zones : map.water.zones;
  return <svg className="rs-map" viewBox={map.viewBox} role="img" aria-label={mode === 'land' ? 'Land-Ökosysteme auf Riparia' : 'Wasser-Ökosysteme auf Riparia'}>
    <defs>
      {map.water.mask && <clipPath id="rs-water-clip"><path d={map.water.mask} fillRule="evenodd" /></clipPath>}
      {map.land.holes && <mask id="rs-land-mask" maskUnits="userSpaceOnUse" x="0" y="0" width={width} height={height}><rect width={width} height={height} fill="#fff" /><path d={map.land.holes} fill="#000" fillRule="evenodd" /></mask>}
    </defs>
    <image href={realismApi.baseImage} width={width} height={height} className={`rs-map-base ${mode}`} />
    {map.land.outside && <path d={map.land.outside} fill="#0b100d" fillOpacity={0.82} fillRule="evenodd" pointerEvents="none" />}
    {mode === 'water' && <rect width={width} height={height} fill="#0b100d" fillOpacity={0.45} pointerEvents="none" />}
    <g mask={mode === 'land' && map.land.holes ? 'url(#rs-land-mask)' : undefined} clipPath={mode === 'water' && map.water.mask ? 'url(#rs-water-clip)' : undefined}>
      {zones.map(zone => {
        const active = zone.id === selected;
        const hover = zone.id === hovered;
        return <path key={zone.id} d={zone.d} fillRule="evenodd" fill={zone.color}
          fillOpacity={active ? (mode === 'water' ? 0.95 : 0.55) : hover ? (mode === 'water' ? 0.8 : 0.42) : (mode === 'water' ? 0.55 : 0.22)}
          stroke={active ? '#fff7e6' : zone.color} strokeWidth={active ? 2.4 : 1} strokeOpacity={active ? 0.95 : 0.6}
          className="rs-zone" onMouseEnter={() => setHovered(zone.id)} onMouseLeave={() => setHovered(null)}
          onClick={() => go(`/realism/oekosysteme/${zone.id}`)}>
          <title>{planner.ecosystem.get(zone.id)?.name}</title>
        </path>;
      })}
    </g>
    {zones.map(zone => {
      const eco = planner.ecosystem.get(zone.id);
      if (!eco || !zone.label) return null;
      const summary = summaries.get(zone.id);
      return <g key={zone.id} className={`rs-map-label ${zone.id === selected ? 'active' : ''}`} transform={`translate(${zone.label.x} ${zone.label.y})`} pointerEvents="none">
        <text textAnchor="middle" className="rs-map-name">{eco.name.toUpperCase()}</text>
        {summary && (summary.red + summary.yellow > 0) && <text textAnchor="middle" y={18} className="rs-map-gaps">
          {summary.red > 0 && <tspan className="red">● {summary.red}  </tspan>}{summary.yellow > 0 && <tspan className="yellow">▲ {summary.yellow}</tspan>}
        </text>}
      </g>;
    })}
  </svg>;
}

// ---------------------------------------------------------------------------------------------
// Ecosystems.

function EcosystemsView({ planner, map, ecoId, season, withProposals }: { planner: Planner; map: RealismMap; ecoId: string | null; season: Season; withProposals: boolean }) {
  const all = planner.data.ecosystems;
  const selected = (ecoId && planner.ecosystem.get(ecoId)) || all[0];
  const mode = selected.kind;
  const [hovered, setHovered] = useState<string | null>(null);
  const summaries = useMemo(() => new Map(all.map(eco => [eco.id, yearSummary(planner, eco, withProposals)])), [planner, all, withProposals]);
  const ecos = all.filter(eco => eco.kind === mode);
  const switchMode = (next: 'land' | 'water') => { const first = all.find(eco => eco.kind === next); if (first) go(`/realism/oekosysteme/${first.id}`); };

  return <div className="rs-eco-layout">
    <section className="rs-eco-left">
      <div className="rs-seg rs-mode" role="group" aria-label="Karte">
        <button type="button" className={mode === 'land' ? 'active' : ''} onClick={() => switchMode('land')}>Land & Flieger</button>
        <button type="button" className={mode === 'water' ? 'active' : ''} onClick={() => switchMode('water')}>Wasser</button>
      </div>
      <EcoMap map={map} mode={mode} planner={planner} selected={selected.id} hovered={hovered} setHovered={setHovered} summaries={summaries} />
      <p className="rs-map-hint">Klick auf ein Gebiet zeigt sein Ökosystem. ● rote und ▲ gelbe Lücken übers Jahr.</p>
      <div className="rs-eco-list">
        {ecos.map(eco => {
          const summary = summaries.get(eco.id);
          const apex = (tier: Tier) => eco.members.filter(member => member.tiers.includes(tier) && !member.proposed).map(member => planner.name(member.id)).join(', ') || '–';
          return <button key={eco.id} type="button" className={`rs-eco-card ${eco.id === selected.id ? 'active' : ''}`} style={{ ['--eco' as string]: eco.color }}
            onClick={() => go(`/realism/oekosysteme/${eco.id}`)} onMouseEnter={() => setHovered(eco.id)} onMouseLeave={() => setHovered(null)}>
            <span className="rs-eco-card-top"><strong>{eco.name}</strong><small>{eco.share ? `${eco.share} %` : ''}</small></span>
            {eco.kind === 'land'
              ? <span className="rs-eco-card-apex"><span title="Apex-Jäger">⚔ {apex('apex-hunter')}</span><span title="Apex-Pflanzenfresser">❦ {apex('apex-herbivore')}</span></span>
              : <span className="rs-eco-card-apex"><span>{eco.members.map(member => planner.name(member.id)).join(', ') || 'noch niemand'}</span></span>}
            <span className="rs-eco-card-gaps">
              {summary && summary.red > 0 && <span className="red">● {summary.red}</span>}
              {summary && summary.yellow > 0 && <span className="yellow">▲ {summary.yellow}</span>}
              {summary && summary.red + summary.yellow === 0 && <span className="green">✓ keine Lücke</span>}
            </span>
          </button>;
        })}
      </div>
    </section>
    <EcoDetail key={selected.id} planner={planner} eco={selected} season={season} withProposals={withProposals} />
  </div>;
}

const ROSTER_GROUPS: Array<{ title: string; tiers: Tier[] }> = [
  { title: 'Apex', tiers: ['apex-hunter', 'apex-herbivore'] },
  { title: 'Jäger', tiers: ['hunter'] },
  { title: 'Flieger', tiers: ['flyer'] },
  { title: 'Pflanzenfresser', tiers: ['herbivore'] },
  { title: 'Kleintiere', tiers: ['small'] },
  { title: 'Gäste', tiers: ['rainy-home', 'nesting', 'juvenile', 'passing'] },
];

function EcoDetail({ planner, eco, season, withProposals }: { planner: Planner; eco: REcosystem; season: Season; withProposals: boolean }) {
  const state = useMemo(() => analyse(planner, eco, season, withProposals), [planner, eco, season, withProposals]);
  const [focus, setFocus] = useState<string | null>(null);
  const notes = planner.data.foodChain.gaps.filter(gap => gap.ecosystems.includes(eco.id));
  const ctx = { migrants: planner.migrants, hibernators: planner.hibernators };
  const seasonLabel = SEASONS.find(entry => entry.id === season)?.label;
  const placed = new Set<string>();

  return <>
  <section className="rs-eco-side" style={{ ['--eco' as string]: eco.color }}>
    <header className="rs-eco-head">
      <div className="rs-eco-title"><i /><div>
        <span className="rs-eyebrow">{eco.kind === 'land' ? 'LAND-ÖKOSYSTEM' : 'WASSER-ÖKOSYSTEM'}{eco.shareText ? ` · ${eco.shareText.toUpperCase()}` : ''}</span>
        <h2>{eco.name}</h2>
      </div></div>
      {eco.intro && <p className="rs-eco-intro"><Inline text={eco.intro} planner={planner} /></p>}
      <div className="rs-eco-facts">
        {eco.areas.length > 0 && <span><b>Gebiete</b>{eco.areas.join(' · ')}</span>}
        {eco.neighbours && <span><b>Nachbarn</b>{eco.neighbours}</span>}
      </div>
      <EcoStats planner={planner} state={state} />
    </header>
    <div className="rs-panel">
      <h3>Lücken & Hinweise <small>{seasonLabel}</small></h3>
      <GapList gaps={state.gaps} planner={planner} />
      {notes.length > 0 && <div className="rs-notes"><h4>Aus der Nahrungskette</h4>{notes.map((note, index) => <p key={index}><Inline text={note.text} planner={planner} /></p>)}</div>}
    </div>
  </section>

  <section className="rs-eco-wide" style={{ ['--eco' as string]: eco.color }}>
    <div className="rs-panel">
      <div className="rs-panel-head">
        <h3>Nahrungsnetz {eco.name} <small>{seasonLabel}</small></h3>
        <Legend />
      </div>
      <FoodWeb planner={planner} state={state} focus={focus} setFocus={setFocus} />
      {focus ? <FocusCard planner={planner} id={focus} eco={eco} state={state} onClose={() => setFocus(null)} />
        : <p className="rs-hint">Fahr über eine Kreatur, um ihre Jagdlinien zu sehen. Klick hält sie fest. Blasse Kreaturen sind in dieser Jahreszeit nicht hier.</p>}
    </div>

    <div className="rs-eco-grid">
      <div className="rs-panel">
        <h3>Wer lebt hier <small>R · T · K = Regen-, Trocken-, Kältezeit</small></h3>
        <div className="rs-roster">
          {ROSTER_GROUPS.map(group => {
            const members = eco.members.filter(member => !placed.has(member.id) && member.tiers.some(tier => group.tiers.includes(tier)));
            members.forEach(member => placed.add(member.id));
            if (!members.length) return null;
            return <div key={group.title} className="rs-roster-group">
              <h4>{group.title}</h4>
              {members.map(member => <RosterRow key={member.id} planner={planner} ecoId={eco.id} member={member} state={state} ctx={ctx} />)}
            </div>;
          })}
          {eco.openRanks.map(open => <div key={open.rank} className="rs-roster-group"><h4>{open.rank}</h4><div className="rs-roster-row open">offen</div></div>)}
        </div>
      </div>
      {state.hunters.length > 0 ? <div className="rs-panel">
      <h3>Jäger und ihre Beute <small>{seasonLabel}</small></h3>
      <div className="rs-table-wrap"><table className="rs-table rs-hunt-table">
        <thead><tr><th>Jäger</th><th>Stand</th><th>Beute hier</th><th>Lieblingsbeute fehlt</th></tr></thead>
        <tbody>{state.hunters.map(hunter => <tr key={hunter.id}>
          <td><CreatureLink planner={planner} id={hunter.id} /><small className="rs-muted">{variantIn(planner, hunter.id, eco.id) || planner.creature.get(hunter.id)?.analog}</small></td>
          <td><span className={levelClass(hunter.level)}>{levelLabels[hunter.level]}</span></td>
          <td>{hunter.prey.length ? hunter.prey.map((prey, index) => <span key={prey.id} className={`rs-prey ${prey.primary ? 'primary' : ''} ${prey.how === 'passing' ? 'passing' : ''}`}>
            {index > 0 && ', '}{prey.primary && '★ '}<CreatureLink planner={planner} id={prey.id} />{prey.stage && <small> ({stageLabels[prey.stage]})</small>}{prey.how === 'passing' && <small> Durchzug</small>}{prey.how === 'home' && <small> Regenzeit</small>}
          </span>) : <span className="rs-muted">–</span>}</td>
          <td>{hunter.missingPrimary.length ? hunter.missingPrimary.map(id => planner.name(id)).join(', ') : <span className="rs-muted">–</span>}</td>
        </tr>)}</tbody>
      </table></div>
    </div> : <div className="rs-panel"><h3>Jäger und ihre Beute</h3><p className="rs-empty">Hier ist noch kein Jäger eingetragen.</p></div>}
    </div>

    {(eco.highlights.length > 0 || eco.extra.length > 0) && <div className="rs-panel rs-specials">
      <h3>Besonderheiten</h3>
      {eco.highlights.map((highlight, index) => <div key={index} className="rs-special"><h4>{highlight.title}</h4><p><Inline text={highlight.text} planner={planner} /></p></div>)}
      {eco.extra.map(section => <div key={section.title} className="rs-special"><h4>{section.title}</h4><Blocks blocks={section.blocks} planner={planner} /></div>)}
    </div>}

    {eco.landscape && <details className="rs-panel rs-details">
      <summary>Landschaft & Wasser</summary>
      <div className="rs-table-wrap"><table className="rs-table"><thead><tr>{eco.landscape.header.map(cell => <th key={cell}>{cell}</th>)}</tr></thead>
        <tbody>{eco.landscape.rows.map((row, index) => <tr key={index}>{row.map((cell, cellIndex) => <td key={cellIndex}>{cell}</td>)}</tr>)}</tbody></table></div>
      <Blocks blocks={eco.water} planner={planner} />
    </details>}
  </section>
  </>;
}

function EcoStats({ planner, state }: { planner: Planner; state: EcoState }) {
  const present = state.members.filter(member => member.how);
  const hunters = present.filter(member => isHunterIn(planner, member)).length;
  const guests = present.filter(member => member.how === 'passing' || member.how === 'home' || member.how === 'nesting').length;
  const others = present.length - hunters - guests;
  const red = state.gaps.filter(gap => gap.level === 'rot').length;
  const yellow = state.gaps.filter(gap => gap.level === 'gelb').length;
  return <div className="rs-eco-stats">
    <span><b>{hunters}</b>Jäger</span><span><b>{others}</b>Pflanzenfresser & Co.</span><span><b>{guests}</b>Gäste</span>
    <span className={red ? 'red' : ''}><b>{red}</b>rote Lücken</span><span className={yellow ? 'yellow' : ''}><b>{yellow}</b>gelbe Lücken</span>
  </div>;
}

function SeasonBoxes({ member, ctx }: { member: RMember; ctx: { migrants: Set<string>; hibernators: Set<string> } }) {
  return <span className="rs-season-boxes">
    {YEAR.map(season => {
      const how = presence(member, season, ctx);
      const label = SEASONS.find(entry => entry.id === season)?.label;
      return <span key={season} className={`rs-box rs-box-${how || 'weg'}`} title={`${label}: ${how ? howLabels[how] : 'nicht hier'}`}>{label?.[0]}</span>;
    })}
  </span>;
}

function RosterRow({ planner, ecoId, member, state, ctx }: { planner: Planner; ecoId: string; member: RMember; state: EcoState; ctx: { migrants: Set<string>; hibernators: Set<string> } }) {
  const creature = planner.creature.get(member.id);
  const variant = variantIn(planner, member.id, ecoId);
  const hunter = state.hunters.find(entry => entry.id === member.id);
  const here = state.here.get(member.id);
  return <div className={`rs-roster-row ${here ? '' : 'away'} ${member.proposed ? 'proposed' : ''}`}>
    <span className="rs-roster-name">
      <CreatureLink planner={planner} id={member.id} />
      {member.proposed && <small className="rs-tag">Vorschlag</small>}
      {member.tentative && <small className="rs-tag">Platz offen</small>}
      {creature && !creature.hasPage && <small className="rs-tag">ohne Seite</small>}
    </span>
    <span className="rs-roster-analog" title={member.notes.join(' · ')}>{variant || (creature?.analog && !/^offen/.test(creature.analog) ? creature.analog : member.notes[0] || '')}</span>
    {hunter && <span className={levelClass(hunter.level)} title={levelLabels[hunter.level]} />}
    <SeasonBoxes member={member} ctx={ctx} />
  </div>;
}

function Legend() {
  return <div className="rs-legend">
    <span><svg width="26" height="8"><line x1="0" y1="4" x2="26" y2="4" className="rs-edge-primary" /></svg>Lieblingsbeute</span>
    <span><svg width="26" height="8"><line x1="0" y1="4" x2="26" y2="4" className="rs-edge-jagt" /></svg>jagt auch</span>
    <span><svg width="26" height="8"><line x1="0" y1="4" x2="26" y2="4" className="rs-edge-gefahr" /></svg>Gefahr</span>
    <span><svg width="26" height="8"><line x1="0" y1="4" x2="26" y2="4" className="rs-edge-rivale" /></svg>Rivalen</span>
    <span className="rs-legend-node guest">Gast</span>
    <span className="rs-legend-node proposed">Vorschlag</span>
  </div>;
}

// The food web of one ecosystem: hunters above, prey below, food at the bottom.
type NodeInfo = { id: string; row: number; x: number; y: number; w: number; label: string; sub: string; kind: string; present: boolean; proposed: boolean };

function FoodWeb({ planner, state, focus, setFocus }: { planner: Planner; state: EcoState; focus: string | null; setFocus: (id: string | null) => void }) {
  const [hover, setHover] = useState<string | null>(null);
  const active = hover || focus;
  const layout = useMemo(() => {
    const rows: Array<{ title: string; items: Array<{ id: string; kind: string; sub: string; member?: RMember }> }> = [
      { title: 'Apex-Jäger', items: [] }, { title: 'Jäger', items: [] }, { title: 'Pflanzen-\nfresser', items: [] }, { title: 'Gäste', items: [] }, { title: 'Futter', items: [] },
    ];
    for (const member of state.members) {
      const isHunter = isHunterIn(planner, member);
      const sub = member.proposed ? 'Vorschlag' : member.how ? howLabels[member.how] : 'nicht da';
      if (member.tiers.includes('apex-hunter')) rows[0].items.push({ id: member.id, kind: 'apex', sub, member });
      else if (isHunter) rows[1].items.push({ id: member.id, kind: member.tiers.includes('flyer') ? 'flyer-hunter' : 'hunter', sub, member });
      else if (member.tiers.some(tier => ['apex-herbivore', 'herbivore', 'small', 'flyer', 'other'].includes(tier))) rows[2].items.push({ id: member.id, kind: member.tiers.includes('apex-herbivore') ? 'apex-herb' : 'herb', sub, member });
      else rows[3].items.push({ id: member.id, kind: 'guest', sub, member });
    }
    const foods = new Set<string>();
    for (const hunter of state.hunters) for (const prey of hunter.prey) if (prey.id.startsWith('food:')) foods.add(prey.id);
    rows[4].items = [...foods].map(id => ({ id, kind: 'food', sub: '' }));
    const visible = rows.filter(row => row.items.length);
    const width = 1000; const left = 96; const rowHeight = 96;
    const nodes: NodeInfo[] = [];
    visible.forEach((row, rowIndex) => {
      const slot = (width - left - 12) / row.items.length;
      const w = Math.min(150, slot - 10);
      row.items.forEach((item, index) => {
        const present = item.kind === 'food' ? true : Boolean(item.member && state.here.has(item.id));
        nodes.push({ id: item.id, row: rowIndex, x: left + slot * (index + 0.5), y: 34 + rowIndex * rowHeight, w, label: planner.name(item.id), sub: item.sub, kind: item.kind, present, proposed: Boolean(item.member?.proposed) });
      });
    });
    return { rows: visible, nodes, width, height: 34 + visible.length * rowHeight - 28, rowHeight };
  }, [planner, state]);

  const node = new Map(layout.nodes.map(entry => [entry.id, entry]));
  const relations = state.relations.filter(relation => node.has(relation.from) && node.has(relation.to) && node.get(relation.from)!.present && node.get(relation.to)!.present);
  const hunted = new Set(relations.filter(relation => relation.kind === 'jagt').map(relation => `${relation.from}|${relation.to}`));
  const edges = relations.filter(relation => relation.kind !== 'gefahr' || !hunted.has(`${relation.from}|${relation.to}`));
  const connected = active ? new Set(edges.filter(edge => edge.from === active || edge.to === active).flatMap(edge => [edge.from, edge.to])) : null;
  const H = 40;

  const path = (edge: RRelation) => {
    const a = node.get(edge.from)!; const b = node.get(edge.to)!;
    if (edge.kind === 'rivale' || edge.kind === 'konkurrent') {
      const y1 = a.y + H / 2; const y2 = b.y + H / 2;
      const side = a.x <= b.x ? 1 : -1;
      const x1 = a.x + side * a.w / 2; const x2 = b.x - side * b.w / 2;
      const bulge = Math.max(30, Math.abs(y2 - y1) * 0.25);
      return `M${x1} ${y1} C${x1 + side * bulge} ${y1}, ${x2 - side * bulge} ${y2}, ${x2} ${y2}`;
    }
    if (b.row > a.row) {
      const y1 = a.y + H; const y2 = b.y - 6;
      const mid = (y1 + y2) / 2;
      return `M${a.x} ${y1} C${a.x} ${mid}, ${b.x} ${mid}, ${b.x} ${y2}`;
    }
    // Same row or upwards: loop below both nodes.
    const y1 = a.y + H; const y2 = b.y + H + 6;
    const drop = 34 + Math.abs(b.x - a.x) * 0.05;
    return `M${a.x} ${y1} C${a.x} ${y1 + drop}, ${b.x} ${y2 + drop}, ${b.x} ${y2}`;
  };
  const edgeClass = (edge: RRelation) => edge.kind === 'jagt' ? (edge.primary ? 'rs-edge-primary' : 'rs-edge-jagt') : edge.kind === 'gefahr' ? 'rs-edge-gefahr' : 'rs-edge-rivale';
  const hunterLevel = new Map(state.hunters.map(hunter => [hunter.id, hunter.level]));

  return <div className="rs-web-wrap">
    <svg className="rs-web" viewBox={`0 0 ${layout.width} ${layout.height}`} onMouseLeave={() => setHover(null)}>
      <defs>
        {['primary', 'jagt', 'gefahr'].map(kind => <marker key={kind} id={`rs-arrow-${kind}`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" className={`rs-arrow-${kind}`} /></marker>)}
      </defs>
      {layout.rows.map((row, index) => <g key={row.title}>
        <line x1={8} x2={layout.width - 8} y1={14 + index * layout.rowHeight} y2={14 + index * layout.rowHeight} className="rs-web-rowline" />
        <text x={10} y={34 + index * layout.rowHeight + 18} className="rs-web-rowtitle">{row.title.split('\n').map((part, partIndex) => <tspan key={partIndex} x={10} dy={partIndex ? 13 : 0}>{part}</tspan>)}</text>
      </g>)}
      <g>
        {edges.map((edge, index) => {
          const lit = !connected || (edge.from === active || edge.to === active);
          return <path key={index} d={path(edge)} className={`rs-edge ${edgeClass(edge)} ${lit ? '' : 'dim'} ${connected && lit ? 'lit' : ''}`}
            markerEnd={edge.kind === 'jagt' || edge.kind === 'gefahr' ? `url(#rs-arrow-${edge.kind === 'jagt' ? (edge.primary ? 'primary' : 'jagt') : 'gefahr'})` : undefined}>
            <title>{`${planner.name(edge.from)} ${edge.kind === 'jagt' ? (edge.primary ? 'jagt am liebsten' : 'jagt auch') : edge.kind === 'gefahr' ? 'ist eine Gefahr für' : edge.kind === 'rivale' ? 'ist Rivale von' : 'konkurriert mit'} ${planner.name(edge.to)}${edge.stage ? ` (${stageLabels[edge.stage]})` : ''}`}</title>
          </path>;
        })}
      </g>
      {layout.nodes.map(item => {
        const dim = connected ? !connected.has(item.id) && item.id !== active : !item.present;
        const fontSize = Math.min(12.5, (item.w - 10) / Math.max(4, item.label.length * 0.6));
        const level = hunterLevel.get(item.id);
        return <g key={item.id} className={`rs-node rs-node-${item.kind} ${item.present ? '' : 'absent'} ${item.proposed ? 'proposed' : ''} ${dim ? 'dim' : ''} ${item.id === active ? 'active' : ''}`}
          transform={`translate(${item.x - item.w / 2} ${item.y})`}
          onMouseEnter={() => setHover(item.id)} onClick={() => setFocus(focus === item.id ? null : item.id)} role="button" tabIndex={0}
          onKeyDown={event => { if (event.key === 'Enter') setFocus(focus === item.id ? null : item.id); }}>
          <rect width={item.w} height={item.kind === 'food' ? 28 : H} rx={item.kind === 'food' ? 14 : 8} />
          <text x={item.w / 2} y={item.kind === 'food' ? 18 : 17} textAnchor="middle" style={{ fontSize }}>{item.label}</text>
          {item.kind !== 'food' && <text x={item.w / 2} y={31} textAnchor="middle" className="rs-node-sub">{item.sub}</text>}
          {level && <circle cx={item.w - 7} cy={7} r={4.5} className={`rs-dot-${level}`}><title>{levelLabels[level]}</title></circle>}
        </g>;
      })}
    </svg>
  </div>;
}

function FocusCard({ planner, id, eco, state, onClose }: { planner: Planner; id: string; eco: REcosystem; state: EcoState; onClose: () => void }) {
  const creature = planner.creature.get(id);
  const relations = state.relations;
  const here = (other: string) => other.startsWith('food:') || state.here.has(other);
  const hunts = relations.filter(relation => relation.kind === 'jagt' && relation.from === id);
  const huntedBy = relations.filter(relation => (relation.kind === 'jagt' || relation.kind === 'gefahr') && relation.to === id);
  const rivals = relations.filter(relation => (relation.kind === 'rivale' || relation.kind === 'konkurrent') && (relation.from === id || relation.to === id));
  const hunter = state.hunters.find(entry => entry.id === id);
  if (id.startsWith('food:')) {
    const eaters = relations.filter(relation => relation.to === id && state.here.has(relation.from)).map(relation => relation.from);
    return <div className="rs-focus"><div className="rs-focus-head"><strong>{planner.name(id)}</strong><button type="button" onClick={onClose} aria-label="Schließen">×</button></div>
      <p>Futter ohne eigene Kreatur. Hier genutzt von {eaters.map(eater => planner.name(eater)).join(', ') || 'niemandem'}.</p></div>;
  }
  const relList = (items: RRelation[], side: 'from' | 'to') => items.length ? items.map((relation, index) => {
    const other = side === 'from' ? relation.to : relation.from;
    return <span key={index} className={`rs-rel ${here(other) ? '' : 'away'}`}>{index > 0 && ', '}{relation.primary && '★ '}<CreatureLink planner={planner} id={other} />{relation.kind === 'gefahr' && <small> Gefahr</small>}{relation.stage && <small> ({stageLabels[relation.stage]})</small>}{!here(other) && <small> nicht in {eco.name}</small>}</span>;
  }) : <span className="rs-muted">–</span>;
  return <div className="rs-focus">
    <div className="rs-focus-head">
      <div><strong>{creature?.name || id}</strong>{creature && <StatusBadge status={creature.status} />}{hunter && <span className={levelClass(hunter.level)}>{levelLabels[hunter.level]}</span>}</div>
      <div><a className="rs-button" href={`#/realism/kreaturen/${id}`}>Profil öffnen →</a><button type="button" onClick={onClose} aria-label="Schließen">×</button></div>
    </div>
    <p className="rs-focus-role">{[creature?.role, variantIn(planner, id, eco.id) || (creature?.analog && `lebt wie ${creature.analog}`)].filter(Boolean).join(' · ')}</p>
    <dl className="rs-focus-rel">
      {hunts.length > 0 && <><dt>Jagt</dt><dd>{relList(hunts, 'from')}</dd></>}
      <dt>Gejagt von</dt><dd>{relList(huntedBy, 'to')}</dd>
      {rivals.length > 0 && <><dt>Rivalen</dt><dd>{rivals.map((relation, index) => { const other = relation.from === id ? relation.to : relation.from; return <span key={index} className={`rs-rel ${here(other) ? '' : 'away'}`}>{index > 0 && ', '}<CreatureLink planner={planner} id={other} />{relation.kind === 'konkurrent' && <small> Konkurrent</small>}{!here(other) && <small> nicht in {eco.name}</small>}</span>; })}</dd></>}
    </dl>
  </div>;
}

// ---------------------------------------------------------------------------------------------
// Creatures: every idea, however small.

type Kind = 'alle' | 'jaeger' | 'pflanzen' | 'alles' | 'flieger' | 'wasser';
type StatusFilter = 'alle' | 'seite' | 'idee' | 'vorschlag' | 'geparkt';

function CreaturesView({ planner }: { planner: Planner }) {
  const [query, setQuery] = useState('');
  const [eco, setEco] = useState('alle');
  const [kind, setKind] = useState<Kind>('alle');
  const [status, setStatus] = useState<StatusFilter>('alle');
  const [onlyOpen, setOnlyOpen] = useState(false);
  const [sort, setSort] = useState<'name' | 'oeko' | 'stand'>('oeko');
  const relations = planner.data.relations;
  const creatures = planner.data.creatures.filter(creature => creature.status !== 'erwähnt');
  const ecoOrder = new Map(planner.data.ecosystems.map((entry, index) => [entry.id, index]));
  const filtered = creatures.filter(creature => {
    const text = `${creature.name} ${creature.analog} ${creature.role} ${creature.ecosText}`.toLowerCase();
    if (query && !text.includes(query.toLowerCase())) return false;
    if (eco !== 'alle' && !creature.ecosystems.some(entry => entry.id === eco)) return false;
    if (kind === 'jaeger' && creature.diet !== 'carnivore') return false;
    if (kind === 'pflanzen' && creature.diet !== 'herbivore' && creature.diet !== 'filter') return false;
    if (kind === 'alles' && creature.diet !== 'omnivore') return false;
    if (kind === 'flieger' && !creature.flyer) return false;
    if (kind === 'wasser' && !creature.water) return false;
    if (status === 'seite' && creature.status !== 'seite') return false;
    if (status === 'idee' && creature.status !== 'idee') return false;
    if (status === 'vorschlag' && creature.status !== 'vorschlag') return false;
    if (status === 'geparkt' && creature.status !== 'geparkt' && creature.status !== 'ausgelassen') return false;
    if (onlyOpen && !creature.open.length && !creature.checks.some(check => check.state !== 'ja') && creature.hasPage) return false;
    return true;
  });
  const progress = (creature: RCreature) => creature.checks.reduce((sum, check) => sum + (check.state === 'ja' ? 1 : check.state === 'teils' ? 0.5 : 0), 0) / Math.max(1, creature.checks.length);
  const firstEco = (creature: RCreature) => Math.min(...creature.ecosystems.map(entry => ecoOrder.get(entry.id) ?? 99), 99);
  filtered.sort((a, b) => sort === 'name' ? a.name.localeCompare(b.name, 'de')
    : sort === 'stand' ? progress(a) - progress(b) || b.open.length - a.open.length
      : firstEco(a) - firstEco(b) || a.name.localeCompare(b.name, 'de'));
  const mentioned = planner.data.creatures.filter(creature => creature.status === 'erwähnt');
  const chip = <T extends string>(value: T, current: T, set: (value: T) => void, label: string) => <button key={value} type="button" className={current === value ? 'active' : ''} aria-pressed={current === value} onClick={() => set(value)}>{label}</button>;

  return <div className="rs-creatures">
    <div className="rs-filters">
      <input type="search" placeholder="Suchen: Name, Vorbild, Rolle…" value={query} onChange={event => setQuery(event.target.value)} aria-label="Kreaturen suchen" />
      <div className="rs-chips" role="group" aria-label="Ökosystem">
        {chip('alle', eco, setEco, 'Alle Ökosysteme')}
        {planner.data.ecosystems.map(entry => <button key={entry.id} type="button" className={eco === entry.id ? 'active' : ''} style={{ ['--eco' as string]: entry.color }} onClick={() => setEco(entry.id)}><i className="rs-dot" />{entry.name}</button>)}
      </div>
      <div className="rs-filter-row">
        <div className="rs-chips" role="group" aria-label="Art">
          {chip<Kind>('alle', kind, setKind, 'Alle')}{chip<Kind>('jaeger', kind, setKind, 'Jäger')}{chip<Kind>('pflanzen', kind, setKind, 'Pflanzenfresser')}{chip<Kind>('alles', kind, setKind, 'Allesfresser')}{chip<Kind>('flieger', kind, setKind, 'Flieger')}{chip<Kind>('wasser', kind, setKind, 'Wasser')}
        </div>
        <div className="rs-chips" role="group" aria-label="Stand">
          {chip<StatusFilter>('alle', status, setStatus, 'Jeder Stand')}{chip<StatusFilter>('seite', status, setStatus, 'Mit Seite')}{chip<StatusFilter>('idee', status, setStatus, 'Nur Idee')}{chip<StatusFilter>('vorschlag', status, setStatus, 'Vorschlag')}{chip<StatusFilter>('geparkt', status, setStatus, 'Geparkt')}
        </div>
        <label className="rs-toggle"><input type="checkbox" checked={onlyOpen} onChange={event => setOnlyOpen(event.target.checked)} /><span>Nur mit offenen Punkten</span></label>
        <label className="rs-sort">Sortieren <select value={sort} onChange={event => setSort(event.target.value as 'name' | 'oeko' | 'stand')}><option value="oeko">nach Ökosystem</option><option value="name">nach Name</option><option value="stand">am wenigsten fertig zuerst</option></select></label>
      </div>
      <p className="rs-count">{filtered.length} von {creatures.length} Kreaturen · Punkte = Ökosystem, Lebt wie, Werte, Lebensweise, Beute bzw. Feinde</p>
    </div>
    <div className="rs-card-grid">
      {filtered.map(creature => {
        const hunts = relations.filter(relation => relation.kind === 'jagt' && relation.from === creature.id && !relation.to.startsWith('food:'));
        const huntedBy = [...new Set(relations.filter(relation => (relation.kind === 'jagt' || relation.kind === 'gefahr') && relation.to === creature.id).map(relation => relation.from))];
        const analogOpen = !creature.analog || /^offen/.test(creature.analog);
        return <a key={creature.id} href={`#/realism/kreaturen/${creature.id}`} className={`rs-card rs-card-${creature.status === 'erwähnt' ? 'erwaehnt' : creature.status} ${creature.diet || ''}`}>
          <div className="rs-card-top"><StatusBadge status={creature.status} /><Checks creature={creature} /></div>
          <h3>{creature.name}</h3>
          <p className={`rs-card-analog ${analogOpen ? 'open' : ''}`}>{analogOpen ? `Vorbild offen${creature.analog.replace(/^offen[,.]?\s*/, '') ? ` · ${creature.analog.replace(/^offen[,.]?\s*/, '')}` : ''}` : `lebt wie ${creature.analog}`}</p>
          <p className="rs-card-role">{[creature.role || (creature.diet ? dietLabels[creature.diet] : ''), creature.cw ? `CW ${creature.cw}` : ''].filter(Boolean).join(' · ')}</p>
          <div className="rs-card-ecos">
            {creature.ecosystems.length ? creature.ecosystems.map(entry => <EcoChip key={entry.id} planner={planner} id={entry.id} tiers={entry.tiers} proposed={entry.proposed} tentative={entry.tentative} />)
              : <span className="rs-muted">{creature.ecosText || 'kein Ökosystem'}</span>}
          </div>
          {hunts.length > 0 && <p className="rs-card-rel"><b>Jagt</b>{hunts.map(relation => `${relation.primary ? '★' : ''}${planner.name(relation.to)}`).join(', ')}</p>}
          {huntedBy.length > 0 && <p className="rs-card-rel"><b>Feinde</b>{huntedBy.map(id => planner.name(id)).join(', ')}</p>}
          {!creature.hasPage && <p className="rs-card-idea">{creature.parkedNote || creature.ideas[0]?.text || creature.mentions[0]?.text}</p>}
          {creature.open.length > 0 && <p className="rs-card-open">{creature.open.length} offene{creature.open.length === 1 ? 'r' : ''} Punkt{creature.open.length === 1 ? '' : 'e'}</p>}
        </a>;
      })}
    </div>
    {(planner.data.unplaced.length > 0 || mentioned.length > 0) && <div className="rs-panel rs-unplaced">
      <h3>Noch ohne Idee <small>Arten aus Path of Titans, die in den Dateien nirgends verplant sind</small></h3>
      <div className="rs-unplaced-list">
        {planner.data.unplaced.map(name => <span key={name} className="rs-pill">{name}</span>)}
        {mentioned.map(creature => <a key={creature.id} className="rs-pill mentioned" href={`#/realism/kreaturen/${creature.id}`} title={creature.mentions.map(item => `${item.label}: ${item.text}`).join('\n')}>{creature.name} <small>nur erwähnt</small></a>)}
      </div>
    </div>}
  </div>;
}

function CreatureDetail({ planner, id, season }: { planner: Planner; id: string; season: Season }) {
  const creature = planner.creature.get(id);
  if (!creature) return <div className="rs-panel"><p>Diese Kreatur gibt es in den Dateien nicht. <a href="#/realism/kreaturen">Zurück zur Übersicht</a></p></div>;
  const list = planner.data.creatures.filter(entry => entry.status !== 'erwähnt');
  const index = list.findIndex(entry => entry.id === id);
  const previous = index >= 0 ? list[(index - 1 + list.length) % list.length] : null;
  const next = index >= 0 ? list[(index + 1) % list.length] : null;
  const relations = planner.data.relations;
  const hunts = relations.filter(relation => relation.kind === 'jagt' && relation.from === id);
  const huntedBy = relations.filter(relation => relation.kind === 'jagt' && relation.to === id);
  const danger = relations.filter(relation => relation.kind === 'gefahr' && relation.to === id && !huntedBy.some(other => other.from === relation.from));
  const dangerTo = relations.filter(relation => relation.kind === 'gefahr' && relation.from === id);
  const rivals = relations.filter(relation => (relation.kind === 'rivale' || relation.kind === 'konkurrent') && (relation.from === id || relation.to === id));
  // Where the creature finds its prey in the chosen season.
  const ecoStates = creature.ecosystems.map(entry => ({ entry, eco: planner.ecosystem.get(entry.id)!, state: analyse(planner, planner.ecosystem.get(entry.id)!, season, false) })).filter(item => item.eco);
  const ecoNames = (ids: string[]) => ids.map(eco => planner.ecosystem.get(eco)?.name || eco).join(', ');
  const sameEcos = (a: string[] = [], b: string[] = []) => [...a].sort().join() === [...b].sort().join();
  const rel = (relation: RRelation, other: string) => <li key={`${relation.kind}-${other}`}>
    {relation.primary && <span className="rs-star" title="Lieblingsbeute">★</span>}<CreatureLink planner={planner} id={other} />
    {relation.stage && <small> {stageLabels[relation.stage]}</small>}{relation.proposed && <small className="rs-tag">Vorschlag</small>}
    {relation.onlyIn && <small> nur {ecoNames(relation.onlyIn)}</small>}
    {relation.primary && relation.primaryIn && !sameEcos(relation.primaryIn, relation.onlyIn) && <small> am liebsten in {ecoNames(relation.primaryIn)}</small>}
    <small className="rs-muted"> {relation.sources.join(' + ')}</small>
  </li>;

  return <article className="rs-detail">
    <nav className="rs-detail-nav">
      <a href="#/realism/kreaturen">← Alle Kreaturen</a>
      {previous && next && <span><a href={`#/realism/kreaturen/${previous.id}`}>‹ {previous.name}</a><a href={`#/realism/kreaturen/${next.id}`}>{next.name} ›</a></span>}
    </nav>
    <header className="rs-detail-head">
      <div>
        <div className="rs-detail-badges"><StatusBadge status={creature.status} />{creature.diet && <span className="rs-tag">{dietLabels[creature.diet]}</span>}{creature.flyer && <span className="rs-tag">Flieger</span>}{creature.water && <span className="rs-tag">Wasser</span>}</div>
        <h2>{creature.name}</h2>
        <p className="rs-detail-role">{[creature.role, creature.analog && `lebt wie ${creature.analog}`, creature.cw && `CW ${creature.cw} (Nahrungskette)`].filter(Boolean).join(' · ')}</p>
        <div className="rs-card-ecos">{creature.ecosystems.map(entry => <EcoChip key={entry.id} planner={planner} id={entry.id} tiers={entry.tiers} proposed={entry.proposed} tentative={entry.tentative} />)}
          {!creature.ecosystems.length && <span className="rs-muted">{creature.ecosText || 'Noch keinem Ökosystem zugeordnet'}</span>}</div>
      </div>
      {creature.checks.length > 0 && <ul className="rs-checklist">{creature.checks.map(check => <li key={check.id} className={`rs-check-${check.state}`}><span className={`rs-check rs-check-${check.state}`} />{check.label}<small>{check.state === 'ja' ? 'steht' : check.state === 'teils' ? 'teilweise' : 'offen'}</small></li>)}</ul>}
    </header>

    {(creature.parked || creature.parkedNote) && <div className="rs-note-box">{creature.parked || creature.parkedNote}</div>}

    <div className="rs-detail-grid">
      <div className="rs-detail-main">
        {!creature.hasPage && <div className="rs-panel">
          <h3>Was es schon gibt</h3>
          <p className="rs-muted">Noch keine eigene Seite unter kreaturen/. Das steht bisher in den Dateien:</p>
          <ul className="rs-mentions">
            {creature.ideas.map((idea, ideaIndex) => <li key={`i${ideaIndex}`}><b>{idea.source}</b>{idea.text}</li>)}
            {creature.mentions.map((mention, mentionIndex) => <li key={mentionIndex}><b>{mention.label}</b>{mention.text}</li>)}
          </ul>
        </div>}
        {creature.intro.length > 0 && <div className="rs-panel rs-prose"><Blocks blocks={creature.intro} planner={planner} /></div>}
        {creature.sections.map(section => <section key={section.title} className="rs-panel rs-prose"><h3>{section.title}</h3><Blocks blocks={section.blocks} planner={planner} /></section>)}
      </div>
      <aside className="rs-detail-side">
        {creature.open.length > 0 && <div className="rs-panel"><h3>Offene Punkte <small>{creature.open.length}</small></h3>
          <ul className="rs-open">{creature.open.map((point, pointIndex) => <li key={pointIndex} className={`rs-open-${point.kind}`}><b>{point.where}</b>{point.text}</li>)}</ul></div>}
        <div className="rs-panel"><h3>Nahrungskette</h3>
          <h4>Jagt</h4>{hunts.length ? <ul className="rs-rel-list">{hunts.map(relation => rel(relation, relation.to))}</ul> : <p className="rs-muted">{creature.diet === 'carnivore' ? 'Beute noch nicht festgelegt.' : '–'}</p>}
          <h4>Gejagt von</h4>{huntedBy.length ? <ul className="rs-rel-list">{huntedBy.map(relation => rel(relation, relation.from))}</ul> : <p className="rs-muted">{creature.diet === 'herbivore' ? 'Noch kein Jäger nennt ihn als Beute.' : '–'}</p>}
          {danger.length > 0 && <><h4>Gefahr durch</h4><ul className="rs-rel-list">{danger.map(relation => rel(relation, relation.from))}</ul></>}
          {dangerTo.length > 0 && <><h4>Gefahr für</h4><ul className="rs-rel-list">{dangerTo.map(relation => rel(relation, relation.to))}</ul></>}
          {rivals.length > 0 && <><h4>Rivalen & Konkurrenten</h4><ul className="rs-rel-list">{rivals.map(relation => rel(relation, relation.from === id ? relation.to : relation.from))}</ul></>}
        </div>
        {ecoStates.length > 0 && <div className="rs-panel"><h3>In seinen Ökosystemen <small>{SEASONS.find(entry => entry.id === season)?.label}</small></h3>
          {ecoStates.map(({ entry, eco, state }) => {
            const hunter = state.hunters.find(item => item.id === id);
            const how = state.here.get(id) as How | undefined;
            return <div key={eco.id} className="rs-eco-state" style={{ ['--eco' as string]: eco.color }}>
              <a href={`#/realism/oekosysteme/${eco.id}`}><i />{eco.name}</a>
              <span>{how ? howLabels[how] : 'in dieser Zeit nicht hier'}{entry.proposed && ' · Vorschlag'}</span>
              {hunter && <span className={levelClass(hunter.level)}>{levelLabels[hunter.level]}</span>}
              {hunter && hunter.prey.length > 0 && <small>{hunter.prey.map(prey => `${prey.primary ? '★' : ''}${planner.name(prey.id)}`).join(', ')}</small>}
            </div>;
          })}
        </div>}
        {creature.hasPage && creature.mentions.length > 0 && <details className="rs-panel rs-details"><summary>Erwähnt in {creature.mentions.length} Stellen</summary>
          <ul className="rs-mentions">{creature.mentions.map((mention, mentionIndex) => <li key={mentionIndex}><b>{mention.label}</b>{mention.text}</li>)}</ul></details>}
      </aside>
    </div>
  </article>;
}

// ---------------------------------------------------------------------------------------------
// Matrix: who hunts whom.

function MatrixView({ planner, season, withProposals }: { planner: Planner; season: Season; withProposals: boolean }) {
  const [scope, setScope] = useState('alle');
  const [hover, setHover] = useState<{ row: string | null; col: string | null }>({ row: null, col: null });
  const ecos = scope === 'alle' ? planner.data.ecosystems : planner.data.ecosystems.filter(eco => eco.id === scope);
  const states = ecos.map(eco => ({ eco, state: analyse(planner, eco, season, withProposals) }));
  const presentIds = new Set(states.flatMap(({ state }) => [...state.here.keys()]));
  const inScope = (id: string) => id.startsWith('food:') || presentIds.has(id);
  const relations = (scope === 'alle' ? planner.data.relations : relationsIn(planner, scope)).filter(relation => (relation.kind === 'jagt' || relation.kind === 'gefahr') && inScope(relation.from) && inScope(relation.to));
  const hunterIds = [...new Set(relations.filter(relation => relation.kind === 'jagt').map(relation => relation.from))];
  const ecoIndex = (id: string) => Math.min(...planner.data.ecosystems.map((eco, index) => (eco.members.some(member => member.id === id && !member.tiers.every(tier => tier === 'passing')) ? index : 99)));
  const apexFirst = (id: string) => planner.creature.get(id)?.apex ? 0 : 1;
  hunterIds.sort((a, b) => ecoIndex(a) - ecoIndex(b) || apexFirst(a) - apexFirst(b) || planner.name(a).localeCompare(planner.name(b), 'de'));
  const preyIds = [...new Set(relations.map(relation => relation.to))].filter(id => !id.startsWith('food:'));
  preyIds.sort((a, b) => ecoIndex(a) - ecoIndex(b) || planner.name(a).localeCompare(planner.name(b), 'de'));
  const foodIds = [...new Set(relations.map(relation => relation.to))].filter(id => id.startsWith('food:'));
  const columns = [...preyIds, ...foodIds];
  const cell = (from: string, to: string) => {
    const hunt = relations.find(relation => relation.kind === 'jagt' && relation.from === from && relation.to === to);
    const danger = relations.find(relation => relation.kind === 'gefahr' && relation.from === from && relation.to === to);
    return { hunt, danger };
  };
  const ecoColor = (id: string) => planner.data.ecosystems[ecoIndex(id)]?.color || '#5d6b60';

  return <div className="rs-matrix-view">
    <div className="rs-chips" role="group" aria-label="Ökosystem">
      <button type="button" className={scope === 'alle' ? 'active' : ''} onClick={() => setScope('alle')}>Alle Ökosysteme</button>
      {planner.data.ecosystems.map(eco => <button key={eco.id} type="button" className={scope === eco.id ? 'active' : ''} style={{ ['--eco' as string]: eco.color }} onClick={() => setScope(eco.id)}><i className="rs-dot" />{eco.name}</button>)}
    </div>
    <p className="rs-count">Zeilen = Jäger, Spalten = Beute. ★ Lieblingsbeute · ● jagt auch · ⚠ nur als Gefahr genannt · J = Jungtiere, E = Eier, S = Subadulte, G = Geschwächte. Gezeigt wird, wer in dieser Zeit im Ausschnitt ist.</p>
    {hunterIds.length === 0 ? <p className="rs-empty">Hier ist keine Jagdbeziehung eingetragen.</p> : <div className="rs-matrix-wrap">
      <table className="rs-matrix" onMouseLeave={() => setHover({ row: null, col: null })}>
        <thead><tr>
          <th className="rs-matrix-corner">Jäger ↓ · Beute →</th>
          {columns.map(col => <th key={col} className={`rs-matrix-col ${hover.col === col ? 'hl' : ''} ${col.startsWith('food:') ? 'food' : ''}`} style={{ ['--eco' as string]: col.startsWith('food:') ? '#a89a6a' : ecoColor(col) }} onMouseEnter={() => setHover({ row: null, col })}>
            <span>{col.startsWith('food:') ? planner.name(col) : <a href={`#/realism/kreaturen/${col}`}>{planner.name(col)}</a>}</span>
          </th>)}
          <th className="rs-matrix-sum">Beute&shy;arten</th>
        </tr></thead>
        <tbody>
          {hunterIds.map(row => {
            const count = columns.filter(col => cell(row, col).hunt).length;
            return <tr key={row} className={hover.row === row ? 'hl' : ''}>
              <th className="rs-matrix-row" style={{ ['--eco' as string]: ecoColor(row) }} onMouseEnter={() => setHover({ row, col: null })}><a href={`#/realism/kreaturen/${row}`}>{planner.name(row)}</a></th>
              {columns.map(col => {
                const { hunt, danger } = cell(row, col);
                const mark = hunt ? (hunt.primary ? '★' : '●') : danger ? '⚠' : '';
                const stage = hunt?.stage ? { jung: 'J', eier: 'E', subadult: 'S', 'geschwächt': 'G' }[hunt.stage] : '';
                return <td key={col} className={`${hunt ? (hunt.primary ? 'primary' : 'hunt') : danger ? 'danger' : ''} ${hover.col === col || hover.row === row ? 'hl' : ''}`} onMouseEnter={() => setHover({ row, col })}
                  title={hunt || danger ? `${planner.name(row)} → ${planner.name(col)}${hunt?.primary ? ' (Lieblingsbeute)' : ''}${hunt?.stage ? `, ${stageLabels[hunt.stage]}` : ''}${!hunt && danger ? ' (Gefahr)' : ''}` : undefined}>
                  {mark}{stage && <sub>{stage}</sub>}
                </td>;
              })}
              <td className="rs-matrix-sum">{count}</td>
            </tr>;
          })}
        </tbody>
        <tfoot><tr>
          <th className="rs-matrix-row">Jäger pro Beute</th>
          {columns.map(col => { const count = hunterIds.filter(row => cell(row, col).hunt).length; return <td key={col} className={`rs-matrix-sum ${count >= 3 ? 'hot' : ''}`}>{count}</td>; })}
          <td />
        </tr></tfoot>
      </table>
    </div>}
  </div>;
}

// ---------------------------------------------------------------------------------------------
// Gaps: every ecosystem through the year, then the profiles.

function GapsView({ planner, withProposals }: { planner: Planner; withProposals: boolean }) {
  const ecos = planner.data.ecosystems;
  const year = useMemo(() => ecos.map(eco => ({ eco, seasons: YEAR.map(season => analyse(planner, eco, season, withProposals)) })), [planner, ecos, withProposals]);
  const pages = planner.data.creatures.filter(creature => creature.hasPage && creature.status !== 'geparkt');
  const missing = (checkId: string) => pages.filter(creature => creature.checks.find(check => check.id === checkId)?.state !== 'ja');
  const groupOpen = pages.filter(creature => creature.open.some(point => /(Gruppe|Rudel|Herde|Clan|Familie|Zirkel|Rotte).*offen|groß.*offen/.test(point.text) || (/offen/.test(point.text) && /(Herde|Rudel|Gruppe|Clan|Familie)/.test(point.where + point.text))));
  const ideasWithoutPage = planner.data.creatures.filter(creature => !creature.hasPage && (creature.status === 'idee' || creature.status === 'vorschlag'));

  return <div className="rs-gaps-view">
    <div className="rs-panel">
      <h3>Beute je Jahreszeit <small>pro Jäger und Ökosystem</small></h3>
      <p className="rs-muted">Grün = Beute lebt fest hier, Gelb = nur Durchzügler, Eier oder Ersatzfutter, Rot = nichts, Grau = Beute nicht festgelegt.</p>
      <div className="rs-year-grid">
        {year.map(({ eco, seasons }) => {
          const hunters = [...new Set(seasons.flatMap(state => state.hunters.map(hunter => hunter.id)))];
          const gaps = new Map<string, Gap>();
          seasons.forEach(state => state.gaps.forEach(gap => { if (!gaps.has(gap.title)) gaps.set(gap.title, gap); }));
          const red = [...gaps.values()].filter(gap => gap.level === 'rot').length;
          const yellow = [...gaps.values()].filter(gap => gap.level === 'gelb').length;
          return <div key={eco.id} className="rs-year-card" style={{ ['--eco' as string]: eco.color }}>
            <a className="rs-year-head" href={`#/realism/oekosysteme/${eco.id}`}><i /><strong>{eco.name}</strong>
              <span>{red > 0 && <b className="red">● {red}</b>}{yellow > 0 && <b className="yellow">▲ {yellow}</b>}{red + yellow === 0 && <b className="green">✓</b>}</span></a>
            {hunters.length ? <table className="rs-year-table"><thead><tr><th />{YEAR.map(season => <th key={season}>{SEASONS.find(entry => entry.id === season)?.short}</th>)}</tr></thead>
              <tbody>{hunters.map(id => <tr key={id}><th><CreatureLink planner={planner} id={id} /></th>{seasons.map((state, index) => {
                const hunter = state.hunters.find(entry => entry.id === id);
                return <td key={index}>{hunter ? <span className={`rs-cell rs-cell-${hunter.level}`} title={`${levelLabels[hunter.level]}: ${hunter.prey.map(prey => planner.name(prey.id)).join(', ') || '–'}`} /> : <span className="rs-cell rs-cell-weg" title="nicht hier" />}</td>;
              })}</tr>)}</tbody></table> : <p className="rs-muted">Noch kein Jäger eingetragen.</p>}
            <GapList gaps={[...gaps.values()].filter(gap => gap.level !== 'info')} planner={planner} />
          </div>;
        })}
      </div>
    </div>

    <div className="rs-panel">
      <h3>Notizen aus der Nahrungskette</h3>
      {planner.data.foodChain.gaps.map((gap, index) => <p key={index} className="rs-note-line"><Inline text={gap.text} planner={planner} /></p>)}
    </div>

    <div className="rs-panel">
      <h3>Profil-Lücken <small>{pages.length} Kreaturen mit Seite</small></h3>
      <div className="rs-profile-gaps">
        <ProfileGap title="Vorbild (Lebt wie) offen oder nur Vorschlag" items={missing('analog')} />
        <ProfileGap title="Werte offen oder teilweise" items={missing('werte')} />
        <ProfileGap title="Beute bzw. Feinde fehlen" items={missing('kette')} />
        <ProfileGap title="Ökosystem nur Vorschlag" items={missing('oeko')} />
        <ProfileGap title="Gruppengröße offen" items={groupOpen} />
        <ProfileGap title="Idee ohne eigene Seite" items={ideasWithoutPage} />
      </div>
    </div>
  </div>;
}

function ProfileGap({ title, items }: { title: string; items: RCreature[] }) {
  return <div className="rs-profile-gap">
    <h4>{title} <small>{items.length}</small></h4>
    {items.length ? <div className="rs-pill-list">{items.map(creature => <a key={creature.id} className="rs-pill" href={`#/realism/kreaturen/${creature.id}`}>{creature.name}</a>)}</div> : <p className="rs-muted">Alles da.</p>}
  </div>;
}
