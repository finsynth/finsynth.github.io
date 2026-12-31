/** The tasks the chat on the homepage plays through. Every company and figure is made up;
    the numbers in each task agree with each other, so change them as a set. */
export type DemoFile = { name: string; kind: 'xlsx' | 'docx' | 'pdf' }

export type DemoTask = {
  title: string
  ask: string
  files: DemoFile[]
  intro: string
  calls: string[]
  plan: { name: string; steps: [title: string, body: string][] }
  answer: string
  results: {
    head: string[]
    /** column of `cells` that carries the citation */
    citedCol: number
    rows: { name: string; cells: string[]; lines: number[] }[]
  }
  /** `lines` above are indexes into `rows` here */
  source: { label: string; title: string; sub: string } & (
    { head: string[]; rows: string[][] } | { quotes: [who: string, text: string][] }
  )
  output: { file: DemoFile; changes: string; action: string; done: string } & (
    | {
        head: string[]
        added: number
        removed: number
        rows: { name: string; removed?: true; cells: string[] }[]
      }
    | { title: string; sections: [title: string, body: string][] }
  )
}

export const DEMO_TASKS: DemoTask[] = [
  {
    title: 'Model the debt schedule',
    ask: 'Build the debt schedule for Alder from the 10-K and link it to our model',
    files: [
      { name: 'Alder_Model.xlsx', kind: 'xlsx' },
      { name: 'Alder_10-K.pdf', kind: 'pdf' },
      { name: 'Debt_Template.xlsx', kind: 'xlsx' },
    ],
    intro: 'I will read the debt note first, then plan the schedule around your template',
    calls: [
      'Read Alder_Model.xlsx',
      'Found the debt note in the 10-K',
      'Matched your template to the model',
      'Drafted plan',
    ],
    plan: {
      name: 'Alder debt schedule',
      steps: [
        ['Pull the balances', 'Every loan, note and cash balance from the 10-K, with its line'],
        ['Build the schedule', 'Opening balance, repayment and interest, using your template'],
        ['Link the model', 'Feed interest and net debt into your forecast with live formulas'],
      ],
    },
    answer: 'The schedule is in your model. Net debt falls to $910 million by 2028',
    results: {
      head: ['$ million', '2026', '2027E', '2028E'],
      citedCol: 0,
      rows: [
        { name: 'Term loan', cells: ['600', '540', '480'], lines: [0] },
        { name: 'Senior notes', cells: ['900', '900', '900'], lines: [1] },
        { name: 'Net debt', cells: ['1,180', '1,060', '910'], lines: [2, 5] },
      ],
    },
    source: {
      label: 'Alder 10-K, Note 9',
      title: 'Debt and cash',
      sub: 'In millions, at year end',
      head: ['', '2026', '2025'],
      rows: [
        ['Term loan', '600', '660'],
        ['Senior notes', '900', '900'],
        ['Total debt', '1,500', '1,560'],
        ['Less: due within one year', '(60)', '(60)'],
        ['Long-term debt', '1,440', '1,500'],
        ['Cash and cash equivalents', '320', '285'],
      ],
    },
    output: {
      file: { name: 'Alder_Model.xlsx', kind: 'xlsx' },
      changes: '22 cells changed',
      action: 'Apply to workbook',
      done: 'Applied',
      added: 20,
      removed: 2,
      head: ['Debt schedule', '2025', '2026', '2027E', '2028E'],
      rows: [
        { name: 'Term loan, opening', cells: ['720', '660', '600', '540'] },
        { name: 'Repayment', cells: ['(60)', '(60)', '(60)', '(60)'] },
        { name: 'Term loan, closing', cells: ['660', '600', '540', '480'] },
        { name: 'Senior notes', cells: ['900', '900', '900', '900'] },
        { name: 'Total debt', cells: ['1,560', '1,500', '1,440', '1,380'] },
        { name: 'Term loan interest', cells: ['45', '41', '37', '33'] },
        { name: 'Notes interest', cells: ['45', '45', '45', '45'] },
        { name: 'Interest expense', cells: ['90', '86', '82', '78'] },
        { name: 'Cash', cells: ['285', '320', '380', '470'] },
        { name: 'Net debt', cells: ['1,275', '1,180', '1,060', '910'] },
        { name: 'Interest, typed in', removed: true, cells: ['', '', '95', '95'] },
      ],
    },
  },
  {
    title: 'Turn the Q3 call into a note',
    ask: 'Turn the Brightwell Q3 call into a note in our template',
    files: [
      { name: 'Q3_Call_Transcript.pdf', kind: 'pdf' },
      { name: 'Note_Template.docx', kind: 'docx' },
      { name: 'Brightwell_Model.xlsx', kind: 'xlsx' },
    ],
    intro: 'I will compare what management said with last quarter, then plan the note',
    calls: [
      'Read Q3_Call_Transcript.pdf',
      'Found last quarter’s guidance',
      'Matched the sections in your template',
      'Drafted plan',
    ],
    plan: {
      name: 'Brightwell Q3 call note',
      steps: [
        ['Find what changed', 'Compare the new guidance with last quarter, line by line'],
        ['Write the note', 'Follow the sections and length of your template'],
        ['Cite every claim', 'Link each figure to the speaker and the line in the transcript'],
      ],
    },
    answer: 'The note is ready. Brightwell raised all three full-year targets',
    results: {
      head: ['Full-year guidance', 'Before', 'Now'],
      citedCol: 1,
      rows: [
        { name: 'Revenue growth', cells: ['6%', '8%'], lines: [0] },
        { name: 'Gross margin', cells: ['31%', '32%'], lines: [1] },
        { name: 'New stores', cells: ['40', '55'], lines: [2] },
      ],
    },
    source: {
      label: 'Brightwell Q3 call transcript',
      title: 'Prepared remarks',
      sub: 'Third quarter earnings call',
      quotes: [
        [
          'Chief Financial Officer',
          'We now expect revenue to grow 8% for the full year, up from the 6% we gave last quarter',
        ],
        [
          'Chief Financial Officer',
          'Gross margin should come in at 32%, a point better than planned, as freight costs eased',
        ],
        [
          'Chief Operating Officer',
          'We will open 55 new stores this year, against our earlier plan of 40',
        ],
      ],
    },
    output: {
      file: { name: 'Brightwell_Q3_Note.docx', kind: 'docx' },
      changes: '1 page, in your template',
      action: 'Download note',
      done: 'Downloaded',
      title: 'Brightwell Q3: all three targets raised',
      sections: [
        [
          'What changed',
          'Full-year revenue growth moves to 8% from 6%. Gross margin moves to 32% from 31%',
        ],
        ['Why it changed', 'Freight costs eased, and the company is opening stores faster'],
        ['What to watch', 'Whether 55 openings, up from 40, hold back margin next year'],
      ],
    },
  },
  {
    title: 'Break out segment growth',
    ask: 'Break out Corvane’s revenue by segment and add it to our model',
    files: [
      { name: 'Corvane_Model.xlsx', kind: 'xlsx' },
      { name: 'Corvane_10-Q.pdf', kind: 'pdf' },
      { name: 'Segment_Notes.docx', kind: 'docx' },
    ],
    intro: 'I will take the segments from the filing, then plan how they fit your model',
    calls: [
      'Read Corvane_Model.xlsx',
      'Found the segment note in the 10-Q',
      'Checked the segments add up to total revenue',
      'Drafted plan',
    ],
    plan: {
      name: 'Corvane revenue by segment',
      steps: [
        ['Pull the segments', 'Revenue for each segment from the 10-Q, with its source line'],
        ['Add them to the model', 'New rows above total revenue, using your formatting'],
        ['Rebuild the total', 'Replace the typed-in total with the sum of the segments'],
      ],
    },
    answer: 'The segments are in your model. Cloud drives the growth, up 25%',
    results: {
      head: ['$ million', 'Q3 last year', 'Q3', 'Growth'],
      citedCol: 1,
      rows: [
        { name: 'Cloud', cells: ['420', '525', '25%'], lines: [0] },
        { name: 'Services', cells: ['310', '341', '10%'], lines: [1] },
        { name: 'Hardware', cells: ['200', '190', '(5%)'], lines: [2] },
      ],
    },
    source: {
      label: 'Corvane 10-Q, Note 4',
      title: 'Segment information',
      sub: 'In millions, three months ended, unaudited',
      head: ['Revenue', 'Q3', 'Q3 last year'],
      rows: [
        ['Cloud', '525', '420'],
        ['Services', '341', '310'],
        ['Hardware', '190', '200'],
        ['Total revenue', '1,056', '930'],
      ],
    },
    output: {
      file: { name: 'Corvane_Model.xlsx', kind: 'xlsx' },
      changes: '16 cells changed',
      action: 'Apply to workbook',
      done: 'Applied',
      added: 14,
      removed: 2,
      head: ['Revenue by segment', 'Q1', 'Q2', 'Q3', 'Q4E'],
      rows: [
        { name: 'Cloud', cells: ['462', '493', '525', '556'] },
        { name: 'Services', cells: ['325', '333', '341', '349'] },
        { name: 'Hardware', cells: ['196', '193', '190', '187'] },
        { name: 'Total revenue', cells: ['983', '1,019', '1,056', '1,092'] },
        { name: 'Cloud share', cells: ['47.0%', '48.4%', '49.7%', '50.9%'] },
        { name: 'Services share', cells: ['33.1%', '32.7%', '32.3%', '32.0%'] },
        { name: 'Hardware share', cells: ['19.9%', '18.9%', '18.0%', '17.1%'] },
        { name: 'Total, typed in', removed: true, cells: ['', '', '1,050', '1,080'] },
      ],
    },
  },
]
