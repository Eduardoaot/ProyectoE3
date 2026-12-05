// All copy comes from TillfAIlure_Site_Content_Pack.md. Edit texts here, not in the pages.

export const brand = {
  name: 'TillfAIlure',
  tagline: 'Train safe. Train smart.',
  secondLine: 'TillfAIlure suggests. A human decides.',
  promise: 'Your first personal coach, available after every session.',
  company: 'TillfAIlure S.A.P.I. de C.V., Monterrey, Nuevo León, Mexico.',
  contactEmail: 'hello@tillfailure.example',
  privacyEmail: 'privacy@tillfailure.example',
  footerNote:
    'TillfAIlure is a simulated startup created for the E3 course at FIME, UANL. Products, prices, orders and figures are for demonstration only.',
  origin: 'From the gym phrase "training till failure". Our meaning: train with intensity, intelligence and safety.',
};

export const team = [
  {
    initials: 'EO',
    name: 'Eduardo Alberto Osorio Treviño',
    role: 'CEO and Product',
    bio: 'Leads the company, product roadmap, gyms and investors. Chairs the Responsible AI Committee.',
  },
  {
    initials: 'XG',
    name: 'Xavier Alejandro Gómez López',
    role: 'AI Lead and CTO',
    bio: 'Builds and tests the AI models, makes sure they work for every body type, owns the app and security engineering.',
  },
  {
    initials: 'JS',
    name: 'José Pablo Sánchez Saucedo',
    role: 'Ethics and Data Officer and Director of Coach Academy',
    bio: 'Privacy, consent, legal compliance, CSR and skilling programs.',
  },
];

export const hero = {
  eyebrow: 'SMART SUIT + AI COACH',
  headline: 'Your first personal coach. After every single set.',
  sub: 'A training suit with motion and muscle sensors that vibrates when a move looks risky, and an AI coach that turns every workout into a clear, honest report.',
  primary: 'Shop the Smart Suit',
  secondary: 'See how it works',
};

/** Real, published figures. Each one names its source and links to it. */
export const counters = [
  {
    value: 41.1,
    decimals: 1,
    suffix: '%',
    label: 'of adults in Mexican cities are physically active',
    source: 'INEGI, MOPRADEF 2024',
    url: 'https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2025/mopradef/mopradef2024.pdf',
  },
  {
    value: 32.1,
    decimals: 1,
    suffix: '%',
    label: 'of them train below the level that brings health benefits',
    source: 'INEGI, MOPRADEF 2024',
    url: 'https://www.inegi.org.mx/contenidos/programas/mopradef/doc/resultados_mopradef_2024.pdf',
  },
  {
    value: 6165,
    label: 'gyms registered in Mexico',
    source: 'INEGI DENUE, Dec 2024',
    url: 'https://expansion.mx/empresas/2025/01/09/la-transicion-de-sports-world',
  },
  {
    value: 970801,
    label: 'weight-training injuries treated in US emergency rooms, 1990 to 2007',
    source: 'Kerr et al., Am J Sports Med, 2010',
    url: 'https://pubmed.ncbi.nlm.nih.gov/20139328/',
  },
];

export const problems: { title: string; text: string; stat?: string; source?: string; url?: string }[] = [
  {
    title: 'No coach',
    text: 'Most beginners copy routines from social media and never know if their form is right.',
    stat: '58.3% of active adults in Mexico train in parks, streets and plazas, not in a facility.',
    source: 'INEGI, MOPRADEF 2024',
    url: 'https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2025/mopradef/mopradef2024.pdf',
  },
  {
    title: 'No progress',
    text: 'They add weight "by feeling", get stuck or get hurt.',
    stat: '90.4% of weight-training injuries seen in US emergency rooms involved free weights.',
    source: 'Kerr et al., 2010',
    url: 'https://pubmed.ncbi.nlm.nih.gov/20139328/',
  },
  {
    title: 'High cost',
    text: 'A personal trainer is too expensive for many people, so many quit in the first months.',
    stat: '31% of adults worldwide do not reach the recommended level of physical activity.',
    source: 'WHO, 2022 data',
    url: 'https://www.who.int/news-room/fact-sheets/detail/physical-activity',
  },
];

