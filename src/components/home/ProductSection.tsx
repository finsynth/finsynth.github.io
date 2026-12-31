import { useState, type ReactNode } from 'react'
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

const ICONS = {
  chat: 'M21 12a8.5 8.5 0 0 1-12.4 7.5L4 21l1.4-4.4A8.5 8.5 0 1 1 21 12',
  table:
    'M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M3 9h18M3 15h18M9 3v18',
  folder: 'M3 6a2 2 0 0 1 2-2h4l2 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
  search: 'M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14M20 20l-4-4',
  plus: 'M12 5v14M5 12h14',
  send: 'M12 19V5M6 11l6-6 6 6',
  doc: 'M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M9 7h6M9 11h6M9 15h4',
  done: 'M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18M8.5 12l2.5 2.5 4.5-4.5',
  cite: 'M15 3h6v6M10 14 21 3M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5',
  review:
    'M8 3H5a2 2 0 0 0-2 2v3M21 8V5a2 2 0 0 0-2-2h-3M3 16v3a2 2 0 0 0 2 2h3M16 21h3a2 2 0 0 0 2-2v-3',
  check: 'M20 6 9 17l-5-5',
  prev: 'm15 6-6 6 6 6',
  next: 'm9 6 6 6-6 6',
}

const Icon = ({ name }: { name: keyof typeof ICONS }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={ICONS[name]} />
  </svg>
)

/** The three bars of the FinSynth mark, from full-logo.svg. */
const LogoMark = () => (
  <svg viewBox="2 3 27 25" fill="currentColor" aria-hidden="true">
    <path d="M17.36 19.002H4.07997C3.69013 19.002 3.35705 19.283 3.2914 19.6672L2.69913 23.1339C2.61565 23.6225 2.99204 24.0686 3.4877 24.0686H16.7782C17.1689 24.0686 17.5024 23.7864 17.5671 23.4011L18.149 19.9344C18.2308 19.4465 17.8547 19.002 17.36 19.002Z M6.08373 7.06665L5.49584 10.5338C5.41304 11.0222 5.78932 11.4676 6.28458 11.4676H22.6617C23.052 11.4676 23.3854 11.1859 23.4505 10.8011L24.0372 7.33438C24.1199 6.84617 23.7436 6.4009 23.2484 6.40089L6.8725 6.40039C6.48228 6.40038 6.14897 6.68192 6.08373 7.06665Z M9.49296 13.3334L8.89424 16.8684C8.8116 17.3567 9.18784 17.802 9.68304 17.802H26.6123C27.0022 17.802 27.3354 17.5209 27.4009 17.1365L28.0036 13.6014C28.0869 13.1129 27.7106 12.667 27.215 12.667H10.2817C9.89144 12.667 9.55808 12.9486 9.49296 13.3334Z" />
  </svg>
)

const ASK = 'Update our Northwind model for Q3 and show the source for every number'
const FILE = 'Northwind_Model.xlsx'

const SESSIONS = [
  {
    label: 'Today',
    rows: [
      ['Update Northwind for Q3', 'now'],
      ['Why does my balance sheet not check', '2h'],
      ['Pull EV/EBITDA and P/E comps', '3h'],
      ['Run a sensitivity on WACC', '5h'],
    ],
  },
  {
    label: 'Earlier',
    rows: [
      ['Turn the Q2 call into a note', '2d'],
      ['Break out segment revenue growth', '3d'],
      ['Draft LBO assumptions', '5d'],
      ['Rebuild the driver tab', '1w'],
      ['Add a working capital schedule', '1w'],
      ['Model the debt schedule', '2w'],
      ['Restate the revenue build', '2w'],
      ['Summarise the risk factors', '3w'],
    ],
  },
]

