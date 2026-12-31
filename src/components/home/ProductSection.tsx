import { useEffect, useRef } from 'react'
import ExcelMark from '@/components/visuals/ExcelMark'
import { ADDIN_URL, APP_HREF } from '@/components/layout/AskParts'
import { DEMO_TASKS, type DemoFile, type DemoTask } from '@/data/productDemo'
import useFilm from '@/hooks/useFilm'
import useReveal from '@/hooks/useReveal'

// one pass of the chat, as [step, what happens, ms]
const BEATS = [
  [0, 'open', 900],
  [0, 'file1', 1200],
  [0, 'file2', 1200],
  [0, 'file3', 1300],
  [0, 'type', 2400],
  [0, 'send', 1100],
  [1, 'calls', 2900],
  [1, 'plan', 2800],
  [1, 'execute', 1100],
  [2, 'cite1', 2600],
  [2, 'cite2', 2400],
  [2, 'cite3', 2400],
  [2, 'file', 1000],
  [2, 'output', 2600],
  [2, 'apply', 1000],
  [2, 'applied', 1800],
] as const
type Beat = (typeof BEATS)[number][1]
const ORDER = BEATS.map(([, name]) => name)
const reached = (beat: Beat, mark: Beat) => ORDER.indexOf(beat) >= ORDER.indexOf(mark)
const DURATIONS = BEATS.map(([, , ms]) => ms)
// the beat to jump to when a step is picked while the film is stopped
const STILLS: Beat[] = ['type', 'plan', 'cite1']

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

const FileMark = ({ kind }: { kind: DemoFile['kind'] }) => (
  <i className={`fsa-kind fsa-kind--${kind}`}>{kind}</i>
)

const OLDER = [
  ['Why does my balance sheet not check', '2d'],
  ['Pull EV/EBITDA and P/E comps', '3d'],
  ['Run a sensitivity on WACC', '3d'],
  ['Draft LBO assumptions', '5d'],
  ['Rebuild the driver tab', '1w'],
  ['Add a working capital schedule', '1w'],
  ['Restate the revenue build', '2w'],
  ['Summarise the risk factors', '3w'],
]