/** Real market context for the investor page. */
export const marketFacts = [
  {
    value: 'USD 5.1 B',
    label: 'global smart clothing market in 2024',
    source: 'Global Market Insights',
    url: 'https://www.gminsights.com/industry-analysis/smart-clothing-market',
  },
  {
    value: '6,165',
    label: 'gyms registered in Mexico, plus 1,513 sports clubs',
    source: 'INEGI DENUE, Dec 2024',
    url: 'https://expansion.mx/empresas/2025/01/09/la-transicion-de-sports-world',
  },
  {
    value: '41.1%',
    label: 'of urban adults in Mexico are physically active',
    source: 'INEGI, MOPRADEF 2024',
    url: 'https://www.inegi.org.mx/contenidos/saladeprensa/boletines/2025/mopradef/mopradef2024.pdf',
  },
  {
    value: '1.8 B',
    label: 'adults worldwide do not move enough (31%)',
    source: 'WHO, 2024 report on 2022 data',
    url: 'https://www.who.int/news/item/26-06-2024-nearly-1.8-billion-adults-at-risk-of-disease-from-not-doing-enough-physical-activity',
  },
];

export const solutions = [
  { title: 'Smart Suit', text: 'Tracks posture, reps, range of motion and muscle activity. Vibrates on risky moves.' },
  { title: 'Coach app', text: 'Technique score with a confidence level, the main mistakes and safe next steps.' },
  { title: 'Trainer mode', text: 'Certified trainers review and adjust the advice for their clients.' },
];

export const ethicsMarquee = [
  'Safety first.',
  'Your data is yours.',
  'Never sold.',
  'AI suggests, humans decide.',
  'Tested on every body type.',
  'Not a medical device.',
];

export type JourneyTag = 'ai' | 'suggest' | 'human';

export const journeyTags: Record<JourneyTag, { label: string; color: string }> = {
  ai: { label: 'AI here', color: '#3DDC84' },
  suggest: { label: 'AI suggests, human decides', color: '#FF9A5E' },
  human: { label: 'Human only', color: '#F5F5F5' },
};

export type JourneyStep = {
  n: number;
  title: string;
  text: string;
  tag: JourneyTag;
  note?: string;
  decision?: { yes: string; no: string };
};

export const journey: JourneyStep[] = [
  {
    n: 1,
    title: 'Put on the suit.',
    text: 'Snap in the sensor pod, connect it to the phone and calibrate.',
    tag: 'human',
    note: 'Simple setup, no AI needed.',
  },
  {
    n: 2,
    title: "Pick today's workout.",
    text: 'The app suggests a plan from your history. You or your trainer choose.',
    tag: 'suggest',
  },
  {
    n: 3,
    title: 'Do the set.',
    text: 'AI on the phone counts reps and watches posture in real time. Works without internet.',
    tag: 'ai',
  },
  {
    n: 4,
    title: 'Risky move?',
    text: 'If yes, the suit vibrates right away and you fix your form or stop.',
    tag: 'ai',
    decision: { yes: 'Yes, fix and back to step 3.', no: 'No, continue.' },
  },
  {
    n: 5,
    title: 'Feel any pain?',
    text: 'Stop and talk to a trainer or doctor. The AI never diagnoses.',
    tag: 'human',
    decision: { yes: 'Yes, stop the workout.', no: 'No, continue.' },
  },
  {
    n: 6,
    title: 'Get your report.',
    text: 'Technique score with a confidence level and tips approved by trainers.',
    tag: 'ai',
  },
  {
    n: 7,
    title: 'Add more weight?',
    text: 'AI suggests the next load within a safety limit of 5% per week. You or your trainer must approve it.',
    tag: 'suggest',
    decision: { yes: 'Yes, heavier next time.', no: 'No, repeat weight.' },
  },
  {
    n: 8,
    title: 'Trainer check and feedback.',
    text: 'Your trainer reviews in Trainer mode. Problems? A real person answers in 72 hours.',
    tag: 'human',
  },
];

