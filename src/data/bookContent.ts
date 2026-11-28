import { FormatOption, Chapter, Testimonial, FaqItem } from '../types/book';
import { BOOK_PRICING } from '../config/pricing';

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
    title: 'Digital Experience (PDF)',
    tagline:
      'Instant Paystack checkout for immediate access to the complete high-resolution PDF experience.',
    price: BOOK_PRICING.USD.digital,
    originalPrice: 19.99,
    priceNgn: BOOK_PRICING.NGN.digital,
    badge: 'Instant Digital Access',
    features: [
      'Instant Paystack checkout supporting local African cards, bank transfer, and international cards',
      'Immediate access to your personal digital copy right after payment confirmation',
      'High-resolution, print-matched PDF of all 16 chapters for laptop, tablet, and mobile',
      'Readable offline across your devices with crisp, annotatable typography',
    ],
    specs: {
      delivery: 'Instant Digital Access',
      format: 'High-resolution PDF',
      pages: 'All 16 chapters · Complete Book',
      extras: 'Paystack receipt + Chapter 1 preview',
    },
  },
  {
    id: 'paperback',
    title: 'Paperback Experience',
    tagline:
      'Print-on-demand trade paperback fulfilled exclusively through Amazon KDP.',
    price: BOOK_PRICING.USD.paperback,
    originalPrice: 29.99,
    priceNgn: BOOK_PRICING.NGN.paperback,
    badge: 'Print Experience',
    amazonUrl: 'https://www.amazon.com/s?k=Built+With+Them+Kemi+Okenyodo',
    features: [
      'Order directly through Amazon KDP with regional printing and tracked doorstep delivery',
      'Archival 6" × 9" trade paperback designed for study, annotation, and fieldwork',
      'Complete 16-chapter print book with durable matte-laminated cover finish',
      'Fulfillment, shipping, and tracking handled directly by Amazon KDP',
    ],
    specs: {
      delivery: 'Amazon KDP',
      format: '6" × 9" Trade Paperback',
      pages: 'All 16 chapters · Print Copy',
      extras: 'Exclusively fulfilled via Amazon KDP',
    },
  },
];

