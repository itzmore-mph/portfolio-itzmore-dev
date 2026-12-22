/**
 * Career chronology. Dates and titles follow the approved CV supplied on 2026-12-22 (public/cv.pdf).
 * Red Bull start 08/2022 confirmed by Moritz on 2026-12-22. "Freelance" for Hawk-Eye is Moritz's own statement.
 * The `kind` keeps advertising, operations, BI and football analysis visibly distinct.
 */

export type RoleKind = 'football' | 'product' | 'operations' | 'bi' | 'advertising';

export const kindLabel: Record<RoleKind, string> = {
  football: 'Football analysis',
  product: 'Football app',
  operations: 'Stadium operations',
  bi: 'Media data and BI',
  advertising: 'Advertising data',
};

export interface Role {
  id: string;
  start: string;
  end: string | null;
  org: string;
  role: string;
  kind: RoleKind;
  /** Short line shown on the homepage summary. */
  type: string;
  location?: string;
  points: readonly string[];
  link?: { href: string; label: string };
}

export const roles: readonly Role[] = [
  {
    id: 'publicis',
    start: '01/2025',
    end: null,
    org: 'Publicis Media Austria',
    role: 'Senior Data Analyst',
    kind: 'bi',
    type: 'BI and automated reporting',
    location: 'Vienna',
    points: [
      'Automate cross-media reporting pipelines in Python, from extraction and cleaning to Datorama, Power BI, Tableau and Looker Studio.',
      'Product owner in Austria for the network’s in-house BI tools: local requirements, priorities and rollouts with international teams.',
      'Cross-market reporting frameworks with a shared metric dictionary and automated quality checks.',
    ],
  },
  {
    id: 'freelance',
    start: '04/2024',
    end: null,
    org: 'Freelance, itzmore.dev',
    role: 'Football Data Scientist and Data Consultant',
    kind: 'football',
    type: 'Football analysis and computer vision',
    location: 'Remote',
    points: [
      'Football analysis on video, tracking and event data. The case studies on this site show the work.',
      'Analytics and BI projects, Power BI and Tableau workshops, and guest lectures at TU Wien Academy.',
    ],
    link: { href: '/projects/', label: 'See the projects' },
  },
  {
    id: 'redbull',
    start: '08/2022',
    end: '04/2024',
    org: 'Red Bull Media House',
    role: 'Digital Competence Specialist',
    kind: 'advertising',
    type: 'Advertising and audience data',
    location: 'Vienna',
    points: [
      'Analysed user data across YouTube and Red Bull platforms to support content and product decisions.',
      'Managed display and video campaigns in Google Ad Manager and introduced new formats with engineering and product teams.',
    ],
  },
  {
    id: 'sportradar',
    start: '10/2021',
    end: '09/2022',
    org: 'Sportradar',
    role: 'Manager Digital Advertising',
    kind: 'advertising',
    type: 'Advertising data',
    location: 'Vienna',
    points: [
      'Audience segmentation with data analysis and machine learning.',
      'A/B tests and performance analyses for digital products.',
    ],
  },
  {
    id: 'hawk-eye',
    start: '06/2021',
    end: '08/2022',
    org: 'Hawk-Eye Innovations',
    role: 'Football Systems Operator, freelance',
    kind: 'operations',
    type: 'Stadium VAR operations',
    location: 'Austria',
    points: [
      'On-site responsibility for VAR systems at UEFA and Austrian Bundesliga matches: setup, camera and feed checks, live monitoring.',
      'IFAB-approved replay operator, working alongside video match officials in live reviews.',
      'Technical link between referees, league officials and Hawk-Eye engineering on match days.',
    ],
    link: { href: '/projects/pitch-control/#camera-to-decision', label: 'How camera coverage affects analysis' },
  },
  {
    id: 'e2',
    start: '02/2019',
    end: '09/2021',
    org: 'E2 Communications',
    role: 'Oddsserve and Ad Operations Manager',
    kind: 'advertising',
    type: 'Advertising operations',
    location: 'Vienna',
    points: [
      'Campaign data operations across Adition, Epom and Adform for a sports betting odds ad product.',
      'Reporting, web analytics and conversion tracking for client sites.',
    ],
  },
  {
    id: 'toralarm',
    start: '08/2016',
    end: '08/2016',
    org: 'TorAlarm',
    role: 'Internship',
    kind: 'product',
    type: 'Football app',
    points: ['User growth analysis and product work for a German football live-score app, including an Amazon Alexa integration.'],
  },
];

/** "01/2025 to now", "08/2016". */
export function periodLong(r: Role): string {
  if (r.end === null) return `${r.start} to now`;
  return r.start === r.end ? r.start : `${r.start} to ${r.end}`;
}

export interface Degree {
  period: string;
  degree: string;
  school: string;
  notes: readonly string[];
  link?: { href: string; label: string };
}

export const degrees: readonly Degree[] = [
  {
    period: '2025 to 2026',
    degree: 'MSc AI Applied to Sports (Título Propio, 60 ECTS)',
    school: 'Sports Data Campus / UCAM',
    notes: [
      'Final grade 10/10.',
      'Final project “Pitch control from broadcast video”, graded 100 of 100 points.',
      'Applied team projects: a scouting data pipeline for Al-Ula FC in Saudi Arabia, and co-authored match analyses for the World Cup of Data series.',
    ],
    link: { href: '/projects/pitch-control/', label: 'View the thesis project' },
  },
  {
    period: '2019 to 2021',
    degree: 'MA Digital Media Management',
    school: 'FH St. Pölten',
    notes: ['Master thesis on GDPR compliance of alternative web tracking methods.'],
  },
  {
    period: '2014 to 2018',
    degree: 'BSc Business Administration',
    school: 'WU Wien',
    notes: ['Exchange semester at Aston University, Birmingham.'],
  },
];

export const furtherTraining = [
  'Football Analytics: Data Analysis in Football, International Football Institute (four-week online programme).',
  'Soccermatics Pro, Twelve Football (in progress). The Laimer analysis is its first project.',
] as const;

export const languages = [
  { name: 'German', level: 'C2' },
  { name: 'English', level: 'C1' },
  { name: 'French', level: 'A2' },
  { name: 'Polish', level: 'A1' },
] as const;

/** One line for the About page. */
export const education = 'MSc AI Applied to Sports, Sports Data Campus / UCAM, final grade 10/10 · MA Digital Media Management, FH St. Pölten · BSc Business Administration, WU Wien';
