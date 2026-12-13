import { Faq, Industry, Point, Tone } from './types';

type Pair = [string, string];
const pts = (rows: Pair[]): Point[] => rows.map(([title, text]) => ({ title, text }));
const faq = (rows: Pair[]): Faq[] => rows.map(([q, a]) => ({ q, a }));

function industry(
  meta: [slug: string, icon: string, tone: Tone],
  text: [name: string, headline: string, summary: string, intro: string],
  challenges: Pair[],
  playbook: Pair[],
  features: string[],
  faqs: Pair[]
): Industry {
  const [slug, icon, tone] = meta;
  const [name, headline, summary, intro] = text;
  return { slug, icon, tone, name, headline, summary, intro, challenges: pts(challenges), playbook: pts(playbook), features, faqs: faq(faqs) };
}

export const INDUSTRIES: Industry[] = [
  industry(['healthcare', 'HeartPulse', 'teal'],
    ['Hospitals and Clinics', 'Protect your hospital’s reputation, patient by patient', 'Fast, careful review replies and complaint alerts, plus camps and approvals.', 'Patients read Google reviews before they choose a doctor. RIAVRA helps you answer respectfully without discussing anyone’s health, and makes sure management hears about problems quickly.'],
    [['Waiting-time complaints', 'These need an apology and a real fix, the same day.'], ['Privacy', 'A public reply must never confirm treatment details.'], ['Many departments', 'Each unit needs its own view.']],
    [['Alert the director', 'Email every 1–3 star review to the people who can act.'], ['Reply with care', 'Use privacy-safe replies and move details to a phone call.'], ['Plan camps', 'Track footfall and follow-ups from community camps.'], ['Approve promotions', 'Keep medical advertising under director sign-off.']],
    ['google-reviews', 'ai-review-replies', 'complaint-alerts', 'health-camps', 'director-approvals'],
    [['Can RIAVRA store patient records?', 'It is not a medical records system. Keep clinical data in your hospital software.'], ['Are replies safe for healthcare?', 'They are written to avoid confirming that someone is a patient. Serious allegations are sent to your team instead.'], ['Can each department have its own unit?', 'Yes.']]),
  industry(['salons-spas', 'Scissors', 'pink'],
    ['Salons and Spas', 'Fill more chairs with a rating people trust', 'Thank regulars, win back unhappy clients and plan seasonal offers.', 'In beauty, people book the place with fresh, friendly reviews. Keep every review answered and every enquiry followed up.'],
    [['Stylist mentions', 'Praise for staff deserves a personal thank-you.'], ['Walk-in enquiries', 'They are forgotten if not written down.'], ['Festival rush', 'Offers need planning.']],
    [['Reply to every review', 'Mention what the client enjoyed.'], ['Capture enquiries', 'Add them to the CRM with a follow-up date.'], ['Plan offers', 'Schedule wedding and festival campaigns.'], ['Ask for feedback', 'Share your Google review link at billing.']],
    ['google-reviews', 'ai-review-replies', 'crm', 'campaigns'],
    [['Is it suitable for a single salon?', 'Yes, Starter Pro is made for a small setup.'], ['Do I need a computer?', 'It works in a mobile browser too.'], ['Can it book appointments?', 'It tracks enquiries and follow-ups; it is not a booking calendar.']]),
  industry(['restaurants', 'Utensils', 'amber'],
    ['Restaurants and Cafes', 'Answer food reviews while they are still warm', 'Quick replies, manager alerts and campaign planning for outlets.', 'Diners decide in seconds. A quick, polite reply shows that someone is listening.'],
    [['High review volume', 'Weekends bring many reviews at once.'], ['Service complaints', 'Managers need to know the same evening.'], ['Multiple outlets', 'Each outlet has its own rating.']],
    [['Auto-thank good reviews', 'Keep your profile active.'], ['Alert on low ratings', 'The outlet manager follows up.'], ['Compare outlets', 'Use unit-wise dashboards.'], ['Promote events', 'Track campaign spend.']],
    ['google-reviews', 'ai-review-replies', 'complaint-alerts', 'business-units'],
    [['Does it read delivery app reviews?', 'No, currently Google Business Profile reviews.'], ['Can I add several outlets?', 'Yes, as business units.'], ['Can replies be in Hindi?', 'Yes, replies follow the review language.']]),
  industry(['hotels', 'Hotel', 'sky'],
    ['Hotels and Resorts', 'Guests compare ratings before they compare rooms', 'Keep a high response rate and escalate problems to the duty manager.', 'Every unanswered complaint is read by future guests. Respond fast and fix the cause.'],
    [['Night and weekend reviews', 'Nobody is watching then.'], ['Department routing', 'Housekeeping and front desk need different people.'], ['Seasonal marketing', 'Campaigns change often.']],
    [['Run sync all night', 'New reviews are picked up every two minutes.'], ['Alert several managers', 'Add everyone who should know.'], ['Plan the season', 'Calendar your offers.'], ['Track vendors', 'Keep hoarding and print records.']],
    ['google-reviews', 'complaint-alerts', 'campaigns', 'outdoor-print-ads'],
    [['Does it manage travel-site reviews?', 'No, Google reviews only at present.'], ['Is there a mobile app?', 'It is a web app that works on phones.'], ['Can owners just view reports?', 'Yes, with a suitable role.']]),
  industry(['education', 'GraduationCap', 'indigo'],
    ['Schools and Coaching', 'Admissions start with what parents read online', 'Manage reviews, enquiries and admission campaigns together.', 'Parents research before they call. Keep your profile cared for and follow up every enquiry.'],
    [['Admission season', 'Enquiries arrive in waves.'], ['Parent concerns', 'They need a calm, quick answer.'], ['Branches', 'Each centre has its own team.']],
    [['Log every enquiry', 'Use the CRM pipeline.'], ['Follow up on time', 'Set next-call dates.'], ['Answer reviews', 'Polite and factual.'], ['Approve ads', 'Before they are printed.']],
    ['crm', 'google-reviews', 'campaigns', 'director-approvals'],
    [['Is student data needed?', 'Store only what you need for follow-up.'], ['Can counsellors have logins?', 'Yes, according to plan user limits.'], ['Can I track sources?', 'Yes.']]),
  industry(['real-estate', 'Home', 'emerald'],
    ['Real Estate', 'No site visit enquiry should go cold', 'Lead pipeline, follow-ups, hoarding records and campaign spend.', 'Property buyers take weeks to decide. A simple pipeline with reminders keeps you in touch.'],
    [['Long sales cycle', 'Follow-ups decide the sale.'], ['Heavy outdoor spend', 'Hoardings are expensive to forget.'], ['Many agents', 'Ownership of leads matters.']],
    [['Pipeline stages', 'Enquiry, visit, negotiation, booking.'], ['Assign owners', 'One agent per lead.'], ['Track hoardings', 'Know cost and renewal.'], ['Review results', 'Compare sources monthly.']],
    ['crm', 'outdoor-print-ads', 'campaigns', 'tasks'],
    [['Can I import leads?', 'Ask us about importing your existing list.'], ['Does it send SMS?', 'Not at present.'], ['Can I manage projects as units?', 'Yes.']]),
  industry(['retail', 'ShoppingBag', 'rose'],
    ['Retail Stores', 'Make your neighbourhood store the obvious choice', 'Ratings, offers and outlet-wise management.', 'Local shoppers search “near me”. A well-kept Google profile helps them choose you.'],
    [['Local search', 'Ratings influence who gets visited.'], ['Staff time', 'Owners cannot reply all day.'], ['Offers', 'Need planning and tracking.']],
    [['Switch on thank-you replies', 'Stay active without effort.'], ['Watch complaints', 'Act before they spread.'], ['Plan offers', 'Use the campaign planner.'], ['Show a QR code', 'Ask every customer for honest feedback.']],
    ['google-reviews', 'ai-review-replies', 'campaigns'],
    [['Is one store enough to benefit?', 'Yes.'], ['Can I reward reviews?', 'No. Google does not allow incentives for reviews.'], ['Is billing included?', 'No, this is not a point-of-sale system.']]),
  industry(['automobile', 'Car', 'sky'],
    ['Automobile Dealers and Service', 'Service experience decides your next sale', 'Catch service complaints early and follow up sales enquiries.', 'A delayed delivery or a bill dispute shows up in reviews first. Hear it early and respond.'],
    [['Service complaints', 'Need the workshop manager.'], ['Test drive follow-ups', 'Often missed.'], ['Showroom campaigns', 'Need approvals.']],
    [['Escalate low ratings', 'Email the workshop head.'], ['Pipeline sales', 'Track each enquiry.'], ['Approve campaigns', 'Keep budgets controlled.'], ['Report monthly', 'Compare branches.']],
    ['complaint-alerts', 'crm', 'director-approvals', 'reports-analytics'],
    [['Can sales and service be separate?', 'Yes, as units or roles.'], ['Does it connect to dealer software?', 'Not out of the box.'], ['Can we get training?', 'Ask in your enquiry.']]),
  industry(['agencies', 'Briefcase', 'violet'],
    ['Marketing Agencies', 'Look after many clients without the chaos', 'Separate client workspaces, approvals and reporting.', 'Keep each client’s reviews, tasks and approvals apart, and show them what you did.'],
    [['Client separation', 'Mistakes between accounts are costly.'], ['Approvals', 'Clients sign off late.'], ['Proof of work', 'Needs a history.']],
    [['One unit per client', 'Or one company each.'], ['Collect approvals', 'In one inbox.'], ['Automate replies', 'With client consent.'], ['Share reports', 'From live records.']],
    ['business-units', 'director-approvals', 'ai-studio', 'reports-analytics'],
    [['Is there white labelling?', 'Ask us; it is not a standard option.'], ['Can clients log in?', 'Yes, as users.'], ['Is data separated?', 'Yes.']]),
  industry(['startups', 'Rocket', 'pink'],
    ['Startups and Small Businesses', 'Big-company discipline at a small-business price', 'Start at ₹599 per month with reviews, CRM and tasks together.', 'Instead of paying for several tools, keep the basics in one place while you grow.'],
    [['Small budget', 'Every subscription counts.'], ['One person, many jobs', 'Automation saves hours.'], ['No IT team', 'It must be simple.']],
    [['Start with reviews', 'The quickest visible win.'], ['Add leads', 'Stop using paper.'], ['Use tasks', 'Plan the week.'], ['Upgrade when needed', 'Change plan as you grow.']],
    ['google-reviews', 'ai-review-replies', 'crm', 'tasks'],
    [['Is there a long contract?', 'You can choose monthly billing.'], ['Do you charge setup fees?', 'Ask when you register; plan prices are shown openly.'], ['Can I upgrade later?', 'Yes.']]),
  industry(['enterprises', 'Network', 'indigo'],
    ['Groups and Enterprises', 'Governance across every branch', 'Unit-wise control, approvals, audit trail and company isolation.', 'Large groups need local teams to act quickly while management keeps oversight.'],
    [['Consistency', 'Every branch should respond to the same standard.'], ['Oversight', 'Directors need one view.'], ['Audit', 'Decisions must be traceable.']],
    [['Define units', 'One per branch.'], ['Set roles', 'Local operators, central approvers.'], ['Escalate centrally', 'Low ratings reach head office.'], ['Review monthly', 'Compare units.']],
    ['business-units', 'director-approvals', 'security', 'reports-analytics'],
    [['Do you offer custom limits?', 'Yes, contact us.'], ['Is single sign-on available?', 'Not at present.'], ['Can we discuss special needs?', 'Yes, send an enquiry.']]),
];

/** Older /solutions addresses. */
export const INDUSTRY_ALIASES: Record<string, string> = {
  businesses: 'enterprises',
  marketing: 'agencies',
  sales: 'real-estate',
  workflow: 'enterprises',
  'multi-department': 'enterprises',
};

export const findIndustry = (slug?: string) => INDUSTRIES.find((i) => i.slug === (slug && (INDUSTRY_ALIASES[slug] || slug)));
