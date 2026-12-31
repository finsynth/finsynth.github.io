import type { ReactNode } from 'react'
import { BOOK_URL } from '@/components/layout/AskParts'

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
export const STAGES: {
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

export function Copy() {
  return (
    <p>
      FinSynth comes with the people who build it. We learn how your firm works, set it up with you
      and keep improving it around your feedback
    </p>
  )
}

export function Title() {
  return (
    <h2>
      An extension of your <span className="ttl-hl">research team</span>
    </h2>
  )
}

export function Cta() {
  return (
    <a className="x4e-head-cta" href={BOOK_URL} target="_blank" rel="noopener noreferrer">
      Talk to Us
    </a>
  )
}