function Sidebar() {
  return (
    <div className="fsa-nav" aria-hidden="true">
      <div className="fsa-rail">
        <span className="is-on">
          <Icon name="chat" />
        </span>
        <span>
          <Icon name="table" />
        </span>
        <span>
          <Icon name="folder" />
        </span>
      </div>
      <div className="fsa-side">
        <div className="fsa-side-head">
          <LogoMark />
          <Icon name="search" />
        </div>
        <span className="fsa-new">
          <Icon name="plus" />
          New chat
        </span>
        {SESSIONS.map(({ label, rows }) => (
          <div key={label}>
            <small>{label}</small>
            {rows.map(([title, age]) => (
              <p key={title} className={age === 'now' ? 'is-on' : undefined}>
                <span>{title}</span>
                <em>{age}</em>
              </p>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

function Composer({ children }: { children?: ReactNode }) {
  return (
    <div className="fsa-composer" aria-hidden={children ? undefined : true}>
      {children ?? <p>Reply to the agent ...</p>}
      <div>
        <Icon name="plus" />
        <b>
          <Icon name="send" />
        </b>
      </div>
    </div>
  )
}

/** A new chat, with the reader's own files already attached. */
function NewChat() {
  return (
    <div className="fsa-main fsa-empty">
      <h3>Run any analysis with cell-level citations</h3>
      <Composer>
        <ul>
          {[FILE, 'Earnings_Template.docx', 'Expert_Call_Notes.pdf'].map((f, i) => (
            <li key={f} style={{ animationDelay: `${0.4 + i * 0.35}s` }}>
              <Icon name={i ? 'doc' : 'table'} />
              {f}
            </li>
          ))}
        </ul>
        <p>{ASK}</p>
      </Composer>
    </div>
  )
}

function Thread({ children }: { children: ReactNode }) {
  return (
    <div className="fsa-main">
      <div className="fsa-head">
        <b>Update Northwind for Q3</b>
      </div>
      <div className="fsa-thread">
        <p className="fsa-user">{ASK}</p>
        {children}
      </div>
      <Composer />
    </div>
  )
}

const CALLS = [
  'Read Northwind_Model.xlsx',
  'Found the Q3 10-Q and earnings call',
  'Compared guidance with last quarter',
  'Drafted plan',
]
const PLAN = [
  ['Pull the Q3 results', 'Revenue, costs and margins from the filing, each with its source line'],
  [
    'Update the model',
    'Fill the Q3 column and roll the Q4 estimate forward, keeping your formulas',
  ],
  ['Compare with your estimate', 'Replace the old Q3 estimate with the difference against actuals'],
]

function RunScene({ onExecute }: { onExecute: () => void }) {
  return (
    <>
      <Thread>
        <p>I will start from your model and the Q3 filing, then plan the update</p>
        <ul className="fsa-calls">
          {CALLS.map((c, i) => (
            <li key={c} style={{ animationDelay: `${0.4 + i * 0.5}s` }}>
              <Icon name="done" />
              {c}
            </li>
          ))}
        </ul>
        <div className="fsa-card fsa-late">
          <span className="fsa-tile">
            <Icon name="doc" />
          </span>
          <p>
            <b>Northwind Q3 model update</b>
            <small>Proposed plan, 3 steps</small>
          </p>
        </div>
      </Thread>
      <div className="fsa-panel fsa-late">
        <div className="fsa-head">
          <span>Proposed plan</span>
        </div>
        <div className="fsa-plan">
          <h3>Northwind Q3 model update</h3>
          <ol>
            {PLAN.map(([title, body], i) => (
              <li key={title}>
                <b>
                  Step {i + 1}: {title}
                </b>
                <p>{body}</p>
              </li>
            ))}
          </ol>
        </div>
        <div className="fsa-foot">
          <button type="button" className="fsa-go" onClick={onExecute}>
            <Icon name="check" />
            Execute plan
          </button>
        </div>
      </div>
    </>
  )
}

// each result, and the statement lines it is taken from
const RESULTS = [
  { name: 'Revenue', cells: ['1,102', '1,196', '1,284'], lines: ['Net revenue'] },
  {
    name: 'Gross margin',
    cells: ['41.2%', '41.9%', '42.6%'],
    lines: ['Net revenue', 'Gross profit'],
  },
  {
    name: 'EBITDA',
    cells: ['214', '239', '268'],
    lines: ['Operating income', 'Depreciation and amortization'],
  },
]
const FILING = [
  ['Net revenue', '1,284', '1,174'],
  ['Cost of revenue', '737', '690'],
  ['Gross profit', '547', '484'],
  ['Operating expenses', '331', '306'],
  ['Operating income', '216', '178'],
  ['Depreciation and amortization', '52', '47'],
]

function SourcePanel({ at, go }: { at: number; go: (i: number) => void }) {
  return (
    <>
      <div className="fsa-head">
        <span className="fsa-pager">
          <button type="button" aria-label="Previous source" onClick={() => go(at - 1)}>
            <Icon name="prev" />
          </button>
          {at + 1}/{RESULTS.length}
          <button type="button" aria-label="Next source" onClick={() => go(at + 1)}>
            <Icon name="next" />
          </button>
        </span>
        <b>Northwind 10-Q, Q3</b>
      </div>
      <div className="fsa-filing" aria-live="polite">
        <h3>Condensed Consolidated Statements of Operations</h3>
        <small>In millions, unaudited</small>
        <table>
          <thead>
            <tr>
              <th>Three months ended</th>
              <th>Q3</th>
              <th>Q3 last year</th>
            </tr>
          </thead>
          <tbody>
            {FILING.map(([name, ...cells]) => (
              <tr key={name} className={RESULTS[at].lines.includes(name) ? 'is-cited' : undefined}>
                <th>{name}</th>
                {cells.map((c) => (
                  <td key={c}>{c}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  )
}

const SHEET: [name: string, kind: '' | 'added' | 'removed', ...cells: string[]][] = [
  ['Revenue', '', '1,102', '1,196', '1,284', '1,340'],
  ['Cost of revenue', '', '(648)', '(695)', '(737)', '(766)'],
  ['Gross profit', '', '454', '501', '547', '574'],
  ['Gross margin', '', '41.2%', '41.9%', '42.6%', '42.8%'],
  ['Operating expenses', '', '(289)', '(312)', '(331)', '(347)'],
  ['Operating income', '', '165', '189', '216', '227'],
  ['D&A', '', '49', '50', '52', '54'],
  ['EBITDA', '', '214', '239', '268', '281'],
  ['Revenue estimate', 'removed', '', '', '1,240', ''],
  ['Versus estimate', 'added', '', '', '44', ''],
]

function DiffPanel({ onUse }: { onUse: () => void }) {
  const [applied, setApplied] = useState(false)
  return (
    <>
      <div className="fsa-head">
        <i className="fsa-xl">
          <Icon name="table" />
        </i>
        <b>{FILE}</b>
        <em className="is-added">+17</em>
        <em className="is-removed">−1</em>
      </div>
      <div className="fsa-sheet">
        <table>
          <thead>
            <tr>
              <th />
              <th>Income statement</th>
              <th>Q1</th>
              <th>Q2</th>
              <th>Q3</th>
              <th>Q4E</th>
            </tr>
          </thead>
          <tbody>
            {SHEET.map(([name, kind, ...cells], r) => (
              <tr key={name} className={kind ? `is-${kind}` : undefined}>
                <td>{r + 7}</td>
                <th>{name}</th>
                {cells.map((c, i) => (
                  <td key={i} className={!kind && i > 1 ? 'is-edited' : undefined}>
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          <span className="is-added">Added</span>
          <span className="is-edited">Edited</span>
          <span className="is-removed">Removed</span>
        </p>
      </div>
      <div className="fsa-foot">
        <span>{applied ? '18 changes applied' : '18 changes to review'}</span>
        <button
          type="button"
          className="fsa-go"
          disabled={applied}
          onClick={() => {
            onUse()
            setApplied(true)
          }}
        >
          {applied ? 'Applied' : 'Apply to workbook'}
        </button>
      </div>
    </>
  )
}

function ReviewScene({ onUse }: { onUse: () => void }) {
  const [at, setAt] = useState(0)
  const [diff, setDiff] = useState(false)
  const go = (i: number) => {
    onUse()
    setDiff(false)
    setAt((i + RESULTS.length) % RESULTS.length)
  }
  return (
    <>
      <Thread>
        <p>Q3 is in your model. Revenue came in $44 million above your estimate</p>
        <table className="fsa-results">
          <thead>
            <tr>
              <th>$ million</th>
              <th>Q1</th>
              <th>Q2</th>
              <th>Q3</th>
            </tr>
          </thead>
          <tbody>
            {RESULTS.map(({ name, cells }, i) => (
              <tr key={name}>
                <th>{name}</th>
                <td>{cells[0]}</td>
                <td>{cells[1]}</td>
                <td>
                  <button
                    type="button"
                    aria-label={`${cells[2]}, open the source for ${name}`}
                    aria-pressed={!diff && i === at}
                    onClick={() => go(i)}
                  >
                    {cells[2]}
                    <Icon name="cite" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <button
          type="button"
          className="fsa-card"
          aria-pressed={diff}
          onClick={() => {
            onUse()
            setDiff(true)
          }}
        >
          <span className="fsa-tile fsa-xl">
            <Icon name="table" />
          </span>
          <span>
            <b>Edited {FILE}</b>
            <small>18 cells changed, not yet applied</small>
          </span>
          <span className="fsa-tile">
            <Icon name="review" />
          </span>
        </button>
      </Thread>
      <div className="fsa-panel" key={diff ? 'diff' : 'source'}>
        {diff ? <DiffPanel onUse={onUse} /> : <SourcePanel at={at} go={go} />}
      </div>
    </>
  )
}

/** Three steps across the top, the FinSynth chat underneath moving through them. */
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
              <div className="fsa">
                <Sidebar />
                <div className="fsa-view" key={step}>
                  {step === 0 && <NewChat />}
                  {step === 1 && <RunScene onExecute={() => pick(2)} />}
                  {step === 2 && <ReviewScene onUse={stop} />}
                </div>
              </div>
              <span className="pst-example">Example</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
