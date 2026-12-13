export type Tone = 'indigo' | 'pink' | 'emerald' | 'amber' | 'sky' | 'violet' | 'rose' | 'teal';

/** Shown on every feature so visitors know what works today. */
export type Availability = 'Live' | 'Needs setup' | 'Rolling out';

export interface Point {
  title: string;
  text: string;
}

export interface Faq {
  q: string;
  a: string;
}

export interface Feature {
  slug: string;
  icon: string;
  tone: Tone;
  status: Availability;
  group: 'Reputation' | 'Marketing' | 'Sales & Teams' | 'Platform';
  name: string;
  headline: string;
  summary: string;
  intro: string;
  problem: string;
  highlights: Point[];
  steps: Point[];
  faqs: Faq[];
}

export interface Industry {
  slug: string;
  icon: string;
  tone: Tone;
  name: string;
  headline: string;
  summary: string;
  intro: string;
  challenges: Point[];
  playbook: Point[];
  features: string[];
  faqs: Faq[];
}

export interface Guide {
  slug: string;
  tone: Tone;
  title: string;
  summary: string;
  minutes: number;
  sections: { heading: string; body: string[] }[];
}
