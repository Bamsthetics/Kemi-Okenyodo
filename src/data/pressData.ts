export type MediaCategory =
  | 'All'
  | 'Featured Press'
  | 'Broadcast & Video'
  | 'Keynotes & Panels';

export type LegacyMediaCategory =
  | 'All'
  | 'Press & Interviews'
  | 'Op-Eds & Briefings'
  | 'Keynotes & Panels';

export interface PressArticleSection {
  heading: string;
  paragraphs: string[];
}

export interface PressArticle {
  slug: string;
  id: string;
  category: Exclude<LegacyMediaCategory, 'All'>;
  tag: string;
  outlet: string;
  date: string;
  readTime: string;
  title: string;
  summary: string;
  image: string;
  imageAlt: string;
  externalUrl?: string;
  externalLabel?: string;
  pullQuote: string;
  keyTakeaways: string[];
  sections: PressArticleSection[];
  citation: string;
}

export interface FeaturedPressRecognition {
  id: string;
  category: Exclude<MediaCategory, 'All'>;
  kicker: string;
  outlet: string;
  date: string;
  title: string;
  subtitle: string;
  summary: string;
  externalUrl: string;
  actionLabel: string;
  /** Ready for Cloudflare R2 image URL (e.g. https://assets.kemiokenyodo.com/media/business-minds-media.jpg) */
  imageUrl: string;
  fallbackImage: string;
  imageAlt: string;
}

export interface BroadcastVideoFeature {
  id: string;
  category: Exclude<MediaCategory, 'All'>;
  kicker: string;
  programme: string;
  date: string;
  title: string;
  summary: string;
  youtubeEmbedUrl: string;
  watchUrl: string;
  keyThemes: string[];
}

export interface MediaAppearanceCard {
  id: string;
  category: Exclude<MediaCategory, 'All'>;
  formatLabel: string;
  outlet: string;
  locationOrDate: string;
  title: string;
  summary: string;
  /** Ready for Cloudflare R2 image URL (falls back cleanly to local editorial image if not yet uploaded) */
  imageUrl: string;
  fallbackImage: string;
  imageAlt: string;
  externalUrl?: string;
  actionLabel?: string;
  internalTo?: string;
}

export const FEATURED_PRESS_RECOGNITION: FeaturedPressRecognition = {
  id: 'featured-business-minds-media',
  category: 'Featured Press',
  kicker: 'Featured Press · Executive Recognition',
  outlet: 'Business Minds Media',
  date: 'Editorial Feature',
  title: "Africa's 10 Most Influential Executive Leaders Driving the Continent's Future",
  subtitle: 'Profiled for 22+ years of transformative leadership in rule of law, security sector governance, and women’s institutional leadership.',
  summary:
    'Business Minds Media recognizes Oluwakemi (’Kemi) Okenyodo among Africa’s ten most influential executive leaders—highlighting her work founding Partners West Africa Nigeria (PWAN), advancing statutory police reform, and advising multilateral institutions across the continent.',
  externalUrl: 'https://businessmindsmedia.com/kemi-okenyodo-partners-west-africa-nigeria/',
  actionLabel: 'Read Feature on Business Minds Media',
  imageUrl: 'https://assets.kemiokenyodo.com/images/1-1-1-2048x1379.webp',
  fallbackImage: '/images/media-women-keynote.jpg',
  imageAlt:
    "Business Minds Media editorial feature recognizing 'Kemi Okenyodo among Africa's 10 Most Influential Executive Leaders",
};

export const FEATURED_BROADCAST_VIDEO: BroadcastVideoFeature = {
  id: 'video-state-policing-matters-that-matter',
  category: 'Broadcast & Video',
  kicker: 'Broadcast Policy Panel · Video Feature',
  programme: 'Matters That Matter',
  date: 'Policy Analysis',
  title: "Is State Policing the Answer? Nigeria's Security Coordination Crisis Explained",
  summary:
    'An incisive broadcast examination of Nigeria’s state policing debate—dissecting constitutional mandates, funding realities, statutory accountability guardrails, and why interagency coordination and civilian oversight must anchor any decentralized policing model.',
  youtubeEmbedUrl: 'https://www.youtube.com/embed/4u8pGcngq2A',
  watchUrl: 'https://www.youtube.com/watch?v=4u8pGcngq2A',
  keyThemes: [
    'Constitutional & statutory oversight mechanisms required before decentralizing policing powers',
    'Bridging federal-state intelligence and operational coordination gaps across Nigeria',
    'Safeguarding democratic accountability and community trust in local policing structures',
  ],
};

