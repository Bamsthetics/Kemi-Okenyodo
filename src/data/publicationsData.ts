export type PublicationCategory = 'Research Papers' | 'Reports' | 'Books';
export type PublicationStatus = 'Published' | 'Draft';

export interface PreviewPage {
  pageNumber: string;
  heading: string;
  body: string;
}

export interface Publication {
  id: string;
  slug?: string;
  title: string;
  subtitle?: string;
  category: PublicationCategory;
  formatLabel: string;
  year: string;
  publicationMonth?: string;
  publicationDay?: string;
  author: string;
  institution: string;
  pages: string;
  readTime?: string;
  summary: string;
  abstract: string[];
  keyTakeaways: string[];
  pullQuote?: string;
  bodyMarkdown?: string;
  previewPages: PreviewPage[];
  references?: string[];
  coverImageUrl?: string;
  pdfUrl?: string;
  pdfFileName?: string;
  pdfFileSize?: string;
  isPaid?: boolean;
  priceNgn?: number;
  priceUsd?: number;
  privatePdfKey?: string;
  hasPrivatePdf?: boolean;
  amazonKdpUrl?: string;
  featured?: boolean;
  status?: PublicationStatus;
  routeTo?: string;
}

export const PUBLICATION_MONTHS: ReadonlyArray<{
  value: string;
  label: string;
  short: string;
}> = [
  { value: '01', label: 'January', short: 'Jan' },
  { value: '02', label: 'February', short: 'Feb' },
  { value: '03', label: 'March', short: 'Mar' },
  { value: '04', label: 'April', short: 'Apr' },
  { value: '05', label: 'May', short: 'May' },
  { value: '06', label: 'June', short: 'Jun' },
  { value: '07', label: 'July', short: 'Jul' },
  { value: '08', label: 'August', short: 'Aug' },
  { value: '09', label: 'September', short: 'Sep' },
  { value: '10', label: 'October', short: 'Oct' },
  { value: '11', label: 'November', short: 'Nov' },
  { value: '12', label: 'December', short: 'Dec' },
];

export function normalizePublicationMonth(raw?: string | number | null): string {
  const value = String(raw ?? '').trim();
  if (!value) return '';
  const num = Number.parseInt(value, 10);
  if (!Number.isNaN(num) && num >= 1 && num <= 12) {
    return String(num).padStart(2, '0');
  }
  const lower = value.toLowerCase();
  const matched = PUBLICATION_MONTHS.find(
    (m) => m.label.toLowerCase() === lower || m.short.toLowerCase() === lower
  );
  return matched ? matched.value : '';
}

export function normalizePublicationDay(raw?: string | number | null): string {
  const value = String(raw ?? '').trim();
  if (!value) return '';
  const num = Number.parseInt(value, 10);
  if (!Number.isNaN(num) && num >= 1 && num <= 31) {
    return String(num);
  }
  return '';
}

export function formatPublicationDate(
  pub: Pick<Publication, 'year' | 'publicationMonth' | 'publicationDay'>,
  style: 'long' | 'short' = 'long'
): string {
  const year = (pub.year || '').trim();
  const monthCode = normalizePublicationMonth(pub.publicationMonth);
  const day = normalizePublicationDay(pub.publicationDay);
  const monthObj = monthCode
    ? PUBLICATION_MONTHS.find((m) => m.value === monthCode)
    : undefined;

  if (monthObj) {
    const monthLabel = style === 'short' ? monthObj.short : monthObj.label;
    if (day && year) return `${day} ${monthLabel} ${year}`;
    if (year) return `${monthLabel} ${year}`;
    return day ? `${day} ${monthLabel}` : monthLabel;
  }

  return year;
}

export function slugifyTitle(text: string): string {
  return text
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 88);
}

export function getPublicationSlug(pub: Pick<Publication, 'slug' | 'title' | 'id'>): string {
  return pub.slug?.trim() || slugifyTitle(pub.title) || pub.id;
}

export function parseKeyTakeaways(raw?: string | string[] | null): string[] {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item ?? '').trim()).filter(Boolean);
  }
  const trimmed = String(raw).trim();
  if (!trimmed) return [];
  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => String(item ?? '').trim()).filter(Boolean);
      }
    } catch {
      // Fall through to newline split
    }
  }
  return trimmed
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