function Sidebar({ current }: { current: string }) {
  const today = DEMO_TASKS.map(({ title }) => [title, title === current ? 'now' : '2h'])
  return (
    <div className="fsa-nav">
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
        {[
          { label: 'Today', rows: today },
          { label: 'Earlier', rows: OLDER },
        ].map(({ label, rows }) => (
          <div key={label}>
            <small>{label}</small>
            {rows.map(([title, age]) => (
              <p key={title} className={title === current ? 'is-on' : undefined}>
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

/** A new chat: the files are dragged in one by one, then the question is typed and sent. */
function NewChat({ task, beat }: { task: DemoTask; beat: Beat }) {
  const dropped = Math.min(ORDER.indexOf(beat), task.files.length)
  const typed = reached(beat, 'type')
  return (
    <div className="fsa-main fsa-empty">
      <h3>Run any analysis with cell-level citations</h3>
      <div className={`fsa-composer${beat.startsWith('file') ? ' is-over' : ''}`}>
        <ul>
          {task.files.map(({ name, kind }, i) => (
            <li key={name} className={i < dropped ? 'is-in' : undefined}>
              <FileMark kind={kind} />
              {name}
              {i < dropped && <Pointer />}
            </li>
          ))}
        </ul>
        <p>
          {typed ? (
            task.ask.split(' ').map((word, i) => (
              <span key={i} style={{ animationDelay: `${i * 0.12}s` }}>
                {word}{' '}
              </span>
            ))
          ) : (
            <em>Ask anything about your files</em>
          )}
        </p>
        <div>
          <Icon name="plus" />
          <b className={beat === 'send' ? 'is-pressed' : undefined}>
            <Icon name="send" />
            {beat === 'send' && <Pointer />}
          </b>
        </div>
      </div>
    </div>
  )
}

function PlanPanel({ task, beat }: { task: DemoTask; beat: Beat }) {
  return (
    <div className="fsa-panel" key="plan">
      <div className="fsa-head">
        <span>Proposed plan</span>
      </div>
      <div className="fsa-plan">
        <h3>{task.plan.name}</h3>
        <ol>
          {task.plan.steps.map(([title, body], i) => (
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
        <span className={`fsa-go${beat === 'execute' ? ' is-pressed' : ''}`}>
          <Icon name="check" />
          Execute plan
          {beat === 'execute' && <Pointer />}
        </span>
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

function OutputPanel({ task, beat }: { task: DemoTask; beat: Beat }) {
  const { output } = task
  const applied = beat === 'applied'
  return (
    <div className="fsa-panel" key="output">
      <div className="fsa-head">
        <FileMark kind={output.file.kind} />
        <b>{output.file.name}</b>
        {'rows' in output && (
          <>
            <em className="is-added">+{output.added}</em>
            <em className="is-removed">−{output.removed}</em>
          </>
        )}
      </div>
      {'rows' in output ? (
        <div className="fsa-sheet">
          <table>
            <thead>
              <tr>
                <th />
                {output.head.map((h) => (
                  <th key={h}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {output.rows.map(({ name, removed, cells }, r) => (
                <tr key={name} className={removed && 'is-removed'}>
                  <td>{r + 7}</td>
                  <th>{name}</th>
                  {cells.map((c, i) => (
                    <td key={i} className={!removed && i > 1 ? 'is-added' : undefined}>
                      {c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="fsa-note">
          <h3>{output.title}</h3>
          {output.sections.map(([title, body]) => (
            <p key={title}>
              <b>{title}</b>
              <span>{body}</span>
            </p>
          ))}
        </div>
      )}
      <div className="fsa-foot">
        <span>{output.changes}</span>
        <span className={`fsa-go${beat === 'apply' ? ' is-pressed' : ''}`}>
          {applied && <Icon name="check" />}
          {applied ? output.done : output.action}
          {beat === 'apply' && <Pointer />}
        </span>
      </div>
    </div>
  )
}

/** The running chat: the work and its plan, then the answer with its sources and the finished file. */
function Chat({ task, beat }: { task: DemoTask; beat: Beat }) {
  const threadRef = useRef<HTMLDivElement>(null)
  const answered = reached(beat, 'cite1')
  const showsFile = reached(beat, 'file')
  const showsOutput = reached(beat, 'output')
  const { head, rows, citedCol } = task.results
  const at = Math.min(Math.max(ORDER.indexOf(beat) - ORDER.indexOf('cite1'), 0), rows.length - 1)

  // on a phone the thread is taller than its box, so follow it down to the file
  useEffect(() => {
    const el = threadRef.current
    el?.scrollTo({ top: showsFile ? el.scrollHeight : 0, behavior: 'smooth' })
  }, [showsFile])

  return (
    <>
      <div className="fsa-main">
        <div className="fsa-head">
          <b>{task.title}</b>
        </div>
        <div className="fsa-thread" ref={threadRef}>
          <p className="fsa-user">{task.ask}</p>
          {answered ? (
            <div className="fsa-turn" key="answer">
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
                            <span className={`fsa-cite${i === at && !showsOutput ? ' is-on' : ''}`}>
                              {c}
                              <Icon name="cite" />
                              {i === at && i > 0 && !showsFile && <Pointer />}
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
              <div className={`fsa-card${showsOutput ? ' is-on' : ''}`}>
                <FileMark kind={task.output.file.kind} />
                <p>
                  <b>{task.output.file.name}</b>
                  <small>{task.output.changes}</small>
                </p>
                <span className="fsa-tile">
                  <Icon name="review" />
                  {beat === 'file' && <Pointer />}
                </span>
              </div>
            </div>
          ) : (
            <div className="fsa-turn" key="work">
              <p>{task.intro}</p>
              <ul className="fsa-calls">
                {task.calls.map((c, i) => (
                  <li key={c} style={{ animationDelay: `${0.4 + i * 0.6}s` }}>
                    <Icon name="done" />
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div className="fsa-composer">
          <p>Reply to the agent ...</p>
          <div>
            <Icon name="plus" />
            <b>
              <Icon name="send" />
            </b>
          </div>
        </div>
      </div>
      {reached(beat, 'plan') && !answered && <PlanPanel task={task} beat={beat} />}
      {answered && !showsOutput && <SourcePanel task={task} at={at} />}
      {showsOutput && <OutputPanel task={task} beat={beat} />}
    </>
  )
}

/** Three steps across the top, the FinSynth chat underneath playing through them on a loop. */
export default function ProductSection({ id = 'product' }: { id?: string }) {
  const frameRef = useReveal<HTMLDivElement>({ threshold: 0.08 })
  const { ref, at, seek, paused, setPaused } = useFilm<HTMLDivElement>(
    DURATIONS,
    ORDER.indexOf(STILLS[0]),
  )
  const pass = Math.floor(at / BEATS.length)
  const [step, beat] = BEATS[at % BEATS.length]
  const task = DEMO_TASKS[pass % DEMO_TASKS.length]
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
            <div className="x4e-stage fiag-stage pst-stage">
              <div className="fsa" aria-hidden="true">
                <Sidebar current={task.title} />
                <div className="fsa-view" key={`${pass}-${step === 0 ? 'new' : 'chat'}`}>
                  {step === 0 ? (
                    <NewChat task={task} beat={beat} />
                  ) : (
                    <Chat task={task} beat={beat} />
                  )}
                </div>
              </div>
              <button
                type="button"
                className="pst-toggle"
                aria-label={paused ? 'Play the example' : 'Pause the example'}
                onClick={() => setPaused(!paused)}
              >
                <Icon name={paused ? 'play' : 'pause'} />
              </button>
              <span className="pst-example">Example</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
