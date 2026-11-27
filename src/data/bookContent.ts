import { FormatOption, Chapter, Testimonial, FaqItem } from '../types/book';

export const BOOK_ASSETS = {
  title: 'Built with them: A life in public safety, justice, and the leadership of women',
  subtitle: 'A practical playbook for participatory governance, community-led reform, and institutional transformation.',
  author: 'Kemi Okenyodo',
  authorRole: 'Governance Reformer, Rule of Law Strategist & Executive Director',
  releaseDate: 'Official Orders Active',
  preOrderBadge: 'Order Open Now',
  mockups: [
    {
      id: 'mockup-isometric',
      title: 'Isometric Edition Display',
      description: 'Dimensional isometric view showcasing the embossed cover design and clean spine typography.',
      url: 'https://assets.kemiokenyodo.com/images/isometric%20mockup.png',
      tag: 'Isometric View',
      isVideo: false
    },
    {
      id: 'mockup-flat',
      title: 'Flat Layout Edition Spread',
      description: 'Top-down flat layout highlighting the refined print architecture and cover finish.',
      url: 'https://assets.kemiokenyodo.com/images/flat%20layout%20mockup.png',
      tag: 'Flat Layout',
      isVideo: false
    },
    {
      id: 'mockup-reader',
      title: 'In-Hand Reader Edition',
      description: 'Designed for comfortable annotation, study, and practical reference in the field.',
      url: 'https://assets.kemiokenyodo.com/images/woman%20reading%20mockup.png',
      tag: 'In Hand',
      isVideo: false
    },
    {
      id: 'mockup-editorial',
      title: 'Editorial Reading Scene',
      description: 'Full-width editorial presentation of Built With Them in everyday reading and leadership practice.',
      url: 'https://assets.kemiokenyodo.com/images/woman%20reading%20built%20with%20them%20full%20width.jpg',
      tag: 'Editorial View',
      isVideo: false
    },
    {
      id: 'mockup-video',
      title: 'Cinematic Book Video',
      description: 'Official video introduction highlighting the journey and core message.',
      url: 'https://assets.kemiokenyodo.com/video/Kemi%20Okenyodo%20Built%20With%20THem%20(1080%20x%201350%20px).mp4',
      poster: 'https://assets.kemiokenyodo.com/images/isometric%20mockup.png',
      tag: 'Book Video',
      isVideo: true
    }
  ],
  videoTrailer: {
    url: 'https://assets.kemiokenyodo.com/video/Kemi%20Okenyodo%20Built%20With%20THem%20(1080%20x%201350%20px).mp4',
    title: 'Built With Them — Official Book Cinematic Trailer',
    duration: '0:45',
    poster: 'https://assets.kemiokenyodo.com/images/woman%20reading%20built%20with%20them%20full%20width.jpg'
  }
};

export const FORMAT_OPTIONS: FormatOption[] = [
  {
    id: 'digital',
    title: 'Digital Edition (eBook)',
    tagline: 'Instant reading across all your devices, anytime, anywhere.',
    price: 14.99,
    originalPrice: 19.99,
    features: [
      'Delivered immediately to your inbox on launch morning',
      'DRM-free ePub, Kindle (.kfx/.mobi), and high-res PDF formats',
      'Instant access to Chapter 1 sample PDF right after order',
      'Interactive digital worksheets, checklists, and framework templates',
      'Invitation to the private live virtual Author Q&A & Book Launch'
    ],
    specs: {
      delivery: 'Instant digital delivery upon launch',
      format: 'ePub, PDF, Send-to-Kindle',
      pages: '312 equivalent pages with hyperlinks',
      extras: 'Interactive Framework Toolkit (PDF/Notion)'
    }
  },
  {
    id: 'paperback',
    title: 'Paperback Edition',
    tagline: 'Archival quality print with custom cover tactile finish & signed bookplate.',
    price: 24.99,
    originalPrice: 29.99,
    badge: 'Most Popular',
    features: [
      'Numbered first-edition print run with premium soft-touch cover',
      'Exclusive author-signed bookplate insert for early orders',
      'Free Digital Edition bundle included (ePub + Kindle + PDF)',
      'Free worldwide tracked shipping on orders over $35',
      'Instant Chapter 1 PDF download while you wait for delivery',
      'VIP ticket to the virtual Author Q&A and community keynote'
    ],
    specs: {
      delivery: 'Priority first-run tracked shipping on launch week',
      format: '6" x 9" Trade Paperback, 80gsm acid-free cream paper',
      pages: '320 pages with archival diagrams',
      extras: 'Author-signed bookplate + Complete Digital Bundle'
    }
  },
  {
    id: 'duo',
    title: 'Collector & Leadership Duo',
    tagline: '1 Physical Copy + 1 Digital License + The Complete Facilitator Toolkit.',
    price: 38.00,
    originalPrice: 48.00,
    badge: 'Best Value for Teams',
    features: [
      '1 Signed First-Edition Paperback with custom embossed sleeve',
      'Full Digital Edition license for offline mobile/tablet study',
      'The "Built With Them" Civic Facilitator & Policy Workshop Slides',
      '30-minute community breakout recording access with Kemi Okenyodo',
      'Direct priority access to author webinar seating'
    ],
    specs: {
      delivery: 'Courier priority shipping + instant toolkit access',
      format: 'Paperback + All Digital Formats + Workshop Slides',
      pages: '320 pages + 45-slide workshop deck',
      extras: 'Facilitator Guide, Audio commentary excerpts'
    }
  }
];

