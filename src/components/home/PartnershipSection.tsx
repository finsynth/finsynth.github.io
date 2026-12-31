import PartnershipLayers from '@/components/home/PartnershipLayers'
import PartnershipWorkspace from '@/components/home/PartnershipWorkspace'
import { Copy, Cta, STAGES, Title } from '@/components/home/partnershipParts'
import useReveal from '@/hooks/useReveal'
import useVariant from '@/hooks/useVariant'

/* The arrangement that ships. Preview the others with ?prt=lane|workspace|layers */
const PRT_VARIANTS = ['lane', 'workspace', 'layers'] as const
const PRT_DEFAULT = 'lane'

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

function StageText({ stage }: { stage: (typeof STAGES)[number] }) {
  return (
    <>
      <span className="prt-when">{stage.when}</span>
      <h3>{stage.title}</h3>
      <p>{stage.body}</p>
    </>
  )
}

/* lane: sticky headline on the left, the two lines running down between the stages */
function LaneLayout() {
  const frameRef = useReveal<HTMLDivElement>({ threshold: 0.08 })
  return (
    <div className="x4e-frame prt-frame" ref={frameRef}>
      <div className="prt-intro">
        <div className="prt-intro-in x4e-reveal">
          <Title />
          <Copy />
          <Cta />
        </div>
      </div>
      <ol className="prt-stages">
        {STAGES.map((s) => (
          <li className="prt-stage" key={s.when}>
            <Lane from={s.lane[0]} to={s.lane[1]} />
            <div className="prt-stage-body">
              <StageText stage={s} />
              <div className="prt-visual" aria-hidden="true">
                {s.visual}
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  )
}

const LAYOUTS = { lane: LaneLayout, workspace: PartnershipWorkspace, layers: PartnershipLayers }

export default function PartnershipSection({ id = 'partnership' }: { id?: string }) {
  const Layout = LAYOUTS[useVariant('prt', PRT_VARIANTS, PRT_DEFAULT)]
  return (
    <section className="x4e-sec prt" id={id}>
      <div className="wrap">
        <Layout />
      </div>
    </section>
  )
}
