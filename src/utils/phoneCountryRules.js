/**
 * Shared international mobile phone rules per country dial code.
 * Used across all Jerush enquiry, booking, medical tourism, and career forms
 * to clamp digit entry strictly to the selected country's valid length and validate cleanly.
 */

export const COUNTRY_PHONE_RULES = [
  { code: '+91', country: 'India', shortLabel: 'IN +91', flag: '🇮🇳', minDigits: 10, maxDigits: 10, placeholder: '10-digit mobile number' },
  { code: '+971', country: 'UAE', shortLabel: 'AE +971', flag: '🇦🇪', minDigits: 9, maxDigits: 9, placeholder: '9-digit UAE mobile (e.g. 501234567)' },
  { code: '+1', country: 'USA / Canada', shortLabel: 'US/CA +1', flag: '🇺🇸', minDigits: 10, maxDigits: 10, placeholder: '10-digit phone number' },
  { code: '+44', country: 'UK', shortLabel: 'UK +44', flag: '🇬🇧', minDigits: 10, maxDigits: 11, placeholder: '10–11 digit UK number' },
  { code: '+966', country: 'Saudi Arabia', shortLabel: 'SA +966', flag: '🇸🇦', minDigits: 9, maxDigits: 9, placeholder: '9-digit Saudi mobile' },
  { code: '+968', country: 'Oman', shortLabel: 'OM +968', flag: '🇴🇲', minDigits: 8, maxDigits: 8, placeholder: '8-digit Oman mobile' },
  { code: '+974', country: 'Qatar', shortLabel: 'QA +974', flag: '🇶🇦', minDigits: 8, maxDigits: 8, placeholder: '8-digit Qatar mobile' },
  { code: '+965', country: 'Kuwait', shortLabel: 'KW +965', flag: '🇰🇼', minDigits: 8, maxDigits: 8, placeholder: '8-digit Kuwait mobile' },
  { code: '+973', country: 'Bahrain', shortLabel: 'BH +973', flag: '🇧🇭', minDigits: 8, maxDigits: 8, placeholder: '8-digit Bahrain mobile' },
  { code: '+65', country: 'Singapore', shortLabel: 'SG +65', flag: '🇸🇬', minDigits: 8, maxDigits: 8, placeholder: '8-digit Singapore mobile' },
  { code: '+60', country: 'Malaysia', shortLabel: 'MY +60', flag: '🇲🇾', minDigits: 9, maxDigits: 10, placeholder: '9–10 digit Malaysia mobile' },
  { code: '+61', country: 'Australia', shortLabel: 'AU +61', flag: '🇦🇺', minDigits: 9, maxDigits: 9, placeholder: '9-digit Australia mobile' },
  { code: '+94', country: 'Sri Lanka', shortLabel: 'LK +94', flag: '🇱🇰', minDigits: 9, maxDigits: 9, placeholder: '9-digit Sri Lanka mobile' },
  { code: '+960', country: 'Maldives', shortLabel: 'MV +960', flag: '🇲🇻', minDigits: 7, maxDigits: 7, placeholder: '7-digit Maldives mobile' },
  { code: '+49', country: 'Germany', shortLabel: 'DE +49', flag: '🇩🇪', minDigits: 10, maxDigits: 11, placeholder: '10–11 digit Germany number' },
  { code: '+33', country: 'France', shortLabel: 'FR +33', flag: '🇫🇷', minDigits: 9, maxDigits: 9, placeholder: '9-digit France number' },
  { code: '+81', country: 'Japan', shortLabel: 'JP +81', flag: '🇯🇵', minDigits: 10, maxDigits: 10, placeholder: '10-digit Japan number' },
  { code: '+82', country: 'South Korea', shortLabel: 'KR +82', flag: '🇰🇷', minDigits: 9, maxDigits: 10, placeholder: '9–10 digit Korea number' },
  { code: '+86', country: 'China', shortLabel: 'CN +86', flag: '🇨🇳', minDigits: 11, maxDigits: 11, placeholder: '11-digit China mobile' },
  { code: '+39', country: 'Italy', shortLabel: 'IT +39', flag: '🇮🇹', minDigits: 9, maxDigits: 10, placeholder: '9–10 digit Italy mobile' },
  { code: '+34', country: 'Spain', shortLabel: 'ES +34', flag: '🇪🇸', minDigits: 9, maxDigits: 9, placeholder: '9-digit Spain number' },
  { code: '+7', country: 'Russia', shortLabel: 'RU +7', flag: '🇷🇺', minDigits: 10, maxDigits: 10, placeholder: '10-digit Russia number' },
  { code: '+27', country: 'South Africa', shortLabel: 'ZA +27', flag: '🇿🇦', minDigits: 9, maxDigits: 9, placeholder: '9-digit South Africa mobile' },
  { code: '+55', country: 'Brazil', shortLabel: 'BR +55', flag: '🇧🇷', minDigits: 10, maxDigits: 11, placeholder: '10–11 digit Brazil mobile' },
  { code: '+52', country: 'Mexico', shortLabel: 'MX +52', flag: '🇲🇽', minDigits: 10, maxDigits: 10, placeholder: '10-digit Mexico number' },
  { code: '+64', country: 'New Zealand', shortLabel: 'NZ +64', flag: '🇳🇿', minDigits: 8, maxDigits: 10, placeholder: '8–10 digit NZ number' },
  { code: '+90', country: 'Turkey', shortLabel: 'TR +90', flag: '🇹🇷', minDigits: 10, maxDigits: 10, placeholder: '10-digit Turkey number' },
  { code: '+92', country: 'Pakistan', shortLabel: 'PK +92', flag: '🇵🇰', minDigits: 10, maxDigits: 10, placeholder: '10-digit Pakistan number' },
  { code: '+880', country: 'Bangladesh', shortLabel: 'BD +880', flag: '🇧🇩', minDigits: 10, maxDigits: 10, placeholder: '10-digit Bangladesh number' },
  { code: '+977', country: 'Nepal', shortLabel: 'NP +977', flag: '🇳🇵', minDigits: 10, maxDigits: 10, placeholder: '10-digit Nepal mobile' }
];

