import { Copy, Cta, STAGES, Title } from '@/components/home/partnershipParts'
import useAutoplay from '@/hooks/useAutoplay'
import useReveal from '@/hooks/useReveal'

// what the client's workspace looks like in each stage, in the order of STAGES
const WORKSPACE: { tiles: [string, string][]; talk: { us?: boolean; text: string }[] }[] = [
  {
    tiles: [
      ['Your templates', 'In place'],
      ['Your sources', 'Connected'],
      ['Internal research', 'In the Dataroom'],
      ['Your team', 'Onboarded'],
    ],
    talk: [
      { us: true, text: 'Everything is in. Your team can start today' },
      { text: 'Starting with the comps template' },
    ],
  },
  {
    tiles: [
      ['Weekly check-in', 'Today'],
      ['Open questions', 'Answered'],
      ['Comps template', 'Updated'],
      ['New analyst', 'Onboarded'],
    ],
    talk: [
      { us: true, text: 'Anything slowing you down this week?' },
      { text: 'Checking citations one cell at a time' },
    ],
  },
  {
    tiles: [
      ['Range review', 'Shipped'],
      ['Earnings update', 'Saved as a skill'],
      ['IC memo', 'In your format'],
      ['Snowflake', 'Connected'],
    ],
    talk: [
      { text: 'Can we check a whole range of cells at once?' },
      { us: true, text: 'You can now. Select the range and step through every source' },
    ],
  },
]

/* workspace: a full blue panel, the stages opening one at a time beside the client's own workspace */
export default function PartnershipWorkspace() {
  const frameRef = useReveal<HTMLDivElement>({ threshold: 0.08 })
  const { ref, step, pick } = useAutoplay<HTMLDivElement>(STAGES.length, 6500)
  const now = WORKSPACE[step]
  return (
    <div className="x4e-frame prw" ref={frameRef}>
      <div className="prw-head x4e-reveal">
        <Title />
        <Copy />
      </div>
      <div className="prw-pane" ref={ref}>
        <div className="prw-rail">
          <ol>
            {STAGES.map((s, i) => (
              <li key={s.when} className={i === step ? 'is-on' : undefined}>
                <button type="button" aria-expanded={i === step} onClick={() => pick(i)}>
                  <span className="prw-when">{s.when}</span>
                  <span className="prw-title">{s.title}</span>
                </button>
                <div className="prw-body" inert={i !== step}>
                  <p>{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <Cta />
        </div>
        <div className="prw-card" aria-hidden="true">
          <div className="prw-card-head">
            Your firm’s workspace
            <span>Example</span>
          </div>
          <div className="prw-now" key={step}>
            <div className="prw-tiles">
              {now.tiles.map(([name, status]) => (
                <div key={name}>
                  <b>{name}</b>
                  <span>{status}</span>
                </div>
              ))}
            </div>
            <div className="prw-talk">
              {now.talk.map((m) => (
                <div className={m.us ? 'is-us' : undefined} key={m.text}>
                  <span>{m.us ? 'FinSynth' : 'Your team'}</span>
                  <p>{m.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
