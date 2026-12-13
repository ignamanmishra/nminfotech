/** First Indian mobile number written in a review, as 10 digits, or null. */
export function findMobile(text: string | null | undefined): string | null {
  for (const match of String(text || '').match(/\+?\d(?:[\s\-.()]{0,2}\d){9,12}/g) || []) {
    let digits = match.replace(/\D/g, '');
    if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
    else if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
    if (/^[6-9]\d{9}$/.test(digits)) return digits;
  }
  return null;
}
