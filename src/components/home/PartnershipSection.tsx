import { useEffect, useRef, type ReactNode } from 'react'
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

type Card = { title: string; body: string; icon: string }

// each stage of the work, with what it brings; icons are 16 x 16 paths
const STAGES: { when: string; visual: ReactNode; cards: Card[] }[] = [
  {
    when: 'Week one',
    visual: <SetupVisual />,
    cards: [
      {
        title: 'We learn how your firm works',
        body: 'We go through your process with your team, then onboard everyone with your templates, sources and workflows in place',
        icon: 'M3 13.5v-11h6v11M9 6h4v7.5M1.5 13.5h13M5 5h2M5 7.5h2M5 10h2',
      },
      {
        title: 'Ready on day one',
        body: 'Global coverage works out of the box. Your team can start with its first question',
        icon: 'M9 2 3.5 9h4L7 14l5.5-7h-4z',
      },
    ],
  },
  {
    when: 'Every week',
    visual: <CallVisual />,
    cards: [
      {
        title: 'We stay close',
        body: 'A regular check-in with our team, so questions get answered while the work is still open',
        icon: 'M2.5 3h11v7.5H8l-3 2.5v-2.5H2.5zM5.5 6h5M5.5 8h3',
      },
      {
        title: 'Built by people who know research',
        body: 'Our team has spent years in finance, so we already know how investment teams work',
        icon: 'M2 11.5 6.5 7l3 3L14 4.5M10.5 4.5H14V8',
      },
    ],
  },
  {
    when: 'As you work',
    visual: <RequestVisual />,
    cards: [
      {
        title: 'Your feedback gets built',
        body: 'Tell us what would save your team time. Useful features ship fast and go straight into your workflow',
        icon: 'M8 10V2.5M5 5.5l3-3 3 3M2.5 9.5v4h11v-4',
      },
      {
        title: 'Better as AI moves forward',
        body: 'We bring new AI capabilities into FinSynth and fit them to your work as they arrive',
        icon: 'M8 2l1.5 4.5L14 8l-4.5 1.5L8 14l-1.5-4.5L2 8l4.5-1.5z',
      },
    ],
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

/**
 * The beams, then per stage a card and the copy in the format of HowStages: a numbered head and icon cards.
 * Drawn by the scroll: the beams run left to right, each stage lands as they reach it, then the cards one by one.
 */
function Lanes() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const stages = el.querySelectorAll('.prt-stages > li')
    const cards = el.querySelectorAll('.hw-card')
    let drawn = 0
    let raf = 0
    const update = () => {
      raf = 0
      const vh = window.innerHeight
      const at = (node: Element, from: number, to: number) =>
        (vh * from - node.getBoundingClientRect().top) / (vh * (from - to))
      // the drawing only moves forward, so scrolling back up never undoes it
      drawn = Math.max(drawn, Math.min(1, at(el, 0.85, 0.15)))
      el.style.setProperty('--drawn', drawn.toFixed(4))
      const stacked = window.innerWidth <= 900
      stages.forEach((li, i) => {
        if (stacked ? at(li, 0.8, 0) > 0 : drawn >= 0.25 + i * 0.3) li.classList.add('is-in')
      })
      cards.forEach((li, i) => {
        // two cards to a column; on desktop a row lands left to right
        if (at(li, 0.92 - (stacked ? 0 : (i >> 1) * 0.06), 0) > 0) li.classList.add('is-in')
      })
    }
    const onScroll = () => {
      raf ||= requestAnimationFrame(update)
    }
    update()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [])

  return (
    <div className="prt-body" ref={ref}>
      <div className="prt-ground">
        <Beams />
      </div>
      <ol className="prt-stages">
        {STAGES.map(({ when, visual, cards }, i) => (
          <li key={when}>
            <div className="prt-visual" aria-hidden="true">
              {visual}
            </div>
            <div className="prt-set">
              <div className="hw-grid-head">
                <span className="hw-num">0{i + 1}</span>
                <h3>{when}</h3>
              </div>
              <ul className="hw-cards">
                {cards.map(({ title, body, icon }) => (
                  <li className="hw-card" key={title}>
                    <svg
                      className="hw-pico"
                      viewBox="0 0 16 16"
                      aria-hidden="true"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.3"
                      strokeLinejoin="round"
                      strokeLinecap="round"
                    >
                      <path d={icon} />
                    </svg>
                    <h4>{title}</h4>
                    <p>{body}</p>
                  </li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

/** The shared section format: head row, then the stages of the work and what comes with them. */
export default function PartnershipSection({ id = 'partnership' }: { id?: string }) {
  const frameRef = useReveal<HTMLDivElement>({ threshold: 0.02 })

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
          <Lanes />
        </div>
      </div>
    </section>
  )
}
