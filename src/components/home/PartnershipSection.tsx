import type { ReactNode } from 'react'
import { BOOK_URL } from '@/components/layout/AskParts'
import useReveal from '@/hooks/useReveal'

function SetupVisual() {
  return (
    <ul className="prt-setup">
      {[
        'Your model and memo templates',
        'Your sources and internal research',
        'The workflows you run most',
      ].map((item) => (
        <li key={item}>
          <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
            <path d="m3.5 8.4 3 3 6-6.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          {item}
        </li>
      ))}
    </ul>
  )
}

// four working weeks, one check-in each
function WeeksVisual() {
  return (
    <div className="prt-weeks">
      {[1, 2, 3, 4].map((week) => (
        <div key={week}>
          <span className="prt-week-days">
            {[1, 2, 3, 4, 5].map((day) => (
              <i key={day} className={day === 3 ? 'is-on' : undefined} />
            ))}
          </span>
          <span className="prt-week-label">Week {week}</span>
        </div>
      ))}
    </div>
  )
}

function RequestVisual() {
  return (
    <div className="prt-thread">
      <p className="prt-msg">Can we check a whole range of cells at once?</p>
      <p className="prt-msg prt-msg--us">
        <span className="prt-tag">Shipped</span>
        Select the range and step through every source
      </p>
    </div>
  )
}

/** `lane` is the x of each line at the top and bottom of the row, in % of the lane. */
const STAGES: {
  when: string
  title: string
  body: string
  lane: [number, number]
  visual: ReactNode
}[] = [
  {
    when: 'Week one',
    title: 'We learn how your firm works',
    body: 'We go through your process with your team, then onboard everyone with your templates, sources and workflows in place',
    lane: [18, 34],
    visual: <SetupVisual />,
  },
  {
    when: 'Every week',
    title: 'We stay close',
    body: 'A regular check-in with our team, so questions get answered while the work is still open',
    lane: [34, 50],
    visual: <WeeksVisual />,
  },
  {
    when: 'As you work',
    title: 'Your feedback gets built',
    body: 'Tell us what would save your team time. Useful features ship fast and go straight into your workflow',
    lane: [50, 50],
    visual: <RequestVisual />,
  },
]

/** Two lines, the client's team and ours, that close in row by row until they run as one. */
function Lane({ from, to }: { from: number; to: number }) {
  const merged = from === 50
  const line = (a: number, b: number) => `M${a} 0V45C${a} 80 ${b} 65 ${b} 100`
  return (
    <div className="prt-lane" aria-hidden="true">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none">
        {!merged && <path className="prt-line prt-line--you" d={line(from, to)} />}
        <path className="prt-line" d={line(100 - from, 100 - to)} />
      </svg>
      {merged ? (
        <span className="prt-node prt-node--one" style={{ left: '50%' }}>
          <b>One team</b>
        </span>
      ) : (
        <>
          <span className="prt-tie" style={{ left: `${from}%`, right: `${from}%` }} />
          <span className="prt-node prt-node--you" style={{ left: `${from}%` }}>
            {from === 18 && <b>You</b>}
          </span>
          <span className="prt-node" style={{ left: `${100 - from}%` }}>
            {from === 18 && <b>Us</b>}
          </span>
        </>
      )}
    </div>
  )
}

/** Sticky headline on the left, the two lines running down between the stages. */
export default function PartnershipSection({ id = 'partnership' }: { id?: string }) {
  const frameRef = useReveal<HTMLDivElement>({ threshold: 0.08 })
  return (
    <section className="x4e-sec" id={id}>
      <div className="wrap">
        <div className="x4e-frame prt-frame" ref={frameRef}>
          <div className="prt-intro">
            <div className="prt-intro-in x4e-reveal">
              <h2>
                An extension of your <span className="ttl-hl">research team</span>
              </h2>
              <p>
                FinSynth comes with the people who build it. We learn how your firm works, set it up
                with you and keep improving it around your feedback
              </p>
              <a className="x4e-head-cta" href={BOOK_URL} target="_blank" rel="noopener noreferrer">
                Talk to Us
              </a>
            </div>
          </div>
          <ol className="prt-stages">
            {STAGES.map((s) => (
              <li className="prt-stage" key={s.when}>
                <Lane from={s.lane[0]} to={s.lane[1]} />
                <div className="prt-stage-body">
                  <span className="prt-when">{s.when}</span>
                  <h3>{s.title}</h3>
                  <p>{s.body}</p>
                  <div className="prt-visual" aria-hidden="true">
                    {s.visual}
                  </div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
