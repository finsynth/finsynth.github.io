import HowStages from '@/components/shared/HowStages'
import ProductCtas from '@/components/home/ProductCtas'
import ProductProcess from '@/components/home/ProductProcess'
import ProductSteps from '@/components/home/ProductSteps'
import useVariant from '@/hooks/useVariant'

/* The arrangement that ships. Preview the others with ?prod=grid|process|steps */
const PROD_VARIANTS = ['grid', 'process', 'steps'] as const
const PROD_DEFAULT = 'grid'

// Same pillars as the solutions pages (src/data/solutions.ts), worded for any research team.
const HOW = {
  titleNode: (
    <>
      One agent for your whole <span className="ttl-hl">research workflow</span>
    </>
  ),
  intro: 'The same agent, sources and templates, whether you work in Excel or on the web',
  steps: [
    {
      key: 'format',
      title: 'Your house format',
      body: 'Models, comps and memos built in your templates, the way your firm already works',
    },
    {
      key: 'dataroom',
      title: 'Dataroom',
      body: 'Keep broker notes, expert call transcripts and internal research in folders, and attach them to any session',
    },
    {
      key: 'mcp',
      title: 'MCP connectors',
      body: 'Connect FinSynth to your own data and tools, like Snowflake and Microsoft 365',
    },
    {
      key: 'workflows',
      title: 'Runs your research workflows',
      body: 'Screening, getting up to speed, models and valuation, memos and reviews, all from one agent',
    },
    {
      key: 'surfaces',
      title: 'Works in Excel and on the web',
      body: 'Use it as an Excel add-in inside your existing models, or in the web app for research and memos',
    },
    {
      key: 'skills',
      title: 'Skills for repeat workflows',
      body: 'Teach FinSynth your earnings update or comps routine once, then run it across every name you cover',
    },
    {
      key: 'cited',
      title: 'Every output cited',
      body: 'Each number and claim links to the exact line in the filing, release, transcript or your own documents',
    },
    {
      key: 'review',
      title: 'Review citations',
      body: 'Select a range of cells and step through the source of every number in one pass',
    },
  ],
}

export default function ProductSection({ id = 'product' }: { id?: string }) {
  const variant = useVariant('prod', PROD_VARIANTS, PROD_DEFAULT)
  if (variant === 'process') return <ProductProcess id={id} />
  if (variant === 'steps') return <ProductSteps id={id} />
  return <HowStages id={id} how={HOW} closing={<ProductCtas />} />
}
