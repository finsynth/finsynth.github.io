import ExcelMark from '@/components/visuals/ExcelMark'
import { ADDIN_URL, APP_HREF } from '@/components/layout/AskParts'

export default function ProductCtas() {
  return (
    <>
      <a className="x4e-head-cta" href={ADDIN_URL} target="_blank" rel="noopener noreferrer">
        <ExcelMark />
        Install add-in
      </a>
      <a className="x4e-head-cta" href={APP_HREF} target="_blank" rel="noopener noreferrer">
        Open web app
      </a>
    </>
  )
}
