export interface AdvisoryTimelineEntry {
  id: string;
  period: string;
  role: string;
  organization: string;
  scope: string;
  description: string;
}

export interface BoardLeadershipEntry {
  id: string;
  role: string;
  organization: string;
  acronym: string;
  mandate: string;
}

export interface EducationCredentialEntry {
  id: string;
  credential: string;
  institution: string;
  yearOrDetail: string;
  category: 'Graduate & Legal Degree' | 'Bar Qualification' | 'Executive & Defence Training';
  focus: string;
}

export const CAREER_SPAN_YEARS = '22+';

export const BIOGRAPHY_STATS = [
  { value: '22+', label: 'Years in Reform' },
  { value: '40+', label: 'Civic Coalitions' },
  { value: '15+', label: 'Published Works' },
];

export const SENIOR_ADVISORY_TIMELINE: AdvisoryTimelineEntry[] = [
  {
    id: 'undp-gender-advisor',
    period: '2023 — Present',
    role: 'Senior Gender Advisor',
    organization: 'UNDP Police Reform Program',
    scope: 'Multilateral Advisory · Police Reform',
    description:
      'Advises the United Nations Development Programme on gender-responsive policing frameworks, institutional policy integration, and inclusive reform architecture across the Nigeria Police Force.',
  },
  {
    id: 'prevent-conflict-assessor',
    period: '2022 — Present',
    role: 'Conflict Assessor',
    organization: 'PREVENT Program',
    scope: 'Conflict Risk · Early Warning',
    description:
      'Leads empirical conflict risk diagnostics, political economy analyses, and community resilience assessments guiding conflict-sensitive programming and peacebuilding interventions.',
  },
  {
    id: 'hiil-dutch-mfa',
    period: '2024',
    role: 'National Consultant',
    organization: 'HiiL (The Hague Institute for Innovation of Law) / Dutch Ministry of Foreign Affairs',
    scope: 'People-Centered Justice · Policy',
    description:
      'Delivered national justice sector diagnostics and stakeholder strategy supporting people-centered justice delivery, informal-formal justice linkages, and evidence-led legal reform in Nigeria.',
  },
  {
    id: 'bhc-wps-helpdesk',
    period: '2024',
    role: 'Expert Researcher',
    organization: 'British High Commission — Women, Peace & Security (WPS) Help Desk',
    scope: 'WPS Research · Diplomatic Advisory',
    description:
      'Produced rapid-response technical research and policy advisory briefs advancing Women, Peace & Security priorities, inclusive mediation, and gender-sensitive security governance.',
  },
  {
    id: 'pwan-ed',
    period: '2016 — Present',
    role: 'Founder & Executive Director',
    organization: 'Partners West Africa Nigeria (PWAN — Rule of Law and Empowerment Initiative)',
    scope: 'Institutional Leadership · West Africa',
    description:
      'Leads pioneering citizen-centered governance, judicial accountability, election security threat assessments, and women’s security leadership initiatives across Nigeria and the West African sub-region.',
  },
  {
    id: 'uk-cssf-npp',
    period: '2015 — 2020',
    role: 'Team Lead, Policing & Accountability',
    organization: 'UK / CSSF Nigeria Policing Programme & DFID Justice 4 All (J4A)',
    scope: 'Security Sector Reform · UK Bilateral',
    description:
      'Directed strategic police accountability reforms across priority states, strengthening statutory civilian oversight, internal police professionalism, and community safety partnerships.',
  },
  {
    id: 'cleen-foundation',
    period: '2008 — 2015',
    role: 'Executive Director (2013–2015) · Deputy Executive Director (2008–2013)',
    organization: 'CLEEN Foundation',
    scope: 'National Research · Criminal Justice',
    description:
      'Steered institutional growth and national empirical research programs advancing public safety, national crime victimization surveys, police accountability, and accessible criminal justice administration.',
  },
];

export const BOARD_LEADERSHIP: BoardLeadershipEntry[] = [
  {
    id: 'nhrc-governing-council',
    role: 'Governing Council Member',
    organization: 'National Human Rights Commission',
    acronym: 'NHRC',
    mandate:
      'Statutory national human rights oversight, institutional policy stewardship, and protection of fundamental civic freedoms across Nigeria.',
  },
  {
    id: 'apcof-advisory',
    role: 'Advisory Committee Member',
    organization: 'Africa Policing Civilian Oversight Forum',
    acronym: 'APCOF',
    mandate:
      'Continental advisory guidance promoting democratic policing standards, civilian oversight institutions, and rights-respecting law enforcement across Africa.',
  },
  {
    id: 'rulaac-braveheart-chair',
    role: 'Chairperson',
    organization: 'RULAAC & BraveHeart Initiative',
    acronym: 'RULAAC · BHI',
    mandate:
      'Board leadership advancing rule of law accountability, police reform advocacy, gender justice, and youth civic empowerment.',
  },
  {
    id: 'api-board',
    role: 'Board Member',
    organization: 'Africa Polling Institute',
    acronym: 'API',
    mandate:
      'Governance oversight for independent, Afro-centric public opinion research, social cohesion surveys, and evidence-based policy dialogue.',
  },
  {
    id: 'afp-member',
    role: 'Member',
    organization: 'Alliance for Peacebuilding',
    acronym: 'AfP',
    mandate:
      'Global non-partisan peacebuilding network advancing conflict prevention, inclusive security frameworks, and evidence-backed peace policy.',
  },
];

export const EDUCATION_CREDENTIALS: EducationCredentialEntry[] = [
  {
    id: 'mphil-walden',
    credential: 'MPhil in Criminal Justice',
    institution: 'Walden University',
    yearOrDetail: '2021',
    category: 'Graduate & Legal Degree',
    focus:
      'Advanced doctoral-level scholarship in criminal justice systems, institutional accountability, and democratic public safety policy.',
  },
  {
    id: 'masters-unilag',
    credential: "Master's in Humanitarian & Refugee Studies",
    institution: 'University of Lagos',
    yearOrDetail: 'Graduate Degree',
    category: 'Graduate & Legal Degree',
    focus:
      'Specialized postgraduate training in displaced populations, international humanitarian protection, and conflict-sensitive governance.',
  },
  {
    id: 'llb-unilag',
    credential: 'Bachelor of Laws (LLB)',
    institution: 'University of Lagos',
    yearOrDetail: 'Law Degree',
    category: 'Graduate & Legal Degree',
    focus:
      'Foundational legal scholarship in constitutional law, statutory interpretation, criminal jurisprudence, and human rights.',
  },
  {
    id: 'bl-nls',
    credential: 'Barrister at Law (BL)',
    institution: 'Nigerian Law School',
    yearOrDetail: 'Called to the Nigerian Bar',
    category: 'Bar Qualification',
    focus:
      'Professional qualification as Barrister and Solicitor of the Supreme Court of Nigeria, grounding statutory reform in courtroom and legislative practice.',
  },
  {
    id: 'ndc-kaiptc',
    credential: 'Executive Certificates in Strategic Security & Peacekeeping',
    institution: 'National Defence College (NDC) & Kofi Annan International Peacekeeping Training Centre (KAIPTC)',
    yearOrDetail: 'Executive Defence & Peace Training',
    category: 'Executive & Defence Training',
    focus:
      'Senior executive certification in national security strategy, civil-military coordination, and West African peace support architecture.',
  },
];
