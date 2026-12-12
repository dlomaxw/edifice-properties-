export const HOMEOWNERSHIP_FAQ_KEY = 'homeownership_faq';

type Entry = { q: string; a: string };
export type HomeownershipFaq = { label: string; title: string; intro: string; entries: Entry[] };

export const DEFAULT_HOMEOWNERSHIP_FAQ: HomeownershipFaq = {
  label: 'FAQ',
  title: 'Common Queries',
  intro: 'Find instant answers to general questions regarding warranties, maintenance, modifications, and community guidelines.',
  entries: [
    {
      q: 'What is covered under the warranty?',
      a: 'Our comprehensive warranty covers structural defects, major building systems (plumbing, electrical, HVAC), and workmanship issues for a period of 12 months from handover. This includes foundation, walls, roof, windows, doors, and all installed fixtures. Cosmetic issues and normal wear and tear are not covered.',
    },
    {
      q: 'How do I report maintenance issues?',
      a: 'Contact our property management team via phone, email, or through our online portal. For emergencies (water leaks, electrical failures, security issues), call our 24/7 hotline. For non-urgent matters, submit a maintenance request through your homeowner portal, and we\'ll respond within 48 hours.',
    },
    {
      q: 'What are the monthly service charges?',
      a: 'Service charges cover common area maintenance, security, landscaping, waste management, and shared utilities. Charges vary by property size and development but typically range from 2-4% of the property value annually, billed monthly. Detailed breakdowns are provided in your homeowner agreement.',
    },
    {
      q: 'Can I make modifications to my property?',
      a: 'Minor interior modifications (painting, fixtures, flooring) are generally permitted. Major structural changes, exterior modifications, or changes affecting common areas require written approval from property management. Submit modification requests with detailed plans for review.',
    },
    {
      q: 'What insurance do I need?',
      a: 'We recommend comprehensive home insurance covering building structure, contents, liability, and natural disasters. The development maintains master insurance for common areas and building exteriors. Individual unit owners should insure their interiors, belongings, and personal liability.',
    },
    {
      q: 'How do I transfer or sell my property?',
      a: 'Contact our sales team to initiate the transfer process. You\'ll need to clear all outstanding service charges, obtain a clearance certificate, and complete legal documentation. We can assist with finding buyers and connecting you with legal professionals for the transfer process.',
    },
    {
      q: 'What about property management and security?',
      a: 'All Edifice Properties developments have professional property management and 24/7 security. This includes CCTV surveillance, access control, security personnel, and regular patrols. Property management handles maintenance coordination, vendor management, and community administration.',
    },
    {
      q: 'Are there community rules and regulations?',
      a: 'Yes, each development has community guidelines covering noise levels, parking, pet policies, waste disposal, and use of common facilities. These rules ensure a harmonious living environment for all residents.',
    },
  ],
};

const isText = (value: unknown, max: number): value is string =>
  typeof value === 'string' && value.trim().length > 0 && value.trim().length <= max;

export function parseHomeownershipFaq(raw: unknown): HomeownershipFaq | null {
  if (typeof raw !== 'string') return null;
  try {
    const data = JSON.parse(raw) as Partial<HomeownershipFaq> | null;
    if (!data || !isText(data.label, 80) || !isText(data.title, 120) ||
      !isText(data.intro, 1000) || !Array.isArray(data.entries) ||
      data.entries.length < 1 || data.entries.length > 24) return null;
    const entries: Entry[] = [];
    for (const entry of data.entries) {
      if (!entry || !isText(entry.q, 240) || !isText(entry.a, 4000)) return null;
      entries.push({ q: entry.q.trim(), a: entry.a.trim() });
    }
    return { label: data.label.trim(), title: data.title.trim(), intro: data.intro.trim(), entries };
  } catch {
    return null;
  }
}