export const BROADCAST_AND_SPEAKING_APPEARANCES: MediaAppearanceCard[] = [
  {
    id: 'ait-women-politics-electoral-integrity',
    category: 'Broadcast & Video',
    formatLabel: 'Television Interview',
    outlet: 'AIT Television',
    locationOrDate: 'Broadcast Feature',
    title: 'Women in Politics & Electoral Integrity',
    summary:
      'National television interview examining structural barriers confronting women political aspirants, electoral security risks, and policy reforms needed to protect democratic participation.',
    imageUrl:
      'https://assets.kemiokenyodo.com/images/WhatsApp%20Image%202026-11-30%20at%2012.10.16%20PM%20(3).jpeg',
    fallbackImage: '/images/media-election-briefing.jpg',
    imageAlt: 'AIT Television interview on Women in Politics and Electoral Integrity',
    externalUrl: 'https://www.instagram.com/reels/Dd60nHxO507/',
    actionLabel: 'Watch AIT Interview',
  },
  {
    id: 'northwest-peacebuilding-press-briefing',
    category: 'Broadcast & Video',
    formatLabel: 'Press Briefing',
    outlet: 'News Central / ADBN',
    locationOrDate: 'Northwest Nigeria',
    title: 'Strengthening Inclusive Peacebuilding and Access to Justice in Northwest Nigeria',
    summary:
      'Press briefing alongside regional stakeholders detailing community-led peace architectures, women’s inclusion in mediation, and localized access-to-justice pathways across Northwest Nigeria.',
    imageUrl:
      'https://assets.kemiokenyodo.com/images/WhatsApp%20Image%202026-11-30%20at%2012.10.14%20PM%20(2).jpeg',
    fallbackImage: '/images/media-security-governance.jpg',
    imageAlt: 'Press briefing with News Central and ADBN on inclusive peacebuilding in Northwest Nigeria',
    externalUrl: 'https://www.facebook.com/reel/917017401052499',
    actionLabel: 'Watch Press Briefing',
  },
  {
    id: 'ipcr-national-youth-dialogue-2026',
    category: 'Keynotes & Panels',
    formatLabel: 'Policy Dialogue',
    outlet: 'Institute for Peace and Conflict Resolution (IPCR)',
    locationOrDate: 'Abuja · February 2026',
    title: 'National Youth Dialogue on Justice, Governance & Police Accountability',
    summary:
      'High-level Abuja policy dialogue engaging youth leaders, security actors, and governance institutions on participatory accountability, civic trust, and youth leadership in criminal justice reform.',
    imageUrl:
      'https://assets.kemiokenyodo.com/images/WhatsApp%20Image%202026-11-30%20at%2012.10.16%20PM%20(2).jpeg',
    fallbackImage: '/images/media-police-reform.jpg',
    imageAlt: 'National Youth Dialogue on Justice, Governance and Police Accountability at IPCR Abuja',
    externalUrl: 'https://www.facebook.com/share/p/18vtDCQitb/',
    actionLabel: 'View Dialogue Highlights',
  },
  {
    id: 'pwan-young-women-leadership-keynote',
    category: 'Keynotes & Panels',
    formatLabel: 'Executive Keynote',
    outlet: 'Partners West Africa Nigeria (PWAN)',
    locationOrDate: 'Abuja · Executive Program',
    title: 'Young Women Leadership & Mentorship Program',
    summary:
      'Executive keynote mentoring emerging Nigerian women leaders across law, civic governance, and public safety—equipping the next generation to lead institutional accountability reforms.',
    imageUrl:
      'https://assets.kemiokenyodo.com/images/151662757_2516401288662300_3520375696342010994_n.jpg',
    fallbackImage: '/images/media-women-keynote.jpg',
    imageAlt: 'PWAN Young Women Leadership and Mentorship Program Executive Keynote',
    externalUrl: 'https://www.facebook.com/share/p/1D4VURhDi5/',
    actionLabel: 'View Keynote Highlights',
  },
];

