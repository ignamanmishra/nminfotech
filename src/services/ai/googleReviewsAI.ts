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
 * Analyzes patient review text and rating to generate smart response and determine escalation
 */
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