const RAW_PUBLICATIONS: Publication[] = [
  // =========================================================================
  // RESEARCH PAPERS & ADVISORY BRIEFS (CV-ALIGNED)
  // =========================================================================
  {
    id: 'paper-undp-2024',
    slug: 'gender-responsive-police-reform-nigeria-undp',
    title: 'Mainstreaming Gender in Democratic Policing: Institutional Pathways for Nigeria Police Reform',
    category: 'Research Papers',
    formatLabel: 'Advisory Policy Paper',
    year: '2024',
    author: 'Oluwakemi Okenyodo (Senior Gender Advisor)',
    institution: 'UNDP Police Reform Program',
    pages: '38 pages · Advisory Brief',
    summary:
      'Strategic gender-mainstreaming framework advancing institutional inclusion, survivor-centered policing protocols, and leadership pipelines within the Nigeria Police Force.',
    abstract: [
      'Developed under the UNDP Police Reform Program, this advisory paper examines structural and operational pathways for embedding gender responsiveness across recruitment, training, command leadership, and precinct-level service delivery within the Nigeria Police Force.',
      'Drawing on multi-state consultations with police gender desk officers, civil society oversight monitors, and community leaders, the study outlines actionable benchmarks that align internal policing standards with Nigeria’s Police Act and international human rights norms.',
    ],
    keyTakeaways: [
      'Maps institutional entry points for integrating gender parity and accountability into police training curricula and promotion metrics.',
      'Establishes operational protocols for divisional gender desks linked with state Sexual Assault Referral Centres (SARCs).',
      'Outlines joint police-civilian monitoring scorecards to track survivor trust and response quality over time.',
    ],
    previewPages: [
      {
        pageNumber: 'Page 01',
        heading: '1. Gender as an Institutional Capability',
        body: 'Gender-responsive policing is not an auxiliary welfare project; it is a core measure of operational effectiveness, public legitimacy, and democratic accountability across every police command.',
      },
      {
        pageNumber: 'Page 19',
        heading: '2. Precinct Accountability & Referral Pathways',
        body: 'Standardized intake procedures, confidential interview spaces, and verifiable referral coordination with legal aid and health actors markedly reduce case attrition for gender-based violence survivors.',
      },
    ],
  },
  {
    id: 'paper-hiil-2024',
    slug: 'people-centered-justice-delivery-nigeria-hiil',
    title: 'People-Centered Justice in Nigeria: Bridging Informal Resolution and Statutory Courts',
    category: 'Reports',
    formatLabel: 'National Consultancy Report',
    year: '2024',
    author: 'Oluwakemi Okenyodo (National Consultant)',
    institution: 'HiiL / Dutch Ministry of Foreign Affairs',
    pages: '48 pages · National Study',
    summary:
      'National justice sector diagnostic evaluating citizen legal needs, everyday dispute pathways, and practical models connecting community mediation with formal statutory courts.',
    abstract: [
      'Prepared in collaboration with The Hague Institute for Innovation of Law (HiiL) and the Dutch Ministry of Foreign Affairs, this 2024 national consultancy study assesses how ordinary Nigerian citizens navigate everyday justice problems across family, land, community safety, and commercial disputes.',
      'The report recommends scalable people-centered justice innovations that lower cost and delay while embedding human rights safeguards across both statutory courts and community dispute resolution mechanisms.',
    ],
    keyTakeaways: [
      'Synthesizes citizen justice-journey bottlenecks from initial grievance reporting through enforceable resolution.',
      'Proposes pragmatic linkage protocols between customary/community mediators and state magistrates’ courts.',
      'Highlights data-driven court management reforms that expand access to justice for women and low-income households.',
    ],
    previewPages: [
      {
        pageNumber: 'Page 01',
        heading: '1. Measuring Justice from the Citizen’s Perspective',
        body: 'Reform succeeds when evaluated not merely by statutory enactments, but by whether citizens resolve pressing legal challenges fairly, affordably, and within a reasonable timeframe.',
      },
      {
        pageNumber: 'Page 31',
        heading: '2. Institutionalizing Community-Court Linkages',
        body: 'Clear jurisdictional guidelines, mediator accreditation, and gender-equality guardrails enable informal mechanisms to relieve court congestion without compromising constitutional rights.',
      },
    ],
  },
  {
    id: 'paper-bhc-wps-2024',
    slug: 'women-peace-security-northwest-nigeria-wps-helpdesk',
    title: 'Advancing Women, Peace & Security (WPS) in Sub-National Conflict Mediation',
    category: 'Research Papers',
    formatLabel: 'WPS Help Desk Brief',
    year: '2024',
    author: 'Oluwakemi Okenyodo (Expert Researcher)',
    institution: 'British High Commission — WPS Help Desk',
    pages: '32 pages · Research Brief',
    summary:
      'Evidence-led rapid research brief examining women’s leadership in local conflict prevention, community early warning, and sub-national peace compacts across Northern Nigeria.',
    abstract: [
      'Commissioned through the British High Commission Women, Peace & Security (WPS) Help Desk, this brief synthesizes field evidence on how women peacebuilders, faith leaders, and grassroots associations strengthen conflict prevention and social cohesion in fragile states.',
      'It delivers targeted operational guidance for diplomatic partners, state peace commissions, and security agencies seeking to institutionalize women’s meaningful participation in peace negotiations and early-warning desks.',
    ],
    keyTakeaways: [
      'Demonstrates measurable reductions in localized dispute escalation when women mediators participate directly in community peace committees.',
      'Identifies practical funding and security protections required for grassroots women peacebuilders operating in high-risk corridors.',
      'Aligns sub-national WPS action plans with formal policing and conflict early-warning architectures.',
    ],
    previewPages: [
      {
        pageNumber: 'Page 01',
        heading: '1. From Representation to Decision-Making Authority',
        body: 'Durable community peace depends on moving women from symbolic observers to resourced decision-makers inside local mediation and early-warning architectures.',
      },
      {
        pageNumber: 'Page 24',
        heading: '2. Diplomatic & Institutional Support Levers',
        body: 'Coordinated technical support linking state peace commissions, security commanders, and women-led civic coalitions sustains peace compacts beyond short project cycles.',
      },
    ],
  },
  {
    id: 'paper-1',
    title: 'PWAN Vol. 2 Executive Summary: Security Threat Assessment Presidential Elections',
    category: 'Research Papers',
    formatLabel: 'Executive Summary',
    year: '2023',
    author: 'Oluwakemi Okenyodo & PWAN Research Team',
    institution: 'Partners West Africa Nigeria (PWAN)',
    pages: '28 pages · PDF',
    summary:
      'Consolidated risk mapping and early-warning synthesis examining pre-election security flashpoints, institutional readiness, and citizen safety across Nigeria ahead of the 2023 presidential polls.',
    abstract: [
      'This executive summary distills findings from the second volume of Partners West Africa Nigeria’s nationwide Election Security Threat Assessment conducted prior to Nigeria’s 2023 Presidential and National Assembly elections.',
      'Drawing from state-level monitoring, stakeholder interviews with security agencies, and citizen consultations across all six geopolitical zones, the assessment identifies critical operational vulnerabilities including election-day logistics disruption, non-state armed actor interference, misinformation-driven mobilization, and uneven coordination among interagency security commands.',
    ],
    keyTakeaways: [
      'Maps high-risk electoral corridors requiring proactive, non-partisan interagency deployment and civilian observation.',
      'Recommends structured pre-election dialogue forums uniting INEC officials, security commanders, and community leaders.',
      'Establishes rapid incident reporting benchmarks to deter voter intimidation and protect polling unit staff.',
    ],
    previewPages: [
      {
        pageNumber: 'Page 01',
        heading: '1. Context & Analytical Scope',
        body: 'Credible elections depend not only on electoral administration but on whether ordinary citizens can cast their ballots without fear of coercion or violence. Volume 2 tracks shifts in threat dynamics across Nigeria’s 36 states and the Federal Capital Territory in the decisive months leading to the 2023 presidential ballot.',
      },
      {
        pageNumber: 'Page 09',
        heading: '2. Interagency Coordination & Risk Drivers',
        body: 'Field evidence reveals that security preparedness gaps are sharpest where communication channels between formal policing structures and community early-warning actors remain ad hoc. Coordinated deployment protocols paired with transparent rules of engagement significantly reduce flashpoint escalation.',
      },
      {
        pageNumber: 'Page 22',
        heading: '3. Actionable Recommendations',
        body: 'The brief proposes joint state-level security situation rooms, clear accountability sanctions for partisan officer conduct, and sustained civic engagement initiatives that preserve community trust before, during, and after results collation.',
      },
    ],
  },
  {
    id: 'paper-2',
    title: 'Gender-Based Security Threat Assessment of the 2023 Election in Nigeria: Volume II',
    category: 'Research Papers',
    formatLabel: 'Research Paper',
    year: '2023',
    author: 'Oluwakemi Okenyodo & PWAN Research Team',
    institution: 'Partners West Africa Nigeria (PWAN)',
    pages: '46 pages · PDF',
    summary:
      'An evidence-based examination of targeted intimidation, online harassment, and physical security barriers confronting women voters, candidates, and electoral officials in the 2023 Nigerian election cycle.',
    abstract: [
      'Volume II of the Gender-Based Security Threat Assessment deepens empirical inquiry into how electoral insecurity disproportionately affects women participating in Nigeria’s democratic process—as voters, party agents, candidates, observers, and polling administrators.',
      'Combining qualitative testimony from women political aspirants with sub-national threat indicators, the paper documents patterns of gendered violence, digital defamation, and socio-cultural gatekeeping, while presenting targeted protective interventions for security agencies and electoral management bodies.',
    ],
    keyTakeaways: [
      'Documents distinct physical, economic, and digital security risks faced by women candidates and party agents.',
      'Demonstrates why gender-blind deployment plans fail to address polling-unit harassment and night-time collation risks.',
      'Outlines a gender-responsive election security checklist for the Nigeria Police Force and civil society observers.',
    ],
    previewPages: [
      {
        pageNumber: 'Page 01',
        heading: 'Executive Overview: Gendered Dimensions of Electoral Risk',
        body: 'Electoral security assessments routinely measure general violence while overlooking targeted intimidation aimed at excluding women from public space. Volume II disaggregates threat data by gender to illuminate barriers that suppress women’s turnout and candidacy.',
      },
      {
        pageNumber: 'Page 18',
        heading: 'Field Findings Across Focus States',
        body: 'Respondents reported heightened vulnerability during party primaries, campaign rallies, and late-night result collation. Where women-led civic coalitions partnered directly with divisional police officers, incident response times improved measurably.',
      },
      {
        pageNumber: 'Page 39',
        heading: 'Policy Reforms for Inclusive Electoral Safety',
        body: 'Priority interventions include mandatory gender-sensitivity protocols in election duty briefings, dedicated rapid-response desks for violence against women in elections (VAWE), and legal accountability for perpetrators.',
      },
    ],
  },
  {
    id: 'paper-3',
    title: 'Study on Marginalized Groups in the Context of ID in Nigeria National Identification for Development (ID4D) Project',
    category: 'Research Papers',
    formatLabel: 'Policy Study',
    year: '2021',
    author: 'Oluwakemi Okenyodo (Lead Researcher)',
    institution: 'Nigeria ID4D / Rule of Law & Inclusion Study',
    pages: '54 pages · PDF',
    summary:
      'Qualitative and institutional diagnostic assessing structural, legal, and geographic barriers preventing marginalized populations from accessing foundational national digital identification in Nigeria.',
    abstract: [
      'Commissioned within the broader context of Nigeria’s National Identification for Development (ID4D) initiative, this study investigates how women in rural settlements, internally displaced persons (IDPs), persons with disabilities, pastoralist communities, and undocumented youth navigate identity registration systems.',
      'The research evaluates registration requirements, institutional touchpoints, data privacy safeguards, and community trust deficits, providing an inclusive operational blueprint to ensure foundational identification narrows—rather than widens—civic and economic exclusion.',
    ],
    keyTakeaways: [
      'Identifies documentation bottlenecks, distance to enrollment centers, and social norms restricting women’s independent registration.',
      'Proposes mobile community-anchored enrollment strategies co-designed with trusted local leaders and women’s associations.',
      'Sets clear legal protection and non-discrimination guardrails for vulnerable and displaced populations.',
    ],
    previewPages: [
      {
        pageNumber: 'Page 01',
        heading: '1. Foundational Identity & Social Inclusion',
        body: 'Legal identity is a gateway to financial services, social protection, and civic participation. Yet without deliberate equity design, mass digital identity rollouts risk locking out the very populations most reliant on public services.',
      },
      {
        pageNumber: 'Page 24',
        heading: '2. Barriers Faced by Displaced & Rural Communities',
        body: 'Focus group consultations reveal three recurring obstacles: loss of primary breeder documents during displacement, indirect travel costs to urban enrollment hubs, and low awareness of data protection rights.',
      },
      {
        pageNumber: 'Page 48',
        heading: '3. Inclusive Registration Architecture',
        body: 'Embedding civil society monitors within enrollment campaigns and recognizing alternative community attestation mechanisms significantly increases registration uptake among marginalized groups.',
      },
    ],
  },
  {
    id: 'paper-4',
    title: 'Crime, Cults, and Informal Security',
    category: 'Research Papers',
    formatLabel: 'Book Chapter',
    year: '2018',
    author: 'Oluwakemi Okenyodo',
    institution: 'Edited Volume on Security & Society in West Africa',
    pages: '24 pages · Book Chapter',
    summary:
      'An incisive book chapter analyzing the intersection of urban criminality, confraternity cult networks, and the rise of informal neighborhood security arrangements in Nigerian cities.',
    abstract: [
      'This chapter traces the evolution of campus and street confraternities alongside community-organized informal security networks in urban and peri-urban Nigeria. It examines how gaps in formal policing responsiveness create contested spaces where informal actors simultaneously fill protection voids and risk entrenching parallel authority.',
      'Drawing from empirical fieldwork and criminal justice practice, Okenyodo illuminates how sustainable urban safety requires bringing informal actors within transparent legal oversight rather than relying solely on episodic crackdowns.',
    ],
    keyTakeaways: [
      'Examines socio-economic drivers behind youth recruitment into violent urban cult networks.',
      'Analyzes the dual nature of informal security outfits as both localized first responders and sources of rights abuses when unregulated.',
      'Argues for community-anchored prevention strategies paired with accountable municipal policing.',
    ],
    previewPages: [
      {
        pageNumber: 'Page 01',
        heading: 'Introduction: Contested Urban Safety',
        body: 'In rapidly expanding urban corridors where state policing capacity lags demographic growth, citizens rarely experience security as a state monopoly. Instead, everyday protection is negotiated across a hybrid terrain of formal officers, vigilante groups, and neighborhood associations.',
      },
      {
        pageNumber: 'Page 11',
        heading: 'Cult Networks & Local Governance Vacuums',
        body: 'Where formal dispute resolution is slow or distrusted, criminal confraternities exploit local grievances to offer coercive protection. Breaking these cycles demands restoring credible, accessible justice at the ward level.',
      },
      {
        pageNumber: 'Page 20',
        heading: 'Toward Regulated Community Partnerships',
        body: 'Effective reform does not romanticize informal security nor ignore its ubiquity; it establishes statutory standards, human rights training, and clear referral pathways to the formal justice chain.',
      },
    ],
  },
  {
    id: 'paper-5',
    title: 'Non-State Security Actors and Security Provisioning in Nigeria',
    category: 'Research Papers',
    formatLabel: 'Research Paper',
    year: '2020',
    author: 'Oluwakemi Okenyodo',
    institution: 'Partners West Africa Nigeria (PWAN)',
    pages: '32 pages · PDF',
    summary:
      'Analytical paper examining the proliferation, operational mandates, and governance challenges of non-state security actors operating alongside statutory security institutions in Nigeria.',
    abstract: [
      'Across Nigeria’s diverse regions, non-state security actors—including vigilante groups, neighborhood watches, hunters’ associations, and state-backed regional outfits—play an increasingly prominent role in local crime prevention and intelligence gathering.',
      'This paper assesses how these groups interact with the Nigeria Police Force, the legal ambiguities governing their powers of arrest and detention, and the accountability architectures needed to protect citizen rights while leveraging local knowledge.',
    ],
    keyTakeaways: [
      'Classifies the spectrum of non-state security providers by mandate, funding model, and statutory recognition.',
      'Highlights recurring friction points around jurisdictional overlap, weapons control, and human rights compliance.',
      'Presents concrete policy guardrails for vetting, training, and civilian oversight of hybrid policing actors.',
    ],
    previewPages: [
      {
        pageNumber: 'Page 01',
        heading: '1. The Hybrid Security Landscape',
        body: 'Public safety in contemporary Nigeria is co-produced by statutory agencies and an expansive network of community-rooted non-state actors. Understanding this operational reality is the starting point for coherent security sector governance.',
      },
      {
        pageNumber: 'Page 14',
        heading: '2. Accountability & Human Rights Risks',
        body: 'Without clear statutory boundaries, informal security providers can replicate—or intensify—arbitrary detention and extrajudicial conduct. Clear hand-over rules to police and judicial oversight are non-negotiable.',
      },
      {
        pageNumber: 'Page 28',
        heading: '3. Regulatory Roadmap',
        body: 'Harmonized state-level frameworks aligned with the Nigeria Police Act 2020 offer a viable mechanism for registering, supervising, and integrating legitimate community watch groups.',
      },
    ],
  },
  {
    id: 'paper-6',
    title: 'Africa Security Brief: Policy Paper on Governance, Accountability and Security in Nigeria',
    category: 'Research Papers',
    formatLabel: 'Policy Brief',
    year: '2016',
    author: 'Oluwakemi Okenyodo',
    institution: 'Africa Center for Strategic Studies (Africa Security Brief)',
    pages: '16 pages · Policy Brief',
    summary:
      'A landmark policy brief analyzing how strengthening democratic governance, institutional transparency, and public accountability directly reinforces national and community security in Nigeria.',
    abstract: [
      'Published in the Africa Security Brief series, this policy paper argues that Nigeria’s most persistent security challenges cannot be resolved through tactical force deployments alone. Enduring stability requires rebuilding institutional accountability across the police, judiciary, and executive oversight bodies.',
      'Drawing from over a decade of frontline reform work, Okenyodo outlines practical steps to align security sector budgets, oversight committees, and operational doctrine with democratic standards and citizen trust.',
    ],
    keyTakeaways: [
      'Demonstrates the direct causal link between governance deficits, impunity, and escalating insecurity.',
      'Calls for empowered legislative oversight, transparent security budgeting, and independent complaints mechanisms.',
      'Positions citizen-police trust as a strategic security asset rather than a secondary public relations goal.',
    ],
    previewPages: [
      {
        pageNumber: 'Page 01',
        heading: 'Governance as the Bedrock of National Security',
        body: 'Security institutions derive their deepest operational effectiveness from public legitimacy. When citizens perceive security actors as accountable to the law rather than narrow interests, intelligence cooperation and deterrence rise sharply.',
      },
      {
        pageNumber: 'Page 07',
        heading: 'Strengthening Internal & External Oversight',
        body: 'Effective accountability requires a dual track: disciplined internal command inspections coupled with independent civilian oversight bodies vested with investigative and reporting authority.',
      },
      {
        pageNumber: 'Page 14',
        heading: 'Strategic Priorities for Reformers',
        body: 'Prioritizing statutory reform of the Police Act, modernizing criminal justice administration, and institutionalizing community policing forums provide measurable pathways to lasting stability.',
      },
    ],
  },
  {
    id: 'paper-7',
    title: 'Police Accountability and Security Sector Governance in West Africa',
    category: 'Research Papers',
    formatLabel: 'Research Paper',
    year: '2019',
    author: 'Oluwakemi Okenyodo',
    institution: 'West Africa Security Governance Initiative',
    pages: '38 pages · PDF',
    summary:
      'Comparative regional assessment of police oversight institutions, statutory reforms, and democratic security governance practices across West African states.',
    abstract: [
      'This paper evaluates the institutional architecture of police accountability across West Africa, comparing statutory oversight commissions, parliamentary committees, ombudsperson offices, and civil society monitoring coalitions.',
      'Synthesizing lessons from Nigeria, Ghana, Sierra Leone, and Liberia, the study identifies what enables oversight bodies to move from symbolic existence to credible enforcement of professional policing standards.',
    ],
    keyTakeaways: [
      'Compares external civilian oversight structures across four West African jurisdictions.',
      'Identifies operational independence, sustained budgetary allocation, and public complaint accessibility as decisive success factors.',
      'Provides an institutional maturity rubric for regional policymakers and donor-supported reform programs.',
    ],
    previewPages: [
      {
        pageNumber: 'Page 01',
        heading: 'Regional Trends in Democratic Policing',
        body: 'Across West Africa, democratic transitions have underscored the urgency of transforming colonial-era policing mandates into citizen-centered public safety services governed by the rule of law.',
      },
      {
        pageNumber: 'Page 19',
        heading: 'Comparative Lessons on Oversight Commissions',
        body: 'Where Police Service Commissions and civilian complaint units publish regular disposition data and coordinate with civil society monitors, public confidence in reporting misconduct increases substantially.',
      },
      {
        pageNumber: 'Page 33',
        heading: 'Sustaining Reform Across Political Cycles',
        body: 'Codifying accountability benchmarks into primary legislation—and cultivating reform champions within middle-tier police leadership—protects progress against political turnover.',
      },
    ],
  },
  {
    id: 'paper-8',
    title: "Citizens' Participation and Criminal Justice Reform in Nigeria",
    category: 'Research Papers',
    formatLabel: 'Research Paper',
    year: '2017',
    author: 'Oluwakemi Okenyodo',
    institution: 'CLEEN Foundation / PWAN Justice Series',
    pages: '34 pages · PDF',
    summary:
      'Empirical analysis of how structured citizen monitoring, court observation, and civil society coalitions accelerate implementation of Nigeria’s Administration of Criminal Justice Act (ACJA).',
    abstract: [
      'Enacting progressive justice legislation is only the first step toward fair and timely outcomes. This research paper examines how active citizen participation—through court monitoring programs, legal aid partnerships, and community justice forums—bridges the gap between statutory intent and everyday courtroom practice in Nigeria.',
      'Focusing on the domestication and implementation of the Administration of Criminal Justice Act (ACJA), the study documents measurable reductions in pre-trial detention delays when civil society monitors work constructively alongside judges, prosecutors, and correctional officers.',
    ],
    keyTakeaways: [
      'Illustrates how citizen court observation generates objective data on adjournments, bail practices, and case timelines.',
      'Demonstrates the impact of collaborative Justice Sector Reform Teams (JSRTs) uniting state and non-state actors.',
      'Recommends institutionalizing public court dashboards and community legal literacy campaigns.',
    ],
    previewPages: [
      {
        pageNumber: 'Page 01',
        heading: 'From Statutory Reform to Lived Justice',
        body: 'The passage of the Administration of Criminal Justice Act (ACJA) marked a watershed moment for Nigeria’s legal framework. Yet translating statutory protections into reliable courtroom experiences requires vigilant, informed citizen engagement.',
      },
      {
        pageNumber: 'Page 16',
        heading: 'Court Monitoring in Practice',
        body: 'Trained civic observers tracking daily court dockets provide Chief Judges and Ministries of Justice with granular operational evidence—highlighting bottlenecks in case assignment, witness attendance, and remand reviews.',
      },
      {
        pageNumber: 'Page 29',
        heading: 'Institutionalizing Citizen Voice',
        body: 'Embedding civil society representatives within statutory criminal justice monitoring committees ensures accountability outlives individual donor project cycles.',
      },
    ],
  },

  // =========================================================================
  // BOOKS (1) & REPORTS (3)
  // =========================================================================
  {
    id: 'book-1',
    slug: 'built-with-them',
    title: 'Built With Them: A Life in Public Safety, Justice and the Leadership of Women',
    category: 'Books',
    formatLabel: 'Book · First Edition',
    year: '2026',
    author: 'Oluwakemi Okenyodo',
    institution: 'Official Autobiography',
    pages: '320 pages · Digital & Paperback',
    isPaid: true,
    priceNgn: 10000,
    priceUsd: 14.99,
    amazonKdpUrl: 'https://www.amazon.com/s?k=Built+With+Them+Kemi+Okenyodo',
    summary:
      'Kemi Okenyodo’s landmark book chronicling 22+ years of frontline governance reform, participatory public safety, and the transformative power of women’s leadership in justice institutions.',
    abstract: [
      'Built With Them synthesizes over 22 years of frontline experience navigating the intersection of citizen security, rule of law, human rights, and democratic institution building across Nigeria and West Africa.',
      'Rejecting top-down reform decrees that crumble upon contact with local reality, Okenyodo presents a deeply human narrative and practical playbook showing how lasting policy transformation emerges when communities, reformers, and women leaders co-author the architecture of safety.',
    ],
    keyTakeaways: [
      'Introduces the participatory governance framework from diagnostic listening to statutory codification.',
      'Chronicles firsthand institutional breakthroughs including Nigeria’s Police Act reforms and citizen-led court monitoring.',
      'Available in Digital Experience and Paperback Experience via Amazon KDP.',
    ],
    pullQuote:
      'Security cannot be sustainably delivered to people. It has to be built with them.',
    coverImageUrl: 'https://assets.kemiokenyodo.com/images/Kemi%20Okenyodo%20Built%20With%20Them%20Cover%20Design.png',
    previewPages: [
      {
        pageNumber: 'Chapter 01',
        heading: 'Gender Never Left Me',
        body: 'Gender had never purely been a women’s issue but an institutional one. It was about how organisations are built and how they behave, about the assumptions baked into their everyday decisions.',
      },
      {
        pageNumber: 'Chapter 03',
        heading: 'Victims of the Same System',
        body: 'You build trust by helping people see that the problem belongs to all of them, and that the solution will therefore have to belong to all of them too. A room full of people who have stopped assigning blame can build almost anything.',
      },
    ],
    routeTo: '/builtwiththem',
  },
  {
    id: 'report-2',
    title: 'Women, Elections and Security in Kano and Borno States',
    category: 'Reports',
    formatLabel: 'Major Report',
    year: '2026',
    author: 'Oluwakemi Okenyodo & PWAN Research Team',
    institution: 'Partners West Africa Nigeria (PWAN)',
    pages: '68 pages · Full Report',
    summary:
      'In-depth sub-national report investigating the lived security realities, civic resilience, and leadership trajectories of women participating in electoral processes across Kano and Borno States.',
    abstract: [
      'Focusing on two strategically pivotal northern Nigerian states with distinct socio-political and post-conflict dynamics, this 2026 major report investigates how security environments shape women’s electoral participation and civic leadership in Kano and Borno States.',
      'Through multi-stakeholder town halls, interviews with women voters and community peacebuilders, and institutional audits of security deployment practices, the report provides tailored state-level roadmaps for safer, more inclusive democratic participation.',
    ],
    keyTakeaways: [
      'Contrasts urban political mobilization risks in Kano with post-insurgency recovery and displacement realities in Borno.',
      'Highlights grassroots women’s peace committees as vital bridges between vulnerable communities and statutory security agencies.',
      'Delivers concrete pre-election preparedness commitments for state electoral commissions, traditional institutions, and police commands.',
    ],
    previewPages: [
      {
        pageNumber: 'Page 01',
        heading: 'Executive Summary: Women’s Agency Under Security Pressure',
        body: 'Despite complex socio-economic and security headwinds in Kano and Borno States, women remain indispensable pillars of voter mobilization, community mediation, and civic resilience. Protecting their participation is central to democratic legitimacy.',
      },
      {
        pageNumber: 'Page 27',
        heading: 'Comparative State Findings: Kano & Borno',
        body: 'In Kano, women cited crowd intimidation at dense urban polling clusters and digital harassment as primary deterrents; in Borno, safe transit corridors for displaced women and coordination with local peace structures emerged as decisive enablers.',
      },
      {
        pageNumber: 'Page 58',
        heading: '2026–2027 Strategic Action Plan',
        body: 'The report outlines a phased compact uniting security agencies, women’s networks, and local government authorities to institutionalize gender-sensitive protection protocols ahead of future election cycles.',
      },
    ],
  },
  {
    id: 'report-3',
    title: 'Gender-Based Pre-2023 Election Security Threat Assessment in Nigeria (Volume 1)',
    category: 'Reports',
    formatLabel: 'Major Report',
    year: '2022',
    author: 'Oluwakemi Okenyodo & PWAN Research Team',
    institution: 'Partners West Africa Nigeria (PWAN)',
    pages: '62 pages · Full Report',
    summary:
      'Baseline national assessment mapping structural, institutional, and socio-cultural security threats facing Nigerian women ahead of the 2023 general election cycle.',
    abstract: [
      'Published in 2022 as the foundational baseline study ahead of Nigeria’s 2023 general elections, Volume 1 of the Gender-Based Election Security Threat Assessment establishes an empirical framework for tracking violence against women in politics and elections across Nigeria.',
      'The report examines historical electoral violence trends, party nomination barriers, security agency readiness, and civil society early-warning capacities, setting baseline indicators later tracked in Volume II.',
    ],
    keyTakeaways: [
      'Establishes baseline risk indicators for violence against women in elections (VAWE) across all six geopolitical zones.',
      'Audits existing gender desks and response capabilities within Nigeria’s statutory security agencies.',
      'Provides early-warning tools adopted by domestic observer coalitions and women’s situation rooms.',
    ],
    previewPages: [
      {
        pageNumber: 'Page 01',
        heading: 'Baseline Methodology & National Scope',
        body: 'Volume 1 establishes an evidence-driven baseline twelve months ahead of the 2023 polls, integrating historical electoral incident records with structured consultations across women’s groups, political parties, and police commands.',
      },
      {
        pageNumber: 'Page 29',
        heading: 'Institutional Readiness Audit',
        body: 'While formal gender policies exist across several security institutions, operational awareness at divisional and polling-unit levels requires targeted pre-deployment training and clear command accountability.',
      },
      {
        pageNumber: 'Page 54',
        heading: 'Early Warning & Prevention Matrix',
        body: 'The assessment concludes with a state-by-state prevention matrix guiding civic actors, media partners, and security planners on proactive risk mitigation.',
      },
    ],
  },
  {
    id: 'report-4',
    title: 'Non-State Security Actors and Security Provisioning in Nigeria (Full Study)',
    category: 'Reports',
    formatLabel: 'Full Study Report',
    year: '2020',
    author: 'Oluwakemi Okenyodo & PWAN Research Consortium',
    institution: 'Partners West Africa Nigeria (PWAN)',
    pages: '84 pages · Full Study',
    summary:
      'Comprehensive national field study mapping non-state security actors across Nigeria, evaluating public perceptions, legal frameworks, and governance reform pathways.',
    abstract: [
      'This full-length national study expands empirical fieldwork across Nigeria’s geopolitical zones to document how citizens experience, trust, and regulate non-state security actors alongside the Nigeria Police Force.',
      'Combining household perception surveys, statutory legal analysis, and key informant interviews with vigilante commanders, traditional rulers, and state attorneys general, the report delivers a definitive reference on hybrid security governance and human rights compliance.',
    ],
    keyTakeaways: [
      'Presents nationwide citizen perception data comparing accessibility, responsiveness, and fairness across formal and informal security providers.',
      'Reviews state-level enabling laws and constitutional intersections governing local security outfits.',
      'Provides a comprehensive model framework for oversight, vetting, record-keeping, and human rights accountability.',
    ],
    previewPages: [
      {
        pageNumber: 'Page 01',
        heading: 'Chapter 1: Mapping Plural Policing in Nigeria',
        body: 'This full study examines the empirical scale and community footprint of non-state security provisioning across urban and rural Nigeria, establishing a clear taxonomy of actors and operational mandates.',
      },
      {
        pageNumber: 'Page 38',
        heading: 'Chapter 4: Public Perception & Trust Metrics',
        body: 'Survey respondents frequently cite geographic proximity and speed of response as core reasons for turning to local watch groups, while simultaneously expressing strong demand for clearer legal accountability and standardized training.',
      },
      {
        pageNumber: 'Page 72',
        heading: 'Chapter 7: Statutory Governance & Policy Blueprint',
        body: 'A comprehensive legislative and operational roadmap detailing registration standards, joint police-community oversight boards, and human rights grievance channels.',
      },
    ],
  },
];

export const PUBLICATIONS: Publication[] = RAW_PUBLICATIONS.map((pub) => ({
  ...pub,
  subtitle: pub.subtitle !== undefined ? pub.subtitle : pub.summary,
}));
