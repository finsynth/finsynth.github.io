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

// bar heights in %, 0 while the other side is talking
const YOU = [30, 55, 80, 45, 95, 60, 35, 0, 0, 0, 0, 0, 0, 0, 40, 75, 50, 90, 30, 0, 0, 0, 0, 0]
const US = [0, 0, 0, 0, 0, 0, 0, 35, 70, 50, 100, 65, 85, 40, 0, 0, 0, 0, 0, 45, 90, 60, 75, 35]

/** The weekly call as a voice trace: one row each, taking turns. */
function CallVisual() {
  return (
    <div className="prt-call">
      <p>Weekly check-in</p>
      {[
        { who: 'You', bars: YOU },
        { who: 'Us', bars: US },
      ].map(({ who, bars }) => (
        <div className={`prt-voice prt-voice--${who.toLowerCase()}`} key={who}>
          <b>{who}</b>
          <span>
            {bars.map((h, i) => (
              <i
                key={i}
                className={h ? 'is-on' : undefined}
                style={{ height: h ? `${h}%` : undefined, animationDelay: `${i * 0.12}s` }}
              />
            ))}
          </span>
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

const STAGES: { when: string; title: string; body: string; visual: ReactNode }[] = [
  {
    when: 'Week one',
    title: 'We learn how your firm works',
    body: 'We go through your process with your team, then onboard everyone with your templates, sources and workflows in place',
    visual: <SetupVisual />,
  },
  {
    when: 'Every week',
    title: 'We stay close',
    body: 'A regular check-in with our team, so questions get answered while the work is still open',
    visual: <CallVisual />,
  },
  {
    when: 'As you work',
    title: 'Your feedback gets built',
    body: 'Tell us what would save your team time. Useful features ship fast and go straight into your workflow',
    visual: <RequestVisual />,
  },
]

// what a firm gets from us whichever stage it is at
const POINTS = [
  {
    title: 'Built by people who know research',
    body: 'Our team has spent years in finance, so we already know how investment teams work',
  },
  {
    title: 'Ready on day one',
    body: 'Global coverage works out of the box. Your team can start with its first question',
  },
  {
    title: 'Better as AI moves forward',
    body: 'We bring new AI capabilities into FinSynth and fit them to your work as they arrive',
  },
]

const MID = 165
const STRANDS = [-48, -36, -24, -12, 0, 12, 24, 36, 48]
/** One strand of light, from its own height on the left to the shared line at x = 1000. */
const strand = (y: number) => `M-10 ${y}C420 ${y} 560 ${MID} 1000 ${MID}`
/** Where the middle strands pass the centre of each column, in % of the 1200 x 330 box. */
const NODES = [
  { x: 16.67, y: 23.8 },
  { x: 50, y: 40.8 },
]

/** Two beams, the client's team and ours, that close in until they run as one. */
function Beams() {
  return (
    <div className="prt-beams" aria-hidden="true">
      <svg viewBox="0 0 1200 330" preserveAspectRatio="none" fill="none">
        {[
          { side: 'you', y: 70 },
          { side: 'us', y: 260 },
        ].map(({ side, y }) => (
          <g className={`prt-beam prt-beam--${side}`} key={side}>
            <path className="prt-glow" d={strand(y)} />
            {STRANDS.map((off) => (
              <path key={off} d={strand(y + off)} opacity={off ? 0.6 - Math.abs(off) / 110 : 1} />
            ))}
            {[-24, 0, 24].map((off, i) => (
              <path
                className="prt-pulse"
                key={off}
                d={strand(y + off)}
                pathLength={100}
                style={{ animationDelay: `${i * -1.7}s` }}
              />
            ))}
          </g>
        ))}
        <g className="prt-beam prt-beam--one">
          <path className="prt-glow" d={`M930 ${MID}H1210`} />
          <path d={`M985 ${MID}H1210`} />
        </g>
      </svg>
      {NODES.map(({ x, y }, i) => (
        <span key={x}>
          <i className="prt-tie" style={{ left: `${x}%`, top: `${y}%` }} />
          <i className="prt-node" style={{ left: `${x}%`, top: `${y}%` }}>
            {i === 0 && <b>You</b>}
          </i>
          <i className="prt-node prt-node--us" style={{ left: `${x}%`, top: `${100 - y}%` }}>
            {i === 0 && <b>Us</b>}
          </i>
        </span>
      ))}
      <i className="prt-tie" style={{ left: '83.33%', top: '50%' }} />
      <i className="prt-node prt-node--one" style={{ left: '83.33%', top: '50%' }}>
        <b>One team</b>
      </i>
    </div>
  )
}

/** The shared section format: head row, stage, then one column of copy per stage of the work. */
export default function PartnershipSection({ id = 'partnership' }: { id?: string }) {
  const frameRef = useReveal<HTMLDivElement>({ threshold: 0.08 })
  return (
    <section className="x4e-sec" id={id}>
      <div className="wrap">
        <div className="x4e-frame prt" ref={frameRef}>
          <div className="x4e-head x4e-reveal">
            <div className="x4e-head-copy">
              <h2>
                An extension of your <span className="ttl-hl">research team</span>
              </h2>
              <p>
                FinSynth comes with the people who build it. We learn how your firm works, set it up
                with you and keep improving it around your feedback
              </p>
            </div>
            <a className="x4e-head-cta" href={BOOK_URL} target="_blank" rel="noopener noreferrer">
              Contact Sales
            </a>
          </div>
          <div className="prt-body">
            <div className="prt-ground">
              <Beams />
            </div>
            <ol className="prt-stages">
              {STAGES.map((s) => (
                <li key={s.when}>
                  <div className="prt-visual" aria-hidden="true">
                    {s.visual}
                  </div>
                  <div className="prt-copy">
                    <span className="prt-when">{s.when}</span>
                    <h3>{s.title}</h3>
                    <p>{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <ul className="prt-points">
              {POINTS.map(({ title, body }) => (
                <li className="prt-copy" key={title}>
                  <h3>{title}</h3>
                  <p>{body}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  )
}
