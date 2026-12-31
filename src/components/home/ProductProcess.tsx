import type { ReactNode } from 'react'
import ProductCtas from '@/components/home/ProductCtas'
import useAutoplay from '@/hooks/useAutoplay'
import useReveal from '@/hooks/useReveal'

const DOCS = ['10-Q', 'Q3 call', '10-K', 'Expert call', 'Release', 'Broker note', '8-K', 'Q2 call']

function DocWall() {
  return (
    <div className="pcs-wall">
      {[0, 1, 2, 3, 4, 5].map((col) => (
        <div key={col}>
          {[0, 1, 2, 3].map((row) => (
            <div className="pcs-doc" key={row}>
              <b>{DOCS[(col * 3 + row) % DOCS.length]}</b>
              <i />
              <i />
              <i />
              <i />
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

const ROWS = [
  ['Revenue', '1,102', '1,196', '1,284'],
  ['Growth', '6.1%', '7.8%', '9.4%'],
  ['Gross margin', '41.2%', '41.9%', '42.6%'],
  ['EBITDA', '214', '239', '268'],
  ['EBITDA margin', '19.4%', '20.0%', '20.9%'],
]

const STAGES: { title: string; body: string; visual: ReactNode }[] = [
  {
    title: 'Ask anything',
    body: 'Start with filings, transcripts and your own documents, all in one place',
    visual: (
      <>
        <DocWall />
        <div className="pcs-prompt">
          <p>What changed in Northwind’s guidance, and how does it compare with our model?</p>
          <span>
            <i>Filings</i>
            <i>Transcripts</i>
            <i>Dataroom</i>
            <b>
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path
                  d="M8 13V3M3.5 7.5 8 3l4.5 4.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </b>
          </span>
        </div>
      </>
    ),
  },
  {
    title: 'Get finished work',
    body: 'Models, comps and memos built in your templates, in Excel or on the web',
    visual: (
      <div className="pcs-sheet">
        <div className="pcs-sheet-head">
          <b>Northwind Q3 update</b>
          <span>Your house format</span>
        </div>
        <table>
          <thead>
            <tr>
              <th>$ million</th>
              <th>Q1</th>
              <th>Q2</th>
              <th>Q3</th>
            </tr>
          </thead>
          <tbody>
            {ROWS.map(([name, ...cells]) => (
              <tr key={name}>
                <th>{name}</th>
                {cells.map((c) => (
                  <td key={c}>{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    ),
  },
  {
    title: 'Check every source',
    body: 'Each number and claim links to the exact line it came from',
    visual: (
      <div className="pcs-audit">
        <div className="pcs-note">
          <small>Your note</small>
          <p>
            Revenue grew 9.4% to <mark>$1,284m</mark> <sup>1</sup>
          </p>
          <p>
            Gross margin reached 42.6% <sup>2</sup>
          </p>
        </div>
        <span className="pcs-link" />
        <div className="pcs-source">
          <small>Northwind 10-Q, page 4</small>
          <i />
          <i />
          <p>
            <mark>Total revenue was $1,284 million, up 9.4% from a year earlier</mark>
          </p>
          <i />
          <i />
          <i />
        </div>
      </div>
    ),
  },
  {
    title: 'Make it repeatable',
    body: 'Save a routine as a skill, then run it across every name you cover',
    visual: (
      <div className="pcs-skills">
        {['Comps refresh', 'IC memo', 'Earnings update'].map((name, i) => (
          <div key={name}>
            <span>
              <b>{name}</b>
              {i === 2 && <small>Your template, your sources, your steps</small>}
            </span>
            {i === 2 && <em>Run</em>}
          </div>
        ))}
      </div>
    ),
  },
]

/* process: one wide picture under a centred headline, the stages in a row beneath it */
export default function ProductProcess({ id }: { id: string }) {
  const frameRef = useReveal<HTMLDivElement>({ threshold: 0.08 })
  const { ref, step, pick } = useAutoplay<HTMLDivElement>(STAGES.length, 7500)
  return (
    <section className="x4e-sec" id={id}>
      <div className="wrap">
        <div className="x4e-frame pcs" ref={frameRef}>
          <div className="pcs-head x4e-reveal">
            <h2>
              One agent for your whole <span className="ttl-hl">research workflow</span>
            </h2>
            <p>The same agent, sources and templates, whether you work in Excel or on the web</p>
            <div className="prd-ctas">
              <ProductCtas />
            </div>
          </div>
          <div ref={ref}>
            <div className="x4e-stage fiag-stage pcs-stage" aria-hidden="true">
              <div className="pcs-scene" key={step}>
                {STAGES[step].visual}
              </div>
              <span className="pcs-example">Example</span>
            </div>
            <ol className="pcs-tabs">
              {STAGES.map((s, i) => (
                <li key={s.title}>
                  <button type="button" aria-pressed={i === step} onClick={() => pick(i)}>
                    <b>{s.title}</b>
                    <span>{s.body}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </div>
    </section>
  )
}
