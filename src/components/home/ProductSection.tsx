import { useState } from 'react'
import ExcelMark from '@/components/visuals/ExcelMark'
import { ADDIN_URL, APP_HREF } from '@/components/layout/AskParts'
import { DEMO_TASKS, type DemoFile, type DemoTask, type Surface } from '@/data/productDemo'
import useFilm from '@/hooks/useFilm'
import useReveal from '@/hooks/useReveal'

// one pass of the chat, as [step, what happens, ms]
const BEATS = [
  [0, 'open', 500],
  [0, 'file1', 650],
  [0, 'file2', 650],
  [0, 'file3', 700],
  [0, 'type', 1500],
  [0, 'send', 650],
  [1, 'answer', 2400],
  [2, 'cite1', 1600],
  [2, 'cite2', 1500],
  [2, 'cite3', 2000],
] as const
type Beat = (typeof BEATS)[number][1]
const ORDER = BEATS.map(([, name]) => name)
const reached = (beat: Beat, mark: Beat) => ORDER.indexOf(beat) >= ORDER.indexOf(mark)
const DURATIONS = BEATS.map(([, , ms]) => ms)
// the beat to jump to when a step is picked while the film is stopped
const STILLS: Beat[] = ['type', 'answer', 'cite1']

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

const SURFACES: { id: Surface; label: string }[] = [
  { id: 'excel', label: 'Excel add-in' },
  { id: 'web', label: 'Web app' },
]

