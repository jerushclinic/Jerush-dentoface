import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import {
  Phone,
  Mail,
  MapPin,
  Calendar,
  Send,
  Check,
  CheckCircle2,
  Copy,
  MessageCircle,
  ShieldCheck,
  Navigation,
  Building2,
  User,
  Stethoscope,
  Loader2,
  RotateCcw
} from 'lucide-react';
import PageBreadcrumbHero from '../components/common/PageBreadcrumbHero';
import FaqSection from '../components/common/FaqSection';

const SMOOTH_EASE = [0.22, 1, 0.36, 1];

const REGIONAL_CENTRES = [
  {
    id: 'thuckalay',
    shortLabel: 'Thuckalay HQ',
    name: 'Thuckalay Centre (HQ)',
    type: 'Flagship Hospital & Headquarters',
    hospitalTitle: 'Jerush Dentofacial & Cosmetic Laser Centre',
    city: 'Kanyakumari, Tamil Nadu',
    address: 'Near Bus Stand, Brammapuram South, Thuckalay, Tamil Nadu – 629175',
    shortAddress: 'Near Bus Stand, Brammapuram South, Thuckalay – 629175',
    primaryPhone: '+91 94891 60055',
    primaryPhoneHref: 'tel:+919489160055',
    phones: [
      { label: '+91 94891 60055', href: 'tel:+919489160055', tag: '24/7 Helpline' },
      { label: '+91 94891 60000', href: 'tel:+919489160000', tag: 'Reception' },
      { label: '+91 94891 50011', href: 'tel:+919489150011', tag: 'Desk' }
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
    city: 'Thenur, Tamil Nadu',
    address: 'No. 72, Second Floor, Pattabiraman Pillai Road, Thenur, Trichy, Tamil Nadu – 620017',
    shortAddress: 'No. 72, 2nd Floor, Pattabiraman Pillai Rd, Thenur – 620017',
    primaryPhone: '+91 94891 60011',
    primaryPhoneHref: 'tel:+919489160011',
    phones: [
      { label: '+91 94891 60011', href: 'tel:+919489160011', tag: 'Primary' },
      { label: '+91 94891 60033', href: 'tel:+919489160033', tag: 'Appointments' }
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
    type: 'International Clinic & Liaison',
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

const INQUIRY_MODES = [
  { id: 'appointment', label: 'Appointment', fullLabel: 'Book Appointment' },
  { id: 'enquiry', label: 'Enquiry', fullLabel: 'Treatment Enquiry' },
  { id: 'international', label: 'International', fullLabel: 'International Patient' }
];

const SPECIALITIES = [
  'Dental Care & Implants',
  'Clear Aligners (Jerushaligne)',
  'Skin & Laser Dermatology',
  'Hair Restoration (FUE / GFC)',
  'Body Contouring & Wellness',
  'Kids Dentistry / Pedodontics',
  'TMJ & Maxillofacial Surgery',
  'General Consultation'
];

const TIME_SLOTS = [
  'Morning (9 AM – 12 PM)',
  'Afternoon (12 PM – 4 PM)',
  'Evening (4 PM – 8 PM)',
  'Late Evening (8 PM – 11 PM)'
];

const COUNTRY_CODES = [
  { code: '+91', label: 'IN +91' },
  { code: '+971', label: 'AE +971' },
  { code: '+1', label: 'US/CA +1' },
  { code: '+44', label: 'UK +44' },
  { code: '+966', label: 'SA +966' },
  { code: '+968', label: 'OM +968' },
  { code: '+974', label: 'QA +974' },
  { code: '+965', label: 'KW +965' },
  { code: '+973', label: 'BH +973' },
  { code: '+65', label: 'SG +65' },
  { code: '+60', label: 'MY +60' },
  { code: '+61', label: 'AU +61' },
  { code: '+94', label: 'LK +94' },
  { code: '+960', label: 'MV +960' },
  { code: '+49', label: 'DE +49' }
];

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
  const [inquiryMode, setInquiryMode] = useState('appointment');
  const [formData, setFormData] = useState({
    fullName: '',
    countryCode: matchedInitialCentre === 'uae' ? '+971' : '+91',
    phoneNumber: '',
    emailAddress: '',
    centreId: matchedInitialCentre,
    speciality: SPECIALITIES[0],
    preferredDate: '',
    timeSlot: TIME_SLOTS[0],
    yourMessage: ''
  });
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedRecord, setSubmittedRecord] = useState(null);
  const [toastMessage, setToastMessage] = useState('');
  const [copiedKey, setCopiedKey] = useState('');

  const nameInputRef = useRef(null);
  const submitTimerRef = useRef(null);
  const toastTimerRef = useRef(null);
  const copyTimerRef = useRef(null);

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
      if (submitTimerRef.current) clearTimeout(submitTimerRef.current);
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
      navigator.clipboard.writeText(text).catch(() => {});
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
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'phoneNumber' ? value.replace(/[^\d\s-]/g, '') : value
    }));
  };

  const buildWhatsAppUrl = (record) => {
    const data = record || formData;
    const centre = REGIONAL_CENTRES.find((c) => c.id === data.centreId) || REGIONAL_CENTRES[0];
    const modeLabel = INQUIRY_MODES.find((m) => m.id === (data.mode || inquiryMode))?.fullLabel || 'Enquiry';
    const lines = [
      `Hello Jerush ${centre.name},`,
      `Request: ${modeLabel}`,
      data.fullName ? `Name: ${data.fullName.trim()}` : null,
      data.phoneNumber ? `Phone: ${data.countryCode} ${data.phoneNumber.trim()}` : null,
      data.emailAddress ? `Email: ${data.emailAddress.trim()}` : null,
      data.speciality ? `Speciality: ${data.speciality}` : null,
      data.preferredDate ? `Preferred Date: ${data.preferredDate} (${data.timeSlot || ''})` : null,
      data.yourMessage ? `Message: ${data.yourMessage.trim()}` : 'I would like to schedule a consultation.'
    ].filter(Boolean);
    return `https://wa.me/${centre.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const digitsOnly = formData.phoneNumber.replace(/\D/g, '');
    if (formData.fullName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (digitsOnly.length < 7 || digitsOnly.length > 13) {
      setFormError('Please enter a valid phone number (7–13 digits).');
      return;
    }
    if (!formData.emailAddress.trim()) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (formData.yourMessage.trim().length < 5) {
      setFormError('Please share a brief note about how we can help you.');
      return;
    }

    setFormError('');
    setIsSubmitting(true);

    const snapshot = {
      ...formData,
      mode: inquiryMode,
      centreName: selectedFormCentre.name,
      centrePhone: selectedFormCentre.primaryPhone,
      submittedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    submitTimerRef.current = setTimeout(() => {
      setIsSubmitting(false);
      setSubmittedRecord(snapshot);
      showToast(`Thank you, ${snapshot.fullName.trim()}! Our ${snapshot.centreName} desk will contact you shortly.`);
    }, 900);
  };

  const handleResetForm = () => {
    setSubmittedRecord(null);
    setFormError('');
    setFormData((prev) => ({
      ...prev,
      fullName: '',
      phoneNumber: '',
      emailAddress: '',
      preferredDate: '',
      yourMessage: ''
    }));
  };

  const showDateRow = inquiryMode === 'appointment' || inquiryMode === 'international';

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
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-stretch">
              {/* LEFT (7 Cols): Clean Elevated Appointment Form Card */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, ease: SMOOTH_EASE }}
                className="lg:col-span-7 bg-white rounded-3xl border border-slate-200/90 shadow-[0_12px_36px_-12px_rgba(15,23,42,0.08)] p-5 sm:p-8 lg:p-9"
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
                    Share your preferred centre, speciality, and contact details — our patient care coordinator will confirm your visit promptly.
                  </p>
                </div>

                {/* Gliding Inquiry Mode Switcher */}
                <div
                  role="tablist"
                  aria-label="Enquiry type"
                  className="grid grid-cols-3 gap-1.5 p-1.5 rounded-2xl bg-slate-100 border border-slate-200/80 mb-6"
                >
                  {INQUIRY_MODES.map((mode) => {
                    const isActive = inquiryMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => {
                          setInquiryMode(mode.id);
                          setSubmittedRecord(null);
                        }}
                        className={`relative py-2.5 px-2 sm:px-3 rounded-xl text-[11.5px] sm:text-xs font-headline font-bold transition-colors cursor-pointer select-none ${
                          isActive ? 'text-white' : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="contactModePill"
                            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                            className="absolute inset-0 rounded-xl bg-gradient-to-r from-brandBlue to-brandSky shadow-sm"
                          />
                        )}
                        <span className="relative z-10 sm:hidden">{mode.label}</span>
                        <span className="relative z-10 hidden sm:inline">{mode.fullLabel}</span>
                      </button>
                    );
                  })}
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
                          Thank you, <strong className="text-slate-900">{submittedRecord.fullName}</strong>. Your request for{' '}
                          <strong className="text-brandBlue">{submittedRecord.centreName}</strong> has been recorded at {submittedRecord.submittedAt}.
                        </p>
                      </div>

                      <div className="rounded-2xl bg-white border border-slate-200/80 p-4 text-left text-xs sm:text-sm space-y-2 max-w-md mx-auto shadow-sm">
                        <div className="flex justify-between gap-4">
                          <span className="text-slate-500 font-medium">Centre</span>
                          <span className="text-slate-900 font-bold text-right">{submittedRecord.centreName}</span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-slate-500 font-medium">Speciality</span>
                          <span className="text-slate-900 font-semibold text-right">{submittedRecord.speciality}</span>
                        </div>
                        <div className="flex justify-between gap-4">
                          <span className="text-slate-500 font-medium">Phone</span>
                          <span className="text-slate-900 font-semibold text-right">
                            {submittedRecord.countryCode} {submittedRecord.phoneNumber}
                          </span>
                        </div>
                        {submittedRecord.preferredDate && (
                          <div className="flex justify-between gap-4">
                            <span className="text-slate-500 font-medium">Preferred Slot</span>
                            <span className="text-slate-900 font-semibold text-right">
                              {submittedRecord.preferredDate} · {submittedRecord.timeSlot}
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
                    /* Interactive Form */
                    <motion.form
                      key="form"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.25 }}
                      onSubmit={handleFormSubmit}
                      className="space-y-4 sm:space-y-5"
                      noValidate
                    >
                      {/* Preferred Centre Chips */}
                      <div>
                        <label className="block text-[11px] font-headline font-bold uppercase tracking-wider text-slate-600 mb-2">
                          Preferred Regional Centre
                        </label>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          {REGIONAL_CENTRES.map((centre) => {
                            const selected = formData.centreId === centre.id;
                            return (
                              <button
                                key={centre.id}
                                type="button"
                                onClick={() => {
                                  setFormData((prev) => ({
                                    ...prev,
                                    centreId: centre.id,
                                    countryCode:
                                      centre.id === 'uae'
                                        ? '+971'
                                        : prev.countryCode === '+971'
                                        ? '+91'
                                        : prev.countryCode
                                  }));
                                  setActiveCentreId(centre.id);
                                }}
                                className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border text-xs font-headline font-bold transition-all cursor-pointer ${
                                  selected
                                    ? 'bg-sky-50 border-brandSky text-brandBlue shadow-sm'
                                    : 'bg-slate-50/70 hover:bg-white border-slate-200 text-slate-600 hover:text-slate-900'
                                }`}
                              >
                                <MapPin className={`w-3.5 h-3.5 shrink-0 ${selected ? 'text-brandBlue' : 'text-slate-400'}`} />
                                <span className="truncate">{centre.shortLabel}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Name & Email Row */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="contact-fullName"
                            className="block text-[11px] font-headline font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                          >
                            Full Name <span className="text-rose-500">*</span>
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
                              placeholder="Enter your full name"
                              required
                              className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200/90 focus:border-brandSky focus:outline-none focus:ring-4 focus:ring-brandSky/10 text-[15px] sm:text-sm text-slate-900 placeholder:text-slate-400 transition-all"
                            />
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="contact-emailAddress"
                            className="block text-[11px] font-headline font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                          >
                            Email Address <span className="text-rose-500">*</span>
                          </label>
                          <div className="relative">
                            <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                              type="email"
                              id="contact-emailAddress"
                              name="emailAddress"
                              value={formData.emailAddress}
                              onChange={handleInputChange}
                              placeholder="you@example.com"
                              required
                              className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200/90 focus:border-brandSky focus:outline-none focus:ring-4 focus:ring-brandSky/10 text-[15px] sm:text-sm text-slate-900 placeholder:text-slate-400 transition-all"
                            />
                          </div>
                        </div>
                      </div>

                      {/* Phone & Speciality Row */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label
                            htmlFor="contact-phoneNumber"
                            className="block text-[11px] font-headline font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                          >
                            Phone / WhatsApp <span className="text-rose-500">*</span>
                          </label>
                          <div className="flex gap-2">
                            <select
                              id="contact-countryCode"
                              name="countryCode"
                              aria-label="Country code"
                              value={formData.countryCode}
                              onChange={handleInputChange}
                              className="w-[104px] shrink-0 px-2.5 py-3 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200/90 focus:border-brandSky focus:outline-none focus:ring-4 focus:ring-brandSky/10 text-[14px] sm:text-xs font-bold text-slate-800 transition-all cursor-pointer"
                            >
                              {COUNTRY_CODES.map((c) => (
                                <option key={c.code} value={c.code}>
                                  {c.label}
                                </option>
                              ))}
                            </select>
                            <input
                              type="tel"
                              id="contact-phoneNumber"
                              name="phoneNumber"
                              value={formData.phoneNumber}
                              onChange={handleInputChange}
                              placeholder="Phone number"
                              required
                              className="flex-1 min-w-0 px-3.5 py-3 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200/90 focus:border-brandSky focus:outline-none focus:ring-4 focus:ring-brandSky/10 text-[15px] sm:text-sm text-slate-900 placeholder:text-slate-400 transition-all"
                            />
                          </div>
                        </div>

                        <div>
                          <label
                            htmlFor="contact-speciality"
                            className="block text-[11px] font-headline font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                          >
                            Department / Speciality
                          </label>
                          <div className="relative">
                            <Stethoscope className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <select
                              id="contact-speciality"
                              name="speciality"
                              value={formData.speciality}
                              onChange={handleInputChange}
                              className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200/90 focus:border-brandSky focus:outline-none focus:ring-4 focus:ring-brandSky/10 text-[15px] sm:text-sm text-slate-900 transition-all cursor-pointer"
                            >
                              {SPECIALITIES.map((spec) => (
                                <option key={spec} value={spec}>
                                  {spec}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      </div>

                      {/* Optional Date & Time Slot Row for Appointment / International Mode */}
                      <AnimatePresence initial={false}>
                        {showDateRow && (
                          <motion.div
                            key="date-slot-row"
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.25, ease: SMOOTH_EASE }}
                            className="overflow-hidden"
                          >
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-0.5">
                              <div>
                                <label
                                  htmlFor="contact-preferredDate"
                                  className="block text-[11px] font-headline font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                                >
                                  Preferred Date <span className="text-slate-400 font-medium normal-case">(Optional)</span>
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
                                  htmlFor="contact-timeSlot"
                                  className="block text-[11px] font-headline font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                                >
                                  Preferred Time Slot
                                </label>
                                <select
                                  id="contact-timeSlot"
                                  name="timeSlot"
                                  value={formData.timeSlot}
                                  onChange={handleInputChange}
                                  className="w-full px-3.5 py-3 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200/90 focus:border-brandSky focus:outline-none focus:ring-4 focus:ring-brandSky/10 text-[15px] sm:text-sm text-slate-900 transition-all cursor-pointer"
                                >
                                  {TIME_SLOTS.map((slot) => (
                                    <option key={slot} value={slot}>
                                      {slot}
                                    </option>
                                  ))}
                                </select>
                              </div>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      {/* Message */}
                      <div>
                        <label
                          htmlFor="contact-yourMessage"
                          className="block text-[11px] font-headline font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                        >
                          {inquiryMode === 'international'
                            ? 'Travel Dates & Treatment Notes'
                            : 'How Can We Help You?'}{' '}
                          <span className="text-rose-500">*</span>
                        </label>
                        <textarea
                          id="contact-yourMessage"
                          name="yourMessage"
                          rows={4}
                          value={formData.yourMessage}
                          onChange={handleInputChange}
                          placeholder={
                            inquiryMode === 'international'
                              ? 'Share your country, expected travel dates, and treatment goals...'
                              : 'Tell us briefly about your dental, skin, hair, or body concern...'
                          }
                          required
                          className="w-full px-3.5 py-3 rounded-xl bg-slate-50/70 focus:bg-white border border-slate-200/90 focus:border-brandSky focus:outline-none focus:ring-4 focus:ring-brandSky/10 text-[15px] sm:text-sm text-slate-900 placeholder:text-slate-400 resize-none transition-all"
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
                          Your personal information is kept strictly confidential and used solely to coordinate your consultation with {selectedFormCentre.name}.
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
                              <span>
                                {inquiryMode === 'appointment'
                                  ? 'Request Appointment'
                                  : inquiryMode === 'international'
                                  ? 'Contact International Desk'
                                  : 'Send Enquiry'}
                              </span>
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
                  <div className="relative w-full aspect-[4/5] lg:aspect-auto lg:h-full lg:min-h-[520px] rounded-2xl overflow-hidden bg-slate-100">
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

        {/* ─── 5. INTERACTIVE 4 REGIONAL CENTRES EXPLORER + LIVE GOOGLE MAP ─── */}
        <section
          id="regional-centres"
          className="w-full py-10 sm:py-14 lg:py-20 bg-white border-t border-slate-200/70 relative overflow-hidden scroll-mt-20"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            {/* Section Header + Gliding Centre Tabs */}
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
                  Select a centre across Tamil Nadu or the UAE to inspect its full address, direct phone lines, and live Google Maps directions.
                </p>
              </div>

              {/* Tab Switcher with layoutId Spring */}
              <div
                role="tablist"
                aria-label="Select regional centre"
                className="grid grid-cols-2 sm:inline-flex gap-1.5 p-1.5 rounded-2xl bg-slate-100 border border-slate-200/80 self-start lg:self-end w-full sm:w-auto"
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
                      className={`relative px-3.5 py-2.5 rounded-xl text-xs font-headline font-bold transition-colors whitespace-nowrap cursor-pointer ${
                        isActive ? 'text-white' : 'text-slate-600 hover:text-slate-900'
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

            {/* Active Centre Detail + Interactive Map Frame */}
            <AnimatePresence mode="wait">
              <motion.div
                key={activeCentre.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: SMOOTH_EASE }}
                className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6 items-stretch"
              >
                {/* Centre Detail Card */}
                <div className="lg:col-span-5 rounded-3xl bg-[#F4F7FB] border border-slate-200/90 p-5 sm:p-7 flex flex-col justify-between gap-5">
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <span className="inline-flex items-center gap-1.5 text-[10.5px] font-headline font-bold uppercase tracking-wider text-brandBlue">
                          <Building2 className="w-3.5 h-3.5" />
                          {activeCentre.type}
                        </span>
                        <h3 className="font-headline font-extrabold text-xl sm:text-2xl text-slate-900 mt-1 leading-snug">
                          {activeCentre.name}
                        </h3>
                        <p className="text-xs font-semibold text-slate-500 mt-0.5">
                          {activeCentre.hospitalTitle}
                        </p>
                      </div>
                    </div>

                    {/* Full Street Address with Copy */}
                    <div className="p-4 rounded-2xl bg-white border border-slate-200/80 space-y-2 shadow-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-[10.5px] font-headline font-bold uppercase tracking-wider text-slate-500">
                          <MapPin className="w-3.5 h-3.5 text-brandBlue" />
                          Address
                        </span>
                        <button
                          type="button"
                          onClick={() => handleCopy(activeCentre.address, `addr-${activeCentre.id}`, `${activeCentre.name} address`)}
                          className="inline-flex items-center gap-1 text-[11px] font-headline font-bold text-brandBlue hover:text-brandSky transition-colors cursor-pointer"
                        >
                          {copiedKey === `addr-${activeCentre.id}` ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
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
                      <p className="text-xs sm:text-[13.5px] text-slate-700 leading-relaxed font-medium">
                        {activeCentre.address}
                      </p>
                    </div>

                    {/* Phone Lines */}
                    <div className="space-y-2">
                      <span className="block text-[10.5px] font-headline font-bold uppercase tracking-wider text-slate-500 px-0.5">
                        Direct Phone Lines
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {activeCentre.phones.map((p) => (
                          <a
                            key={p.href}
                            href={p.href}
                            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white hover:bg-sky-50 border border-slate-200/90 hover:border-brandSky text-xs font-headline font-bold text-slate-900 hover:text-brandBlue shadow-sm transition-colors"
                          >
                            <Phone className="w-3.5 h-3.5 text-brandBlue shrink-0" />
                            <span>{p.label}</span>
                            <span className="text-[10px] font-semibold text-slate-400">· {p.tag}</span>
                          </a>
                        ))}
                      </div>
                    </div>

                    {/* Key Specialities Note */}
                    <p className="text-xs text-slate-600 leading-relaxed">
                      <strong className="text-slate-800 font-semibold">Services: </strong>
                      {activeCentre.highlights}
                    </p>
                  </div>

                  {/* Branch CTA Buttons */}
                  <div className="flex flex-wrap gap-2.5 pt-4 border-t border-slate-200/80">
                    <button
                      type="button"
                      onClick={() => scrollToForm(activeCentre.id)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-gradient-to-r from-brandBlue to-brandSky text-white font-headline font-bold text-xs shadow-sm hover:opacity-95 transition-all cursor-pointer"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Book Here</span>
                    </button>
                    <a
                      href={activeCentre.directionsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-white hover:bg-sky-50 border border-slate-300 hover:border-brandSky text-slate-800 hover:text-brandBlue font-headline font-bold text-xs transition-colors"
                    >
                      <Navigation className="w-3.5 h-3.5 text-brandBlue" />
                      <span>Directions</span>
                    </a>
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

                {/* Live Interactive Google Map */}
                <div className="lg:col-span-7 rounded-3xl overflow-hidden border border-slate-200/90 bg-slate-100 shadow-sm min-h-[300px] sm:min-h-[360px] lg:min-h-[420px]">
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
              </motion.div>
            </AnimatePresence>

            {/* Quick 4-Card Branch Directory Row (At-a-Glance Comparison) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4 mt-6">
              {REGIONAL_CENTRES.map((centre) => {
                const isSelected = activeCentreId === centre.id;
                return (
                  <motion.div
                    key={centre.id}
                    whileHover={{ y: -3 }}
                    transition={{ duration: 0.25, ease: SMOOTH_EASE }}
                    onClick={() => setActiveCentreId(centre.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setActiveCentreId(centre.id);
                      }
                    }}
                    className={`rounded-2xl p-4 sm:p-5 border text-left transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                      isSelected
                        ? 'bg-sky-50/70 border-brandSky ring-2 ring-brandSky/20 shadow-sm'
                        : 'bg-white hover:bg-slate-50/80 border-slate-200/90 hover:border-sky-200 shadow-sm'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-headline font-bold uppercase tracking-wider text-brandBlue">
                          {centre.city}
                        </span>
                        {isSelected && (
                          <span className="w-2 h-2 rounded-full bg-brandSky shrink-0" />
                        )}
                      </div>
                      <h4 className="font-headline font-extrabold text-[15px] text-slate-900 mt-1 leading-snug">
                        {centre.name}
                      </h4>
                      <p className="text-xs text-slate-500 mt-1.5 leading-relaxed line-clamp-2">
                        {centre.shortAddress}
                      </p>
                    </div>
                    <div className="pt-2.5 border-t border-slate-200/70 flex items-center justify-between gap-2">
                      <a
                        href={centre.primaryPhoneHref}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1.5 text-xs font-headline font-bold text-brandBlue hover:text-brandSky transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5 shrink-0" />
                        <span>{centre.primaryPhone}</span>
                      </a>
                      <span className="text-[10.5px] font-headline font-bold text-slate-400">
                        {isSelected ? 'Viewing' : 'Map →'}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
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
