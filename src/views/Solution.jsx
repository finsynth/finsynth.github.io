import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from 'react'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import SectionRule from '@/components/layout/SectionRule'
import Faq from '@/components/shared/Faq'
import Testimonial from '@/components/shared/Testimonial'
import useReveal from '../hooks/useReveal'
import { BOOK_URL, APP_HREF } from '@/components/layout/AskParts'
import { SOLUTIONS } from '../data/solutions'
import HowStages, { Cursor } from '@/components/shared/HowStages'
import FlutedGlass from '@/components/visuals/FlutedGlass'

/* Visuals are sized in em off the stage so they scale down on a phone instead of re-flowing. */

function Tick() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="m3.5 8.5 3 3 6-6.5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Src({ children }) {
  return <span className="sol-src">{children}</span>
}

/* a tick clock that starts once the stage is in view; reduced motion holds
   the last tick (the finished state) */
/* a use case's first screen rests on its finished state until the stage is in
   view, so a fast scroll past never meets an empty mock; once in view the loop
   starts over and builds. Later screens of the same stage are being watched,
   so they build from the start. The stage sets this for the screens inside it */
const RestCtx = createContext(false)
const REST_DWELL = 2600

function useTicks(total, ms, ref, paused = false) {
  const rest = useContext(RestCtx)
  const [t, setT] = useState(rest ? total - 1 : 0)
  useEffect(() => {
    const el = ref.current
    if (!el || paused) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setT(total - 1)
      return
    }
    let id
    let wait
    /* a resting screen holds its finished state for a beat after it comes into
       view before the loop starts over, so the reader lands on a filled mock
       rather than on the first empty tick */
    let dwell = rest ? REST_DWELL : 0
    const io = new IntersectionObserver(
      ([e]) => {
        clearInterval(id)
        clearTimeout(wait)
        if (!e.isIntersecting) return
        wait = setTimeout(() => {
          dwell = 0
          id = setInterval(() => setT((v) => (v + 1) % total), ms)
        }, dwell)
      },
      { threshold: 0.35 },
    )
    io.observe(el)
    return () => {
      io.disconnect()
      clearInterval(id)
      clearTimeout(wait)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total, ms, ref, paused])
  return t
}

const SCREEN_ROWS = [
  ['Crocs', '+120bp', 'Raised', 'Q3 FY26 release'],
  ['Deckers', '+110bp', 'Raised', 'Q2 FY26 call'],
  ['On Holding', '+90bp', 'Reiterated', 'H1 FY26 release'],
  ['Birkenstock', '+70bp', 'Raised', 'Q3 FY26 call'],
  ['Skechers', '+50bp', 'Raised', 'Q3 FY26 release'],
  ['Columbia', '+30bp', 'Reiterated', 'Q3 FY26 call'],
]
const SCREEN_CRITERIA = [
  'Gross margin inflected',
  'Guidance raised or held',
  'Pricing holding on the call',
]
/* The Crocs line is the one the thesis stage cites; change both together. */
const SCREEN_CITES = [
  {
    doc: 'Q3 FY26 release',
    where: 'p. 2',
    before: 'Adjusted gross margin was 59.6%, ',
    mark: 'up 120 basis points',
    after: ' on the prior year, driven by channel mix and lower freight.',
  },
  {
    doc: 'Q2 FY26 call',
    where: 'p. 4',
    before: 'Given the first half, ',
    mark: 'we are raising our full-year outlook',
    after: ', with gross margin now expected to be up around 110 basis points.',
  },
  {
    doc: 'H1 FY26 release',
    where: 'p. 3',
    before: 'Gross profit margin ',
    mark: 'improved by 90 basis points',
    after: ' to 60.9%, on a higher DTC share and lower freight costs.',
  },
]

