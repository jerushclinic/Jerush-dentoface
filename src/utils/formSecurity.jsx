import React, { useState, useEffect, useRef, useCallback, useId } from 'react';
import { apiClient } from '../services/api';

const DISPOSABLE_EMAIL_DOMAINS = new Set([
  'mailinator.com',
  'guerrillamail.com',
  'guerrillamail.net',
  '10minutemail.com',
  'tempmail.com',
  'temp-mail.org',
  'yopmail.com',
  'sharklasers.com',
  'trashmail.com',
  'fakeinbox.com',
  'maildrop.cc',
  'getnada.com',
  'dispostable.com',
  'mohmal.com'
]);

const URL_OR_HTML_RE = /(https?:\/\/|ftp:\/\/|\bwww\.|<\s*(a|script|iframe|img|object)\b|\[url=|\[link=|\b(bit\.ly|tinyurl\.com|t\.co|t\.me)\/)/i;
const SPAM_PHRASE_RE = /\b(viagra|cialis|casino|baccarat|slot\s*gacor|crypto\s*(investment|profit|signal)|bitcoin\s*profit|forex\s*(trading|signal)|seo\s*(service|ranking|agency)|buy\s*backlinks?|guest\s*post\s*offer|bulk\s*sms|whatsapp\s*group\s*join|telegram\s*@|onlyfans)\b/i;

/**
 * Shared client-side anti-phishing / anti-bot form guard:
 * - Invisible CSS off-screen honeypot field (companyWebsite)
 * - Signed PHP challenge token fetched on mount + minimum human interaction delay
 * - Instant pre-check blocking phishing URLs, HTML tags, spam phrases, and disposable domains
 */
export function useFormSecurity(challengeEndpoint = '/enquiries.php?action=challenge') {
  const [honeypot, setHoneypot] = useState('');
  const [challengeToken, setChallengeToken] = useState('');
  const [recaptchaToken, setRecaptchaToken] = useState('');
  const [recaptchaResetSignal, setRecaptchaResetSignal] = useState(0);
  const mountedAtRef = useRef(Date.now());
  const fetchingRef = useRef(false);

  const fetchChallenge = useCallback(async () => {
    if (fetchingRef.current) return '';
    fetchingRef.current = true;
    try {
      const res = await apiClient.get(challengeEndpoint);
      if (res && typeof res.token === 'string' && res.token.length > 10) {
        setChallengeToken(res.token);
        return res.token;
      }
    } catch {
      // Fail quietly if offline / static preview; backend still enforces rate-limit & content firewall
    } finally {
      fetchingRef.current = false;
    }
    return '';
  }, [challengeEndpoint]);

  useEffect(() => {
    mountedAtRef.current = Date.now();
    fetchChallenge();
  }, [fetchChallenge]);

  const ensureChallengeFresh = useCallback(() => {
    if (!challengeToken) {
      fetchChallenge();
    }
  }, [challengeToken, fetchChallenge]);

  const resetRecaptcha = useCallback(() => {
    setRecaptchaToken('');
    setRecaptchaResetSignal((n) => n + 1);
  }, []);

  const validateBeforeSubmit = useCallback(
    ({
      fullName = '',
      email = '',
      message = '',
      location = '',
      allowUrlsInMessage = false,
      requireRecaptcha = true
    } = {}) => {
      // 1. Silent honeypot trip -> signal caller to pretend success cleanly without hitting server
      if (honeypot.trim() !== '') {
        return { silentBotDrop: true, error: '' };
      }

      // 2. Minimum interaction duration guard (< 1.5s is automated bot submit)
      const elapsedMs = Date.now() - mountedAtRef.current;
      if (elapsedMs < 1500) {
        return {
          silentBotDrop: false,
          error: 'Please take a moment to review your details before submitting.'
        };
      }

      // 3. Google reCAPTCHA v2 ("I'm not a robot") checkbox required
      if (requireRecaptcha && !recaptchaToken) {
        return {
          silentBotDrop: false,
          error: 'Please tick the "I\'m not a robot" verification checkbox before submitting.'
        };
      }

      // 3. Name sanity check (reject digits/URLs/emails inside name field)
      const trimmedName = String(fullName || '').trim();
      if (/\d{3,}|https?:|www\.|@/.test(trimmedName)) {
        return {
          silentBotDrop: false,
          error: 'Please enter a valid person name without links or numbers.'
        };
      }

      // 4. Disposable email domain check (when email provided)
      const trimmedEmail = String(email || '').trim().toLowerCase();
      if (trimmedEmail.includes('@')) {
        const domain = trimmedEmail.split('@').pop() || '';
        if (DISPOSABLE_EMAIL_DOMAINS.has(domain)) {
          return {
            silentBotDrop: false,
            error: 'Please provide a valid personal or business email address (disposable emails are blocked).'
          };
        }
      }

      // 5. Anti-phishing URL / HTML script injection & spam keyword firewall
      if (URL_OR_HTML_RE.test(trimmedName) || URL_OR_HTML_RE.test(String(location || ''))) {
        return {
          silentBotDrop: false,
          error: 'Links and HTML tags are not permitted in form fields.'
        };
      }

      const trimmedMsg = String(message || '').trim();
      if (!allowUrlsInMessage && URL_OR_HTML_RE.test(trimmedMsg)) {
        return {
          silentBotDrop: false,
          error: 'External links or URLs are not allowed in consultation messages for security reasons.'
        };
      }
      if (allowUrlsInMessage && /<\s*(script|iframe|a)\b|\[url=|\[link=/i.test(trimmedMsg)) {
        return {
          silentBotDrop: false,
          error: 'HTML tags and markup links are not permitted.'
        };
      }
      if (SPAM_PHRASE_RE.test(`${trimmedName} ${trimmedMsg}`)) {
        return {
          silentBotDrop: false,
          error: 'Your message triggered our spam filter. Please describe your genuine enquiry clearly.'
        };
      }

      return { silentBotDrop: false, error: '' };
    },
    [honeypot, recaptchaToken]
  );

  const getSecurityPayload = useCallback(
    () => ({
      companyWebsite: honeypot,
      _formToken: challengeToken,
      _recaptchaToken: recaptchaToken,
      _clientElapsedMs: Math.max(0, Date.now() - mountedAtRef.current)
    }),
    [honeypot, challengeToken, recaptchaToken]
  );

  const resetFormGuard = useCallback(() => {
    setHoneypot('');
    setRecaptchaToken('');
    setRecaptchaResetSignal((n) => n + 1);
    mountedAtRef.current = Date.now();
    fetchChallenge();
  }, [fetchChallenge]);

  return {
    honeypot,
    setHoneypot,
    recaptchaToken,
    setRecaptchaToken,
    recaptchaResetSignal,
    resetRecaptcha,
    ensureChallengeFresh,
    validateBeforeSubmit,
    getSecurityPayload,
    resetFormGuard
  };
}

/** Visually hidden decoy input to silently catch automated spambots */
export function HoneypotField({ value, onChange }) {
  const fieldId = useId();
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        left: '-9999px',
        top: 'auto',
        width: '1px',
        height: '1px',
        overflow: 'hidden',
        opacity: 0,
        pointerEvents: 'none'
      }}
    >
      <label htmlFor={fieldId}>Company Website (leave empty)</label>
      <input
        id={fieldId}
        type="text"
        name="companyWebsite"
        tabIndex={-1}
        autoComplete="new-password"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}
