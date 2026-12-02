/**
 * SBH Google Reviews AI Auto-Reply & Complaint Escalation Engine
 * 
 * Features:
 * 1. Analyzes patient sentiment, language (English, Hindi, Hinglish), and review category.
 * 2. Generates personalized, empathetic, non-repetitive responses using distinct medical tone templates.
 * 3. Triggers immediate escalation for negative reviews (1-3 stars, complaints, TPA/staff issues)
 *    and notifies the Hospital Director / Administrator before any response is published.
 */

export interface AIReviewAnalysis {
  sentiment: 'positive' | 'neutral' | 'negative' | 'critical';
  language: 'hi' | 'en' | 'hinglish';
  category: 'clinical_care' | 'staff_behavior' | 'billing_tpa' | 'cleanliness' | 'waiting_time' | 'general';
  suggestedReply: string;
  isEscalationRequired: boolean;
  escalationReason?: string;
  urgencyLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
}

// Dynamic response variations so no two patient responses sound identical
const POSITIVE_REPLY_TEMPLATES_EN = [
  (name: string, hospital: string) =>
    `Dear ${name}, thank you for your kind words and trust in ${hospital}. Our doctors and nursing team are dedicated to providing compassionate care. Wishing you and your family abundant health!`,
  (name: string, hospital: string) =>
    `Thank you so much, ${name}, for sharing your positive experience with us at ${hospital}. It is an honor to serve our community with excellence. Stay healthy and well!`,
  (name: string, hospital: string) =>
    `Warm regards, ${name}! We are truly delighted to know that you received attentive care at ${hospital}. Your encouraging feedback motivates our medical staff everyday.`,
  (name: string, hospital: string) =>
    `Heartfelt thanks, ${name}, for choosing ${hospital}. Knowing you had a smooth and comforting treatment gives our entire care team great pride. Best wishes for your recovery!`,
];

const POSITIVE_REPLY_TEMPLATES_HI = [
  (name: string, hospital: string) =>
    `नमस्ते ${name} जी, ${hospital} पर अपना विश्वास जताने और स्नेहपूर्ण प्रतिक्रिया के लिए आपका हार्दिक आभार। आपके उत्तम स्वास्थ्य की कामना करते हैं।`,
  (name: string, hospital: string) =>
    `धन्यवाद ${name} जी! हमें अत्यंत प्रसन्नता है कि ${hospital} में आपको संतोषजनक उपचार और देखभाल मिली। हमारे डॉक्टर्स और नर्सिंग टीम की ओर से आपको ढेरों शुभकामनाएं।`,
  (name: string, hospital: string) =>
    `सादर प्रणाम ${name} जी, आपके सकारात्मक शब्दों के लिए बहुत-बहुत धन्यवाद। ${hospital} सदैव मरीजों को सर्वोत्तम व संवेदनशील चिकित्सा सेवाएं देने के लिए प्रतिबद्ध है।`,
];

const ESCALATION_DRAFT_TEMPLATES_EN = [
  (name: string, hospital: string, issue: string) =>
    `Dear ${name}, we sincerely regret your experience regarding ${issue} at ${hospital}. Patient comfort and transparent care are our highest priorities. Our Medical Director and Quality Assurance Team have been immediately alerted to investigate this matter. Our Patient Care Desk will contact you directly to resolve this.`,
  (name: string, hospital: string, issue: string) =>
    `Dear ${name}, thank you for bringing this concern to our attention. We apologize for the inconvenience faced with ${issue} at ${hospital}. We treat all patient feedback with utmost seriousness. Our Hospital Administrator has initiated an urgent review of your visit, and we will reach out to you shortly.`,
];

const ESCALATION_DRAFT_TEMPLATES_HI = [
  (name: string, hospital: string, issue: string) =>
    `प्रिय ${name} जी, ${hospital} में आपको ${issue} के संबंध में हुई असुविधा के लिए हम हृदय से क्षमाप्रार्थी हैं। आपकी यह शिकायत हमारे अस्पताल प्रबंधन एवं डायरेक्टर महोदय के समक्ष तुरंत प्रस्तुत कर दी गई है। हमारा पेशेंट केयर विभाग आपसे सीधे संपर्क कर इसका समाधान करेगा।`,
];

