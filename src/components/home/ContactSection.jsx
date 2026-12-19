import React, { useState, useRef, useEffect } from 'react';
import {
  Phone,
  Mail,
  MapPin,
  Clock,
  User,
  Send,
  ShieldCheck,
  CheckCircle2,
  MessageCircle,
  RotateCcw,
  Loader2
} from 'lucide-react';
import { enquiryService } from '../../services/enquiryService';
import { useFormSecurity, HoneypotField } from '../../utils/formSecurity';
import RecaptchaWidget from '../common/RecaptchaWidget';
import {
  COUNTRY_PHONE_RULES,
  getPhoneRuleByDialCode,
  sanitizePhoneForCountry,
  validatePhoneForCountry
} from '../../utils/phoneCountryRules';

export default function ContactSection() {
  const [formData, setFormData] = useState({
    fullName: '',
    countryCode: '+91',
    phoneNumber: '',
    emailAddress: '',
    location: '',
    yourMessage: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [submittedSnapshot, setSubmittedSnapshot] = useState(null);
  const [showToast, setShowToast] = useState(false);
  const toastTimerRef = useRef(null);
  const {
    honeypot,
    setHoneypot,
    setRecaptchaToken,
    recaptchaResetSignal,
    resetRecaptcha,
    ensureChallengeFresh,
    validateBeforeSubmit,
    getSecurityPayload,
    resetFormGuard
  } = useFormSecurity('/enquiries.php?action=challenge');

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    };
  }, []);

  const activePhoneRule = getPhoneRuleByDialCode(formData.countryCode);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (submitError) setSubmitError('');
    setFormData((prev) => {
      if (name === 'countryCode') {
        return {
          ...prev,
          countryCode: value,
          phoneNumber: sanitizePhoneForCountry(prev.phoneNumber, value)
        };
      }
      if (name === 'phoneNumber') {
        return {
          ...prev,
          phoneNumber: sanitizePhoneForCountry(value, prev.countryCode)
        };
      }
      return {
        ...prev,
        [name]: value
      };
    });
  };

  const buildWhatsAppUrl = (record) => {
    const data = record || formData;
    const lines = [
      'Hello Jerush Care Desk,',
      data.fullName ? `Name: ${data.fullName.trim()}` : null,
      data.phoneNumber ? `Phone: ${data.countryCode} ${data.phoneNumber.trim()}` : null,
      data.emailAddress ? `Email: ${data.emailAddress.trim()}` : null,
      data.location ? `Location: ${data.location.trim()}` : null,
      data.yourMessage ? `Message: ${data.yourMessage.trim()}` : 'I would like to book a consultation.'
    ].filter(Boolean);
    return `https://wa.me/919489160055?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (formData.fullName.trim().length < 2) {
      setSubmitError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.emailAddress.trim())) {
      setSubmitError('Please enter a valid email address.');
      return;
    }
    const phoneErr = validatePhoneForCountry(formData.phoneNumber, formData.countryCode);
    if (phoneErr) {
      setSubmitError(phoneErr);
      return;
    }
    if (formData.location.trim().length < 2) {
      setSubmitError('Please enter your city or country.');
      return;
    }
    if (formData.yourMessage.trim().length < 4) {
      setSubmitError('Please tell us briefly how we can help you.');
      return;
    }

    const guard = validateBeforeSubmit({
      fullName: formData.fullName,
      email: formData.emailAddress,
      location: formData.location,
      message: formData.yourMessage
    });
    if (guard.silentBotDrop) {
      setSubmittedSnapshot({
        ...formData,
        submittedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
      return;
    }
    if (guard.error) {
      setSubmitError(guard.error);
      return;
    }

    setSubmitError('');
    setIsSubmitting(true);

    const snapshot = {
      ...formData,
      submittedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    try {
      await enquiryService.submitEnquiry({
        formType: 'home-contact',
        sourcePage: '/',
        fullName: formData.fullName.trim(),
        email: formData.emailAddress.trim(),
        countryCode: formData.countryCode,
        phone: formData.phoneNumber.trim(),
        location: formData.location.trim(),
        message: formData.yourMessage.trim(),
        ...getSecurityPayload()
      });

      setSubmittedSnapshot(snapshot);
      setShowToast(true);
      resetFormGuard();
      setFormData({
        fullName: '',
        countryCode: '+91',
        phoneNumber: '',
        emailAddress: '',
        location: '',
        yourMessage: ''
      });

      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => {
        setShowToast(false);
      }, 4500);
    } catch (err) {
      resetRecaptcha();
      setSubmitError(
        err?.message || 'Unable to send your message right now. Please try again or reach us via WhatsApp.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section
      id="contact-section"
      className="w-full py-10 sm:py-16 lg:py-20 bg-gradient-to-b from-slate-100 via-[#EEF4FA] to-slate-100 font-body relative overflow-hidden text-left"
    >
      {/* Subtle atmospheric lighting accents */}
      <div
        className="absolute -top-24 left-1/4 w-[480px] h-[480px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(30,151,212,0.08) 0%, transparent 70%)' }}
      />
      <div
        className="absolute -bottom-24 right-1/4 w-[480px] h-[480px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(40,83,164,0.08) 0%, transparent 70%)' }}
      />

      <div className="max-w-6xl mx-auto px-3 sm:px-6 relative z-10">
        {/* Section heading above the card */}
        <div className="text-center mb-7 sm:mb-10">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-brandBlue/15 shadow-xs mb-3.5">
            <span className="w-2 h-2 rounded-full bg-brandSky relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brandSky opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-brandSky"></span>
            </span>
            <span className="text-[10.5px] font-bold text-brandBlue uppercase tracking-widest font-headline">
              Connect with Us
            </span>
          </div>
          <h2
            style={{ lineHeight: 1.4 }}
            className="font-headline font-extrabold text-3xl sm:text-4xl lg:text-[42px] text-slate-900 leading-[1.4] tracking-tight"
          >
            Let&apos;s Get{' '}
            <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
              Started
            </span>
          </h2>
          <p className="text-slate-600 text-sm sm:text-[15px] mt-2.5 max-w-xl mx-auto leading-relaxed">
            Tell us about your dental, skin, hair, or body needs — our patient care coordinator will reach out within 24 hours.
          </p>
        </div>

        {/* Main split card */}
        <div className="rounded-[28px] overflow-hidden shadow-[0_28px_70px_-15px_rgba(15,23,42,0.16)] border border-slate-200/80 bg-white flex flex-col lg:flex-row">
          {/* LEFT — Deep Navy Brand Info Panel */}
          <div className="lg:w-[360px] shrink-0 p-6 sm:p-8 flex flex-col justify-between gap-7 text-white bg-gradient-to-br from-[#071324] via-[#0E2752] to-[#071324] relative overflow-hidden">
            <div
              className="absolute -top-20 -right-20 w-56 h-56 rounded-full pointer-events-none"
              style={{ background: 'radial-gradient(circle, rgba(56,189,248,0.22) 0%, transparent 70%)' }}
            />
            <div
              className="absolute -bottom-24 -left-20 w-56 h-56 rounded-full pointer-events-none"
              style={{ background: 'radial-gradient(circle, rgba(40,83,164,0.35) 0%, transparent 70%)' }}
            />

            <div className="relative z-10 space-y-6">
              <div>
                <span className="text-[10.5px] font-headline font-bold uppercase tracking-[0.16em] text-sky-300 block mb-1">
                  24/7 Care Helplines
                </span>
                <h3 className="font-headline font-black text-2xl text-white">Contact Us</h3>
                <div className="w-12 h-1 bg-gradient-to-r from-brandSky to-sky-300 rounded-full mt-2.5" />
              </div>

              {/* Phone numbers */}
              <div className="space-y-2.5">
                {[
                  { phone: '+91 94891 60055', href: 'tel:+919489160055', label: 'Thuckalay HQ' },
                  { phone: '+91 94891 60011', href: 'tel:+919489160011', label: 'Trichy' },
                  { phone: '+91 97510 10107', href: 'tel:+919751010107', label: 'Chennai' }
                ].map((item) => (
                  <a
                    key={item.phone}
                    href={item.href}
                    className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 transition-colors group"
                  >
                    <span className="flex items-center gap-3 min-w-0">
                      <span className="w-8 h-8 rounded-lg bg-brandSky/20 text-sky-300 flex items-center justify-center shrink-0 group-hover:bg-brandSky group-hover:text-white transition-colors">
                        <Phone className="w-4 h-4" />
                      </span>
                      <span className="text-sm font-semibold text-white group-hover:text-sky-200 transition-colors whitespace-nowrap">
                        {item.phone}
                      </span>
                    </span>
                    <span className="text-[10px] font-headline font-bold uppercase tracking-wider text-slate-300 shrink-0">
                      {item.label}
                    </span>
                  </a>
                ))}
              </div>

              {/* Email (single crisp line — never wraps mid-domain) */}
              <a
                href="mailto:enquiry@jerushdentoface.com"
                className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 transition-colors group"
              >
                <span className="w-8 h-8 rounded-lg bg-brandSky/20 text-sky-300 flex items-center justify-center shrink-0 group-hover:bg-brandSky group-hover:text-white transition-colors">
                  <Mail className="w-4 h-4" />
                </span>
                <span className="text-[13px] font-semibold text-white group-hover:text-sky-200 transition-colors whitespace-nowrap">
                  enquiry@jerushdentoface.com
                </span>
              </a>

              {/* Locations */}
              <div className="pt-1">
                <p className="text-[10.5px] font-headline font-bold text-slate-300 uppercase tracking-[0.14em] mb-2.5 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-sky-300" />
                  <span>Centres of Excellence</span>
                </p>
                <div className="flex gap-2 flex-wrap">
                  {['Thuckalay', 'Trichy', 'Chennai', 'Dubai'].map((loc) => (
                    <span
                      key={loc}
                      className="text-xs font-semibold text-slate-100 bg-white/[0.08] border border-white/15 px-2.5 py-1 rounded-lg"
                    >
                      {loc}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Business hours at bottom */}
            <div className="relative z-10 rounded-2xl bg-white/[0.07] border border-white/10 p-4">
              <p className="text-[10px] font-headline font-bold text-slate-300 uppercase tracking-[0.14em] mb-2.5 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-sky-300" />
                <span>Clinic Hours</span>
              </p>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-200">
                  <span>Monday – Saturday</span>
                  <span className="font-bold text-white">9 AM – 11 PM</span>
                </div>
                <div className="flex justify-between text-slate-200">
                  <span>Sunday</span>
                  <span className="font-bold text-sky-300">9 AM – 8 PM</span>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT — Enhanced White Consultation Form Card */}
          <div className="flex-1 bg-white p-4 sm:p-8 lg:p-10 flex flex-col justify-center">
            {submittedSnapshot ? (
              <div className="rounded-2xl bg-gradient-to-br from-emerald-50/80 via-white to-sky-50/70 border border-emerald-200/90 p-6 sm:p-8 text-center space-y-5 my-auto">
                <div className="w-14 h-14 rounded-2xl bg-emerald-100 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto shadow-xs">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <div className="space-y-1.5">
                  <h3 className="font-headline font-extrabold text-xl sm:text-2xl text-slate-900">
                    Enquiry Sent Successfully!
                  </h3>
                  <p className="text-slate-600 text-xs sm:text-sm max-w-md mx-auto leading-relaxed">
                    Thank you, <strong className="text-slate-900">{submittedSnapshot.fullName}</strong>. Your message has been sent to <strong className="text-brandBlue">enquiry@jerushdentoface.com</strong> at {submittedSnapshot.submittedAt}.
                  </p>
                </div>

                <div className="rounded-2xl bg-white border border-slate-200/80 p-4 text-left text-xs sm:text-sm space-y-2 max-w-md mx-auto shadow-xs">
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500 font-medium">Phone</span>
                    <span className="text-slate-900 font-bold text-right">
                      {submittedSnapshot.countryCode} {submittedSnapshot.phoneNumber}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500 font-medium">Email</span>
                    <span className="text-slate-900 font-semibold text-right truncate">
                      {submittedSnapshot.emailAddress}
                    </span>
                  </div>
                  <div className="flex justify-between gap-4">
                    <span className="text-slate-500 font-medium">Location</span>
                    <span className="text-slate-900 font-semibold text-right">
                      {submittedSnapshot.location}
                    </span>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                  <a
                    href={buildWhatsAppUrl(submittedSnapshot)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-headline font-bold text-xs uppercase tracking-wider shadow-md transition-all"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Confirm on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedSnapshot(null);
                      resetFormGuard();
                    }}
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-headline font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Send Another</span>
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="mb-6 pb-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="text-[10.5px] font-headline font-bold uppercase tracking-[0.14em] text-brandBlue block mb-1">
                      Direct Patient Desk
                    </span>
                    <h3 className="font-headline font-extrabold text-xl sm:text-2xl text-slate-900">
                      Send Us a Consultation Request
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-slate-500 bg-slate-50 border border-slate-200/80 px-3 py-1 rounded-full self-start sm:self-center">
                    <ShieldCheck className="w-3.5 h-3.5 text-brandBlue" />
                    <span>100% Confidential</span>
                  </span>
                </div>

                <form
                  className="space-y-4 sm:space-y-5 relative"
                  onSubmit={handleFormSubmit}
                  onFocus={ensureChallengeFresh}
                  noValidate
                >
                  <HoneypotField value={honeypot} onChange={setHoneypot} />
                  {/* Row 1: Name + Email */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="fullName" className="block text-[11px] font-headline font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                        Your Name <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          id="fullName"
                          name="fullName"
                          className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-slate-50/80 focus:bg-white border border-slate-200/90 focus:border-brandSky focus:outline-none focus:ring-4 focus:ring-brandSky/10 text-sm text-slate-900 placeholder:text-slate-400 transition-all"
                          placeholder="Enter your full name"
                          value={formData.fullName}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="emailAddress" className="block text-[11px] font-headline font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                        Email Address <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="email"
                          id="emailAddress"
                          name="emailAddress"
                          className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-slate-50/80 focus:bg-white border border-slate-200/90 focus:border-brandSky focus:outline-none focus:ring-4 focus:ring-brandSky/10 text-sm text-slate-900 placeholder:text-slate-400 transition-all"
                          placeholder="you@example.com"
                          value={formData.emailAddress}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Row 2: Country-Controlled Phone + Location */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <label htmlFor="phoneNumber" className="block text-[11px] font-headline font-bold uppercase tracking-wider text-slate-600">
                          WhatsApp / Phone <span className="text-rose-500">*</span>
                        </label>
                        <span className="text-[10px] font-bold text-slate-400">
                          {activePhoneRule.minDigits === activePhoneRule.maxDigits
                            ? `${activePhoneRule.maxDigits} digits`
                            : `${activePhoneRule.minDigits}–${activePhoneRule.maxDigits} digits`}
                        </span>
                      </div>
                      <div className="flex gap-2">
                        <select
                          id="countryCode"
                          name="countryCode"
                          aria-label="Country Dial Code"
                          className="w-[100px] shrink-0 px-2 py-3 rounded-xl bg-slate-50/80 focus:bg-white border border-slate-200/90 focus:border-brandSky focus:outline-none focus:ring-4 focus:ring-brandSky/10 text-xs font-bold text-slate-800 transition-all cursor-pointer"
                          value={formData.countryCode}
                          onChange={handleInputChange}
                        >
                          {COUNTRY_PHONE_RULES.map((c) => (
                            <option key={`${c.code}-${c.country}`} value={c.code} className="text-slate-800">
                              {c.flag} {c.code}
                            </option>
                          ))}
                        </select>
                        <input
                          type="tel"
                          inputMode="numeric"
                          id="phoneNumber"
                          name="phoneNumber"
                          maxLength={activePhoneRule.maxDigits}
                          className="flex-1 min-w-0 px-3.5 py-3 rounded-xl bg-slate-50/80 focus:bg-white border border-slate-200/90 focus:border-brandSky focus:outline-none focus:ring-4 focus:ring-brandSky/10 text-sm text-slate-900 placeholder:text-slate-400 transition-all"
                          placeholder={activePhoneRule.placeholder}
                          value={formData.phoneNumber}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="location" className="block text-[11px] font-headline font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                        City / Location <span className="text-rose-500">*</span>
                      </label>
                      <div className="relative">
                        <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          id="location"
                          name="location"
                          className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-slate-50/80 focus:bg-white border border-slate-200/90 focus:border-brandSky focus:outline-none focus:ring-4 focus:ring-brandSky/10 text-sm text-slate-900 placeholder:text-slate-400 transition-all"
                          placeholder="e.g. Chennai, Nagercoil, Dubai"
                          value={formData.location}
                          onChange={handleInputChange}
                          required
                        />
                      </div>
                    </div>
                  </div>

                  {/* Row 3: Message */}
                  <div>
                    <label htmlFor="yourMessage" className="block text-[11px] font-headline font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                      How Can We Help You? <span className="text-rose-500">*</span>
                    </label>
                    <textarea
                      id="yourMessage"
                      name="yourMessage"
                      rows={3}
                      className="w-full px-3.5 py-3 rounded-xl bg-slate-50/80 focus:bg-white border border-slate-200/90 focus:border-brandSky focus:outline-none focus:ring-4 focus:ring-brandSky/10 text-sm text-slate-900 placeholder:text-slate-400 min-h-[88px] resize-y transition-all"
                      placeholder="Describe your dental, clear aligner, skin, hair, or body concern..."
                      value={formData.yourMessage}
                      onChange={handleInputChange}
                      required
                    />
                  </div>

                  {/* Google reCAPTCHA v2 ("I'm not a robot") */}
                  <div className="pt-0.5">
                    <RecaptchaWidget
                      theme="light"
                      resetSignal={recaptchaResetSignal}
                      onVerify={(token) => {
                        setRecaptchaToken(token);
                        if (submitError) setSubmitError('');
                      }}
                      onExpire={() => setRecaptchaToken('')}
                      onError={() => setRecaptchaToken('')}
                    />
                  </div>

                  {submitError && (
                    <div
                      role="alert"
                      className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700"
                    >
                      {submitError}
                    </div>
                  )}

                  {/* Submit & Direct WhatsApp Row */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex-1 inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-brandBlue via-[#187AC2] to-brandSky hover:opacity-95 text-white font-headline font-bold text-xs sm:text-[13px] uppercase tracking-wider shadow-lg shadow-brandBlue/20 active:scale-[0.98] transition-all duration-200 disabled:opacity-60 cursor-pointer"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Sending Request...</span>
                        </>
                      ) : (
                        <>
                          <Send className="w-4 h-4" />
                          <span>Submit Enquiry</span>
                        </>
                      )}
                    </button>

                    <a
                      href={buildWhatsAppUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-full bg-white hover:bg-emerald-50 border border-slate-300 hover:border-emerald-300 text-slate-800 hover:text-emerald-800 font-headline font-bold text-xs uppercase tracking-wider transition-all"
                    >
                      <MessageCircle className="w-4 h-4 text-emerald-600" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </form>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Success Toast */}
      <div
        className={`fixed bottom-6 right-6 z-50 bg-white border border-emerald-100 shadow-[0_20px_50px_rgba(16,185,129,0.14)] rounded-2xl p-4 flex items-center gap-3 max-w-md border-l-4 border-l-emerald-500 transition-all duration-500 transform ${
          showToast ? 'translate-y-0 opacity-100' : 'translate-y-12 opacity-0 pointer-events-none'
        }`}
      >
        <span className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600 font-bold shrink-0">
          ✓
        </span>
        <div>
          <h5 className="font-headline font-bold text-xs text-slate-800">Enquiry Sent!</h5>
          <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed font-medium">
            Delivered to enquiry@jerushdentoface.com. Our team will contact you shortly.
          </p>
        </div>
      </div>
    </section>
  );
}