export const journeyBoxes = [
  {
    title: 'Where AI helps',
    text: 'Fast, repetitive work like counting reps, spotting risky moves and scoring technique.',
    color: '#3DDC84',
  },
  {
    title: 'Where people decide',
    text: 'The plan, adding weight and anything about pain or health.',
    color: '#FF9A5E',
  },
  {
    title: 'Always',
    text: 'Health data stays private, with your consent, and is never sold.',
    color: '#F5F5F5',
  },
];

export const sensors = [
  { title: 'IMU (motion)', text: 'Measures angles, speed and range of motion of each segment.' },
  { title: 'EMG (muscle activity)', text: 'Measures which muscles are working and how much.' },
  {
    title: 'Core Pod',
    text: 'Bluetooth link to the phone, battery for about 6 hours, removable so the suit can be washed.',
  },
  {
    title: 'On-device AI',
    text: 'Reps and risky moves are detected on the phone, so the alert works without internet and raw data does not need to leave the phone.',
  },
];

export const sizeGuide = {
  sizes: ['XS', 'S', 'M', 'L', 'XL', '2XL', '3XL', '4XL'],
  adaptive: 'Adaptive Fit (side zippers and adjustable pod straps for reduced mobility).',
  note: 'Sensor placement affects accuracy, so we test every size.',
};

export const hudCaption = 'Simulated data for demonstration. The real model is being tested in a 50-user pilot.';

/** Extra product copy from section 6 that is not stored in the database. */
export const productExtras: Record<string, { note?: string; cta?: string }> = {
  'smart-suit-kit': { note: 'Sizes XS to 4XL and Adaptive Fit. Sensor placement affects accuracy, so we test every size.' },
  'sensor-bands-lite': { note: 'One size with adjustable straps.' },
  'coach-plus-monthly': { note: 'The basic app (rep counting and alerts) is free with any suit.' },
  'gym-package-monthly': { cta: 'Request a call' },
};

export const shopFilters = [
  { id: 'all', label: 'All' },
  { id: 'hardware', label: 'Hardware' },
  { id: 'subscriptions', label: 'Subscriptions' },
  { id: 'pros', label: 'For gyms and trainers' },
] as const;

export const faq = [
  {
    q: 'Does the suit replace a personal trainer?',
    a: 'No. It gives you feedback between sessions and helps trainers follow more clients.',
  },
  { q: 'Can it diagnose an injury?', a: 'No. It is not a medical device. If you feel pain, stop and see a professional.' },
  { q: 'Is my data sold?', a: 'Never.' },
  { q: 'Does it work without internet?', a: 'Yes. Alerts run on your phone.' },
  { q: 'Can I wash it?', a: 'Yes. Remove the pods first.' },
  {
    q: 'Does it work for my body?',
    a: 'We test every size and body type and publish the results in our model card.',
  },
];