export const CHAPTERS: Chapter[] = [
  {
    number: '01',
    part: 'Foundations',
    title: 'The Solitary Reformer Fallacy',
    description: 'Why visionary decree and top-down institutional mandates routinely crumble without co-design at the ground level.',
    keyTakeaway: 'Sustainable reform is never an individual heroics exercise; it is an infrastructure of shared ownership.',
    readTime: '18 min read'
  },
  {
    number: '02',
    part: 'Diagnostic',
    title: 'Mapping the Unwritten Social Contract',
    description: 'Diagnosing entrenched suspicion, historical grievances, and informal power dynamics before drafting policy.',
    keyTakeaway: 'You cannot fix what you do not sit with. Frontline trust is measured in listened hours, not published reports.',
    readTime: '22 min read'
  },
  {
    number: '03',
    part: 'Co-Creation',
    title: 'The Architecture of Inclusive Dialogue',
    description: 'Structured methodologies for bringing frontline communities, law enforcement, and civil leaders into the same room as equals.',
    keyTakeaway: 'Conflict is raw material for innovation when facilitated with rigorous neutrality and psychological safety.',
    readTime: '25 min read'
  },
  {
    number: '04',
    part: 'Execution',
    title: 'Turning Grievance Into Actionable Metrics',
    description: 'How to translate visceral human frustration into verifiable institutional KPIs and policy roadmaps that stick.',
    keyTakeaway: 'If the community cannot independently measure progress, progress does not exist.',
    readTime: '20 min read'
  },
  {
    number: '05',
    part: 'Resilience',
    title: 'Navigating Entrenched Gatekeepers',
    description: 'Navigating bureaucratic inertia, political transition cycles, and hostile vested interests without burning the house down.',
    keyTakeaway: 'Aligning reform with internal self-interest is how fragile agreements survive political elections.',
    readTime: '24 min read'
  },
  {
    number: '06',
    part: 'Legacy',
    title: 'Institutions That Outlive Their Founders',
    description: 'Codifying informal civic partnerships into formal charters, sustainable budgets, and statutory frameworks.',
    keyTakeaway: 'The ultimate victory of collaborative reform is becoming so normal that nobody remembers it was once impossible.',
    readTime: '19 min read'
  }
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 'rev-1',
    quote: 'Kemi Okenyodo delivers the definitive antidote to empty top-down governance rhetoric. Built With Them is rigorous, empathetic, and ruthlessly pragmatic.',
    author: 'Dr. Amina Bello',
    role: 'Senior Fellow in Public Policy & Rule of Law',
    organization: 'Institute for Governance & Security Studies',
    location: 'Abuja & London',
    avatarInitials: 'AB'
  },
  {
    id: 'rev-2',
    quote: 'Rarely does an author combine decades of high-stakes institutional reform experience with such deeply human storytelling. Every policymaker, NGO director, and civic organizer must read this.',
    author: 'Marcus Vance',
    role: 'Director of Global Civic Partnerships',
    organization: 'Open Society & Rule of Law Initiative',
    location: 'Nairobi & Geneva',
    avatarInitials: 'MV'
  },
  {
    id: 'rev-3',
    quote: 'The framework in Chapter 3 alone transformed how our municipal task force approached community security negotiations. An instant classic in modern participatory democracy.',
    author: 'Funke Adeyemi, Esq.',
    role: 'Lead Counsel & Community Justice Advocate',
    organization: 'Justice First Action Coalition',
    location: 'Lagos',
    avatarInitials: 'FA'
  }
];

