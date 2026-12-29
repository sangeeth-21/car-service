import { ArrowLeft, Check, Minus, TriangleAlert } from 'lucide-react'
import { useState } from 'react'
import { SOURCES, VENTO, type Block } from '../data/vento'

const FIT = {
  yes: { label: 'Standard', mark: <Check /> },
  no: { label: 'Not fitted', mark: <Minus /> },
  option: { label: 'Optional', mark: 'Option' },
}

function BlockCard({ block, from }: { block: Block; from?: string }) {
  return (
    <section className="card block">
      <h2>{block.title}</h2>
      {from && <p className="from">{from}</p>}
      {block.rows && <dl className="facts">{block.rows.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>}
      {block.trims && (
        <table className="trims">
          <thead><tr><th scope="col">Item</th><th scope="col">Trendline</th><th scope="col">Comfortline</th><th scope="col">Highline</th></tr></thead>
          <tbody>
            {block.trims.map(([item, ...fits]) => (
              <tr key={item}>
                <th scope="row">{item}</th>
                {fits.map((fit, i) => <td key={i} data-fit={fit}><span aria-hidden="true">{FIT[fit].mark}</span><span className="sr-only">{FIT[fit].label}</span></td>)}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {block.steps && <ol>{block.steps.map((s) => <li key={s}>{s}</li>)}</ol>}
      {block.points && <ul>{block.points.map((p) => <li key={p}>{p}</li>)}</ul>}
      {block.warn && <p className="warn"><TriangleAlert aria-label="Warning" />{block.warn}</p>}
      <p className="sources">
        {block.sources.length > 1 ? 'Sources: ' : 'Source: '}
        {block.sources.map((id, i) => <span key={id}>{i > 0 && ', '}<a href={SOURCES[id].url} target="_blank" rel="noreferrer">{SOURCES[id].label}</a></span>)}
      </p>
    </section>
  )
}

const textOf = (b: Block) => [b.title, ...(b.rows ?? []).flat(), ...(b.steps ?? []), ...(b.points ?? []), ...(b.trims ?? []).map((t) => t[0]), b.warn ?? ''].join(' ').toLowerCase()

export function Manual({ sectionId }: { sectionId?: string }) {
  const [query, setQuery] = useState('')
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  const section = VENTO.find((s) => s.id === sectionId) ?? VENTO[0]
  const found = words.length
    ? VENTO.flatMap((s) => s.blocks.filter((b) => words.every((w) => textOf(b).includes(w))).map((block) => ({ block, from: s.label })))
    : section.blocks.map((block) => ({ block, from: undefined }))

  return (
    <>
      <a className="back" href="#cars"><ArrowLeft />Cars</a>
      <header className="page-head">
        <div><p>Manual for India, 2010 to 2014</p><h1>Volkswagen Vento 1.6 TDI</h1></div>
        <input type="search" className="manual-search" aria-label="Search the manual" placeholder="Search the manual" value={query} onChange={(e) => setQuery(e.target.value)} />
      </header>
      <nav className="tabs sections" aria-label="Manual sections">
        {VENTO.map((s) => (
          <a key={s.id} href={`#cars/vento-1-6-tdi/${s.id}`} aria-current={!words.length && s === section ? 'page' : undefined} onClick={() => setQuery('')}>{s.label}</a>
        ))}
      </nav>
      <p className="sr-only" role="status">{words.length ? `${found.length} results` : ''}</p>
      {found.length ? (
        <div className="blocks">{found.map(({ block, from }) => <BlockCard key={`${from}${block.title}`} block={block} from={from} />)}</div>
      ) : (
        <div className="card empty"><p>Nothing in the manual matches “{query}”.</p><button type="button" className="outline" onClick={() => setQuery('')}>Clear search</button></div>
      )}
      <p className="note">An independent summary, not an official Volkswagen document. The “owner’s manual” source covers the Polo 6R, which shares this engine and most parts with the Vento. Your car’s own handbook and service booklet come first.</p>
    </>
  )
}