const ICONS = {
  web: 'M4 4h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1M3 9h18M6.5 6.5h.01M9.5 6.5h.01',
  plus: 'M12 5v14M5 12h14',
  send: 'M12 19V5M6 11l6-6 6 6',
  doc: 'M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2M9 7h6M9 11h6M9 15h4',
  cite: 'M15 3h6v6M10 14 21 3M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5',
  pause: 'M9 5v14M15 5v14',
  play: 'm8 5 11 7-11 7z',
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

/** The pointer that carries the files in and presses the buttons. */
const Pointer = () => (
  <svg className="fsa-pointer" viewBox="0 0 24 24" aria-hidden="true">
    <path d="M5 3l14 8.5-6.4 1.4L9.3 19z" />
  </svg>
)

const KINDS = { xlsx: 'Excel', docx: 'Word', pdf: 'PDF' }

const FileMark = ({ kind }: { kind: DemoFile['kind'] }) => (
  <i className={`fsa-kind fsa-kind--${kind}`}>{kind}</i>
)

/** A new chat: the files are dragged in one by one, then the question is typed and sent. */
function NewChat({ task, beat }: { task: DemoTask; beat: Beat }) {
  const dropped = Math.min(ORDER.indexOf(beat), task.files.length)
  const typed = reached(beat, 'type')
  const state = typed ? ' is-typed' : beat.startsWith('file') ? ' is-over' : ''
  return (
    <div className="fsa-main fsa-empty">
      <h3>Run any analysis with cell-level citations</h3>
      <div className={`fsa-composer${state}`}>
        <div className={`fsa-files${dropped ? ' is-open' : ''}`}>
          <ul>
            {task.files.map(({ name, kind }, i) => (
              <li key={name} className={i < dropped ? 'is-in' : undefined}>
                <FileMark kind={kind} />
                <span>
                  <b>{name}</b>
                  <small>{KINDS[kind]}</small>
                </span>
                {i < dropped && <Pointer />}
              </li>
            ))}
          </ul>
        </div>
        <p>
          {typed ? (
            task.ask.split(' ').map((word, i) => (
              <span key={i} style={{ animationDelay: `${i * 0.06}s` }}>
                {word}{' '}
              </span>
            ))
          ) : (
            <em>Ask anything about your files</em>
          )}
        </p>
        <div className="fsa-bar">
          <i>
            <Icon name="plus" />
          </i>
          <b className={beat === 'send' ? 'is-pressed' : undefined}>
            <Icon name="send" />
            {beat === 'send' && <Pointer />}
          </b>
        </div>
      </div>
    </div>
  )
}

function SourcePanel({ task, at }: { task: DemoTask; at: number }) {
  const { source, results } = task
  const cited = (i: number) => (results.rows[at].lines.includes(i) ? 'is-cited' : undefined)
  return (
    <div className="fsa-panel" key="source">
      <div className="fsa-head">
        <span className="fsa-count">
          {at + 1}/{results.rows.length}
        </span>
        <b>{source.label}</b>
      </div>
      <div className="fsa-filing">
        <h3>{source.title}</h3>
        <small>{source.sub}</small>
        {'quotes' in source ? (
          source.quotes.map(([who, text], i) => (
            <p key={text} className={cited(i)}>
              <b>{who}</b>
              <span>{text}</span>
            </p>
          ))
        ) : (
          <table>
            <thead>
              <tr>
                {source.head.map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {source.rows.map(([name, ...cells], i) => (
                <tr key={name} className={cited(i)}>
                  <th>{name}</th>
                  {cells.map((c, j) => (
                    <td key={j}>{c}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

// which figure is being checked, once the film gets to the sources
const citedRow = (task: DemoTask, beat: Beat) =>
  Math.min(Math.max(ORDER.indexOf(beat) - ORDER.indexOf('cite1'), 0), task.results.rows.length - 1)

/** The running chat: the answer, then the source behind each figure. */
function Chat({ task, beat }: { task: DemoTask; beat: Beat }) {
  const citing = reached(beat, 'cite1')
  const { head, rows, citedCol } = task.results
  const at = citedRow(task, beat)

  return (
    <>
      <div className="fsa-main">
        <div className="fsa-head">
          <b>{task.title}</b>
        </div>
        <div className="fsa-thread">
          <p className="fsa-user">{task.ask}</p>
          <div className="fsa-turn">
            <p>{task.answer}</p>
            <table className="fsa-results">
              <thead>
                <tr>
                  {head.map((h) => (
                    <th key={h}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(({ name, cells }, i) => (
                  <tr key={name}>
                    <th>{name}</th>
                    {cells.map((c, col) => (
                      <td key={col}>
                        {col === citedCol ? (
                          <span className={`fsa-cite${i === at && citing ? ' is-on' : ''}`}>
                            {c}
                            <Icon name="cite" />
                            {i === at && citing && <Pointer />}
                          </span>
                        ) : (
                          c
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="fsa-composer fsa-reply">
          <i>
            <Icon name="plus" />
          </i>
          <p>Ask a follow-up</p>
          <b>
            <Icon name="send" />
          </b>
        </div>
      </div>
      {citing && <SourcePanel task={task} at={at} />}
    </>
  )
}

const SHEET_ROWS = 15
const SHEET_COLS = ['A', 'B', 'C', 'D', 'E']

/** The workbook the add-in is open in: the answer lands in its cells, and each cited cell is checked in turn. */
function Sheet({ task, beat }: { task: DemoTask; beat: Beat }) {
  const { head, rows, citedCol } = task.results
  const filled = reached(beat, 'answer')
  const citing = reached(beat, 'cite1')
  const at = citedRow(task, beat)
  // the table starts on row 2, labels in column A
  const cell = (row: number, col: number) => {
    if (row === 2) return head[col]
    const line = rows[row - 3]
    return col === 0 ? line?.name : filled ? line?.cells[col - 1] : undefined
  }
  return (
    <div className="fsa-sheet">
      <div className="fsa-formula">
        <b>{citing ? `${SHEET_COLS[citedCol + 1]}${at + 3}` : 'A1'}</b>
        <i>fx</i>
        <span>{citing && rows[at].cells[citedCol]}</span>
      </div>
      <table>
        <thead>
          <tr>
            <th />
            {SHEET_COLS.map((c) => (
              <th key={c}>{c}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: SHEET_ROWS }, (_, i) => i + 1).map((row) => (
            <tr key={row} className={row === 2 ? 'is-head' : undefined}>
              <th>{row}</th>
              {SHEET_COLS.map((c, col) => {
                const sourced = filled && col === citedCol + 1 && row > 2 && row < 3 + rows.length
                const on = citing && sourced && row === at + 3
                return (
                  <td
                    key={c}
                    className={on ? 'is-sourced is-on' : sourced ? 'is-sourced' : undefined}
                  >
                    <span
                      key={String(filled)}
                      style={{ animationDelay: `${(row - 3) * 0.18 + col * 0.06}s` }}
                    >
                      {cell(row, col)}
                    </span>
                    {on && <Pointer />}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** The same chat in the add-in's side pane, with the source under the answer. */
function PaneChat({ task, beat }: { task: DemoTask; beat: Beat }) {
  return (
    <div className="fsa-main">
      <div className="fsa-thread">
        <p className="fsa-user">{task.ask}</p>
        <div className="fsa-turn">
          <p>{task.answer}</p>
        </div>
        {reached(beat, 'cite1') && <SourcePanel task={task} at={citedRow(task, beat)} />}
      </div>
    </div>
  )
}

/** FinSynth as the Excel add-in: a workbook with the chat docked on its right. */
function InExcel({ task, beat }: { task: DemoTask; beat: Beat }) {
  const book = task.files.find(({ name }) => name.includes('Model')) ?? task.files[0]
  return (
    <div className="fsa fsa--excel" aria-hidden="true">
      <div className="fsa-title">
        <ExcelMark />
        <b>{book.name}</b>
      </div>
      <div className="fsa-view">
        <Sheet task={task} beat={beat} />
        <div className="fsa-pane">
          <div className="fsa-pane-head">
            <LogoMark />
            <b>FinSynth</b>
          </div>
          {reached(beat, 'answer') ? (
            <PaneChat task={task} beat={beat} />
          ) : (
            <NewChat task={task} beat={beat} />
          )}
        </div>
      </div>
    </div>
  )
}

/** The FinSynth chat playing on a loop, in Excel or on the web, with the three steps it goes through underneath. */
export default function ProductSection({ id = 'product' }: { id?: string }) {
  const frameRef = useReveal<HTMLDivElement>({ threshold: 0.08 })
  const { ref, at, seek, paused, setPaused } = useFilm<HTMLDivElement>(
    DURATIONS,
    ORDER.indexOf(STILLS[0]),
  )
  const pass = Math.floor(at / BEATS.length)
  const [step, beat] = BEATS[at % BEATS.length]
  const task = DEMO_TASKS[pass % DEMO_TASKS.length]
  // each task has its own place to play, until the visitor picks one
  const [picked, setPicked] = useState<Surface>()
  const surface = picked ?? task.surface
  // how much of the current step is over once this beat ends
  const inStep = BEATS.filter(([s]) => s === step)
  const total = inStep.reduce((sum, [, , ms]) => sum + ms, 0)
  const done = inStep.reduce((sum, [, name, ms]) => (reached(beat, name) ? sum + ms : sum), 0)
  const pick = (i: number) =>
    seek(
      pass * BEATS.length + (paused ? ORDER.indexOf(STILLS[i]) : BEATS.findIndex(([s]) => s === i)),
    )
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
            <div className="x4e-stage fiag-stage pst-stage">
              <div className="pst-switch" role="group" aria-label="Where FinSynth runs">
                {SURFACES.map(({ id: where, label }) => (
                  <button
                    key={where}
                    type="button"
                    aria-pressed={surface === where}
                    onClick={() => setPicked(where)}
                  >
                    {where === 'excel' ? <ExcelMark /> : <Icon name="web" />}
                    {label}
                  </button>
                ))}
              </div>
              {surface === 'excel' ? (
                <InExcel key={pass} task={task} beat={beat} />
              ) : (
                <div className="fsa" aria-hidden="true">
                  <div className="fsa-rail">
                    <LogoMark />
                  </div>
                  <div className="fsa-view" key={`${pass}-${step === 0 ? 'new' : 'chat'}`}>
                    {step === 0 ? (
                      <NewChat task={task} beat={beat} />
                    ) : (
                      <Chat task={task} beat={beat} />
                    )}
                  </div>
                </div>
              )}
              <button
                type="button"
                className="pst-toggle"
                aria-label={paused ? 'Play the example' : 'Pause the example'}
                onClick={() => setPaused(!paused)}
              >
                <Icon name={paused ? 'play' : 'pause'} />
              </button>
            </div>
            <ol className="pst-tabs">
              {STEPS.map((s, i) => (
                <li key={s.title}>
                  <button type="button" aria-pressed={i === step} onClick={() => pick(i)}>
                    {i === step && (
                      <i
                        key={pass}
                        style={{
                          '--p': paused ? 1 : done / total,
                          transitionDuration: `${BEATS[at % BEATS.length][2]}ms`,
                        }}
                      />
                    )}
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