export const FEATURED_BOOK_SPOTLIGHT = {
  id: 'featured-built-with-them',
  category: 'Press & Interviews' as const,
  tag: 'Featured Release · Book Spotlight · 2026',
  title:
    'Inside “Built With Them”: Lessons from 22+ Years of Security & Justice Reform',
  summary:
    'Across 16 candid chapters—from her early days at CLEEN Foundation and the 16-year journey to pass the Nigeria Police Act to founding Partners West Africa – Nigeria (PWAN)—‘Kemi Okenyodo makes a compelling case: reform can never be built for people; it must be built with them.',
  actionLabel: 'Explore the Book',
  to: '/builtwiththem',
  image:
    'https://assets.kemiokenyodo.com/images/woman%20reading%20built%20with%20them%20full%20width.jpg',
  imageAlt: "Reader holding and reading Built With Them by 'Kemi Okenyodo",
};

export const PRESS_ARTICLES: PressArticle[] = [
  {
    slug: 'uk-envoy-women-peace-processes',
    id: 'card-1-thisday-peace',
    category: 'Press & Interviews',
    tag: 'Press Coverage · Peace & Security',
    outlet: 'THISDAY',
    date: 'March 2026',
    readTime: '5 min read',
    title:
      'UK Envoy: Communities Become Safer When Women Participate in Peace Processes',
    summary:
      "'Kemi Okenyodo joins the British High Commissioner and faith leaders in Northwest Nigeria to reflect on community-led conflict resolution and women's inclusion in peacebuilding.",
    image: '/images/media-women-keynote.jpg',
    imageAlt:
      'West African women leaders seated in a sunlit peace and governance forum auditorium',
    externalUrl:
      'https://www.thisdaylive.com/2026/03/04/uk-envoy-communities-become-safer-when-women-participate-in-peace-processes/',
    externalLabel: 'Read on THISDAY',
    pullQuote:
      'Peace agreements hold when the women who shoulder the daily cost of insecurity are seated at the table where community compacts are designed, monitored, and enforced.',
    keyTakeaways: [
      'Women’s direct participation in local mediation structures measurably lowers recurring communal tensions and strengthens early-warning reporting.',
      'Joint convenings linking diplomatic partners, faith leaders, traditional institutions, and civil society expand local legitimacy for peace accords.',
      'Sustained community peacebuilding requires embedding women mediators into permanent state and local peace architectures rather than one-off consultations.',
    ],
    sections: [
      {
        heading: 'Community-Led Conflict Resolution in Northwest Nigeria',
        paragraphs: [
          "Convening alongside the British High Commissioner to Nigeria, traditional rulers, and interfaith leaders in Northwest Nigeria, 'Kemi Okenyodo underscored that durable public safety cannot be achieved by kinetic security operations alone. Communities experiencing protracted insecurity rely first on trusted local dialogue structures capable of resolving disputes before they escalate.",
          'Through Partners West Africa Nigeria (PWAN) and regional coalitions, multi-stakeholder dialogues have consistently demonstrated that local ownership transforms fragile truces into verifiable social compacts.',
        ],
      },
      {
        heading: 'Placing Women at the Center of Peace Architectures',
        paragraphs: [
          'Speakers at the convening highlighted empirical evidence showing that peace processes inclusive of women mediators, youth representatives, and grassroots civic networks achieve significantly higher compliance and longevity.',
          'Okenyodo emphasized moving beyond symbolic representation toward resourced leadership roles—ensuring women shape early-warning systems, community policing forums, and post-conflict recovery priorities across local government areas.',
        ],
      },
    ],
    citation:
      'THISDAY Live (March 2026). "UK Envoy: Communities Become Safer When Women Participate in Peace Processes." Featuring Oluwakemi Okenyodo, Executive Director, Partners West Africa Nigeria.',
  },
  {
    slug: 'beyond-dialogue-building-trust-inspiring-action',
    id: 'card-2-pwan-gbv',
    category: 'Op-Eds & Briefings',
    tag: 'Programme Milestone · GBV Prevention',
    outlet: 'Partners West Africa Nigeria',
    date: '2026',
    readTime: '6 min read',
    title: 'Beyond Dialogue: Building Trust, Inspiring Action',
    summary:
      'Endline assessment and multi-state stakeholder convening strengthening police and NSCDC gender policies and survivor referral pathways across five Nigerian states.',
    image: '/images/media-election-briefing.jpg',
    imageAlt:
      'Institutional policy briefing room with bound gender and security assessment dossiers',
    externalUrl: 'https://www.linkedin.com/in/kemiokenyodo/',
    externalLabel: 'View on LinkedIn',
    pullQuote:
      'Institutional policies only protect survivors when frontline desks are trained, resourced, and linked into coordinated referral pathways citizens genuinely trust.',
    keyTakeaways: [
      'Assessed operational adoption of gender policies within the Nigeria Police Force and Nigeria Security and Civil Defence Corps (NSCDC) across five target states.',
      'Strengthened multi-agency survivor referral pathways linking security gender desks, legal aid providers, psychosocial support, and community advocates.',
      'Documented measurable improvements in citizen reporting confidence where security officers and civil society co-monitor case progression.',
    ],
    sections: [
      {
        heading: 'From Written Policy to Frontline Accountability',
        paragraphs: [
          'Across five Nigerian states, Partners West Africa Nigeria (PWAN) conducted a comprehensive endline assessment examining how gender-responsive policies operate inside police stations and NSCDC formations. While statutory frameworks and internal gender policies have expanded over the past decade, frontline implementation frequently stalls without continuous technical accompaniment.',
          'The “Beyond Dialogue” convening brought together senior security commanders, gender desk officers, state ministries of justice, and women’s rights organizations to evaluate concrete gains and address remaining structural gaps.',
        ],
      },
      {
        heading: 'Coordinated Survivor Referral Pathways',
        paragraphs: [
          'A central finding of the programme milestone is that survivors navigate justice most effectively when referral chains are clear, confidential, and jointly tracked. By harmonizing intake protocols between security agencies, Sexual Assault Referral Centres (SARCs), and civil society monitors, participating states reduced secondary trauma and case attrition.',
          'The endline blueprint provides a replicable institutional model for scaling gender-sensitive policing and accountable GBV prevention nationwide.',
        ],
      },
    ],
    citation:
      'Partners West Africa Nigeria (PWAN) (2026). "Beyond Dialogue: Building Trust, Inspiring Action — Five-State Endline Assessment & Stakeholder Convening Report."',
  },
  {
    slug: 'democratic-transitions-security-sector-accountability',
    id: 'card-3-intervention-forum',
    category: 'Keynotes & Panels',
    tag: 'Panel & Dialogue · Democratic Governance',
    outlet: 'Intervention Nigeria / Rosa Luxemburg Foundation',
    date: 'November 2026',
    readTime: '6 min read',
    title:
      'Reflections on Democratic Transitions and Security Sector Accountability',
    summary:
      'Panel dialogue examining institutional accountability, civic participation, and democratic resilience in Nigeria.',
    image: '/images/media-police-reform.jpg',
    imageAlt:
      'Dignified broadcast and policy dialogue panel table with studio microphones',
    externalUrl: 'https://intervention.ng/34418/',
    externalLabel: 'Read on Intervention Nigeria',
    pullQuote:
      'Democratic resilience is tested not merely at the ballot box, but in whether everyday citizens experience security institutions as accountable servants of the constitution.',
    keyTakeaways: [
      'Examined the structural links between democratic transitions, civilian oversight of security agencies, and public confidence in the rule of law.',
      'Highlighted the role of civic coalitions in safeguarding statutory reforms—including the Police Act—across political transition cycles.',
      'Identified practical accountability mechanisms enabling parliament, oversight commissions, and citizens to track institutional performance transparently.',
    ],
    sections: [
      {
        heading: 'Accountability Across Political Transition Cycles',
        paragraphs: [
          'Hosted in partnership with the Rosa Luxemburg Foundation and covered by Intervention Nigeria, the policy forum convened legal scholars, governance practitioners, and civil society leaders to evaluate Nigeria’s democratic trajectory and the state of security sector accountability.',
          "Contributing from over 22 years of direct reform leadership, 'Kemi Okenyodo examined why reform momentum often fragments during political transitions unless anchored in independent statutory oversight and organized citizen constituencies.",
        ],
      },
      {
        heading: 'Strengthening Civic Participation & Institutional Guardrails',
        paragraphs: [
          'The panel explored actionable pathways to reinforce democratic resilience: empowering legislative oversight committees with independent data, institutionalizing citizen court and precinct monitoring, and protecting civic space for constructive dialogue.',
          'Participants concluded that transparent, citizen-facing accountability mechanisms remain the strongest safeguard against institutional erosion.',
        ],
      },
    ],
    citation:
      'Intervention Nigeria / Rosa Luxemburg Foundation (November 2026). "Reflections on Democratic Transitions and Security Sector Accountability." Policy Panel Featuring \'Kemi Okenyodo.',
  },
  {
    slug: 'security-armed-extremism-nigeria-new-agenda',
    id: 'card-4-afrobarometer-cleen',
    category: 'Op-Eds & Briefings',
    tag: 'Published Research · Security Governance',
    outlet: 'Afrobarometer / CLEEN Foundation',
    date: 'Afrobarometer Dispatch No. 18',
    readTime: '8 min read',
    title: 'Security & Armed Extremism in Nigeria: Setting a New Agenda',
    summary:
      'Co-authored with Nengak Daniel Gondyi and Peter Lewis (Afrobarometer Dispatch No. 18), alongside edited volumes on election security threat assessments.',
    image: '/images/media-security-governance.jpg',
    imageAlt:
      'Modern civic courthouse and democratic governance institution in Abuja at golden hour',
    pullQuote:
      'Empirical citizen data reveals a clear mandate: public safety strategies succeed when institutional capability is paired with responsive governance and community trust.',
    keyTakeaways: [
      'Analyzes nationally representative Afrobarometer survey findings on citizen perceptions of insecurity, armed extremism, and state response in Nigeria.',
      "Co-authored by 'Kemi Okenyodo, Nengak Daniel Gondyi, and Peter Lewis (Afrobarometer Dispatch No. 18), bridging rigorous survey data with actionable security policy.",
      'Connects empirical public safety research with edited multi-state volumes on election security threat assessments and democratic policing governance.',
    ],
    sections: [
      {
        heading: 'Empirical Evidence on Citizen Security Perceptions',
        paragraphs: [
          'Published as Afrobarometer Dispatch No. 18 in collaboration with the CLEEN Foundation, “Security & Armed Extremism in Nigeria: Setting a New Agenda” synthesizes nationally representative public opinion data examining how Nigerian citizens experience crime, armed extremism, and institutional responsiveness.',
          "Co-authored by 'Kemi Okenyodo, Nengak Daniel Gondyi, and Peter Lewis, the dispatch translates complex survey trends into clear benchmarks for policymakers, security commanders, and regional development partners.",
        ],
      },
      {
        heading: 'Toward a Citizen-Centered Security Agenda',
        paragraphs: [
          'Beyond cataloging threat perceptions, the study demonstrates that public support for security interventions is deeply tied to fairness, accountability, and respect for human rights. Where communities perceive security forces as responsive and lawful, intelligence cooperation and civic resilience rise markedly.',
          'Paired with Okenyodo’s edited volumes on election security threat assessments, this body of scholarship underpins modern participatory security governance across Nigeria and West Africa.',
        ],
      },
    ],
    citation:
      'Okenyodo, K., Gondyi, N. D., & Lewis, P. "Security & Armed Extremism in Nigeria: Setting a New Agenda." Afrobarometer Dispatch No. 18 / CLEEN Foundation.',
  },
];
