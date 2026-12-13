import { Faq, Point } from './types';

export const AUTOMATIONS: Point[] = [
  { title: 'Fetches new reviews', text: 'Google is checked every two minutes, day and night.' },
  { title: 'Thanks happy customers', text: 'When switched on, 4–5 star reviews get a personal thank-you.' },
  { title: 'Answers complaints calmly', text: 'When switched on, 1–3 star reviews get an apology and an invitation to talk.' },
  { title: 'Emails your managers', text: 'Low ratings reach every person on your alert list.' },
  { title: 'Cleans up deletions', text: 'Reviews removed on Google leave your panel too.' },
  { title: 'Notifies your team', text: 'New reviews appear in the top bar while you work.' },
];

export const AUTOMATION_STEPS: Point[] = [
  { title: 'Register', text: 'Send your company details.' },
  { title: 'Get approved', text: 'Your workspace is activated.' },
  { title: 'Connect Google', text: 'Approve access once and choose your locations.' },
  { title: 'Switch on', text: 'Turn on automatic replies and add alert emails.' },
];

export const COMPARISON = [
  { task: 'Noticing a new review', manual: 'Whenever someone remembers to look', riavra: 'Within about two minutes' },
  { task: 'Writing the reply', manual: 'Typed one by one', riavra: 'Written from the review text' },
  { task: 'Informing management', manual: 'Screenshots in a chat group', riavra: 'Automatic email with details' },
  { task: 'Proof of response', manual: 'No record', riavra: 'Received and replied time on each review' },
  { task: 'Many branches', manual: 'Many logins', riavra: 'One login, unit switcher' },
];

export const AUTOMATION_FAQS: Faq[] = [
  { q: 'Is RIAVRA free?', a: 'No. RIAVRA is a paid service starting at ₹599 per month. The automation inside it has no extra charge.' },
  { q: 'Do you charge per reply?', a: 'No.' },
  { q: 'Are there outside costs?', a: 'Advertising spend and WhatsApp message fees, if you use those, are charged by Google or Meta, not included in the plan.' },
  { q: 'Can I switch automatic replies off?', a: 'Yes, at any time, separately for positive and negative reviews.' },
];
