// Every word on the site lives here. Edit this file to update the portfolio.

export const ME = {
  name: 'Moch. Aril Indra Permana',
  email: 'arilindra21@gmail.com',
  linkedin: 'https://www.linkedin.com/in/moch-aril-indra-permana-52887b138/',
  github: 'https://github.com/Mocharil',
  cv: { href: '/cv/CV%20Moch%20Aril%20Indra%20Permana.pdf', file: 'CV-Moch-Aril-Indra-Permana.pdf' },
  location: 'Jakarta, Indonesia',
  // The public address of the site, e.g. 'https://arilindra.com'. Link previews on LinkedIn and WhatsApp need it.
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || '',
};

/* The 30-second summary for recruiters. Every number links to the station that proves it. */
export const SUMMARY = {
  headline: 'AI Lead who takes AI from pilot to production.',
  since: 2018,
  background: 'Physics background. Data scientist since 2018, now leading AI.',
  impact: [
    { value: '93%', label: 'item classification accuracy at Paper.id, up from 76%', stop: 'paper' },
    { value: '98%', label: 'less time checking bank statements, Paper.id', stop: 'paper' },
    { value: '+70%', label: 'audit efficiency at Bukalapak, from automated dashboards', stop: 'bukalapak' },
    { value: '60+', label: 'legal websites made searchable at Telkom', stop: 'telkom' },
    { value: '1st', label: 'Sectors Hackathon 2026, with Gali', stop: 'gali' },
    { value: '500+', label: 'people taught in 14 data science webinars, rated 4.8 / 5', stop: 'next' },
  ],
  strengths: [
    'Agentic AI platforms and MLOps on Google Cloud',
    'Document AI: OCR, classification and identity checks',
    'NLP, social listening and network analysis',
    'Fraud and audit analytics',
    'AI roadmaps, governance and coaching teams',
  ],
  tools: ['Python', 'Gemini', 'Vertex AI', 'Google Cloud', 'FastAPI', 'Elasticsearch', 'BigQuery', 'Docker'],
};

/* Real quotes only, for example from LinkedIn recommendations. Empty lists stay hidden on the site.
   TESTIMONIALS: { quote, name, role, stop }   stop is the station id it belongs to, e.g. 'paper'
   EDUCATION:    { school, degree, years }
   CERTIFICATIONS: { name, issuer, year, href } */
export const TESTIMONIALS = [];
export const EDUCATION = [];
export const CERTIFICATIONS = [];

/* Passengers for drive mode. Each one waits at "from" and asks for a station without naming it.
   Delivering one brings the next passenger to the same platform. Stops are numbered as in STOPS. */
export const MISSIONS = [
  { from: 1, to: 4, ask: 'I have a pile of crooked receipts and bank statements. Where did Aril teach machines to read them?', hint: 'Look for a scanner gate over a conveyor of documents.', thanks: 'Paper.id: OCR for receipts, invoices and bank statements, and item classification up from 76% to 93%.' },
  { from: 4, to: 5, ask: 'Some accounts look harmless alone but work together as a fraud ring. Who can trace them?', hint: 'An evidence board with a magnifying glass.', thanks: 'Bukalapak: network analysis that exposed fraud syndicates, and audit dashboards that raised efficiency by 70%.' },
  { from: 5, to: 8, ask: 'I need to compare laws from more than 60 government websites, paragraph by paragraph.', hint: 'A hall of law with columns, and a screen showing two texts side by side.', thanks: 'Telkom: scraping, custom OCR and a search engine that flags overlapping and copied laws.' },
  { from: 8, to: 9, ask: 'Take me to where Aril’s data career began, scoring credit risk from online behaviour.', hint: 'A red cube spins on the roof.', thanks: 'Indonesia Indicator, 2018: social scoring, campaign profiling and network analysis.' },
  { from: 9, to: 3, ask: 'My brand is suddenly trending and I don’t know why. Who listens to social media for me?', hint: 'A big dish catching posts as speech bubbles.', thanks: 'Moskal.id: social listening with an AI chatbot that answers questions and writes reports. Aril is co-founder and CTO.' },
  { from: 3, to: 6, ask: 'Which listed coal company still has reserves left? Take me to the hackathon winner.', hint: 'Climb the spiral mountain.', thanks: 'Gali: 1st place at the Sectors Hackathon 2026. Fixed rules do the maths, Gemini explains it.' },
  { from: 6, to: 2, ask: 'Our company runs many AI agents. Who keeps them deployed, secure and registered?', hint: 'Robots working around an orchestrator tower.', thanks: 'Indosat: ACE Platform on Google Cloud, through security review, with app-level access and an agent registry.' },
  { from: 2, to: 1, ask: 'Last stop for me: where is Aril leading AI today?', hint: 'A wafer factory with robot arms.', thanks: 'Nabati: Aril is AI Lead, taking AI from pilot to production across the business.' },
];

