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

/** Details the business entered in its profile settings; only these may be named in a reply. */
export interface ReplyFacts {
  services?: string[];
  keywords?: string[];
  serviceAreas?: string[];
  phone?: string;
}

const TITLES = /^(dr|mr|mrs|ms|miss|prof|shri|smt)\.?$/i;

/** "dr mridula" stays "Dr Mridula" instead of just "Dr". */
function greetingName(reviewerName: string): string {
  const words = (reviewerName || '').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'there';
  return words
    .slice(0, TITLES.test(words[0]) ? 2 : 1)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

/** Placeholders older settings were saved with; they are not real services or places. */
const FILLERS = new Set(['local city', 'primary service', 'customer care', 'quality service']);

const joinList = (items: string[]) =>
  items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} and ${items[items.length - 1]}`;

/**
 * Builds a full public reply. It never states the star rating, never confirms anyone was a patient
 * and names only the services, keywords and areas the business entered itself.
 */
export function generateHumanLikeReviewReply(params: {
  reviewId: string;
  reviewerName: string;
  rating: number;
  comment: string;
  locationName: string;
  facts?: ReplyFacts;
  length?: 'Short' | 'Medium' | 'Long' | string;
  variationSeed?: number;
}): string {
  const { reviewId, reviewerName, rating, comment, locationName, facts = {}, length = 'Medium', variationSeed = 0 } = params;

  const name = greetingName(reviewerName);
  const business = (locationName || 'our team').split('|')[0].trim();
  const text = (comment || '').trim() === '(No written comment)' ? '' : (comment || '').trim();

  let hash = variationSeed * 31;
  for (const ch of `${reviewId}-${reviewerName}`) hash = (hash * 33 + ch.charCodeAt(0)) >>> 0;
  const pick = (options: string[], offset = 0) => options[(hash + offset) % options.length];

  // The business name is already in the reply, so it is not repeated as a "service".
  const real = (list: string[] = []) =>
    list.map((v) => v.trim()).filter((v) => v && !FILLERS.has(v.toLowerCase()) && !locationName.toLowerCase().includes(v.toLowerCase()));
  const offers = [...new Set(real([...(facts.services ?? []), ...(facts.keywords ?? [])]))].slice(0, 3);
  const area = real(facts.serviceAreas)[0];
  const phone = facts.phone?.trim();

  const hindi = /[\u0900-\u097F]/.test(text);
  const hinglish = !hindi && /\b(accha|achha|badhiya|mast|bura|kharab|bahut|dhanyawad|shukriya|bhi|tha|thi|hai|kare|gaya)\b/i.test(text);

  if (rating <= 3) {
    // No services or keywords here: a complaint is not a place for promotion.
    if (hindi) {
      return `नमस्ते ${name}, आपको हुई असुविधा के लिए हमें बहुत खेद है। ${business} में हम हर व्यक्ति को अच्छा और सम्मानजनक अनुभव देना चाहते हैं और आपकी बात को गंभीरता से ले रहे हैं। कृपया ${phone ? `हमें ${phone} पर कॉल करें` : 'हमसे सीधे संपर्क करें'}, ताकि हमारी टीम पूरी बात समझकर समाधान कर सके। आपके सुझाव से हमें बेहतर बनने में मदद मिलती है। धन्यवाद, टीम ${business}`;
    }
    if (hinglish) {
      return `Namaste ${name}, aapko jo pareshani hui uske liye hum dil se maafi chahte hain. ${business} me hum har kisi ko accha aur samman wala anubhav dena chahte hain, aur aapki baat ko gambhirta se le rahe hain. Kripya ${phone ? `humein ${phone} par call karein` : 'humse seedha sampark karein'}, taaki hamari team poori baat samajh kar samadhan kar sake. Aapke feedback se humein behtar banne me madad milti hai. Dhanyawad, Team ${business}`;
    }
    const concern = /(wait|delay|late|slow|queue)/i.test(text)
      ? 'the waiting time you described'
      : /(staff|rude|behaviou?r|attitude|reception)/i.test(text)
        ? 'the way you felt treated by our team'
        : /(bill|price|cost|money|charge|expensive|tpa)/i.test(text)
          ? 'the billing concern you raised'
          : /(clean|hygiene|dirty|washroom)/i.test(text)
            ? 'the cleanliness concern you raised'
            : 'your experience not being what you expected';
    return `Dear ${name}, we are truly sorry to hear about ${concern}. This is not the experience we want anyone to have at ${business}, and we are taking your feedback seriously. Please ${phone ? `call us on ${phone}` : 'contact us directly'} so that our team can understand exactly what happened and work to set it right. Your feedback helps us improve our service for everyone. Thank you, Team ${business}`;
  }

  const service = offers.length ? joinList(offers) : '';
  if (hindi) {
    return `नमस्ते ${name}, आपके अच्छे शब्दों और भरोसे के लिए दिल से धन्यवाद! यह जानकर बहुत खुशी हुई कि ${business} में आपका अनुभव अच्छा रहा। हमारी पूरी टीम ${service ? `${service} में ` : ''}${area ? `${area} के लोगों को ` : ''}साफ़-सुथरा माहौल, विनम्र व्यवहार और भरोसेमंद सेवा देने के लिए हमेशा प्रयास करती है। आपकी प्रतिक्रिया हमारा उत्साह बढ़ाती है। हम आपका फिर से स्वागत करने के लिए उत्सुक हैं। शुभकामनाओं सहित, टीम ${business}`;
  }
  if (hinglish) {
    return `Namaste ${name}, aapke pyaare shabdon aur bharose ke liye dil se shukriya! Ye jaan kar bahut khushi hui ki ${business} me aapka anubhav accha raha. Hamari poori team ${service ? `${service} me ` : ''}${area ? `${area} ke logon ko ` : ''}saaf mahaul, vinamra vyavhaar aur bharosemand seva dene ki koshish karti hai. Aapka feedback humara utsaah badhata hai. Aapka phir se swagat karne ka intezaar rahega. Warm regards, Team ${business}`;
  }

  const opening = pick([
    `Dear ${name}, thank you so much for your kind words and for taking the time to share your experience with ${business}.`,
    `Hello ${name}, thank you for your wonderful feedback about ${business}. It truly means a lot to all of us.`,
    `Dear ${name}, we are grateful for your appreciation and for the trust you have placed in ${business}.`,
  ]);
  const middle = /(staff|team|doctor|nurse|reception|helpful|polite|friendly|kind)/i.test(text)
    ? 'We will happily pass your appreciation on to our team, who work hard to make every visitor feel welcome, heard and well guided.'
    : /(clean|hygiene|ambience|atmosphere|environment|neat)/i.test(text)
      ? 'We take real care to keep our premises clean, calm and comfortable, so it is lovely to know that it shows.'
      : pick([
          'It is wonderful to know that you were happy with your visit, and messages like yours encourage our whole team.',
          'We are delighted that your experience was a pleasant one, and your encouragement motivates everyone here.',
        ], 3);
  const about = service
    ? `At ${business}, we are committed to offering dependable ${service}${area ? ` to people in ${area}` : ''}, with personal attention, clear guidance and a comfortable environment.`
    : `At ${business}, we are committed to giving every visitor${area ? ` in ${area}` : ''} personal attention, clear guidance and dependable service in a comfortable environment.`;
  const closing = pick([
    'We look forward to welcoming you again. Warm regards,',
    'Please visit us again whenever you need us. Best wishes,',
  ], 7);

  return length === 'Short' ? `${opening} ${middle}` : `${opening} ${middle} ${about} ${closing} Team ${business}`;
}
export function analyzeReviewAndGenerateReply(params: {
  reviewerName: string;
  rating: number;
  text: string;
  businessName: string;
  facts?: ReplyFacts;
}): AIReviewAnalysis {
  const { reviewerName, rating, text, businessName, facts } = params;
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
  const positiveOnlyPattern = /\b(good|nice|great|best|ok|okay|fine|super|awesome|excellent)\b/i;
  const negativePattern = /\b(bad|worst|poor|pathetic|rude|fraud|loot|delay|wait|dirty|problem|issue|not good|unhappy|slow|horrible|terrible|waste|negligence)\b/i;
  const isStarTextMismatch =
    rating <= 2 &&
    Boolean(text.trim()) &&
    positiveOnlyPattern.test(lowerText) &&
    !negativePattern.test(lowerText);

  const isNegative = rating <= 3 || lowerText.includes('worst') || lowerText.includes('loot') || lowerText.includes('fraud') || lowerText.includes('pathetic') || lowerText.includes('negligence');

  const suggestedReply = generateHumanLikeReviewReply({
    reviewId: `${reviewerName}-${rating}-${text.slice(0, 16)}`,
    reviewerName,
    rating,
    comment: text,
    locationName: businessName,
    facts,
    length: 'Medium',
  });

  if (isNegative) {
    const isCritical = rating === 1 || lowerText.includes('negligence') || lowerText.includes('loot') || lowerText.includes('fraud');

    return {
      sentiment: isCritical ? 'critical' : 'negative',
      language,
      category,
      suggestedReply,
      isEscalationRequired: true,
      escalationReason: isStarTextMismatch
        ? `Star-Text Mismatch (${rating}★ rating with "${text.trim()}"): Possible accidental 1★/2★ or unspoken issue. Flagged for callback & verification.`
        : `Low Rating (${rating}★) with complaint detected: ${detectedIssue}. Flagged for Management Escalation & customer callback.`,
      urgencyLevel: isCritical ? 'CRITICAL' : rating === 2 ? 'HIGH' : 'MEDIUM',
    };
  }

  return {
    sentiment: 'positive',
    language,
    category,
    suggestedReply,
    isEscalationRequired: false,
    urgencyLevel: 'LOW',
  };
}
