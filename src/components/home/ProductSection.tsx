import { Fragment, useState, type ReactNode } from 'react'
import ExcelMark from '@/components/visuals/ExcelMark'
import { ADDIN_URL, APP_HREF } from '@/components/layout/AskParts'
import useAutoplay from '@/hooks/useAutoplay'
import useReveal from '@/hooks/useReveal'

const DWELL = 8000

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

/** The FinSynth chat: the ask at the top, the work and the answer inside it, the composer at the foot. */
function Chat({ children }: { children: ReactNode }) {
  return (
    <div className="pst-card pst-chat">
      <div className="pst-chat-ask">
        <i />
        <p>{ASK}</p>
      </div>
      <div className="pst-chat-body">{children}</div>
      <div className="pst-chat-foot" aria-hidden="true">
        <span>Ask FinSynth</span>
        <b>Send ↵</b>
      </div>
    </div>
  )
}

const DOCS = [
  '10-Q',
  'Q3 call',
  'Your model',
  'Expert call',
  'Release',
  'Broker note',
  'Memo template',
  'Q2 call',
]

function AskScene() {
  return (
    <>
      <div className="pst-wall">
        {[0, 1, 2, 3, 4, 5].map((col) => (
          <div key={col}>
            {[0, 1, 2, 3].map((row) => (
              <div className="pst-doc" key={row}>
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
      <div className="pst-card pst-prompt">
        <p>{ASK}</p>
        <span>
          <i>Filings</i>
          <i>Expert calls</i>
          <i>Your template</i>
          <b>
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </b>
        </span>
      </div>
    </>
  )
}

const CALLS = [
  ['Read the Q3 results', 'Filing, release, call'],
  ['Compared with consensus', 'Estimates'],
  ['Checked guidance against last quarter', 'Q2 call'],
  ['Built the update in your format', 'Your template'],
]
const ROWS = [
  ['Revenue', '1,102', '1,196', '1,284'],
  ['Growth', '6.1%', '7.8%', '9.4%'],
  ['Gross margin', '41.2%', '41.9%', '42.6%'],
  ['EBITDA', '214', '239', '268'],
]

/* the steps tick off one by one, then give way to the finished table; the timing is all in the CSS */
function RunScene() {
  return (
    <Chat>
      <div className="pst-run">
        <div className="pst-calls">
          <p>Working on it</p>
          <ul>
            {CALLS.map(([name, from], i) => (
              <li key={name} style={{ animationDelay: `${0.3 + i * 0.7}s` }}>
                <Check />
                {name}
                <em>{from}</em>
              </li>
            ))}
          </ul>
        </div>
        <div className="pst-out">
          <p>
            <Check />
            Northwind Q3 update, ready in your house format
          </p>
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
      </div>
    </Chat>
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

function ReviewScene({ onUse }: { onUse: () => void }) {
  const [at, setAt] = useState(0)
  const cite = CITES[at]
  const go = (i: number) => {
    onUse()
    setAt((i + CITES.length) % CITES.length)
  }
  return (
    <div className="pst-audit">
      <Chat>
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
        <p className="pst-hint">Select a highlight to see its source</p>
      </Chat>
      <span className="pst-link" />
      <div className="pst-card pst-source">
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
    </div>
  )
}

/** Three steps across the top, one chat underneath that moves through them. */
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
              <div className="pst-scene" key={step} aria-hidden={step < 2 || undefined}>
                {step === 0 && <AskScene />}
                {step === 1 && <RunScene />}
                {step === 2 && <ReviewScene onUse={stop} />}
              </div>
              <span className="pst-example">Example</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
