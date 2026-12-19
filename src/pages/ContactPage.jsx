import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import {
  Phone,
  MapPin,
  Calendar,
  Clock,
  Send,
  Check,
  CheckCircle2,
  Copy,
  MessageCircle,
  ShieldCheck,
  Navigation,
  User,
  Stethoscope,
  Loader2,
  RotateCcw
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import FaqSection from '../components/common/FaqSection';
import { enquiryService } from '../services/enquiryService';
import { useFormSecurity, HoneypotField } from '../utils/formSecurity';
import RecaptchaWidget from '../components/common/RecaptchaWidget';
import {
  COUNTRY_PHONE_RULES,
  getPhoneRuleByDialCode,
  sanitizePhoneForCountry,
  validatePhoneForCountry
} from '../utils/phoneCountryRules';

const SMOOTH_EASE = [0.22, 1, 0.36, 1];

const REGIONAL_CENTRES = [
  {
    id: 'thuckalay',
    shortLabel: 'Thuckalay HQ',
    name: 'Thuckalay Centre (HQ)',
    type: 'Main Headquarters',
    hospitalTitle: 'Jerush Dentofacial & Cosmetic Laser Centre',
    city: 'Kanyakumari, Tamil Nadu',
    address: 'Near Bus Stand, Brammapuram South, Thuckalay, Tamil Nadu – 629175',
    shortAddress: 'Near Bus Stand, Brammapuram South, Thuckalay – 629175',
    primaryPhone: '+91 94891 60055',
    primaryPhoneHref: 'tel:+919489160055',
    phones: [
      { label: '+91 94891 60055', href: 'tel:+919489160055', tag: 'Dental Helpline' },
      { label: '+91 94891 60000', href: 'tel:+919489160000', tag: 'Cosmetic Helpline' },
      { label: '+91 94891 50011', href: 'tel:+919489150011', tag: 'Jerush Care Line' }
    ],
    whatsappNumber: '919489160055',
    highlights: 'Multi-speciality Dental, 3D CBCT, Cosmetic Laser, Hair Transplant & Body Contouring',
    hoursWeekday: '9:00 AM – 11:00 PM',
    hoursSunday: '9:00 AM – 8:00 PM',
    mapEmbedUrl:
      'https://maps.google.com/maps?q=Jerush+Dentofacial+Cosmetic+Laser+Centre,+Thuckalay&t=&z=14&ie=UTF8&iwloc=&output=embed',
    directionsUrl:
      'https://maps.google.com/maps?q=Jerush+Dentofacial+Cosmetic+Laser+Centre,+Thuckalay'
  },
  {
    id: 'trichy',
    shortLabel: 'Trichy',
    name: 'Trichy Regional Centre',
    type: 'Regional Care Centre',
    hospitalTitle: 'Jerush Dentofacial & Cosmetic Laser Centre',
    city: 'Tennur, Tamil Nadu',
    address: 'No. 72, Second Floor, Pattabiraman Pillai Road, Tennur, Trichy, Tamil Nadu – 620017',
    shortAddress: 'No. 72, 2nd Floor, Pattabiraman Pillai Rd, Tennur – 620017',
    primaryPhone: '+91 94891 60011',
    primaryPhoneHref: 'tel:+919489160011',
    phones: [
      { label: '+91 94891 60011', href: 'tel:+919489160011', tag: 'Dental & Cosmetic Helpline' }
    ],
    whatsappNumber: '919489160011',
    highlights: 'Laser Dentistry, Clear Aligners, Aesthetic Skin Care & Hair Restoration',
    hoursWeekday: '9:00 AM – 11:00 PM',
    hoursSunday: '9:00 AM – 8:00 PM',
    mapEmbedUrl:
      'https://maps.google.com/maps?q=Jerush+Dentofacial+Cosmetic+Laser+Centre,+Trichy&t=&z=14&ie=UTF8&iwloc=&output=embed',
    directionsUrl:
      'https://maps.google.com/maps?q=Jerush+Dentofacial+Cosmetic+Laser+Centre,+Trichy'
  },
  {
    id: 'chennai',
    shortLabel: 'Chennai',
    name: 'Chennai Regional Centre',
    type: 'Regional Care Centre',
    hospitalTitle: 'Jerush Dentofacial & Cosmetic Laser Centre',
    city: 'Adyar, Chennai',
    address:
      'Chandhini Apartment, 29, Mahatma Gandhi Rd, Near SBI, Shastri Nagar, Adyar, Chennai, Tamil Nadu – 600020',
    shortAddress: '29, Mahatma Gandhi Rd, Shastri Nagar, Adyar – 600020',
    primaryPhone: '+91 97510 10107',
    primaryPhoneHref: 'tel:+919751010107',
    phones: [{ label: '+91 97510 10107', href: 'tel:+919751010107', tag: 'Appointments' }],
    whatsappNumber: '919751010107',
    highlights: 'Digital Smile Design, Dental Implants, Laser Dermatology & Patient Liaison',
    hoursWeekday: '9:00 AM – 11:00 PM',
    hoursSunday: '9:00 AM – 8:00 PM',
    mapEmbedUrl:
      'https://maps.google.com/maps?q=Jerush+Dentofacial+Cosmetic+Laser+Centre,+Adyar,+Chennai&t=&z=14&ie=UTF8&iwloc=&output=embed',
    directionsUrl:
      'https://maps.google.com/maps?q=Jerush+Dentofacial+Cosmetic+Laser+Centre,+Adyar,+Chennai'
  },
  {
    id: 'uae',
    shortLabel: 'UAE / Dubai',
    name: 'Dubai & UAE Centre',
    type: 'International Clinic',
    hospitalTitle: 'Jerush Dental and Aesthetic Laser Clinic LLC',
    city: 'Fujairah & Dubai, UAE',
    address:
      'Flat 101 & 102, First Floor, Fahad Building, Near Talal Market, Fujairah • Dubai Patient Liaison, UAE',
    shortAddress: 'Fahad Building, Near Talal Market, Fujairah & Dubai Liaison',
    primaryPhone: '+971 50 725 3105',
    primaryPhoneHref: 'tel:+971507253105',
    phones: [{ label: '+971 50 725 3105', href: 'tel:+971507253105', tag: 'UAE Desk' }],
    whatsappNumber: '971507253105',
    highlights: 'International Consultations, Aesthetic Dentistry, Laser Care & Medical Tourism',
    hoursWeekday: '9:00 AM – 11:00 PM',
    hoursSunday: '9:00 AM – 8:00 PM',
    mapEmbedUrl:
      'https://maps.google.com/maps?q=Jerush+Dental+and+Aesthetic+Laser+Clinic+LLC,+Fujairah&t=&z=14&ie=UTF8&iwloc=&output=embed',
    directionsUrl:
      'https://maps.google.com/maps?q=Jerush+Dental+and+Aesthetic+Laser+Clinic+LLC,+Fujairah'
  }
];

const TREATMENTS_LIST = [
  'Dental Care & Implants',
  'Clear Aligners (Jerushaligne)',
  'Root Canal & Crowns',
  'Skin & Laser Dermatology',
  'Hair Restoration (FUE / GFC)',
  'Body Contouring & Wellness',
  'Kids Dentistry / Pedodontics',
  'TMJ & Maxillofacial Surgery',
  'General Consultation'
];

const COUNTRY_CODES = COUNTRY_PHONE_RULES.slice(0, 15).map((r) => ({
  code: r.code,
  label: r.shortLabel
}));

const getTodayIso = () => {
  const now = new Date();
  const offset = now.getTimezoneOffset();
  const local = new Date(now.getTime() - offset * 60000);
  return local.toISOString().split('T')[0];
};

export default function ContactPage() {
  const [searchParams] = useSearchParams();
  const initialCentreParam = (searchParams.get('centre') || searchParams.get('center') || '').toLowerCase();
  const matchedInitialCentre = useMemo(() => {
    if (!initialCentreParam) return 'thuckalay';
    const found = REGIONAL_CENTRES.find(
      (c) =>
        c.id === initialCentreParam ||
        c.name.toLowerCase().includes(initialCentreParam) ||
        (initialCentreParam === 'dubai' && c.id === 'uae') ||
        (initialCentreParam === 'fujairah' && c.id === 'uae')
    );
    return found ? found.id : 'thuckalay';
  }, [initialCentreParam]);

  const [activeCentreId, setActiveCentreId] = useState(matchedInitialCentre);
  const [formData, setFormData] = useState({
    fullName: '',
    countryCode: matchedInitialCentre === 'uae' ? '+971' : '+91',
    phoneNumber: '',
    centreId: matchedInitialCentre,
    treatment: TREATMENTS_LIST[0],
    preferredDate: '',
    yourMessage: ''
  });
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState(null);
  const [toastMessage, setToastMessage] = useState('');
  const [copiedKey, setCopiedKey] = useState('');

  const nameInputRef = useRef(null);
  const toastTimerRef = useRef(null);
  const copyTimerRef = useRef(null);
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
    let hashTimer = null;
    if (typeof window !== 'undefined' && window.location.hash === '#regional-centres') {
      hashTimer = setTimeout(() => {
        const el = document.getElementById('regional-centres');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 140);
    }
    return () => {
      if (hashTimer) clearTimeout(hashTimer);
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const activeCentre = useMemo(
    () => REGIONAL_CENTRES.find((c) => c.id === activeCentreId) || REGIONAL_CENTRES[0],
    [activeCentreId]
  );

  const selectedFormCentre = useMemo(
    () => REGIONAL_CENTRES.find((c) => c.id === formData.centreId) || REGIONAL_CENTRES[0],
    [formData.centreId]
  );

  const showToast = (msg) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToastMessage('');
    }, 4200);
  };

  const handleCopy = (text, key, label) => {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => { });
    }
    setCopiedKey(key);
    showToast(`${label} copied to clipboard.`);
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => setCopiedKey(''), 2000);
  };

  const scrollToForm = (centreIdToSelect) => {
    if (centreIdToSelect) {
      setFormData((prev) => ({
        ...prev,
        centreId: centreIdToSelect,
        countryCode: centreIdToSelect === 'uae' ? '+971' : prev.countryCode === '+971' ? '+91' : prev.countryCode
      }));
      setActiveCentreId(centreIdToSelect);
      setSubmittedRecord(null);
    }
    const el = document.getElementById('contact-booking-form');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setTimeout(() => {
      nameInputRef.current?.focus({ preventScroll: true });
    }, 450);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormError('');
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
    const centre = REGIONAL_CENTRES.find((c) => c.id === data.centreId) || REGIONAL_CENTRES[0];
    const lines = [
      `Hello Jerush ${centre.name},`,
      data.fullName ? `Name: ${data.fullName.trim()}` : null,
      data.phoneNumber ? `WhatsApp / Phone: ${data.countryCode} ${data.phoneNumber.trim()}` : null,
      data.treatment ? `Treatment: ${data.treatment}` : null,
      data.preferredDate ? `Preferred Date: ${data.preferredDate}` : null,
      data.yourMessage ? `Message: ${data.yourMessage.trim()}` : 'I would like to book a consultation.'
    ].filter(Boolean);
    return `https://wa.me/${centre.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const activePhoneRule = getPhoneRuleByDialCode(formData.countryCode);

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (formData.fullName.trim().length < 2) {
      setFormError('Please enter your name.');
      return;
    }
    const phoneErr = validatePhoneForCountry(formData.phoneNumber, formData.countryCode);
    if (phoneErr) {
      setFormError(phoneErr);
      return;
    }
    if (formData.yourMessage.trim().length < 5) {
      setFormError('Please tell us briefly how we can help you.');
      return;
    }

    const guard = validateBeforeSubmit({
      fullName: formData.fullName,
      location: selectedFormCentre.name,
      message: formData.yourMessage
    });
    if (guard.silentBotDrop) {
      setSubmittedRecord({
        ...formData,
        centreName: selectedFormCentre.name,
        centrePhone: selectedFormCentre.primaryPhone,
        submittedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      });
      return;
    }
    if (guard.error) {
      setFormError(guard.error);
      return;
    }

    setFormError('');
    setIsSubmitting(true);

    const snapshot = {
      ...formData,
      centreName: selectedFormCentre.name,
      centrePhone: selectedFormCentre.primaryPhone,
      submittedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    try {
      await enquiryService.submitEnquiry({
        formType: 'contact-page',
        sourcePage: '/contact',
        fullName: formData.fullName.trim(),
        countryCode: formData.countryCode,
        phone: formData.phoneNumber.trim(),
        centre: selectedFormCentre.name,
        treatment: formData.treatment,
        preferredDate: formData.preferredDate,
        message: formData.yourMessage.trim(),
        ...getSecurityPayload()
      });

      setSubmittedRecord(snapshot);
      resetFormGuard();
      showToast(`Thank you, ${snapshot.fullName.trim()}! Our patient care desk will contact you shortly.`);
    } catch (err) {
      resetRecaptcha();
      setFormError(err?.message || 'Unable to send your message right now. Please try again or reach us on WhatsApp.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetForm = () => {
    setSubmittedRecord(null);
    setFormError('');
    resetFormGuard();
    setFormData((prev) => ({
      ...prev,
      fullName: '',
      phoneNumber: '',
      preferredDate: '',
      yourMessage: ''
    }));
  };

  return (
    <MotionConfig reducedMotion="user">
      <main id="main" className="w-full overflow-x-clip bg-white text-slate-800 font-body text-left pt-0">
        {/* ─── 1. STANDARD BREADCRUMB BAR ─── */}
        <PageBreadcrumbHero
          title="Contact Us"
          breadcrumbs={[{ label: 'Contact Us', active: true }]}
        />

        {/* ─── 2. APPOINTMENT & ENQUIRY STUDIO (BALANCED 12-COL SPLIT) ─── */}
        <section
          id="contact-booking-form"
          className="w-full py-10 sm:py-14 lg:py-20 bg-[#F4F7FB] relative overflow-hidden scroll-mt-20"
        >
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
              {/* LEFT (7 Cols): Clean Elevated Appointment Form Card */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: SMOOTH_EASE }}
                className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 shadow-[0_12px_36px_-12px_rgba(15,23,42,0.08)] p-4 sm:p-8 lg:p-9"
              >
                {/* Header */}
                <div className="mb-6">
                  <span className="text-[11px] font-headline font-bold uppercase tracking-[0.14em] text-brandBlue block mb-1.5">
                    Online Patient Desk
                  </span>
                  <h2
                    style={{ lineHeight: 1.4 }}
                    className="font-headline font-extrabold text-2xl sm:text-3xl text-slate-900 leading-[1.4] tracking-tight"
                  >
                    Book a Consultation or{' '}
                    <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                      Send a Message
                    </span>
                  </h2>
                  <p className="text-slate-600 text-xs sm:text-sm mt-2 leading-relaxed">
                    Share your details and treatment preference — our patient care coordinator will reach out promptly.
                  </p>
                </div>

                <AnimatePresence mode="wait">
                  {submittedRecord ? (
                    /* Inline Confirmation Summary */
                    <motion.div
                      key="confirmation"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -12 }}
                      transition={{ duration: 0.35, ease: SMOOTH_EASE }}
                      className="rounded-2xl bg-gradient-to-br from-emerald-50/80 via-white to-sky-50/70 border border-emerald-200/90 p-6 sm:p-8 text-center space-y-5"
                    >
                      <div className="w-14 h-14 rounded-2xl bg-emerald-100 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto shadow-sm">
                        <CheckCircle2 className="w-7 h-7" />
                      </div>
                      <div className="space-y-1.5">
                        <h3 className="font-headline font-extrabold text-xl sm:text-2xl text-slate-900">
                          Request Received
                        </h3>
                        <p className="text-slate-600 text-sm max-w-md mx-auto leading-relaxed">
                          Thank you, <strong className="text-slate-900">{submittedRecord.fullName}</strong>. Your message has been recorded at {submittedRecord.submittedAt}.
                        </p>
                      </div>

                      <div className="rounded-2xl bg-white border border-slate-200/80 p-4 text-left text-xs sm:text-sm space-y-2 max-w-md mx-auto shadow-sm">
                        <div className="flex justify-between gap-4">
                          <span className="text-slate-500 font-medium">Name</span>
                          <span className="text-slate-900 font-bold text-right">{submittedRecord.fullName}</span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-slate-500 font-medium">WhatsApp / Phone</span>
                          <span className="text-slate-900 font-semibold text-right">
                            {submittedRecord.countryCode} {submittedRecord.phoneNumber}
                          </span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-slate-500 font-medium">Treatment</span>
                          <span className="text-slate-900 font-semibold text-right">{submittedRecord.treatment}</span>
                        </div>
                        {submittedRecord.preferredDate && (
                          <div className="flex justify-between gap-4">
                            <span className="text-slate-500 font-medium">Preferred Date</span>
                            <span className="text-slate-900 font-semibold text-right">
                              {submittedRecord.preferredDate}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-1">
                        <a
                          href={buildWhatsAppUrl(submittedRecord)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white font-headline font-bold text-xs uppercase tracking-wider shadow-md transition-all"
                        >
                          <MessageCircle className="w-4 h-4" />
                          <span>Confirm Instantly on WhatsApp</span>
                        </a>
                        <button
                          type="button"
                          onClick={handleResetForm}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-headline font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Send Another</span>
                        </button>
                      </div>
                    </motion.div>
                  ) : (
                    /* Clean Standard Contact Form */
                    <motion.form
                      key="form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      onSubmit={handleFormSubmit}
                      onFocus={ensureChallengeFresh}
                      className="space-y-4 sm:space-y-5 relative"
                      noValidate
                    >
                      <HoneypotField value={honeypot} onChange={setHoneypot} />
                      {/* Row 1: Name & WhatsApp / Phone No */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="contact-fullName"
                            className="block text-[11px] font-headline font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                          >
                            Name <span className="text-rose-500">*</span>
                          </label>
                          <div className="relative">
                            <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                              ref={nameInputRef}
                              type="text"
                              id="contact-fullName"
                              name="fullName"
                              value={formData.fullName}
                              onChange={handleInputChange}
                              placeholder="Enter your name"
                              required
                              className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200/90 focus:border-brandSky focus:outline-none focus:ring-4 focus:ring-brandSky/10 text-[15px] sm:text-sm text-slate-900 placeholder:text-slate-400 transition-all"
                            />
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="contact-phoneNumber"
                            className="block text-[11px] font-headline font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                          >
                            WhatsApp / Phone No <span className="text-rose-500">*</span>
                          </label>
                          <div className="flex gap-2">
                            <select
                              id="contact-countryCode"
                              name="countryCode"
                              aria-label="Country code"
                              value={formData.countryCode}
                              onChange={handleInputChange}
                              className="w-[100px] shrink-0 px-2 py-3 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200/90 focus:border-brandSky focus:outline-none focus:ring-4 focus:ring-brandSky/10 text-[14px] sm:text-xs font-bold text-slate-800 transition-all cursor-pointer"
                            >
                              {COUNTRY_CODES.map((c) => (
                                <option key={c.code} value={c.code}>
                                  {c.label}
                                </option>
                              ))}
                            </select>
                            <input
                              type="tel"
                              inputMode="numeric"
                              id="contact-phoneNumber"
                              name="phoneNumber"
                              value={formData.phoneNumber}
                              onChange={handleInputChange}
                              maxLength={activePhoneRule.maxDigits}
                              placeholder={activePhoneRule.placeholder}
                              required
                              className="flex-1 min-w-0 px-3.5 py-3 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200/90 focus:border-brandSky focus:outline-none focus:ring-4 focus:ring-brandSky/10 text-[15px] sm:text-sm text-slate-900 placeholder:text-slate-400 transition-all"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Row 2: Preferred Date & Choose Your Treatment */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="contact-preferredDate"
                            className="block text-[11px] font-headline font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                          >
                            Preferred Date
                          </label>
                          <input
                            type="date"
                            id="contact-preferredDate"
                            name="preferredDate"
                            min={getTodayIso()}
                            value={formData.preferredDate}
                            onChange={handleInputChange}
                            className="w-full px-3.5 py-3 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200/90 focus:border-brandSky focus:outline-none focus:ring-4 focus:ring-brandSky/10 text-[15px] sm:text-sm text-slate-900 transition-all"
                          />
                        </div>

                        <div>
                          <label
                            htmlFor="contact-treatment"
                            className="block text-[11px] font-headline font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                          >
                            Choose Your Treatment
                          </label>
                          <div className="relative">
                            <Stethoscope className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <select
                              id="contact-treatment"
                              name="treatment"
                              value={formData.treatment}
                              onChange={handleInputChange}
                              className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200/90 focus:border-brandSky focus:outline-none focus:ring-4 focus:ring-brandSky/10 text-[15px] sm:text-sm text-slate-900 transition-all cursor-pointer"
                            >
                              {TREATMENTS_LIST.map((item) => (
                                <option key={item} value={item}>
                                  {item}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>

                      {/* Row 3: How Can We Help You? */}
                      <div>
                        <label
                          htmlFor="contact-yourMessage"
                          className="block text-[11px] font-headline font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                        >
                          How Can We Help You? <span className="text-rose-500">*</span>
                        </label>
                        <textarea
                          id="contact-yourMessage"
                          name="yourMessage"
                          rows={4}
                          value={formData.yourMessage}
                          onChange={handleInputChange}
                          placeholder="Tell us briefly about your dental, skin, hair, or body concern..."
                          required
                          className="w-full px-3.5 py-3 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200/90 focus:border-brandSky focus:outline-none focus:ring-4 focus:ring-brandSky/10 text-[15px] sm:text-sm text-slate-900 placeholder:text-slate-400 resize-none transition-all"
                        />
                      </div>

                      {/* Google reCAPTCHA v2 ("I'm not a robot") */}
                      <div className="pt-0.5">
                        <RecaptchaWidget
                          theme="light"
                          resetSignal={recaptchaResetSignal}
                          onVerify={(token) => {
                            setRecaptchaToken(token);
                            if (formError) setFormError('');
                          }}
                          onExpire={() => setRecaptchaToken('')}
                          onError={() => setRecaptchaToken('')}
                        />
                      </div>

                      {/* Inline Validation Error */}
                      {formError && (
                        <div
                          role="alert"
                          className="px-4 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold"
                        >
                          {formError}
                        </div>
                      )}

                      {/* Privacy Notice */}
                      <div className="flex items-start gap-2.5 text-[11.5px] text-slate-500 leading-relaxed pt-0.5">
                        <ShieldCheck className="w-4 h-4 text-brandBlue shrink-0 mt-0.5" />
                        <span>
                          Your personal information is kept strictly confidential and used solely to coordinate your consultation.
                        </span>
                      </div>

                      {/* Submit & Direct WhatsApp Row */}
                      <div className="flex flex-col sm:flex-row gap-3 pt-1">
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          className="flex-1 inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-brandBlue via-[#187AC2] to-brandSky hover:opacity-95 text-white font-headline font-bold text-xs sm:text-[13px] uppercase tracking-wider shadow-lg shadow-brandBlue/20 active:scale-[0.98] transition-all disabled:opacity-60 cursor-pointer"
                        >
                          {isSubmitting ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>Submitting...</span>
                            </>
                          ) : (
                            <>
                              <Send className="w-4 h-4" />
                              <span>Submit</span>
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
                    </motion.form>
                  )}
                </AnimatePresence>
              </motion.div>

              {/* RIGHT (5 Cols): Clean Unobstructed Jerush Reception Image */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.08, ease: SMOOTH_EASE }}
                className="lg:col-span-5 flex"
              >
                <div className="w-full rounded-3xl bg-white p-2.5 sm:p-3 border border-slate-200/90 shadow-[0_12px_36px_-12px_rgba(15,23,42,0.08)] flex">
                  <div className="relative w-full aspect-[4/5] lg:aspect-auto lg:h-full lg:min-h-[460px] rounded-2xl overflow-hidden bg-slate-100">
                    <img
                      src="/images/infrastructure/modern-outpatient.webp"
                      alt="Jerush Dentofacial and Cosmetic Laser Centre reception"
                      className="w-full h-full lg:absolute lg:inset-0 object-cover object-center"
                      loading="eager"
                      decoding="async"
                    />
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* ─── 5. CLEAN UNIFIED REGIONAL CENTRES & GOOGLE MAPS EXPLORER ─── */}
        <section
          id="regional-centres"
          className="w-full py-12 sm:py-16 lg:py-20 bg-white border-t border-slate-200/70 relative overflow-hidden scroll-mt-20"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            {/* Header + Single Unified Centre Selector */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-7 sm:mb-9">
              <div className="max-w-2xl">
                <span className="text-[11px] font-headline font-bold uppercase tracking-[0.14em] text-brandBlue block mb-1.5">
                  Locations &amp; Directions
                </span>
                <h2
                  style={{ lineHeight: 1.4 }}
                  className="font-headline font-extrabold text-2xl sm:text-3xl lg:text-4xl text-slate-900 leading-[1.4] tracking-tight"
                >
                  Visit Our{' '}
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    4 Regional Centres
                  </span>
                </h2>
                <p className="text-slate-600 text-xs sm:text-sm md:text-[15px] mt-2 leading-relaxed">
                  Select a centre across Tamil Nadu or the UAE for directions, direct helpline numbers, and clinic hours.
                </p>
              </div>

              {/* Clean Segmented Pill Dock */}
              <div
                role="tablist"
                aria-label="Select regional centre"
                className="grid grid-cols-2 sm:inline-flex gap-1.5 p-1.5 rounded-2xl bg-slate-100/90 border border-slate-200/80 self-start lg:self-end w-full sm:w-auto"
              >
                {REGIONAL_CENTRES.map((centre) => {
                  const isActive = activeCentreId === centre.id;
                  return (
                    <button
                      key={centre.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveCentreId(centre.id)}
                      className={`relative px-4 py-2.5 rounded-xl text-xs font-headline font-bold transition-colors whitespace-nowrap cursor-pointer ${isActive ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                        }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="centreMapTab"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 rounded-xl bg-gradient-to-r from-brandBlue to-brandSky shadow-sm"
                        />
                      )}
                      <span className="relative z-10">{centre.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Unified Architectural Location & Map Card */}
            <div className="rounded-3xl bg-white border border-slate-200/90 shadow-[0_20px_50px_-16px_rgba(15,23,42,0.1)] overflow-hidden">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeCentre.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25, ease: SMOOTH_EASE }}
                  className="grid grid-cols-1 lg:grid-cols-12 items-stretch"
                >
                  {/* Left: Clean Architectural Details Panel (Zero Nested Card Clutter) */}
                  <div className="lg:col-span-5 p-6 sm:p-8 lg:p-9 flex flex-col justify-between gap-6 bg-gradient-to-b from-white to-[#F9FBFF]">
                    <div className="space-y-5">
                      {/* Branch Heading */}
                      <div className="pb-4 border-b border-slate-100">
                        <span className="inline-flex items-center gap-1.5 text-[10.5px] font-headline font-bold uppercase tracking-[0.14em] text-brandBlue">
                          <span>{activeCentre.type}</span>
                          <span className="text-slate-300">•</span>
                          <span className="text-slate-500">{activeCentre.city}</span>
                        </span>
                        <h3 className="font-headline font-extrabold text-xl sm:text-2xl text-slate-900 mt-1.5 leading-snug">
                          {activeCentre.name}
                        </h3>
                        <p className="text-xs font-medium text-slate-500 mt-0.5">
                          {activeCentre.hospitalTitle}
                        </p>
                      </div>

                      {/* Clean Structured Info Rows */}
                      <div className="space-y-4">
                        {/* Address */}
                        <div className="flex items-start gap-3.5">
                          <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-100 text-brandBlue flex items-center justify-center shrink-0 mt-0.5">
                            <MapPin className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-headline font-bold uppercase tracking-wider text-slate-400">
                                Address
                              </span>
                              <button
                                type="button"
                                onClick={() => handleCopy(activeCentre.address, `addr-${activeCentre.id}`, `${activeCentre.name} address`)}
                                className="inline-flex items-center gap-1 text-[11px] font-headline font-bold text-brandBlue hover:text-brandSky transition-colors cursor-pointer"
                              >
                                {copiedKey === `addr-${activeCentre.id}` ? (
                                  <>
                                    <Check className="w-3 h-3 text-emerald-600" />
                                    <span className="text-emerald-600">Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3" />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                            </div>
                            <p className="text-xs sm:text-[13.5px] text-slate-700 leading-relaxed font-medium mt-0.5">
                              {activeCentre.address}
                            </p>
                          </div>
                        </div>

                        {/* Phone Lines */}
                        <div className="flex items-start gap-3.5">
                          <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-100 text-brandBlue flex items-center justify-center shrink-0 mt-0.5">
                            <Phone className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="text-[11px] font-headline font-bold uppercase tracking-wider text-slate-400 block">
                              Direct Helpline
                            </span>
                            <div className="mt-1 space-y-1">
                              {activeCentre.phones.map((p, pIdx) => (
                                <a
                                  key={p.href}
                                  href={p.href}
                                  className={`flex items-center justify-between gap-2 py-0.5 group transition-colors ${pIdx === 0
                                    ? 'text-sm font-headline font-extrabold text-slate-900 hover:text-brandBlue'
                                    : 'text-xs font-semibold text-slate-600 hover:text-brandBlue'
                                    }`}
                                >
                                  <span>{p.label}</span>
                                  <span className="text-[10.5px] font-medium text-slate-400 group-hover:text-brandSky transition-colors">
                                    {p.tag}
                                  </span>
                                </a>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Hours */}
                        <div className="flex items-start gap-3.5">
                          <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-100 text-brandBlue flex items-center justify-center shrink-0 mt-0.5">
                            <Clock className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <span className="text-[11px] font-headline font-bold uppercase tracking-wider text-slate-400 block">
                              Clinic Hours
                            </span>
                            <p className="text-xs sm:text-[13px] text-slate-700 font-medium mt-0.5">
                              Mon – Sat: <strong className="text-slate-900">{activeCentre.hoursWeekday}</strong>
                              <span className="text-slate-300 mx-2">•</span>
                              Sun: <strong className="text-slate-900">{activeCentre.hoursSunday}</strong>
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Crisp Bottom Action Buttons */}
                    <div className="flex flex-wrap items-center gap-2.5 pt-4 border-t border-slate-100">
                      <a
                        href={activeCentre.directionsUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-gradient-to-r from-brandBlue via-[#187AC2] to-brandSky hover:opacity-95 text-white font-headline font-bold text-xs uppercase tracking-wider shadow-md shadow-brandBlue/15 transition-all"
                      >
                        <Navigation className="w-3.5 h-3.5" />
                        <span>Get Directions</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => scrollToForm(activeCentre.id)}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-3 rounded-full bg-white hover:bg-sky-50 border border-slate-200 hover:border-brandSky text-slate-800 hover:text-brandBlue font-headline font-bold text-xs uppercase tracking-wider transition-all cursor-pointer"
                      >
                        <Calendar className="w-3.5 h-3.5 text-brandBlue" />
                        <span>Book</span>
                      </button>

                      <a
                        href={`https://wa.me/${activeCentre.whatsappNumber}?text=${encodeURIComponent(
                          `Hello Jerush ${activeCentre.name}, I would like to book an appointment.`
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`WhatsApp ${activeCentre.name}`}
                        className="w-10 h-10 rounded-full bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0 transition-colors"
                      >
                        <MessageCircle className="w-4 h-4" />
                      </a>
                    </div>
                  </div>

                  {/* Right: Seamless Embedded Google Map Frame */}
                  <div className="lg:col-span-7 p-2.5 sm:p-3 lg:p-3.5 bg-slate-50/70 lg:border-l border-t lg:border-t-0 border-slate-200/70 flex">
                    <div className="w-full rounded-2xl overflow-hidden border border-slate-200/80 bg-slate-100 min-h-[300px] sm:min-h-[360px] lg:min-h-[430px]">
                      <iframe
                        title={`${activeCentre.name} Map`}
                        src={activeCentre.mapEmbedUrl}
                        width="100%"
                        height="100%"
                        style={{ border: 0, minHeight: '300px' }}
                        allowFullScreen
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        className="w-full h-full block"
                      />
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        </section>

        {/* ─── 6. FREQUENTLY ASKED QUESTIONS ─── */}
        <FaqSection />

        {/* ─── 7. ACCESSIBLE FLOATING TOAST (CLEAR OF MOBILE BOTTOM NAV) ─── */}
        <AnimatePresence>
          {toastMessage && (
            <motion.div
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.96 }}
              transition={{ duration: 0.25, ease: SMOOTH_EASE }}
              className="fixed bottom-24 lg:bottom-6 right-4 left-4 sm:left-auto sm:max-w-sm z-[1200] rounded-2xl bg-white border border-emerald-200 border-l-4 border-l-emerald-500 shadow-[0_18px_45px_rgba(15,23,42,0.16)] p-4 flex items-center gap-3"
            >
              <span className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center shrink-0">
                <Check className="w-4 h-4 stroke-[2.5]" />
              </span>
              <span className="text-xs sm:text-[13px] font-medium text-slate-800 leading-snug">
                {toastMessage}
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </MotionConfig>
  );
}