/* Each stop:
   card    short version next to the 3D station
   detail  the full story, opened with the "See the work" button
   flow    how the work moves from input to result
   ask     a suggested question for the chat
   short   a shorter name for the header, when the name is long */
export const STOPS = [
  { id: 'central', name: 'Aril Central' },
  {
    id: 'nabati', code: 'DL 01', name: 'Nabati', company: 'PT Kaldu Sari Nabati Indonesia', when: 'Dec 2026 to now', role: 'AI Lead',
    logo: { src: '/line/nabati.png', alt: 'Nabati logo', w: 78, h: 48 },
    card: {
      text: 'I lead AI at Nabati: deciding which problems are worth solving with AI, then getting the solutions into daily use.',
      points: ['Set the AI roadmap with business teams', 'Guide solutions from pilot to production', 'Set the standards for safe, useful AI'],
    },
    detail: {
      intro: 'A good AI lead spends as much time choosing the right problem as building the answer. This is what the role covers.',
      flowTitle: 'How an idea becomes a working solution',
      flow: ['Business problem', 'Value and data check', 'Prototype', 'Evaluation', 'Release', 'Monitoring'],
      projectsTitle: 'What I am responsible for',
      projects: [
        { name: 'AI roadmap', text: 'Work with business teams to find use cases, then rank them by value, data readiness and effort.' },
        { name: 'From pilot to production', text: 'Give every solution the same path: a small prototype, a clear evaluation, a controlled release and monitoring after launch.' },
        { name: 'Architecture and reuse', text: 'Choose the models, platforms and patterns that teams can share, such as agents, document processing and search over company knowledge.' },
        { name: 'Governance', text: 'Make sure access, data privacy and human review are settled before AI touches a real process.' },
        { name: 'People', text: 'Coach engineers, review their designs and help non-technical teams use AI with confidence.' },
      ],
      stack: ['Python', 'FastAPI', 'Gemini', 'Claude', 'Vertex AI', 'Docker'],
      note: 'This station opened in December 2026. Results will be added as they land.',
    },
    ask: 'What does Aril do as AI Lead?',
  },
  {
    id: 'indosat', code: 'DL 02', name: 'Indosat', company: 'Indosat', when: 'May 2026 to Dec 2026', role: 'Senior Agentic AI Platform Engineer',
    logo: { src: '/line/indosat.svg', alt: 'Indosat Ooredoo Hutchison logo', w: 126, h: 44 },
    card: {
      text: 'I worked in MLOps, helping teams ship their AI onto ACE Platform, which runs on Google Cloud.',
      points: ['Improved the platform until it passed internal ISR review', 'Separated access per app for Gemini Enterprise', 'Helped governance monitor the agent registry'],
    },
    detail: {
      star: {challenge: "Teams across Indosat were building AI apps and agents and needed one dependable path to production, on a platform that still had to pass internal security review.",task: "As Senior Agentic AI Platform Engineer in MLOps: make ACE Platform easy to deploy on, secure enough to pass review, and visible to governance.",action: "Supported teams deploying on ACE Platform on Google Cloud, fixed and improved the platform, separated Gemini Enterprise access app by app, and helped governance monitor the agent registry.",result: "ACE Platform passed the internal ISR review, access became app-level, and I reached the top 10 of Satu Innovation 2026."},
      intro: 'Building an agent is the easy part. Running many of them for a large company needs a platform that is deployable, secure and visible.',
      flowTitle: 'The road for an AI app',
      flow: ['Team builds an AI app', 'Deploy on ACE Platform', 'Set access per app', 'Register the agent', 'Monitor'],
      projects: [
        { name: 'Deployment support', text: 'Helped teams across the company deploy on ACE Platform, the AI platform built on Google Cloud, so they could focus on their use case.' },
        { name: 'Ready for security review', text: 'Worked on fixes and improvements to ACE Platform until it passed the internal ISR review.' },
        { name: 'App-level access for Gemini Enterprise', text: 'Handled permission requests and separated access app by app, so people only reach the apps meant for them.' },
        { name: 'Agent governance', text: 'Supported the governance team with monitoring, including the registry that records which agents exist.' },
        { name: 'Satu Innovation 2026', metric: 'Top 10', text: 'Reached the top 10 of Indosat’s internal innovation event.' },
      ],
      stack: ['Google Cloud', 'Gemini Enterprise', 'Vertex AI', 'Cloud Run', 'Python', 'Docker', 'IAM', 'Agent registry'],
    },
    ask: 'What did Aril do at Indosat?',
  },
  {
    id: 'moskal', code: 'DL 03', name: 'Moskal.id', company: 'Moskal.id', when: 'Jun 2025 to now', role: 'Co-founder and CTO',
    logo: { src: '/line/moskal.png', alt: 'Moskal.id logo', w: 52, h: 48 },
    link: { href: 'https://www.moskal.id/', label: 'Visit moskal.id' },
    card: {
      text: 'Moskal listens to social media and news, then shows which topics are rising, who is driving them and how people feel.',
      points: ['Led the product from first architecture to launch', 'Built an AI chatbot that answers questions and writes reports'],
    },
    detail: {
      star: {challenge: "Brands hear about a problem when it is already trending, and the signals are scattered across X, Instagram, TikTok, YouTube, news and more.",task: "As co-founder and CTO: design and build a product that turns those posts into a live picture a brand can act on.",action: "Built pipelines for millions of public interactions a day, trend and topic clustering, influencer ranking, and an AI chatbot that answers questions and writes reports.",result: "Took the product from first architecture to launch. I own the architecture, the roadmap and the dashboard design."},
      intro: 'Brands hear about a problem when it is already trending. Moskal turns scattered public posts into a live picture they can act on.',
      flowTitle: 'From post to decision',
      flow: ['Collect posts and news', 'Clean and index', 'Read sentiment and topics', 'Rank influencers', 'Dashboard and chatbot'],
      projects: [
        { name: 'Data collection', text: 'Pipelines that gather public posts from X, Instagram, TikTok, YouTube, LinkedIn, Reddit and news sites, designed for millions of interactions a day.' },
        { name: 'Trends and topics', text: 'Keyword trends and topic clusters show what people are talking about and how fast it is growing, with filters to narrow it down.' },
        { name: 'Influencer monitoring', text: 'Finds the key opinion leaders in a conversation and measures the engagement around them.' },
        { name: 'AI chatbot and reports', text: 'Combines sentiment analysis with generative AI, so a user can ask a question or get a written report without building a query.' },
        { name: 'Product and technology strategy', text: 'As CTO I set the architecture, roadmap and dashboard design, and worked on the go-to-market plan.' },
      ],
      stack: ['Python', 'FastAPI', 'JavaScript', 'Elasticsearch', 'Gemini', 'Cloud Run', 'Cloud Storage', 'MySQL', 'Docker', 'Selenium'],
    },
    ask: 'How does Moskal.id work?',
  },
  {
    id: 'paper', code: 'DL 04', name: 'Paper.id', company: 'Paper.id', when: 'Jun 2023 to May 2026', role: 'Senior Data Scientist, AI Product Enablement',
    logo: { src: '/line/paper.png', alt: 'Paper.id logo', w: 52, h: 52 },
    card: {
      stat: ['93%', 'item classification accuracy, up from 76%'],
      points: ['Cut bank statement processing time by 98%', 'Built OCR for receipts, invoices and bank statements', 'Checked documents and identities for KYC'],
    },
    detail: {
      star: {challenge: "Invoices, receipts and bank statements arrived in every shape, and finance and operations teams checked much of them by hand.",task: "As Senior Data Scientist for AI Product Enablement: turn those documents into data the teams could trust, and automate the slow checks.",action: "Built OCR for receipts, invoices and bank statements, improved item classification, added KYC and KYB checks, automated reconciliation, and built a bank statement dashboard supported by Gemini.",result: "Item classification up from 76% to 93%, bank statement checks 98% faster, and error detection 98.33% faster."},
      intro: 'Invoices, receipts and bank statements arrive in every shape. My work was to turn them into data that finance and operations teams could trust.',
      flowTitle: 'How a document is processed',
      flow: ['Document arrives', 'OCR reads it', 'Check signature and stamps', 'Classify items', 'Ready for the team'],
      projects: [
        { name: 'Item classification', metric: '76% to 93%', text: 'Improved the model that sorts invoice items into categories, including predicting the matching account from the item name.' },
        { name: 'Bank statement analysis', metric: '98% faster', text: 'An interactive dashboard, supported by Gemini, that replaced slow manual checking of bank statements.' },
        { name: 'Document OCR', text: 'Designed the data schema and shipped the OCR API for receipts, invoices and bank statements, plus an annotation tool to keep improving it.' },
        { name: 'Document and identity checks', text: 'Models that detect signatures, stamps and duty stamps, score ID card clarity and compare faces for KYC and KYB.' },
        { name: 'Reconciliation and source of fund', text: 'Automated matching before and after disbursement, and automatic selection of the funding source, to reduce manual errors.' },
        { name: 'Faster legacy scripts', metric: '98.33% faster', text: 'Rebuilt error detection, made the master segment table process 80% faster and published askquinta, a Python library for shared automation.' },
        { name: 'Conversational AI', text: 'A chatbot that uses Model Context Protocol and retrieval to answer from company data.' },
      ],
      stack: ['Python', 'Vertex AI', 'Gemini', 'Document AI', 'BigQuery', 'Airflow', 'FastAPI', 'Flask', 'MySQL', 'ArangoDB', 'Metabase', 'Looker'],
    },
    ask: 'What did Aril build at Paper.id?',
  },
  {
    id: 'bukalapak', code: 'DL 05', name: 'Bukalapak', company: 'Bukalapak', when: 'Jan 2022 to Jun 2023', role: 'Assistant Manager, Audit Data Analytics',
    logo: { src: '/line/bukalapak.png', alt: 'Bukalapak logo', w: 52, h: 51 },
    card: {
      stat: ['+70%', 'audit efficiency, from automated dashboards'],
      text: 'Fraud rarely works alone. I used network analysis to connect suspicious accounts and find the syndicates behind them.',
    },
    detail: {
      star: {challenge: "Auditors can only check so many transactions by hand, and fraud rings hide behind accounts that look harmless one by one.",task: "As Assistant Manager for Audit Data Analytics: show the audit team where to look first.",action: "Automated recurring checks in Redash and Looker, linked accounts into syndicates with network analysis, and led the data work on fraud cases.",result: "Audit efficiency up 70%, fraud syndicates and account farming exposed, and payment gateway fee errors found and fixed."},
      intro: 'An auditor can only check so many transactions by hand. I used data to show the team where to look first.',
      flowTitle: 'From transactions to a case',
      flow: ['Transaction data', 'Automated dashboards', 'Connect the accounts', 'Find the cluster', 'Audit review'],
      projects: [
        { name: 'Audit dashboards', metric: '+70%', text: 'Automated the team’s recurring checks in Redash and Looker, raising audit efficiency by 70%.' },
        { name: 'Fraud syndicate detection', text: 'Network analysis that links accounts by behavior, revealing syndicates and account farming that look harmless one by one.' },
        { name: 'Fraud investigations', text: 'Led data work for internal and external fraud cases.' },
        { name: 'Payment fee review', text: 'Found errors in how payment gateway fees were calculated and helped get them fixed.' },
        { name: 'Automated audit answers', text: 'A system that responds to common audit data requests without waiting for an analyst.' },
      ],
      stack: ['Python', 'BigQuery', 'Airflow', 'Redash', 'Looker', 'MySQL', 'FastAPI', 'Flask', 'Archer'],
    },
    ask: 'How did Aril detect fraud at Bukalapak?',
  },
  {
    id: 'gali', code: 'DL 06', name: 'Gali', company: 'Gali', when: 'Sectors Hackathon 2026', role: 'Hackathon project, 1st place',
    logo: { src: '/line/sectors.svg', alt: 'Sectors logo', w: 42, h: 48 },
    link: { href: 'https://github.com/mocharil/gali', label: 'See the code on GitHub' },
    card: {
      text: 'Gali judges Indonesian coal companies by what is in the ground: reserves, permits, costs and export markets, not just the share chart.',
      points: ['Covers 9 listed coal companies', 'Fixed rules calculate every score, not the AI', 'A Gemini assistant explains results with sources'],
    },
    detail: {
      star: {challenge: "Two coal companies can have similar share charts while one is running out of reserves or permits, and market data does not show it.",task: "For the Sectors Hackathon: build a tool that judges listed coal companies by what is in the ground.",action: "Calculated reserve life, reserve-backed value, licence cliffs, cost curves and export stress with fixed rules, and added a Gemini assistant that explains each result with checked sources.",result: "1st place at the Sectors Hackathon 2026, covering 9 listed coal companies."},
      intro: 'Gali means “dig”. Two coal companies can have similar share charts while one is running out of reserves or permits. Gali makes that visible.',
      flowTitle: 'From the mine to the dashboard',
      flow: ['Sectors API data', 'Cache and link entities', 'Calculate metrics', 'Sanity check', 'Publish', 'Dashboard and assistant'],
      projects: [
        { name: 'Reserve life', text: 'How many years of coal are left at today’s production.' },
        { name: 'Reserve-backed value', text: 'Compares the value of what is in the ground with what the market is paying.' },
        { name: 'Licence cliff', text: 'How much of the mining area has permits that expire within 1, 3 and 5 years.' },
        { name: 'Cost and break-even', text: 'Where each company sits on the cost curve and the coal price it needs to survive.' },
        { name: 'Export stress test', text: 'How exposed a company is when one destination country buys less.' },
        { name: 'Scenario Studio', text: 'Change prices, demand or permit life and see how value and ranking move.' },
      ],
      projectsTitle: 'What it measures',
      extra: { title: 'Keeping the AI honest', text: 'The numbers come from fixed code, never from the model. Gemini only explains them, its sources are checked, and an answer without support is rejected. Missing data stays missing instead of being guessed.' },
      stack: ['Python', 'FastAPI', 'PostgreSQL', 'Redis', 'Next.js', 'MapLibre', 'Gemini', 'Vertex AI', 'Docker', 'Playwright'],
      note: 'Gali is an analysis tool, not investment advice.',
    },
    ask: 'What is Gali and why did it win?',
  },
  {
    id: 'awards', code: 'DL 07', name: 'Awards Hall', when: 'Hackathons and competitions', board: true,
    awards: [
      { rank: 'Top 3', name: 'IdeMenyala, Jakarta', year: '2024' },
      { rank: 'Top 10', name: 'AI for Impact, APAC', year: '2024' },
      { rank: 'Top 10', name: 'Satu Innovation', year: '2026', logo: { src: '/line/indosat.svg', alt: 'Indosat', w: 62, h: 24 } },
      { rank: 'Top 20', name: 'Healthkathon', year: '2026', logo: { src: '/line/bpjs.svg', alt: 'BPJS Kesehatan', w: 112, h: 24 } },
      { rank: 'Top 30', name: 'Telkomsel Tech Titans, ML', year: '2021' },
    ],
    detail: {
      intro: 'Competitions are where I test ideas quickly, under a deadline, against strong teams.',
      projectsTitle: 'All results',
      projects: [
        { name: 'Sectors Hackathon 2026', metric: '1st', text: 'Gali, ground-truth analytics for Indonesian coal companies. Built on the Sectors API with Python, Next.js and Gemini.' },
        { name: 'IdeMenyala, Hackathon Untuk Jakarta', metric: 'Top 3', text: 'November 2024. Led a team that used public conversation and city data to help Jakarta understand its problems. Built with FastAPI and BigQuery.' },
        { name: 'AI for Impact, APAC', metric: 'Top 10', text: 'December 2024, by Hack2skill. A generative AI solution using Gemini, Vertex AI and Document AI.' },
        { name: 'Satu Innovation 2026', metric: 'Top 10', text: 'Indosat’s internal innovation event.' },
        { name: 'Healthkathon 2026', metric: 'Top 20', text: 'Healthcare innovation hackathon by BPJS Kesehatan.' },
        { name: 'Telkomsel Tech Titans League', metric: 'Top 30', text: 'Twice in 2021: machine learning in Series 3 and data science in Series 1. Also top 100 in data analytics in 2020.' },
      ],
    },
    ask: 'Which hackathons has Aril won?',
  },
  {
    id: 'telkom', code: 'DL 08', name: 'Telkom', company: 'PT Telkom Indonesia', when: 'Jan 2020 to Dec 2021', role: 'Data Scientist',
    logo: { src: '/line/telkom.png', alt: 'Telkom Indonesia logo', w: 71, h: 48 },
    card: {
      stat: ['60+', 'legal websites made searchable and comparable'],
      points: ['Custom OCR for scanned legal PDFs', 'Paragraph-level similarity and plagiarism checks', 'Search engine and dashboard to compare laws'],
    },
    detail: {
      star: {challenge: "Indonesian regulations were spread across 60+ government websites, mostly as scanned PDFs, which made comparing them slow.",task: "As Data Scientist: build the system that collects, reads and compares them.",action: "Built scrapers, custom OCR, an Elasticsearch index and paragraph-level similarity and plagiarism checks, behind a search API and a dashboard.",result: "Laws from 60+ websites became searchable and comparable paragraph by paragraph, and the social media analysis reached 80% user satisfaction."},
      intro: 'Indonesian regulations are spread across dozens of government websites, mostly as PDF scans. I built the system that collected them, read them and let analysts compare them paragraph by paragraph.',
      flowTitle: 'The legal search engine',
      flow: ['60+ legal websites', 'Collect the PDFs', 'Custom OCR', 'Structure and index', 'Analyse each paragraph', 'Search dashboard'],
      projects: [
        { name: 'Legal analytics, end to end', metric: '60+ sites', text: 'Led the whole pipeline: extraction, transformation, modelling and deployment to production.' },
        { name: 'Collecting the documents', text: 'Scrapers that gathered legal documents in PDF form from more than 60 websites, each with its own layout.' },
        { name: 'Custom OCR', text: 'OCR models that pull text and metadata out of complex PDFs, including scanned pages.' },
        { name: 'Data model and index', text: 'Turned the OCR output into a structured schema and indexed it in Elasticsearch, so every paragraph can be found quickly.' },
        { name: 'Paragraph-level analysis', text: 'Similarity, sentiment, relevance scoring and a plagiarism check on every paragraph, to flag laws that overlap or copy each other.' },
        { name: 'Search engine and dashboard', text: 'Designed the microservices, the search API and the dashboard where users search, filter and compare legal text side by side.' },
        { name: 'Social media analysis', text: 'Sentiment and network analysis of social media to track public opinion and support strategic decisions.' },
      ],
      stack: ['Python', 'Elasticsearch', 'Kibana', 'Spark', 'Airflow', 'MySQL', 'FastAPI', 'Flask', 'Docker', 'Gephi', 'JavaScript'],
    },
    ask: 'What did Aril build at Telkom?',
  },
  {
    id: 'indicator', code: 'DL 09', name: 'Indonesia Indicator', short: 'Indicator', company: 'PT Indonesia Indicator', when: 'Mar 2018 to Dec 2019', role: 'Data Scientist, my first job in data',
    logo: { src: '/line/indonesia-indicator.png', alt: 'Indonesia Indicator logo', w: 48, h: 48 },
    card: {
      text: 'Where the line began. I read the public conversation online to understand people, brands and campaigns.',
      points: ['Social scoring that estimates credit risk from online behaviour', 'Campaign and brand profiling with sentiment analysis', 'Network analysis to find influential accounts'],
    },
    detail: {
      star: {challenge: "Lenders, brands and campaigns wanted to understand people from what they say and do online.",task: "In my first data job: build the models that read that online behaviour.",action: "Built a social scoring system for credit risk, sentiment analysis for campaigns and brands, network analysis of influential accounts, and an automated reporting engine.",result: "Online behaviour turned into credit risk scores and recurring, automated reports for brands and campaigns."},
      intro: 'My first job in data. Indonesia Indicator turns news and social media into insight for brands, institutions and campaigns. I built the models that read people’s online behaviour.',
      flowTitle: 'From online activity to insight',
      flow: ['Posts and news', 'Collect and clean', 'Sentiment and topics', 'Network of accounts', 'Score and report'],
      projects: [
        { name: 'Social scoring', text: 'A scoring system that estimates credit risk from patterns in online behaviour, to support lending decisions.' },
        { name: 'Political campaign profiling', text: 'Sentiment analysis of social media that showed campaigns how the public saw them, and where opinion was moving.' },
        { name: 'Brand analysis', text: 'Measured how people talk about brands and which accounts drive the conversation.' },
        { name: 'Network analysis', text: 'Mapped who talks to whom, to find the influential accounts and the communities around a topic.' },
      ],
      stack: ['Python', 'Elasticsearch', 'MongoDB', 'MySQL', 'Flask', 'FastAPI', 'Gephi', 'Java', 'JavaScript'],
    },
    ask: 'How did Aril start in data?',
  },
  {
    id: 'next', code: 'DL 10', name: 'End of the line', when: 'Thanks for riding', title: 'Next stop: your project?', last: true,
    card: {
      text: 'That is the whole line, from social media data in 2018 to leading AI today. If you want to talk about AI, data or a project, I would like to hear from you.',
      points: ['Side work: ECLIP for West Java, 70% less manual reporting', 'Teaching: 14 data science webinars, rated 4.8 out of 5'],
    },
    detail: {
      intro: 'Work outside the main line: a government project and a lot of teaching.',
      projectsTitle: 'Along the way',
      projects: [
        { name: 'ECLIP for West Java', metric: '-70% manual work', text: '2023, project lead with Plabs. Monitors 300+ news sites and drafts daily and weekly reports for the provincial government.' },
        { name: 'Teaching', metric: '4.8 / 5', text: '2023. Ran 14 data science webinars with Glints for 500+ people, plus classes with Rumah Siap Kerja, Edspert and Pintarin AI.' },
      ],
    },
    ask: 'How can I contact Aril?',
  },
];