const FALLBACK_RULE = {
  code: '',
  country: 'International',
  shortLabel: '',
  flag: '🌐',
  minDigits: 7,
  maxDigits: 15,
  placeholder: 'Enter mobile number'
};

export function getPhoneRuleByDialCode(dialCode = '+91') {
  const normalized = String(dialCode || '').trim();
  return COUNTRY_PHONE_RULES.find((r) => r.code === normalized) || FALLBACK_RULE;
}

/**
 * Strip non-digits and clamp strictly to the selected country's maxDigits.
 */
export function sanitizePhoneForCountry(rawValue, dialCode = '+91') {
  const rule = getPhoneRuleByDialCode(dialCode);
  return String(rawValue || '')
    .replace(/\D/g, '')
    .slice(0, rule.maxDigits);
}

/**
 * Validate digit length against the selected country's minDigits..maxDigits rule.
 * Returns empty string if valid, or a clear user-facing error message if invalid.
 */
export function validatePhoneForCountry(rawValue, dialCode = '+91') {
  const digits = String(rawValue || '').replace(/\D/g, '');
  const rule = getPhoneRuleByDialCode(dialCode);

  if (!digits) {
    return 'Please enter your WhatsApp / mobile number.';
  }

  if (digits.length < rule.minDigits || digits.length > rule.maxDigits) {
    const lengthLabel =
      rule.minDigits === rule.maxDigits
        ? `${rule.minDigits}-digit`
        : `${rule.minDigits}–${rule.maxDigits} digit`;
    return `Please enter a valid ${lengthLabel} mobile number for ${rule.country} (${dialCode}).`;
  }

  return '';
}
