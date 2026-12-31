import { BOOK_URL } from '@/components/layout/AskParts'
import useAutoplay from '@/hooks/useAutoplay'
import useReveal from '@/hooks/useReveal'

// `tiles` and `talk` are what the client's workspace shows during that stage
const STAGES: {
  when: string
  title: string
  body: string
  tiles: [string, string][]
  talk: { us?: boolean; text: string }[]
}[] = [
  {
    when: 'Week one',
    title: 'We learn how your firm works',
    body: 'We go through your process with your team, then onboard everyone with your templates, sources and workflows in place',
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
    when: 'Every week',
    title: 'We stay close',
    body: 'A regular check-in with our team, so questions get answered while the work is still open',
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
    when: 'As you work',
    title: 'Your feedback gets built',
    body: 'Tell us what would save your team time. Useful features ship fast and go straight into your workflow',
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

/** A full blue panel, the stages opening one at a time beside the client's own workspace. */
export default function PartnershipSection({ id = 'partnership' }: { id?: string }) {
  const frameRef = useReveal<HTMLDivElement>({ threshold: 0.08 })
  const { ref, step, pick } = useAutoplay<HTMLDivElement>(STAGES.length, 6500)
  const now = STAGES[step]
  return (
    <section className="x4e-sec" id={id}>
      <div className="wrap">
        <div className="x4e-frame prw" ref={frameRef}>
          <div className="prw-head x4e-reveal">
            <h2>
              An extension of your <span className="ttl-hl">research team</span>
            </h2>
            <p>
              FinSynth comes with the people who build it. We learn how your firm works, set it up
              with you and keep improving it around your feedback
            </p>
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
              <a className="x4e-head-cta" href={BOOK_URL} target="_blank" rel="noopener noreferrer">
                Talk to Us
              </a>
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
      </div>
    </section>
  )
}