export const CHAPTERS: Chapter[] = [
  {
    number: '01',
    part: 'Origins & Leadership',
    title: 'Gender Never Left Me',
    description:
      'How a young lawyer who entered civil society in 2003 moved beyond isolated gender desks into the core machinery of policing, justice reform, and institutional power.',
    keyTakeaway:
      "Gender had never purely been a women's issue but an institutional one. It was about how organisations are built and how they behave, about the assumptions baked into their everyday decisions.",
    takeawayCitation: 'Verbatim Quote, p. 11',
    readTime: '16 min read',
    pageRange: '13 pages: pp. 6–18',
    excerptPullLine: '“I never set out to build an organisation.”',
    excerptPullCitation: 'p. 6',
    excerptBody:
      'When I resigned from the Center for Law Enforcement Education in Nigeria (CLEEN Foundation) in August 2015, after thirteen years there, my plan was small and, I thought, quite sensible. I wanted to consult and do my own work as an individual by taking on as much as I could carry, and then, when I felt like it, take a break and move on to whatever came next. I did not want a board, staff, and the payroll keeping me awake. After thirteen years inside one institution, the idea of answering only to myself felt like the most reasonable thing in the world.',
    excerptBodyCitation: 'p. 6',
  },
  {
    number: '03',
    part: 'Trust & Systems Translation',
    title: 'Victims of the Same System',
    description:
      'Why police officers, civil society advocates, and citizens often walk into reform rooms braced for a fight—and how systems translation turns blame into shared ownership.',
    keyTakeaway:
      'You build trust by helping people see that the problem belongs to all of them, and that the solution will therefore have to belong to all of them too. A room full of people who have stopped assigning blame can build almost anything.',
    takeawayCitation: 'Verbatim Quote, p. 36',
    readTime: '11 min read',
    pageRange: '8 pages: pp. 29–36',
    excerptPullLine: '“Where you are seated determines what you can see.”',
    excerptPullCitation: 'p. 30',
    excerptBody:
      'A great deal of my work has involved putting people in the same room who do not trust one another, and asking them to build something together anyway. Government officials and civil society. International partners and rank-and-file officers. Communities and the institutions that are supposed to serve them. On paper these groups are all working towards the same goal, but in practice they often walk into the room already braced for a fight.',
    excerptBodyCitation: 'p. 29',
  },
  {
    number: '08',
    part: 'Legislative & Policy Reform',
    title: 'Who Bears the Cost?',
    description:
      'Inside the sixteen-year journey to pass the Nigeria Police Act—and how reformers distinguish strategic compromise from surrendering the citizens they serve.',
    keyTakeaway:
      'Delivering an activity and delivering change are not the same thing, and the gap between the two is exactly where reforms go to die.',
    takeawayCitation: 'Verbatim Quote, p. 78',
    readTime: '12 min read',
    pageRange: '9 pages: pp. 72–80',
    excerptPullLine:
      '“Does this compromise change the pathway, or does it change the principle?”',
    excerptPullCitation: 'p. 72',
    excerptBody:
      'The review began in 2004, and the bill was not signed into law until 2020. Sixteen years, and I was there for the whole journey, watching draft after draft, sitting through clause-by-clause reviews with the leadership of the Nigeria Police Force and the leadership of the National Assembly, arguing back and forth over why one provision belonged and another did not.',
    excerptBodyCitation: 'p. 73',
  },
  {
    number: '16',
    part: 'Principles & Future',
    title: 'Know Your Onions',
    description:
      'Four hard-won rules for the next generation of justice and governance reformers—and why institutional capacity without accountability only strengthens a broken system.',
    keyTakeaway:
      'Security cannot be sustainably delivered to people. It has to be built with them.',
    takeawayCitation: 'Verbatim Quote, p. 144',
    readTime: '11 min read',
    pageRange: '8 pages: pp. 137–144',
    excerptPullLine:
      '“Passion will get you into the room, but it is competence that decides whether you are allowed to stay in it.”',
    excerptPullCitation: 'p. 138',
    excerptBody:
      'Our security and justice challenges will not be solved by stronger security institutions alone. They will be solved by stronger, more accountable relationships between institutions and the people those institutions exist to serve. We have spent decades asking how to make the police stronger, the courts more efficient, the security agencies better equipped, the government more capable. Those are real questions and they matter. But institutional capacity without accountability simply makes an abusive institution more efficient at abusing its power.',
    excerptBodyCitation: 'p. 142',
  },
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
    question: 'How does the Digital Experience (PDF) checkout work?',
    answer:
      'Digital orders are processed instantly via Paystack—supporting African Naira (₦) cards and bank transfers as well as international USD ($) cards. Right after payment confirmation, you receive immediate access to your high-resolution PDF copy.',
  },
  {
    category: 'Formats',
    question: 'What format is the Digital Experience delivered in?',
    answer:
      'The Digital Experience is delivered as a clean, high-resolution, print-matched PDF containing all 16 chapters, optimized for smooth reading and annotation across laptops, tablets, and mobile devices.',
  },
  {
    category: 'Shipping',
    question: 'Where can I order the physical Paperback Experience?',
    answer:
      'The physical Paperback Experience is printed and fulfilled exclusively through Amazon KDP. Order directly on Amazon for regional printing and tracked doorstep delivery.',
  },
  {
    category: 'Orders',
    question: 'What is the best option for readers in Africa?',
    answer:
      'Readers across Africa can purchase the Digital Experience (PDF) in Naira (₦) via Paystack for instant digital access. Physical paperback copies are available exclusively through Amazon KDP.',
  },
  {
    category: 'Orders',
    question: 'Can I place bulk institutional orders for an organization or university class?',
    answer:
      'Yes. For bulk orders of 10 or more copies, email contact@kemiokenyodo.com or call +234 809 125 7245 to arrange institutional pricing and delivery coordination.',
  },
  {
    category: 'Orders',
    question: 'Who do I contact for a complaint or technical issue with the book or website?',
    answer:
      'If you experience any issue with your book order, PDF download, or anything on the website, please email our support desk directly at tech@kemiokenyodo.com.',
  },
];

export const SAMPLE_CHAPTER_TEXT = {
  chapterTitle: 'Chapter 01: Gender Never Left Me',
  part: 'Origins & Leadership · pp. 6–18',
  epigraph: '“I never set out to build an organisation.”',
  content: [
    'When I resigned from the Center for Law Enforcement Education in Nigeria (CLEEN Foundation) in August 2015, after thirteen years there, my plan was small and, I thought, quite sensible. I wanted to consult and do my own work as an individual by taking on as much as I could carry, and then, when I felt like it, take a break and move on to whatever came next. I did not want a board, staff, and the payroll keeping me awake. After thirteen years inside one institution, the idea of answering only to myself felt like the most reasonable thing in the world.',
    "Gender had never purely been a women's issue but an institutional one. It was about how organisations are built and how they behave, about the assumptions baked into their everyday decisions.",
    'From entering civil society in 2003 as a young lawyer to navigating the core machinery of policing, judicial reform, and legislative advocacy, every room revealed the same enduring lesson: security cannot be sustainably delivered to people. It has to be built with them.',
  ],
};