export const FAQS: FaqItem[] = [
  {
    category: 'Orders',
    question: 'When will the book officially be released?',
    answer: 'Order customers receive priority fulfillment: Digital copies arrive instantly in your inbox at midnight on launch day, and Paperback editions ship 5 days prior to ensure launch-week doorstep arrival.'
  },
  {
    category: 'Formats',
    question: 'What is included in the Digital Edition?',
    answer: 'The Digital Edition includes universal DRM-free files compatible with Kindle (Amazon .kfx and .mobi), Apple Books, Kobo, and reMarkable (.epub), as well as an editorial-grade, beautifully formatted PDF optimized for tablets and laptops. Plus, you get our interactive Notion & PDF Framework Toolkit.'
  },
  {
    category: 'Formats',
    question: 'Does the Paperback edition include digital access?',
    answer: 'Yes! Every Paperback order includes complimentary access to the full Digital Edition bundle so you can start reading on your devices immediately while awaiting your physical copy.'
  },
  {
    category: 'Orders',
    question: 'How do I access my order bonus materials?',
    answer: 'Immediately upon completing your order on this page, you will receive a secure download link for the Chapter 1 Preview PDF, along with a calendar invite to the private live virtual Author Q&A.'
  },
  {
    category: 'Shipping',
    question: 'Do you offer international shipping for physical books?',
    answer: 'Yes, we ship globally across Africa, Europe, North America, and worldwide via tracked international courier. Shipping rates and delivery estimates are calculated automatically at checkout.'
  },
  {
    category: 'Orders',
    question: 'Can I place bulk orders for my organization or university class?',
    answer: 'Absolutely. For bulk orders of 10 or more copies, we provide custom institutional discounts, bulk physical shipping, and options for tailored virtual workshop sessions with author Kemi Okenyodo. You can select the Duo option, email info@partnersnigeria.org, or call +234 809 125 7245.'
  }
];

export const SAMPLE_CHAPTER_TEXT = {
  chapterTitle: 'Chapter 1: The Solitary Reformer Fallacy',
  part: 'Part I — Foundations of Co-Creation',
  epigraph: '“Nothing crafted about us, without us, has ever withstood the weight of reality.”',
  content: [
    `In the quiet conference rooms of capital cities, policy is often born as a pristine mathematical equation. Expert consultants arrange indices on glossy projection screens; legal draftsmen refine statutory clauses; ministers nod with the earnest conviction that an institutional problem has finally met its intellectual match.`,
    `Then the policy travels forty miles down the road, crosses a municipal border, and collides with the dust of a police precinct where three officers share one working patrol vehicle and a town whose residents have not received an answer to an emergency dispatch in four years.`,
    `Within six months, the glossy directive is reduced to a binder accumulating mildew on a shelf. The consultants report that implementation failed due to "cultural resistance." The citizens conclude that the state remains indifferent. Both retreat into their fortified positions of mutual cynicism.`,
    `This is the Solitary Reformer Fallacy: the intoxicating, persistent illusion that durable institutional transformation can be designed from the stratosphere and parachuted into the trenches of human friction.`,
    `Over twenty-five years navigating the collision points between vulnerable communities and security agencies, I have witnessed brilliant blueprints wither and fragile, imperfect covenants endure. The difference was never the eloquence of the statutory text or the volume of foreign donor funding. The difference was who held the pen during the drafting.`,
    `When we build *for* people, we generate compliance at best and hostility at worst. But when we build *with* them—when the skepticism of the street vendor, the exasperation of the precinct commander, and the lived trauma of youth organizers are treated not as obstacles to be managed, but as foundational architectural requirements—something profoundly different occurs.`,
    `The reform stops being an external imposition. It becomes their own.`
  ]
};