export const academy = {
  intro:
    'Coach Academy is our skilling strategy. Technology only creates lasting value when people get the training to grow with it, a lesson we took from the history of the steam engine. We train the trainers, workers, sellers and users who make TillfAIlure possible.',
  goals: [
    { value: 4000, label: 'personal trainers certified' },
    { value: 600, label: 'garment and assembly workers trained with pay and a hiring commitment' },
    { value: 300, label: 'gym sales staff prepared' },
    { value: 4900, label: 'people in total, at least 40% women' },
  ],
  clinics: 'Free technique clinics in municipal sports centers.',
  materials: 'Materials are open and in Spanish.',
  /** Section 7 details shown with each program. */
  programDetails: {
    'ai-assisted-trainer': {
      audience: 'For personal trainers.',
      format: '6 weeks, hybrid.',
      text: 'Learn to read AI reports, spot model errors, override advice and protect client data.',
      price: 'Price $1,500 MXN. Scholarships cover 100% for trainers without social security.',
    },
    'safe-strength-basics': {
      audience: 'For gym beginners.',
      format: '4 short lessons online.',
      text: 'Technique for squat, deadlift and bench press, how to read your report, when to stop.',
      price: 'Free.',
    },
    'smart-garment-production': {
      audience: 'For garment and assembly workers in Nuevo León.',
      format: '8 weeks with paid stipend and a hiring commitment from our manufacturing partners.',
      text: '',
      price: 'Free with stipend.',
    },
    'ethical-fitness-sales': {
      audience: 'For gym sales staff.',
      format: '2 weeks.',
      text: 'How to explain the product honestly: no medical claims, no guaranteed results, consent first.',
      price: 'Free for partner gyms.',
    },
    'community-clinics': {
      audience: 'For anyone without a gym membership.',
      format: 'Free sessions in municipal sports centers in Monterrey.',
      text: '',
      price: 'Free.',
    },
  } as Record<string, { audience: string; format: string; text: string; price: string }>,
};

export const ethics = {
  vision:
    'At TillfAIlure, no metric of engagement, growth or revenue is more important than the physical safety, privacy and dignity of the people who train with us.',
  notTitle: 'What we are NOT',
  notText:
    'We are not a medical provider. TillfAIlure does not diagnose injuries or diseases and does not replace doctors, physiotherapists or nutrition professionals.',
  principles: [
    {
      title: 'Fairness and non-discrimination',
      commitment:
        'Equally accurate feedback for every age, gender, body type, skin tone, fitness level and disability.',
      proof: 'The accuracy gap between the best and worst subgroup must stay below 5 points, or the feature does not launch.',
    },
    {
      title: 'Transparency and explainability',
      commitment: 'Every recommendation shows "Why am I seeing this?" and a confidence level.',
      proof: '100% of recommendations include both.',
    },
    {
      title: 'Privacy and security',
      commitment:
        'Data minimization, separate consent for each use, encryption, on-device processing and zero sale of data.',
      proof: 'ARCO requests answered within the legal deadline, annual external security audit.',
    },
    {
      title: 'Human oversight and accountability',
      commitment:
        'Users and certified trainers have the final word. Hard safety limits: never more than 5% load increase per week, never training through pain. Every model has a named owner.',
      proof: 'A human answers every problem report within 72 hours.',
    },
  ],
  committee: {
    members: [
      'Eduardo Osorio (chair)',
      'Xavier Gómez (AI Lead)',
      'José Pablo Sánchez (Ethics and Data Officer)',
      'An external certified trainer or physiotherapist with vote',
      'A rotating user representative from an under-represented group',
    ],
    power: 'It can block any high-risk launch.',
    cadence: 'Monthly meetings, emergency meeting within 48 hours after a serious incident.',
  },
  modelCard: {
    title: 'Model Card: TillfAIlure Technique Model v0.9 (pilot)',
    rows: [
      { k: 'Purpose', v: 'Count reps, detect risky movement patterns and score technique for squat, deadlift and bench press.' },
      { k: 'Not for', v: 'Medical diagnosis, injury prediction, rehabilitation.' },
      {
        k: 'Training data',
        v: 'Consented recordings from UANL athletes and volunteers, labeled by certified trainers. Diverse quotas by gender, age 18 to 70+, body mass index and skin tone.',
      },
      {
        k: 'Evaluation status',
        v: 'In pilot. Target: alerts on at least 9 of 10 risky reps with at most 1 false alert in a 20-rep test, then a 50-user pilot measured by body type.',
      },
      {
        k: 'Known limitations',
        v: 'Loose or wrongly placed pods lower accuracy; exercises outside the three main lifts are not supported yet.',
      },
      { k: 'Owner', v: 'Xavier Gómez, AI Lead.' },
    ],
  },
  disclosure:
    'You are using an AI system. Reports, scores and suggestions are generated by AI and can be wrong. A human approves every weight increase. Tips come from a library written and approved by certified trainers. AI-generated images on this site are labeled "AI-generated".',
  toolkit: [
    'Model card',
    'Evaluation results',
    'Training data summary',
    'Content labels',
    '"You are talking to an AI" notices',
    'Incident reports',
  ],
  conduct: [
    { title: 'Respect intellectual property.', text: '' },
    { title: 'Honest marketing', text: 'No "prevents injuries", no guaranteed results, no fake reviews.' },
    {
      title: 'Never weaponize our data',
      text: 'No sale to insurers or employers, no surveillance, no secret tracking.',
    },
    { title: 'Report problems with zero retaliation.', text: '' },
  ],
};

