import { Guide, Tone } from './types';

function guide(slug: string, tone: Tone, minutes: number, title: string, summary: string, sections: [string, string[]][]): Guide {
  return { slug, tone, minutes, title, summary, sections: sections.map(([heading, body]) => ({ heading, body })) };
}

export const GUIDES: Guide[] = [
  guide('reply-to-negative-google-reviews', 'rose', 5, 'How to reply to a negative Google review',
    'A calm, five-step method that protects your reputation and helps the customer.',
    [
      ['Answer quickly', ['A reply on the same day shows you care. Waiting a week reads as indifference.', 'Set up an alert so the right manager hears about low ratings immediately.']],
      ['Apologise without arguing', ['Acknowledge the experience. Do not debate facts in public, even when you disagree.', 'A short sentence such as “We are sorry your visit felt this way” is enough.']],
      ['Protect privacy', ['Never confirm appointments, diagnoses, bills or personal details. In healthcare this is essential.']],
      ['Move to a private channel', ['Give a phone number or email and name the role of the person who will help.']],
      ['Fix the cause', ['Record the complaint, assign an owner and check it again next week. Customers sometimes update their rating when a problem is solved.']],
      ['A simple example', ['“Thank you for telling us. We are sorry you had to wait so long. This is not the service we want to give. Please call our front desk manager so we can understand what happened and set it right.”']],
    ]),
  guide('get-more-google-reviews', 'amber', 5, 'How to get more Google reviews the right way',
    'Ask every customer honestly, make it easy, and never buy or filter reviews.',
    [
      ['Ask at the happy moment', ['After a successful visit or delivery, ask politely. Most satisfied customers simply do not think of it.']],
      ['Make it one tap', ['Share your review link on WhatsApp or print it as a QR code at the counter.']],
      ['Ask everyone equally', ['Do not send only happy customers to Google. Google’s policy forbids selectively collecting positive reviews.']],
      ['Never offer rewards', ['Discounts or gifts for reviews break Google’s rules and can get reviews removed or your profile restricted.']],
      ['Reply to what you receive', ['Replying encourages others to write, because they see it is read.']],
    ]),
  guide('google-business-profile-checklist', 'sky', 6, 'Google Business Profile checklist for local search',
    'The basics that help nearby customers find and choose you.',
    [
      ['Complete every field', ['Name, category, address, phone, website, hours and services. Use your real business name without extra keywords.']],
      ['Choose the right category', ['The primary category strongly affects which searches you appear in.']],
      ['Add real photos', ['Show the entrance, inside, team and work. Refresh them regularly.']],
      ['Keep hours correct', ['Update holiday timings. Wrong hours lead to poor reviews.']],
      ['Collect and answer reviews', ['A steady flow of honest reviews and replies shows an active, trusted business.']],
      ['Know the limits', ['Google ranks local results by relevance, distance and prominence. No tool can guarantee the first position.']],
    ]),
  guide('review-reply-examples', 'violet', 4, 'Review reply examples you can adapt',
    'Short, natural replies for common situations.',
    [
      ['Five stars with praise', ['“Thank you so much for your kind words. Our team will be delighted to hear this. We look forward to seeing you again.”']],
      ['Five stars without text', ['“Thank you for the wonderful rating. We are glad you chose us.”']],
      ['Three stars', ['“Thank you for the feedback. We would like to know what would have made your visit better. Please contact us.”']],
      ['Complaint about waiting', ['“We are sorry about the wait. We understand how tiring it is. Please call us so we can look into it.”']],
      ['A review you believe is fake', ['Reply politely that you cannot find the visit, invite contact, and report it to Google through your Business Profile.']],
    ]),
  guide('local-seo-for-clinics', 'teal', 6, 'Local SEO for clinics and hospitals',
    'Practical steps to be found by patients nearby.',
    [
      ['One profile per real location', ['Do not create duplicate or virtual profiles.']],
      ['Service pages', ['Give each main treatment its own page written in plain language and reviewed by a doctor.']],
      ['Consistent details', ['Use the same name, address and phone everywhere.']],
      ['Honest content', ['Avoid promises of cure or guaranteed results; follow the medical advertising rules that apply to you.']],
      ['Reviews and replies', ['Answer without revealing patient information.']],
      ['Measure', ['Use Google Search Console and Business Profile performance to see which searches bring visitors.']],
    ]),
  guide('health-camp-marketing', 'emerald', 5, 'Planning a health camp that brings real patients',
    'From venue to follow-up.',
    [
      ['Pick a purpose', ['One clear theme, such as diabetes screening, works better than “free check-up”.']],
      ['Promote locally', ['Posters, newspaper inserts, community groups and partner organisations.']],
      ['Register politely', ['Take only the details you need and ask permission to call back.']],
      ['Follow up within three days', ['Interest fades quickly. Assign each lead to a person.']],
      ['Count the result', ['Record cost, attendance and later visits to decide whether to repeat it.']],
    ]),
  guide('marketing-approval-workflow', 'indigo', 4, 'A simple marketing approval workflow',
    'Stop last-minute surprises and wrong prices in print.',
    [
      ['Define who decides', ['Name one approver for content and one for money.']],
      ['Send complete requests', ['Creative, copy, dates, cost and purpose together.']],
      ['Set a time limit', ['Agree how long a decision may take and who decides when the approver is away.']],
      ['Keep the record', ['Store the decision and remark. It prevents disputes later.']],
    ]),
  guide('monthly-marketing-calendar', 'pink', 4, 'Build a monthly marketing calendar in one hour',
    'A repeatable plan for busy teams.',
    [
      ['List fixed dates', ['Festivals, awareness days and your own events.']],
      ['Choose three themes', ['Fewer themes, repeated well, are remembered.']],
      ['Assign owners', ['Every item needs a person and a due date.']],
      ['Review on Friday', ['Fifteen minutes to move what slipped and note what worked.']],
    ]),
];

export const findGuide = (slug?: string) => GUIDES.find((g) => g.slug === slug);
