export const SITE = {
  url: 'https://digikhojindia.online',
  name: 'RIAVRA Automation Cloud',
  email: 'info@namanmishra.in',
  founder: 'Naman Mishra',
  owner: 'Naman Mishra',
  tagline: 'Google reviews, marketing and teamwork on autopilot',
  description:
    'RIAVRA answers Google reviews automatically, alerts your team about complaints, and runs approvals, CRM and campaigns. Plans from ₹599 per month.',
};

/** Matches the live plans table; used where a page is rendered without the database. */
export const PRICE_SUMMARY = [
  { code: 'STARTER', name: 'Starter Pro', monthly: 599, yearly: 6000, users: 2, accounts: 3, credits: 5000 },
  { code: 'PROFESSIONAL', name: 'Basic Business', monthly: 999, yearly: 10000, users: 5, accounts: 10, credits: 25000 },
  { code: 'BUSINESS', name: 'Enterprise Suite', monthly: 2999, yearly: 29999, users: 15, accounts: 25, credits: 100000 },
];

export const HOME_FAQS = [
  {
    q: 'What is RIAVRA Automation Cloud?',
    a: 'A web application for businesses that brings Google review management, automatic replies, complaint alerts, approvals, a simple CRM and campaign tracking into one place.',
  },
  {
    q: 'How much does it cost?',
    a: 'Plans start at ₹599 per month. Basic Business is ₹999 per month and Enterprise Suite is ₹2,999 per month, with a lower effective price on yearly billing.',
  },
  {
    q: 'Does the review automation cost extra?',
    a: 'No. Review sync, automatic replies and complaint alerts are part of the software. There is no charge per reply.',
  },
  {
    q: 'Can one company see another company’s data?',
    a: 'No. Every company has a separate, access-controlled workspace enforced by database rules.',
  },
  {
    q: 'How fast are reviews answered?',
    a: 'New Google reviews are checked every two minutes. When automatic replies are switched on, the reply is normally posted within that window.',
  },
  {
    q: 'How do I start?',
    a: 'Fill the registration form. We review it, activate your workspace and you connect your Google Business Profile once.',
  },
];
