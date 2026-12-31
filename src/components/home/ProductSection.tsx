import { Fragment, useState } from 'react'
import ExcelMark from '@/components/visuals/ExcelMark'
import { ADDIN_URL, APP_HREF } from '@/components/layout/AskParts'
import useAutoplay from '@/hooks/useAutoplay'
import useReveal from '@/hooks/useReveal'

const DWELL = 7000

const STEPS = [
  {
    title: 'Bring your context',
    body: 'Start with global coverage. Add your own documents, templates and tools',
  },
  {
    title: 'Run your research',
    body: 'Ask in plain words. The agent plans the work and builds the output',
  },
  {
    title: 'Check every source',
    body: 'Every output links to the exact line it came from',
  },
]

const Check = () => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d="m3.5 8.4 3 3 6-6.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const ASK = 'Write the Q3 earnings update for Northwind, in our house format'

const CONTEXT = [
  ['Global coverage', 'Filings, transcripts, investor materials'],
  ['Your documents', 'Broker notes, expert calls, internal research'],
  ['Your templates', 'Models, comps and memos in your format'],
  ['Your tools', 'Snowflake, Microsoft 365 and other MCP connectors'],
]

function ContextPane() {
  return (
    <>
      <div className="pst-left">
        <h4>What FinSynth can use</h4>
        <ul className="pst-ctx">
          {CONTEXT.map(([name, sub]) => (
            <li key={name}>
              <span>
                <b>{name}</b>
                {sub}
              </span>
              <Check />
            </li>
          ))}
        </ul>
      </div>
      <div className="pst-right pst-ask">
        <h4>What are you working on?</h4>
        <div className="pst-box">
          <p>{ASK}</p>
          <span>
            <i>Expert calls</i>
            <i>Earnings note</i>
          </span>
        </div>
      </div>
    </>
  )
}

const DONE = [
  'Read the Q3 filing, release and call',
  'Compared results with consensus',
  'Checked guidance against last quarter',
  'Wrote the note in your format',
]

function RunPane() {
  return (
    <>
      <div className="pst-left">
        <p className="pst-bubble">{ASK}</p>
        <ul className="pst-done">
          {DONE.map((d, i) => (
            <li key={d} style={{ animationDelay: `${0.3 + i * 0.6}s` }}>
              <Check />
              {d}
            </li>
          ))}
        </ul>
      </div>
      <div className="pst-right">
        <div className="pst-page">
          <small>Your firm / Earnings note</small>
          <h4>Northwind Q3: ahead of consensus, guidance raised</h4>
          <i />
          <i />
          <i />
          <small className="pst-chart-label">Revenue by quarter</small>
          <div className="pst-bars">
            {[52, 58, 67, 76, 88].map((h) => (
              <b key={h} style={{ height: `${h}%` }} />
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

const CITES = [
  {
    text: '$1,284 million',
    source: 'Form 10-Q',
    before: 'Results of operations for the three months ended September 30',
    line: 'Total revenue was $1,284 million, compared with $1,174 million a year earlier',
  },
  {
    text: '9% to 10%',
    source: 'Earnings release',
    before: 'Outlook for the full year',
    line: 'We now expect full-year revenue growth of 9% to 10%, up from 7% to 8%',
  },
  {
    text: 'still expanding',
    source: 'Earnings call',
    before: 'Chief Financial Officer, prepared remarks',
    line: 'Gross margin is still expanding, and we see that continuing into next year',
  },
]
const PROSE = [
  'Northwind reported Q3 revenue of ',
  ', ahead of consensus. Management raised full-year growth guidance to ',
  ' and said gross margin is ',
]

function ReviewPane({ onUse }: { onUse: () => void }) {
  const [at, setAt] = useState(0)
  const cite = CITES[at]
  const go = (i: number) => {
    onUse()
    setAt((i + CITES.length) % CITES.length)
  }
  return (
    <>
      <div className="pst-left">
        <h4>Northwind Q3 update</h4>
        <p className="pst-prose">
          {PROSE.map((t, i) => (
            <Fragment key={t}>
              {t}
              <button type="button" aria-pressed={i === at} onClick={() => go(i)}>
                {CITES[i].text}
              </button>
            </Fragment>
          ))}
        </p>
        <p className="pst-hint">Select a highlighted output to see its source</p>
      </div>
      <div className="pst-right">
        <div className="pst-src-head">
          <b>{cite.source}</b>
          <span>
            {at + 1} of {CITES.length}
          </span>
          <button type="button" aria-label="Previous source" onClick={() => go(at - 1)}>
            ‹
          </button>
          <button type="button" aria-label="Next source" onClick={() => go(at + 1)}>
            ›
          </button>
        </div>
        <div className="pst-page" aria-live="polite">
          <small>{cite.before}</small>
          <i />
          <i />
          <mark key={at}>{cite.line}</mark>
          <i />
          <i />
          <i />
        </div>
      </div>
    </>
  )
}

/** Three steps across the top, one window underneath that changes with them. */
export default function ProductSection({ id = 'product' }: { id?: string }) {
  const frameRef = useReveal<HTMLDivElement>({ threshold: 0.08 })
  const { ref, step, pick, stop, playing } = useAutoplay<HTMLDivElement>(STEPS.length, DWELL)
  return (
    <section className="x4e-sec" id={id}>
      <div className="wrap">
        <div className="x4e-frame pst" ref={frameRef}>
          <div className="x4e-head x4e-reveal">
            <div className="x4e-head-copy">
              <h2>
                One agent for your whole <span className="ttl-hl">research workflow</span>
              </h2>
            </div>
            <div className="pst-head-side">
              <p>The same agent, sources and templates, whether you work in Excel or on the web</p>
              <div className="prd-ctas">
                <a
                  className="x4e-head-cta"
                  href={ADDIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <ExcelMark />
                  Install add-in
                </a>
                <a
                  className="x4e-head-cta"
                  href={APP_HREF}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open web app
                </a>
              </div>
            </div>
          </div>
          <div ref={ref}>
            <ol className="pst-tabs">
              {STEPS.map((s, i) => (
                <li key={s.title}>
                  <button type="button" aria-pressed={i === step} onClick={() => pick(i)}>
                    {i === step && (
                      <i
                        className={playing ? 'is-playing' : undefined}
                        style={{ animationDuration: `${DWELL}ms` }}
                      />
                    )}
                    <b>{s.title}</b>
                    <span>{s.body}</span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="x4e-stage fiag-stage pst-stage">
              <div className="pst-window">
                <div className="pst-bar">
                  Northwind Q3 update
                  <span>Example</span>
                </div>
                <div className="pst-panes" key={step}>
                  {step === 0 && <ContextPane />}
                  {step === 1 && <RunPane />}
                  {step === 2 && <ReviewPane onUse={stop} />}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