export const investors = {
  banner: 'Our traction, revenue and funding figures are simulated for an academic pitch. Market data on this page is real and sourced.',
  tractionTitle: 'Traction in 9 months of pilot and pre-sales (Monterrey)',
  traction: [
    { label: 'Smart Suit Kits pre-sold', count: '420', amount: 2729580 },
    { label: 'Sensor Bands Lite', count: '260', amount: 779740 },
    { label: 'Coach Plus active subscribers', count: '380', amount: 255000, collected: true },
    { label: 'Trainer Mode trainers', count: '120', amount: 140000, collected: true },
    { label: 'Gym Package gyms', count: '4', amount: 237600, collected: true },
    {
      label: 'Coach Academy paid certifications',
      count: '180',
      amount: 270000,
      extra: 'plus 120 full scholarships',
    },
  ],
  totalRevenue: 4411920,
  grossMargin: 46,
  netResult: 'Net result in the period: loss of $1.2 million MXN (we invested in the pilot).',
  mrr: 132100,
  unit: {
    price: 6499,
    cost: 3500,
    margin: 46,
    cac: 650,
  },
  ask: { amount: 5000000, equity: 10, valuation: 50 },
  // Chart colors validated for color-vision deficiency on the dark surface (dataviz validator).
  useOfFunds: [
    { pct: 40, label: 'Production of 2,000 suits with manufacturers in Nuevo León', color: '#e76624' },
    { pct: 25, label: '50-user fairness pilot, model card and external audit', color: '#338ced' },
    { pct: 20, label: 'Coach Academy scholarships', color: '#2fa86a' },
    { pct: 15, label: 'Security, data protection compliance and gym sales', color: '#b06be0' },
  ],
  projection: [
    { year: 'Year 1', revenue: 9.8, jobs: 8 },
    { year: 'Year 2', revenue: 27, jobs: 22 },
    { year: 'Year 3', revenue: 68, jobs: 45 },
  ],
  breakEven: 'Break-even in month 26.',
  marketPath: [
    { when: 'Months 0 to 9', title: 'Early niche 1', text: 'UANL athletes and certified trainers.' },
    { when: 'Year 2', title: 'Early niche 2', text: 'Premium gyms in Monterrey.' },
    { when: 'Year 3+', title: 'Mass market', text: 'Gym beginners across Mexico with a lighter version.' },
  ],
  competitors: [
    { name: 'Smartwatches', weakness: 'Measure the wrist only.' },
    { name: 'Camera apps', weakness: 'Depend on angle and light, record video of you.' },
    { name: 'Smart home gyms', weakness: 'High price, not portable.' },
  ],
  difference: 'Full body and muscle activity, no camera, works in any gym, human approval built in.',
  redLines: [
    'We will never sell user data.',
    'We will never remove human approval of weight increases.',
    'We will never market the product as medical.',
  ],
};

export const reportCategories = [
  { value: 'wrong_advice', label: 'Wrong or unsafe advice' },
  { value: 'sensor', label: 'Sensor or suit problem' },
  { value: 'privacy', label: 'Privacy or data' },
  { value: 'order', label: 'Order or purchase' },
  { value: 'other', label: 'Something else' },
] as const;

export const reportThanks = 'Thanks. A real person will review this within 72 hours.';