/* Measured in the stage's own coordinates so the wire and pointer scale with the stage. */
function useWire(ref, t, chipSel) {
  const [geo, setGeo] = useState(null)
  useLayoutEffect(() => {
    const wrap = ref.current
    if (!wrap) return
    const measure = () => {
      const chip = wrap.querySelector(chipSel)
      const card = wrap.querySelector('.sol-excerpt--cite')
      const mark = wrap.querySelector('.sol-excerpt--cite mark.is-on')
      if (!chip || !card || !mark) {
        setGeo(null)
        return
      }
      const w = wrap.getBoundingClientRect()
      const a = chip.getBoundingClientRect()
      const d = card.getBoundingClientRect()
      const b = mark.getClientRects()[0] || mark.getBoundingClientRect()
      /* a card that sits under the chip (the larger card on the glass) takes
         the wire on its top edge, just right of the chip, so the line drops
         down the panel's margin and not across the chips below; a card
         beside the chip takes it on its left edge, level with the lit line */
      const over = d.left < a.right
      setGeo({
        w: w.width,
        h: w.height,
        over,
        x1: a.right - w.left,
        y1: a.top + a.height / 2 - w.top,
        x2: (over ? Math.min(a.right + a.height * 0.9, d.right - a.height) : d.left) - w.left,
        y2:
          (over ? d.top : Math.min(Math.max(b.top + b.height / 2, d.top + 8), d.bottom - 8)) -
          w.top,
        cx: a.left + a.width * 0.62 - w.left,
        cy: a.top + a.height * 0.45 - w.top,
      })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(wrap)
    return () => ro.disconnect()
  }, [ref, t, chipSel])
  return geo
}

/* keyed on the tick so the wire redraws for each new source */
function Wire({ geo, tick }) {
  if (!geo) return null
  const dx = (geo.x2 - geo.x1) * 0.5
  const d = geo.over
    ? `M${geo.x1} ${geo.y1} C${geo.x2} ${geo.y1}, ${geo.x2} ${geo.y1}, ${geo.x2} ${geo.y1 + (geo.x2 - geo.x1)} L${geo.x2} ${geo.y2}`
    : `M${geo.x1} ${geo.y1} C${geo.x1 + dx} ${geo.y1}, ${geo.x2 - dx} ${geo.y2}, ${geo.x2} ${geo.y2}`
  return (
    <>
      <svg
        className="sol-wire"
        width={geo.w}
        height={geo.h}
        viewBox={`0 0 ${geo.w} ${geo.h}`}
        aria-hidden="true"
        key={`w${tick}`}
      >
        <path d={d} pathLength="1" />
        <circle cx={geo.x2} cy={geo.y2} r="3" />
      </svg>
      <Cursor x={geo.cx} y={geo.cy} />
    </>
  )
}

/* cite: the list starts full and the scene walks its sources. No prompt: no run; the criteria tick beside the sheet (the sell side's sector view). */
const SCREEN_PROMPT =
  'Screen US consumer for footwear names where gross margin inflected this quarter, guidance was raised or held, and management said pricing is holding on the last call'
const SCREEN_CALLS = [
  { fn: 'screen_universe', arg: 'US consumer, footwear', n: '1,840' },
  { fn: 'pull_financials', arg: 'gross margin inflected, 8 quarters', n: '212' },
  { fn: 'read_guidance', arg: 'latest release, FY guidance vs prior', n: '64' },
  { fn: 'search_transcripts', arg: '"pricing" on the last call', n: '23' },
  { fn: 'rank_matches', arg: 'all three criteria, by margin move', n: '6' },
]
const SCREEN_SAY = '6 names match on all three, each sourced to its filing'
function ScreenVisual({
  cite = false,
  title = 'US consumer · screen',
  tag = '1,840 names',
  criteria = SCREEN_CRITERIA,
  head = 'Shortlist',
  status = ['Screening 1,840 names', '6 names match'],
  prompt = SCREEN_PROMPT,
  say = SCREEN_SAY,
}) {
  const ref = useRef(null)
  const HOLD = 8
  const run = Boolean(prompt) && !cite
  /* run: the prompt alone, two ticks a call, the sheet, a row a tick, a hold */
  const outAt = 1 + SCREEN_CALLS.length * 2
  const total = cite
    ? SCREEN_CITES.length
    : run
      ? outAt + 1 + SCREEN_ROWS.length + 2
      : SCREEN_ROWS.length + criteria.length + HOLD
  const t = useTicks(total, cite ? 2400 : run ? 520 : 620, ref)
  const out = cite || !run || t >= outAt
  const crit = cite ? criteria.length : Math.min(t, criteria.length)
  const rows = cite
    ? SCREEN_ROWS.length
    : run
      ? Math.max(0, t - outAt)
      : Math.max(0, t - criteria.length)
  const done = rows >= SCREEN_ROWS.length
  const sel = cite ? t : -1
  const c = cite ? SCREEN_CITES[t] : null
  const geo = useWire(ref, sel, '.sol-screen tr.is-sel .sol-src')
  const chat = Boolean(prompt)
  const shortlist = (
    <table className="sol-upd sol-screen">
      <thead>
        <tr>
          <th>Name</th>
          <th>GM, y/y</th>
          <th>Guidance</th>
          <th>Source</th>
        </tr>
      </thead>
      <tbody>
        {SCREEN_ROWS.map(([name, gm, guide, src], i) => (
          <tr key={name} className={`${i < rows ? 'is-on' : ''}${i === sel ? ' is-sel' : ''}`}>
            <td>{name}</td>
            <td>{gm}</td>
            <td>{guide}</td>
            <td>
              <Src>{src}</Src>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
  const statusIco = (
    <span className="sol-status-ico">
      <span className="sol-status-spin" />
      <span className="sol-status-check">
        <svg
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M2.5 6.2 5 8.6l4.5-5.2" />
        </svg>
      </span>
    </span>
  )
  return (
    <div
      className={`sol-stage sol-stage--focus${chat ? ' sol-stage--chat' : ''}${out ? '' : ' sol-stage--run'}`}
      ref={ref}
      aria-hidden="true"
    >
      {chat ? (
        <div className="sol-panel sol-pane sol-main sol-pane--screen">
          <div className="sol-pane-ask">
            <span className="sol-pane-dot" />
            <p>{prompt}</p>
          </div>
          <div className="sol-panel-in">
            <div className="sol-pane-body">
              <p
                className={`sol-pane-say sol-pane-say--status${done ? ' is-done' : ''}`}
                key={done ? 'done' : 'live'}
              >
                {statusIco}
                <span>{done ? say : status[0]}</span>
              </p>
              {out ? (
                <div className="sol-sheet sol-pane-out">{shortlist}</div>
              ) : (
                <div className="sol-run sol-pane-calls">
                  <ol>
                    {SCREEN_CALLS.map((call, i) => (
                      <li
                        key={call.fn}
                        className={t >= 2 + i * 2 ? 'is-done' : t >= 1 + i * 2 ? 'is-live' : ''}
                      >
                        <span className="sol-run-ico">
                          <span className="sol-run-spin" />
                          <Tick />
                        </span>
                        <code>{call.fn}</code>
                        <span className="sol-run-arg">{call.arg}</span>
                        <em>{call.n} names</em>
                      </li>
                    ))}
                  </ol>
                </div>
              )}
            </div>
            <div className="sol-pane-in">
              <span>Ask FinSynth</span>
              <b>Send ↵</b>
            </div>
          </div>
        </div>
      ) : (
        <div className="sol-panel sol-sheet sol-sheet--screen sol-main">
          <div className="sol-sheet-title">
            {title}
            <em className="sol-sheet-tag">{tag}</em>
          </div>
          <div className="sol-panel-in">{shortlist}</div>
        </div>
      )}
      {c ? (
        <div className="sol-panel sol-aside sol-excerpt sol-excerpt--cite" key={t}>
          <div className="sol-aside-head">
            <Src>{c.doc}</Src>
            <span>{c.where}</span>
          </div>
          <div className="sol-panel-in">
            <p>
              {c.before}
              <mark className="is-on">{c.mark}</mark>
              {c.after}
            </p>
          </div>
        </div>
      ) : run ? (
        <div className="sol-panel sol-aside sol-stack sol-run-sum">
          <div className="sol-aside-head">
            <span>Tool calls</span>
            <b>{SCREEN_CALLS.length}</b>
          </div>
          <ul className="sol-panel-in">
            {SCREEN_CALLS.map((call) => (
              <li key={call.fn} className="is-on">
                <Tick />
                <span>{call.fn}</span>
                <em>{call.n}</em>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <div className="sol-panel sol-aside sol-stack">
          <div className="sol-aside-head">
            <span>{head}</span>
            <b>
              {Math.min(rows, SCREEN_ROWS.length)} / {SCREEN_ROWS.length}
            </b>
          </div>
          <ul className="sol-panel-in">
            {criteria.map((cr, i) => (
              <li key={cr} className={i < crit ? 'is-on' : ''}>
                <Tick />
                <span>{cr}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
      <Wire geo={geo} tick={t} />
      {!chat && (
        <div className={`sol-status${done ? ' is-done' : ''}`}>
          {statusIco}
          <span className="sol-status-lbls">
            <span>{status[0]}</span>
            <span>{status[1]}</span>
          </span>
        </div>
      )}
    </div>
  )
}

/* line = the release sentence each reported figure comes from; the two margin rows are the fund's formulas and recalculate. */
const EARN_ROWS = [
  { label: 'Revenue', prior: '1,184.2', now: '1,284.6' },
  { label: 'Gross profit', prior: '470.1', now: '512.5' },
  { label: 'Gross margin', fx: true, prior: '39.7%', now: '39.9%', after: 1 },
  { label: 'Adj. EBITDA', prior: '196.4', now: '208.3' },
  { label: 'EBITDA margin', fx: true, prior: '16.6%', now: '16.2%', after: 2 },
  { label: 'Diluted EPS', prior: '0.84', now: '0.91' },
]
const EARN_INPUTS = EARN_ROWS.filter((r) => !r.fx)

/* Two ticks a row (the row lights, the cell fills), then a hold. */
function EarningsVisual() {
  const ref = useRef(null)
  const HOLD = 8
  const t = useTicks(EARN_INPUTS.length * 2 + HOLD, 620, ref)
  const cur = Math.floor(t / 2)
  const filled = (k) => t >= k * 2 + 1
  const done = filled(EARN_INPUTS.length - 1)
  let k = -1
  return (
    <div className="sol-stage sol-stage--focus" ref={ref} aria-hidden="true">
      <div className="sol-panel sol-sheet sol-sheet--earn sol-main">
        <div className="sol-sheet-title">
          Crocs · model<em className="sol-sheet-tag">Your layout</em>
        </div>
        <div className="sol-panel-in">
          <table className="sol-upd">
            <thead>
              <tr>
                <th>USD m</th>
                <th>Q3 FY25A</th>
                <th className="is-col">Q3 FY26A</th>
              </tr>
            </thead>
            <tbody>
              {EARN_ROWS.map((r) => {
                if (r.fx) {
                  return (
                    <tr key={r.label} className="is-derived">
                      <td>{r.label}</td>
                      <td>{r.prior}</td>
                      <td className={`sol-upd-cell${filled(r.after) ? ' is-filled' : ''}`}>
                        <span>{r.now}</span>
                      </td>
                    </tr>
                  )
                }
                k += 1
                const i = k
                return (
                  <tr key={r.label} className={cur === i && !filled(i) ? 'is-lit' : ''}>
                    <td>{r.label}</td>
                    <td>{r.prior}</td>
                    <td className={`sol-upd-cell${filled(i) ? ' is-filled' : ''}`}>
                      <span>{r.now}</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
      <div className={`sol-status${done ? ' is-done' : ''}`}>
        <span className="sol-status-ico">
          <span className="sol-status-spin" />
          <span className="sol-status-check">
            <svg
              viewBox="0 0 12 12"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2.5 6.2 5 8.6l4.5-5.2" />
            </svg>
          </span>
        </span>
        <span className="sol-status-lbls">
          <span>Updating from the release</span>
          <span>Model updated</span>
        </span>
      </div>
    </div>
  )
}

const OVERVIEW_SOURCES = [
  ['FY25 10-K', 'Filing'],
  ['Q3 release', 'Filing'],
  ['Q3 call', 'Transcript'],
  ['Broker notes', 'Dataroom'],
  ['Expert call', 'Dataroom'],
]
const OVERVIEW_SECTIONS = [
  {
    h: 'Business',
    p: 'Casual footwear in two brands, Crocs (79% of revenue) and HEYDUDE (21%), sold wholesale and through its own stores and sites',
    src: 'FY25 10-K, p. 41',
  },
  {
    h: 'Key metrics',
    kpis: [
      ['Revenue FY25', '$4.2bn'],
      ['Margin', '25.1%'],
      ['DTC growth', '+11%'],
      ['Leverage', '1.4x'],
    ],
  },
  {
    h: 'Management is saying',
    p: 'Targets 200bp of margin expansion by FY28 as its own channels pass half of the mix',
    src: 'Q3 FY26 call',
  },
]

function BriefSection({ s, className = '' }) {
  return (
    <section className={className}>
      <h5>{s.h}</h5>
      {s.kpis ? (
        <dl className="sol-brief-kpis">
          {s.kpis.map(([dt, dd]) => (
            <div key={dt}>
              <dt>{dt}</dt>
              <dd>{dd}</dd>
            </div>
          ))}
        </dl>
      ) : (
        <p>
          {s.p} <Src>{s.src}</Src>
        </p>
      )}
    </section>
  )
}

function SourceStack({ head, sources, on = false }) {
  return (
    <div className="sol-panel sol-aside sol-stack">
      <div className="sol-aside-head">
        <span>{head[0]}</span>
        <b>{head[1]}</b>
      </div>
      <ul className="sol-panel-in">
        {sources.map(([name, kind]) => (
          <li key={name} className={on ? 'is-on' : ''}>
            <Tick />
            <span>{name}</span>
            <em>{kind}</em>
          </li>
        ))}
      </ul>
    </div>
  )
}

function OverviewVisual({
  title = 'Crocs · overview',
  tag = 'Drafted by Fia',
  sections = OVERVIEW_SECTIONS,
  head = ['Sources read', '14 / 14'],
  sources = OVERVIEW_SOURCES,
}) {
  return (
    <div className="sol-stage sol-stage--focus" aria-hidden="true">
      <div className="sol-panel sol-main sol-brief">
        <div className="sol-sheet-title">
          {title}
          <em className="sol-sheet-tag">{tag}</em>
        </div>
        <div className="sol-brief-body sol-panel-in">
          {sections.map((s) => (
            <BriefSection key={s.h} s={s} />
          ))}
        </div>
      </div>
      <SourceStack head={head} sources={sources} />
    </div>
  )
}

/* One tick a section, then a hold on the finished draft. */
const MEMO_SECTIONS = [
  {
    h: 'Thesis',
    p: 'Own channels pass half of the mix by FY27 and gross margin crosses 41%, two points ahead of the Street',
    src: 'Q3 FY26 call',
  },
  {
    h: 'Valuation',
    p: 'DCF value of $144.80 a share against $118.70 today, 22% upside; trades below the peer set on NTM EV/EBITDA',
    src: 'Fund_model_v12.xlsx',
  },
  {
    h: 'Risks',
    p: 'Promotional intensity rising in core categories; HEYDUDE wholesale still shrinking',
    src: 'Q3 FY26 10-Q, p. 18',
  },
  {
    h: 'Recommendation',
    p: 'Buy, 2% position, $140 target; revisit after the Q4 print',
    src: 'Your notes',
  },
]
const MEMO_SOURCES = [
  ['Fund model', 'Model'],
  ['FY25 10-K', 'Filing'],
  ['Q3 FY26 10-Q', 'Filing'],
  ['Q3 call', 'Transcript'],
  ['Broker notes', 'Dataroom'],
]
function MemoVisual({
  title = 'Crocs · investment memo',
  tag = 'Your template',
  sections = MEMO_SECTIONS,
  sources = MEMO_SOURCES,
  head = ['Drafted from', `${sources.length} sources`],
  status = ['Drafting the memo', 'Memo ready for review'],
}) {
  const ref = useRef(null)
  const HOLD = 5
  const t = useTicks(sections.length + HOLD, 1150, ref)
  const on = Math.min(t + 1, sections.length)
  const done = t >= sections.length
  return (
    <div className="sol-stage sol-stage--focus" ref={ref} aria-hidden="true">
      <div className="sol-panel sol-main sol-brief sol-memo">
        <div className="sol-sheet-title">
          {title}
          <em className="sol-sheet-tag">{tag}</em>
        </div>
        <div className="sol-brief-body sol-panel-in">
          {sections.map((s, i) => (
            <BriefSection key={s.h} s={s} className={i < on ? 'is-on' : ''} />
          ))}
        </div>
      </div>
      <SourceStack head={head} sources={sources} on />
      <div className={`sol-status${done ? ' is-done' : ''}`}>
        <span className="sol-status-ico">
          <span className="sol-status-spin" />
          <span className="sol-status-check">
            <svg
              viewBox="0 0 12 12"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2.5 6.2 5 8.6l4.5-5.2" />
            </svg>
          </span>
        </span>
        <span className="sol-status-lbls">
          <span>{status[0]}</span>
          <span>{status[1]}</span>
        </span>
      </div>
    </div>
  )
}

/* Forecast columns stay empty on purpose: the analyst starts there. */
const BUILD_YEARS = ['FY23A', 'FY24A', 'FY25A']
const BUILD_ROWS = [
  ['Revenue', '3,962', '4,102', '4,236'],
  ['Gross profit', '2,210', '2,398', '2,482'],
  ['EBITDA', '1,045', '1,118', '1,164'],
  ['Capex', '(110)', '(86)', '(95)'],
  ['Free cash flow', '782', '904', '948'],
]
const BUILD_PAGES = ['FY23 10-K · p. 41', 'FY24 10-K · p. 43', 'FY25 10-K · p. 44']
const DCF_OUT = [
  ['Enterprise value', '9,420'],
  ['Net debt', '(1,310)'],
  ['Equity value', '8,110'],
  ['Shares (m)', '56'],
  ['Value per share', '$144.80'],
]
const DCF_PRICE = '$118.70'
const DCF_UPSIDE = '+22%'

/* Two ticks a year (column lights, then fills), one for the recast, one for the DCF, then a hold. */
function ModelBuildVisual() {
  const ref = useRef(null)
  const HOLD = 8
  const t = useTicks(BUILD_YEARS.length * 2 + 2 + HOLD, 620, ref)
  const cur = Math.floor(t / 2)
  const filled = (c) => t >= c * 2 + 1
  const years = BUILD_YEARS.filter((_, c) => filled(c)).length
  const recast = t >= BUILD_YEARS.length * 2 + 1
  const done = t >= BUILD_YEARS.length * 2 + 2
  // a tick after the DCF tab lights, the window opens it on the output
  const dcf = t >= BUILD_YEARS.length * 2 + 3
  const srcCol = Math.min(cur, BUILD_YEARS.length - 1)
  return (
    <div className="sol-stage sol-stage--build" ref={ref} aria-hidden="true">
      <div className="sol-win-wrap">
        <div className="sol-panel sol-sheet sol-sheet--earn sol-win">
          <div className="sol-sheet-title">
            Crocs · {dcf ? 'DCF' : 'model'}
            <em className="sol-sheet-tag">{dcf ? 'WACC 8.6% · g 2.5%' : BUILD_PAGES[srcCol]}</em>
          </div>
          <div className="sol-panel-in">
            {dcf ? (
              <table className="sol-upd sol-dcf sol-dcf-out">
                <thead>
                  <tr>
                    <th>USD m</th>
                    <th className="is-col">Base</th>
                  </tr>
                </thead>
                <tbody>
                  {DCF_OUT.map((r, i) => (
                    <tr key={r[0]} className={i === DCF_OUT.length - 1 ? 'is-total' : ''}>
                      <td>{r[0]}</td>
                      <td className="sol-upd-cell is-filled">
                        <span>{r[1]}</span>
                      </td>
                    </tr>
                  ))}
                  <tr className="is-up">
                    <td>Upside to {DCF_PRICE}</td>
                    <td>
                      <span className="sol-dcf-up">{DCF_UPSIDE}</span>
                    </td>
                  </tr>
                </tbody>
              </table>
            ) : (
              <table className="sol-upd sol-dcf">
                <thead>
                  <tr>
                    <th>USD m</th>
                    {BUILD_YEARS.map((y) => (
                      <th key={y}>{y}</th>
                    ))}
                    <th className="is-col">FY26E</th>
                    <th className="is-col">FY27E</th>
                  </tr>
                </thead>
                <tbody>
                  {BUILD_ROWS.map((r, i) => (
                    <tr key={r[0]} className={i === BUILD_ROWS.length - 1 ? 'is-total' : ''}>
                      <td>{r[0]}</td>
                      {r.slice(1).map((v, c) => (
                        <td
                          key={c}
                          className={`sol-upd-cell${filled(c) ? ' is-filled' : cur === c ? ' is-lit' : ''}`}
                        >
                          <span>{v}</span>
                        </td>
                      ))}
                      <td className="is-fc" />
                      <td className="is-fc" />
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
        <div className={`sol-status${done ? ' is-done' : ''}`}>
          <span className="sol-status-ico">
            <span className="sol-status-spin" />
            <span className="sol-status-check">
              <svg
                viewBox="0 0 12 12"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M2.5 6.2 5 8.6l4.5-5.2" />
              </svg>
            </span>
          </span>
          <span className="sol-status-lbls">
            <span>Spreading the historicals</span>
            <span>Model and DCF built</span>
          </span>
        </div>
      </div>
      <div className="sol-panel sol-pane">
        <div className="sol-pane-ask">
          <span className="sol-pane-dot" />
          <p>Build the model and DCF in our template from the last three 10-Ks</p>
        </div>
        <div className="sol-panel-in">
          <div className="sol-pane-body">
            {/* the agent's running line, which its result replaces once the build is done */}
            <p className="sol-pane-say" key={done ? 'done' : 'run'}>
              {done
                ? 'History ties out across the three years. The forecast columns are yours'
                : 'Spreading the historicals into your template, each figure linked to its filing page'}
            </p>
            <ul className="sol-pane-steps">
              <li className={years ? 'is-on' : ''}>
                <span>Historicals spread</span>
                <em>
                  {years} / {BUILD_YEARS.length} yrs
                </em>
              </li>
              <li className={recast ? 'is-on' : ''}>
                <span>Segment recast</span>
                <em>{recast ? 'Applied' : 'Pending'}</em>
              </li>
              <li className={done ? 'is-on' : ''}>
                <span>DCF</span>
                <em>{done ? 'Built' : 'Pending'}</em>
              </li>
            </ul>
          </div>
          <div className="sol-pane-in">
            <span>Ask FinSynth</span>
            <b>Send ↵</b>
          </div>
        </div>
      </div>
    </div>
  )
}

const COMPS = [
  { name: 'Crocs', ev: '8.9x', pe: '15.2x', evs: '2.1x', self: true },
  { name: 'Deckers', ev: '14.8x', pe: '22.6x', evs: '3.4x' },
  { name: 'Skechers', ev: '9.6x', pe: '15.9x', evs: '1.1x' },
  { name: 'Birkenstock', ev: '15.2x', pe: '24.1x', evs: '4.6x' },
  { name: 'On Holding', ev: '28.4x', pe: '41.0x', evs: '6.2x' },
  { name: 'Peer median', ev: '15.0x', pe: '23.4x', evs: '4.0x', fx: true },
]
const COMPS_PEERS = COMPS.filter((p) => !p.self && !p.fx)

function CompsVisual() {
  const ref = useRef(null)
  /* a quicker fill (feedback: the result can come sooner); the hold stretches
     so the motion still plays once per scene rather than looping inside it */
  const TICK = 340
  const HOLD = Math.max(8, Math.ceil(SCENE_MS / TICK) + 1 - COMPS_PEERS.length * 2)
  const t = useTicks(COMPS_PEERS.length * 2 + HOLD, TICK, ref)
  const cur = Math.floor(t / 2)
  const filled = (k) => t >= k * 2 + 1
  const done = filled(COMPS_PEERS.length - 1)
  let k = -1
  return (
    <div className="sol-stage sol-stage--focus" ref={ref} aria-hidden="true">
      <div className="sol-panel sol-sheet sol-sheet--earn sol-sheet--comps sol-main">
        <div className="sol-sheet-title">
          Crocs · comps<em className="sol-sheet-tag">Calendarised to December</em>
        </div>
        <div className="sol-panel-in">
          <table className="sol-upd">
            <thead>
              <tr>
                <th>NTM</th>
                <th className="is-col">EV/EBITDA</th>
                <th className="is-col">P/E</th>
                <th className="is-col">EV/Sales</th>
              </tr>
            </thead>
            <tbody>
              {COMPS.map((r) => {
                if (r.self) {
                  return (
                    <tr key={r.name} className="is-self">
                      <td>{r.name}</td>
                      <td>{r.ev}</td>
                      <td>{r.pe}</td>
                      <td>{r.evs}</td>
                    </tr>
                  )
                }
                const on = r.fx ? done : filled((k += 1))
                const i = k
                const cell = `sol-upd-cell${on ? ' is-filled' : ''}`
                return (
                  <tr
                    key={r.name}
                    className={r.fx ? 'is-derived' : cur === i && !on ? 'is-lit' : ''}
                  >
                    <td>{r.name}</td>
                    <td className={cell}>
                      <span>{r.ev}</span>
                    </td>
                    <td className={cell}>
                      <span>{r.pe}</span>
                    </td>
                    <td className={cell}>
                      <span>{r.evs}</span>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
      <div className={`sol-status${done ? ' is-done' : ''}`}>
        <span className="sol-status-ico">
          <span className="sol-status-spin" />
          <span className="sol-status-check">
            <svg
              viewBox="0 0 12 12"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2.5 6.2 5 8.6l4.5-5.2" />
            </svg>
          </span>
        </span>
        <span className="sol-status-lbls">
          <span>Building comps in your template</span>
          <span>Comps built</span>
        </span>
      </div>
    </div>
  )
}

const THESIS_POINTS = [
  {
    tag: 'Supported',
    text: 'DTC mix up 4pts in two years',
    src: 'FY25 10-K',
    doc: 'FY25 10-K',
    where: 'p. 38',
    before: 'Direct-to-consumer revenues were 51% of total revenues, ',
    mark: 'up from 47% two years earlier',
    after: ', as the brand added stores and grew its digital channels.',
  },
  {
    tag: 'Supported',
    text: 'Gross margin up 120bp year on year',
    src: 'Q3 release',
    doc: 'Q3 FY26 release',
    where: 'p. 2',
    before: 'Adjusted gross margin was 59.6%, ',
    mark: 'up 120 basis points',
    after: ' on the prior year, driven by channel mix and lower freight.',
  },
  {
    tag: 'Strongest counter',
    text: 'Rising promotions offset the mix gain',
    src: 'Q3 call, p. 7',
    counter: true,
    doc: 'Q3 FY26 call',
    where: 'p. 7',
    before: 'On pricing, ',
    mark: 'we expect promotional activity to remain elevated through the holiday period',
    after: ', which will weigh on the margin benefit from mix.',
  },
]
function ThesisVisual({
  ask = 'Test my thesis: DTC mix lifts margins',
  say = 'Tested against the filings, transcripts and your notes. Two points hold, one has a strong counter',
  points = THESIS_POINTS,
}) {
  const ref = useRef(null)
  const t = useTicks(points.length, 2400, ref)
  const pt = points[t]
  const geo = useWire(ref, t, '.sol-evidence li.is-sel .sol-src')
  return (
    <div className="sol-stage sol-stage--focus" ref={ref} aria-hidden="true">
      <div className="sol-panel sol-pane sol-main sol-pane--thesis">
        <div className="sol-pane-ask">
          <span className="sol-pane-dot" />
          <p>{ask}</p>
        </div>
        <div className="sol-panel-in">
          <div className="sol-pane-body">
            <p className="sol-pane-say">{say}</p>
            <ul className="sol-evidence">
              {points.map((p, i) => (
                <li
                  key={p.src}
                  className={`${p.counter ? 'sol-evidence--counter' : ''}${i === t ? ' is-sel' : ''}`}
                >
                  <span className={`sol-tag ${p.counter ? 'sol-tag--risk' : 'sol-tag--supported'}`}>
                    {p.tag}
                  </span>
                  <span>{p.text}</span>
                  <Src>{p.src}</Src>
                </li>
              ))}
            </ul>
          </div>
          <div className="sol-pane-in">
            <span>Ask FinSynth</span>
            <b>Send ↵</b>
          </div>
        </div>
      </div>
      <div className="sol-panel sol-aside sol-excerpt sol-excerpt--cite" key={t}>
        <div className="sol-aside-head">
          <Src>{pt.doc}</Src>
          <span>{pt.where}</span>
        </div>
        <div className="sol-panel-in">
          <p>
            {pt.before}
            <mark className="is-on">{pt.mark}</mark>
            {pt.after}
          </p>
        </div>
      </div>
      <Wire geo={geo} tick={t} />
    </div>
  )
}

const AUDIT_ROWS = [
  [12, '4,355', '4,610', '4,872'],
  [13, '655', '702', '748'],
  [14, '(195)', '(204)', '#REF!'],
  [15, '318', '341', '362'],
  [16, '7.3%', '7.4%', '7.4%'],
]
const FINDINGS = [
  { cell: 'D13', fx: '702', text: 'Hardcoded number inside a formula row' },
  { cell: 'E14', fx: '=D14*(1+#REF!)', text: 'Broken reference' },
  { cell: 'C16', fx: '=C15/C12', text: 'Formula differs from the rest of the row' },
]

function AuditVisual() {
  const ref = useRef(null)
  const t = useTicks(FINDINGS.length * 5, 600, ref)
  const sel = Math.floor(t / 5)
  const f = FINDINGS[sel]
  const cols = ['C', 'D', 'E']
  const [geo, setGeo] = useState(null)
  useLayoutEffect(() => {
    const wrap = ref.current
    if (!wrap) return
    const measure = () => {
      const cell = wrap.querySelector('.sol-grid td.is-sel span')
      const item = wrap.querySelector('.sol-findings li.is-sel')
      if (!cell || !item) return
      const w = wrap.getBoundingClientRect()
      const a = cell.getBoundingClientRect()
      const b = item.getBoundingClientRect()
      setGeo({
        w: w.width,
        h: w.height,
        x1: a.right - w.left,
        y1: a.top + a.height / 2 - w.top,
        x2: b.left - w.left,
        y2: b.top + b.height / 2 - w.top,
        cx: a.left + a.width * 0.62 - w.left,
        cy: a.top + a.height * 0.45 - w.top,
      })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(wrap)
    return () => ro.disconnect()
  }, [sel])
  const dx = geo ? (geo.x2 - geo.x1) * 0.5 : 0
  return (
    <div className="sol-stage sol-stage--focus" ref={ref} aria-hidden="true">
      <div className="sol-panel sol-sheet sol-main">
        <div className="sol-sheet-title">
          inherited_model.xlsx · audit<em className="sol-sheet-tag sol-sheet-tag--warn">3 open</em>
        </div>
        <div className="sol-panel-in">
          <div className="sol-sheet-fx">
            <span>{f.cell}</span>
            <span>fx</span>
            <span>{f.fx}</span>
          </div>
          <table className="sol-grid">
            <thead>
              <tr>
                <th />
                <th>C</th>
                <th>D</th>
                <th>E</th>
              </tr>
            </thead>
            <tbody>
              {AUDIT_ROWS.map((r) => (
                <tr key={r[0]}>
                  <td className="sol-grid-n">{r[0]}</td>
                  {r.slice(1).map((v, i) => {
                    const id = `${cols[i]}${r[0]}`
                    const bad = FINDINGS.some((x) => x.cell === id)
                    return (
                      <td
                        key={id}
                        className={`${bad ? 'sol-grid-bad' : ''}${f.cell === id ? ' is-sel' : ''}`}
                      >
                        <span>{v}</span>
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <div className="sol-panel sol-aside sol-findings">
        <div className="sol-aside-head">
          <span>Audit findings</span>
          <span>3</span>
        </div>
        <ul className="sol-panel-in">
          {FINDINGS.map((x, i) => (
            <li key={x.cell} className={i === sel ? 'is-sel' : ''}>
              <b>{x.cell}</b>
              <span>{x.text}</span>
            </li>
          ))}
        </ul>
      </div>
      {geo && (
        <>
          <svg
            className="sol-wire"
            width={geo.w}
            height={geo.h}
            viewBox={`0 0 ${geo.w} ${geo.h}`}
            aria-hidden="true"
            key={`w${sel}`}
          >
            <path
              d={`M${geo.x1} ${geo.y1} C${geo.x1 + dx} ${geo.y1}, ${geo.x2 - dx} ${geo.y2}, ${geo.x2} ${geo.y2}`}
              pathLength="1"
            />
            <circle cx={geo.x2} cy={geo.y2} r="3" />
          </svg>
          <Cursor x={geo.cx} y={geo.cy} />
        </>
      )}
    </div>
  )
}

const VISUALS = {
  screen: ScreenVisual,
  earnings: EarningsVisual,
  overview: OverviewVisual,
  modelbuild: ModelBuildVisual,
  comps: CompsVisual,
  thesis: ThesisVisual,
  audit: AuditVisual,
  memo: MemoVisual,
}

/* each scene's loop runs about once before the next fades in */
const SCENE_MS = 10400

function highlight(title) {
  const at = title.lastIndexOf(' ')
  if (at < 0) return title
  return (
    <>
      {title.slice(0, at)} <span className="ttl-hl">{title.slice(at + 1)}</span>
    </>
  )
}

function FrameHead({ title }) {
  return (
    <div className="x4e-head x4e-reveal">
      <div className="x4e-head-copy">
        <h2>{highlight(title)}</h2>
      </div>
    </div>
  )
}

/* a use case row: its name as the title, then one paragraph of the scenes'
   copy (the outcome no longer leads it; it stays in the data unused). The
   stage runs through
   the use case's scenes on its own clock; the copy no longer lights sentence
   by sentence and the row number is gone from the eyebrow line */
function Workflow({ w, flip }) {
  const cycled = useRef(false)
  const ref = useReveal({ threshold: 0.12 })
  const stageRef = useRef(null)
  const t = useTicks(w.scenes.length, SCENE_MS, stageRef)
  if (t !== 0) cycled.current = true
  const scene = w.scenes[t]
  const Visual = VISUALS[scene.visual]
  return (
    <section className={`sol-work${flip ? ' sol-work--flip' : ''}`} ref={ref} id={w.key}>
      <div className="sol-work-copy sol-reveal">
        <h2>{w.name}</h2>
        <p className="sol-work-body">{w.scenes.map((s) => s.copy).join(' ')}</p>
      </div>
      <div className="sol-work-visual sol-reveal" style={{ '--d': '.12s' }}>
        <div className="sol-scenes" ref={stageRef}>
          <RestCtx.Provider value={!cycled.current}>
            <div className="sol-scene" key={t}>
              <Visual {...scene.props} />
            </div>
          </RestCtx.Provider>
        </div>
      </div>
    </section>
  )
}

function LightTop({ sol }) {
  /* the use cases as split rows that alternate sides, the first with its
     animation on the left (feedback: right and left format), on the building
     blue ground */
  const worksRef = useReveal({ threshold: 0.05 })
  /* the first screen under the navbar holds the glass, the strategies strip
     and the use cases title band (feedback: want this and above visible in
     the hero) */
  const strats = sol.strategies && (
    <div className="sol3-strats">
      <span className="sol3-strats-lead">{sol.strategiesLead}</span>
      <ul>
        {sol.strategies.map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    </div>
  )
  return (
    <>
      <header className="sol3-hero wrap sol3-hero--wave sol3-hero--glass sol3-hero--bg sol3-hero--fold">
        <div className="sol3-hero-in">
          <FlutedGlass />
          <div className="sol3-hero-row">
            {/* the badge rides in the title's column, so it stays on the title
                however tall the lede beside it runs */}
            <div className="sol3-hero-head">
              <p className="sol-eyebrow">FinSynth for {sol.name}</p>
              <h1 className="sol3-hero-title">{sol.title}</h1>
            </div>
            <div className="sol3-hero-side">
              <p className="sol3-hero-body">{sol.lede}</p>
              {/* the shipped page's pair: Talk to Us solid, Try for free outlined */}
              <div className="sol3-ctas">
                <a
                  className="hero-s2-cta"
                  href={BOOK_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Talk to Us
                </a>
                <a
                  className="hero-s2-cta hero-s2-cta--ghost"
                  href={APP_HREF}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Try for free
                  <svg
                    className="hero-s2-cta-arrow"
                    viewBox="0 0 16 16"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path
                      d="M2.5 8h10M9 4.5 12.5 8 9 11.5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
        {strats}
      </header>

      {/* the landing page's section break: a full-width rule with a node on
          each rail */}
      <SectionRule />

      <section className="wrap sol3-cases" id="use-cases">
        <div className="x4e-frame sol-works sol3-rows" ref={worksRef}>
          {sol.useCasesHead && <FrameHead title={sol.useCasesHead.title} />}
          {sol.workflows.map((w, i) => (
            <Workflow key={w.key} w={w} flip={i % 2 === 0} />
          ))}
          {sol.useCasesMore && (
            <p className="sol-works-more">
              <span>{sol.useCasesMore.lead}</span> {sol.useCasesMore.rest}
            </p>
          )}
        </div>
      </section>
    </>
  )
}

export default function Solution({ slug }) {
  const sol = SOLUTIONS[slug]

  if (!sol) return null

  return (
    <div className="mainContainer sol-v2 sol-v3 sol-lines">
      <div className="page-rails" aria-hidden="true">
        <span className="rail rail-left" />
        <span className="rail rail-right" />
      </div>
      <Navbar />
      <main className="sol-page">
        <LightTop sol={sol} />

        {sol.how && <SectionRule />}
        {sol.how && (
          <HowStages how={{ ...sol.how, titleNode: highlight(sol.how.title) }} id="how-it-works" />
        )}

        {sol.quote && <Testimonial quotes={[{ quote: sol.quote.text, name: sol.quote.who }]} />}

        {sol.faqs && <SectionRule />}
        {sol.faqs && (
          <Faq id="faq" items={sol.faqs} title={highlight(sol.faqHead.title)} openFirst />
        )}
      </main>
      <SectionRule />
      <Footer />
    </div>
  )
}
