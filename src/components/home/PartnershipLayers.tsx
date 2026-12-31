import type { ReactNode } from 'react'
import { Copy, Cta, STAGES, Title } from '@/components/home/partnershipParts'
import useAutoplay from '@/hooks/useAutoplay'
import useReveal from '@/hooks/useReveal'

const DEEP = 26
const RISE = 118
const LIFT = 46

// drawn flat in a 216 square, then laid onto each slab's top face
const MARKS: ReactNode[] = [
  // the firm's own templates and sources
  <g key="setup">
    <rect x="58" y="46" width="100" height="124" rx="8" />
    <path d="M78 78h60M78 102h60M78 126h36" />
  </g>,
  // the weekly check-in
  <g key="weekly">
    <rect x="46" y="54" width="124" height="112" rx="8" />
    <path d="M46 86h124M78 40v26M138 40v26M88 126l14 14 28-30" />
  </g>,
  // a request turned into a feature
  <g key="built">
    <path d="M52 56h112a8 8 0 0 1 8 8v68a8 8 0 0 1-8 8h-60l-30 28v-28H52a8 8 0 0 1-8-8V64a8 8 0 0 1 8-8Z" />
    <path d="M108 76v44M86 98h44" />
  </g>,
]

function Stack({ step }: { step: number }) {
  return (
    <svg className="pry-stack" viewBox="30 160 412 526" aria-hidden="true">
      {STAGES.map((s, i) => {
        const top = 430 - i * RISE
        const on = i === step
        return (
          <g
            key={s.when}
            className={`pry-slab${on ? ' is-on' : ''}`}
            style={{ transform: `translateY(${i > step ? -LIFT : 0}px)` }}
          >
            <polygon
              className="pry-left"
              points={`48.9,${top + 108} 236,${top + 216} 236,${top + 216 + DEEP} 48.9,${top + 108 + DEEP}`}
            />
            <polygon
              className="pry-right"
              points={`423.1,${top + 108} 236,${top + 216} 236,${top + 216 + DEEP} 423.1,${top + 108 + DEEP}`}
            />
            <polygon
              className="pry-top"
              points={`236,${top} 423.1,${top + 108} 236,${top + 216} 48.9,${top + 108}`}
            />
            <g className="pry-mark" transform={`matrix(.866 .5 -.866 .5 236 ${top})`}>
              {MARKS[i]}
            </g>
          </g>
        )
      })}
    </svg>
  )
}

/* layers: each stage is a slab laid on the one before, listed beside the stack */
export default function PartnershipLayers() {
  const frameRef = useReveal<HTMLDivElement>({ threshold: 0.08 })
  const { ref, step, pick } = useAutoplay<HTMLDivElement>(STAGES.length, 4500)
  return (
    <div className="x4e-frame pry" ref={frameRef}>
      <div className="pry-head x4e-reveal">
        <Title />
        <Copy />
      </div>
      <div className="pry-pane" ref={ref}>
        <div className="pry-stage">
          <Stack step={step} />
        </div>
        <ol className="pry-list">
          {STAGES.map((s, i) => (
            <li key={s.when}>
              <button type="button" aria-pressed={i === step} onClick={() => pick(i)}>
                <span className="prt-when">{s.when}</span>
                <span className="pry-title">{s.title}</span>
                <span className="pry-body">{s.body}</span>
              </button>
            </li>
          ))}
        </ol>
      </div>
      <div className="pry-band">
        <p>See how we would set it up for your firm</p>
        <Cta />
      </div>
    </div>
  )
}