/**
 * Universal, context-aware, human-like Google Review reply generator.
 * Reads the reviewer's first name, star rating, location name, and actual comment topics
 * so no two reviews receive identical robotic templates.
 */
export function generateHumanLikeReviewReply(params: {
  reviewId: string;
  reviewerName: string;
  rating: number;
  comment: string;
  locationName: string;
  tone?: 'Professional' | 'Friendly' | 'Empathetic' | string;
  length?: 'Short' | 'Medium' | 'Long' | string;
  variationSeed?: number;
}): string {
  const {
    reviewId,
    reviewerName,
    rating,
    comment,
    locationName,
    tone = 'Friendly',
    length = 'Medium',
    variationSeed = 0,
  } = params;

  const firstName = (reviewerName || 'there').trim().split(/\s+/)[0];
  const shortLoc = (locationName || 'our team').split('|')[0].trim();
  const cleanComment = (comment || '').trim();
  const isNoComment = !cleanComment || cleanComment === '(No written comment)';
  const lower = cleanComment.toLowerCase();

  // Stable hash from reviewId + reviewerName + variationSeed so consecutive reviews pick different phrasing
  let hash = variationSeed * 31;
  const seedStr = `${reviewId}-${reviewerName}`;
  for (let i = 0; i < seedStr.length; i++) {
    hash = (hash * 33 + seedStr.charCodeAt(i)) >>> 0;
  }
  const pick = <T,>(arr: T[], offset = 0): T => arr[(hash + offset) % arr.length];

  const hasHindiScript = /[\u0900-\u097F]/.test(cleanComment);
  const hasHinglish = /\b(accha|achha|badhiya|mast|bura|kharab|bahut|dhanyawad|shukriya|bhi|tha|thi|hai|kare|gaya)\b/i.test(cleanComment);

  // 1. Hindi / Hinglish replies
  if (hasHindiScript) {
    if (rating >= 4) {
      return pick([
        `नमस्ते ${firstName} जी, आपके प्यार और ${rating}-स्टार रेटिंग के लिए दिल से धन्यवाद! ${shortLoc} में आपका अनुभव अच्छा रहा, यह जानकर बहुत खुशी हुई।`,
        `धन्यवाद ${firstName} जी! ${shortLoc} पर भरोसा जताने के लिए आभार। हमारी पूरी टीम हमेशा आपकी सेवा में तत्पर है।`,
      ]);
    }
    return `नमस्ते ${firstName} जी, ${shortLoc} में हुई असुविधा के लिए हम क्षमा चाहते हैं। कृपया हमें अपनी बात साझा करने का मौका दें ताकि हम इसे तुरंत सुधार सकें।`;
  }

  if (hasHinglish && rating >= 4) {
    return pick([
      `Shukriya ${firstName} ji! Aapko ${shortLoc} ki service pasand aayi, ye sun kar bahut accha laga. Phir zaroor aaiye!`,
      `Thank you so much ${firstName} ji! Aapke ${rating}-star feedback se hamari poori team ko bahut motivation milta hai.`,
    ]);
  }

  // 2. Negative / Low Rating (1-3 stars) — genuine, non-defensive, human empathy
  if (rating <= 3) {
    let specificConcern = 'your recent visit';
    if (/(wait|delay|late|time|slow|queue)/i.test(lower)) specificConcern = 'the wait time during your visit';
    else if (/(staff|rude|behavior|behaviour|attitude|reception)/i.test(lower)) specificConcern = 'your interaction with our team';
    else if (/(bill|price|cost|money|charge|expensive|tpa)/i.test(lower)) specificConcern = 'the billing and pricing concerns you raised';
    else if (/(clean|hygiene|dirty|washroom)/i.test(lower)) specificConcern = 'the cleanliness standards you experienced';

    return pick([
      `Hi ${firstName}, I'm really sorry to hear about ${specificConcern} at ${shortLoc}. That's not the experience we want anyone to have. Please reach out to us directly so our manager can look into this and make things right for you.`,
      `Thank you for being honest with us, ${firstName}. We apologize for falling short regarding ${specificConcern}. Your feedback has been shared with our team lead at ${shortLoc} so we can fix this immediately.`,
      `Hi ${firstName}, thank you for sharing this feedback. We're genuinely sorry about ${specificConcern} and would appreciate a chance to speak with you directly and resolve this.`,
    ]);
  }

  // 3. Rating-only reviews (No written comment)
  if (isNoComment) {
    const ratingOnlyReplies = [
      `Thanks a ton for the ${rating}-star rating, ${firstName}! Really appreciate your support — hope to see you again soon at ${shortLoc}.`,
      `Hi ${firstName}, thank you so much for rating ${shortLoc} ${rating} stars! It truly means a lot to our entire team.`,
      `So glad you had a ${rating}-star experience with us, ${firstName}! Thank you for taking a moment to support ${shortLoc}.`,
      `Much appreciated, ${firstName}! Thanks for the ${rating} stars — we look forward to welcoming you back anytime.`,
      `Hey ${firstName}, thanks for the awesome ${rating}-star review! Your support keeps everyone at ${shortLoc} smiling.`,
    ];
    return pick(ratingOnlyReplies);
  }

  // 4. Topic-aware positive replies (4-5 stars with comment)
  const openings =
    tone === 'Professional'
      ? [
          `Thank you, ${firstName}, for sharing your kind review of ${shortLoc}.`,
          `We truly appreciate your ${rating}-star feedback, ${firstName}.`,
          `Thank you for taking the time to write about your visit, ${firstName}.`,
        ]
      : [
          `Thanks so much, ${firstName}!`,
          `Hi ${firstName}, really appreciate your kind words!`,
          `So glad to read this, ${firstName}!`,
          `Thank you from all of us at ${shortLoc}, ${firstName}!`,
          `You just made our day, ${firstName}!`,
        ];

  let topicMiddle = '';
  if (/(salon|hair|skin|beauty|facial|spa|makeup|grooming|stylist)/i.test(lower)) {
    topicMiddle = pick([
      `We're thrilled you loved your salon experience with us — our stylists and wellness team pour their heart into every session.`,
      `Hearing that you enjoy coming to ${shortLoc} for your care and styling means the world to our crew.`,
      `Nothing beats knowing our guests leave feeling refreshed and confident!`,
    ], 1);
  } else if (/(staff|team|doctor|dr\.|nurse|reception|helpful|polite|friendly|kind)/i.test(lower)) {
    topicMiddle = pick([
      `I'll be sure to pass your kind words along to our staff — they work hard to make every person feel comfortable and heard.`,
      `It's wonderful to know our team's warmth and care stood out during your visit to ${shortLoc}.`,
      `Hearing that our staff took great care of you really motivates everyone here.`,
    ], 2);
  } else if (/(treatment|surgery|lasik|cataract|eye|delivery|care|checkup|clinic|hospital|service)/i.test(lower)) {
    topicMiddle = pick([
      `Knowing your treatment and care went smoothly is the best feedback we could ask for.`,
      `We're so glad you felt well looked after throughout your treatment at ${shortLoc}.`,
      `Your trust in our care team means everything to us.`,
    ], 3);
  } else if (/(clean|hygiene|ambience|atmosphere|environment|neat)/i.test(lower)) {
    topicMiddle = pick([
      `We put a lot of effort into keeping ${shortLoc} clean, calm, and welcoming, so we're happy you noticed!`,
      `Glad you liked the ambience and hygiene standards — we never compromise on comfort.`,
    ], 4);
  } else {
    topicMiddle = pick([
      `We're really happy your visit to ${shortLoc} lived up to expectations.`,
      `Feedback like yours keeps our whole team energized to deliver our best every single day.`,
      `It was a pleasure serving you at ${shortLoc}!`,
    ], 5);
  }

  const closings = [
    `Hope to see you again soon!`,
    `Wishing you all the very best!`,
    `Thanks again for choosing ${shortLoc}.`,
    `Always here whenever you need us!`,
  ];

  if (length === 'Short') {
    return `${pick(openings)} ${topicMiddle}`;
  }

  return `${pick(openings)} ${topicMiddle} ${pick(closings, 7)}`;
}
export function analyzeReviewAndGenerateReply(params: {
  reviewerName: string;
  rating: number;
  text: string;
  businessName: string;
}): AIReviewAnalysis {
  const { reviewerName, rating, text, businessName } = params;
  const lowerText = text.toLowerCase();

  // Language detection (check for Devanagari script or typical Hinglish words)
  const hasHindiScript = /[\u0900-\u097F]/.test(text);
  const hasHinglish = /\b(accha|achha|bura|kharab|bahut|dhanyawad|shukriya|doctor|bhi|tha|thi|hai|kare|gaya|paise|loot)\b/i.test(text);
  const language = hasHindiScript ? 'hi' : hasHinglish ? 'hinglish' : 'en';

  // Category detection
  let category: AIReviewAnalysis['category'] = 'general';
  let detectedIssue = 'our service';

  if (lowerText.includes('bill') || lowerText.includes('tpa') || lowerText.includes('insurance') || lowerText.includes('cashless') || lowerText.includes('money') || lowerText.includes('charge')) {
    category = 'billing_tpa';
    detectedIssue = 'billing / insurance desk handling';
  } else if (lowerText.includes('wait') || lowerText.includes('delay') || lowerText.includes('queue') || lowerText.includes('ghanta') || lowerText.includes('late')) {
    category = 'waiting_time';
    detectedIssue = 'wait time during consultation';
  } else if (lowerText.includes('staff') || lowerText.includes('rude') || lowerText.includes('behavior') || lowerText.includes('nurse') || lowerText.includes('reception')) {
    category = 'staff_behavior';
    detectedIssue = 'staff behavior and coordination';
  } else if (lowerText.includes('clean') || lowerText.includes('washroom') || lowerText.includes('toilet') || lowerText.includes('hygiene') || lowerText.includes('ganda')) {
    category = 'cleanliness';
    detectedIssue = 'facility hygiene standards';
  } else if (lowerText.includes('doctor') || lowerText.includes('treatment') || lowerText.includes('surgery') || lowerText.includes('operation')) {
    category = 'clinical_care';
    detectedIssue = 'clinical care experience';
  }

  // Determine Escalation Logic (Ratings 1-3 or critical trigger keywords)
  const isNegative = rating <= 3 || lowerText.includes('worst') || lowerText.includes('loot') || lowerText.includes('fraud') || lowerText.includes('pathetic') || lowerText.includes('negligence');

  if (isNegative) {
    const isCritical = rating === 1 || lowerText.includes('negligence') || lowerText.includes('loot') || lowerText.includes('fraud');
    const templates = (language === 'hi' || language === 'hinglish') ? ESCALATION_DRAFT_TEMPLATES_HI : ESCALATION_DRAFT_TEMPLATES_EN;
    const selectedTemplate = templates[Math.floor(Math.random() * templates.length)];
    const suggestedReply = selectedTemplate(reviewerName, businessName, detectedIssue);

    return {
      sentiment: isCritical ? 'critical' : 'negative',
      language,
      category,
      suggestedReply,
      isEscalationRequired: true,
      escalationReason: `Low Rating (${rating}★) with grievance detected: ${detectedIssue}. Flagged for Director Approval and patient callback.`,
      urgencyLevel: isCritical ? 'CRITICAL' : rating === 2 ? 'HIGH' : 'MEDIUM',
    };
  }

  // Positive Reviews (4-5 Stars) -> Auto-generated personalized appreciation
  const templates = (language === 'hi' || language === 'hinglish') ? POSITIVE_REPLY_TEMPLATES_HI : POSITIVE_REPLY_TEMPLATES_EN;
  const selectedTemplate = templates[Math.floor(Math.random() * templates.length)];
  const suggestedReply = selectedTemplate(reviewerName, businessName);

  return {
    sentiment: 'positive',
    language,
    category,
    suggestedReply,
    isEscalationRequired: false,
    urgencyLevel: 'LOW',
  };
}
