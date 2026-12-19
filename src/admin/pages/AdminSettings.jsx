import React, { useState, useEffect } from 'react';
import { Save, Mail, Send, ShieldCheck, CheckCircle2, AlertCircle } from 'lucide-react';
import { mailerService } from '../../services/mailerService';

export default function AdminSettings() {
  const [saved, setSaved] = useState(false);

  const [hero, setHero] = useState({
    title: 'Precision. Innovation. Confidence.',
    subtitle: "South India's Leading Dental and Cosmetic Care",
    videoUrl: '/videos/jerush-hero-video.mp4'
  });

  const [welcome, setWelcome] = useState({
    message: 'Welcome to Jerush Dentoface — where world-class dental diagnostics and facial aesthetic innovations meet 22+ years of trusted clinical excellence.'
  });

  const [chairman, setChairman] = useState({
    message: 'Our commitment is to deliver premium, ethically-driven healthcare with international standards right here in Tamil Nadu.'
  });

  const [stats, setStats] = useState([
    { label: 'Years of Excellence', value: '25+' },
    { label: 'Smiling Patients', value: '1,00,000+' },
    { label: 'Clinic Locations', value: '4' },
    { label: 'Specialist Doctors', value: '8+' },
  ]);

  const [contact, setContact] = useState({
    email: 'enquiry@jerushdentoface.com',
    mainPhone: '+91 94891 60055',
    workingHours: '9:00 AM - 8:30 PM',
    workingDays: 'Monday - Saturday'
  });

  const [seo, setSeo] = useState({
    siteTitle: 'Jerush | Dental, Facial & Cosmetic Laser Centre',
    metaDescription: 'Jerush Dentofacial & Cosmetic Laser Centre provides specialist dental implants, Jerushaligne clear aligners, laser dermatology, hair restoration, and facial aesthetics across Thuckalay, Chennai, Trichy & UAE.',
    ogImage: ''
  });

  const [mailer, setMailer] = useState({
    smtpHost: 'smtp.hostinger.com',
    smtpPort: 465,
    smtpEncryption: 'ssl',
    enquiryEmail: 'enquiry@jerushdentoface.com',
    enquiryPassword: '',
    careersEmail: 'careers@jerushdentoface.com',
    careersPassword: '',
    hasEnquiryPassword: false,
    hasCareersPassword: false,
    recaptchaSecret: '',
    hasRecaptchaSecret: false
  });
  const [mailerSaving, setMailerSaving] = useState(false);
  const [mailerTesting, setMailerTesting] = useState('');
  const [mailerStatus, setMailerStatus] = useState(null);

  useEffect(() => {
    mailerService.getSettings()
      .then((res) => {
        if (res) {
          setMailer((prev) => ({
            ...prev,
            smtpHost: res.smtpHost || 'smtp.hostinger.com',
            smtpPort: res.smtpPort || 465,
            smtpEncryption: res.smtpEncryption || 'ssl',
            enquiryEmail: res.enquiryEmail || 'enquiry@jerushdentoface.com',
            careersEmail: res.careersEmail || 'careers@jerushdentoface.com',
            hasEnquiryPassword: Boolean(res.hasEnquiryPassword),
            hasCareersPassword: Boolean(res.hasCareersPassword),
            hasRecaptchaSecret: Boolean(res.hasRecaptchaSecret)
          }));
        }
      })
      .catch(() => {});
  }, []);

  const handleSaveMailer = async () => {
    setMailerSaving(true);
    setMailerStatus(null);
    try {
      const res = await mailerService.saveSettings({
        smtpHost: mailer.smtpHost.trim() || 'smtp.hostinger.com',
        smtpPort: Number(mailer.smtpPort) || 465,
        smtpEncryption: mailer.smtpEncryption,
        enquiryEmail: mailer.enquiryEmail.trim() || 'enquiry@jerushdentoface.com',
        enquiryPassword: mailer.enquiryPassword,
        careersEmail: mailer.careersEmail.trim() || 'careers@jerushdentoface.com',
        careersPassword: mailer.careersPassword,
        recaptchaSecret: mailer.recaptchaSecret
      });
      setMailer((prev) => ({
        ...prev,
        enquiryPassword: '',
        careersPassword: '',
        recaptchaSecret: '',
        hasEnquiryPassword: Boolean(res?.hasEnquiryPassword),
        hasCareersPassword: Boolean(res?.hasCareersPassword),
        hasRecaptchaSecret: Boolean(res?.hasRecaptchaSecret)
      }));
      setMailerStatus({ type: 'success', text: res?.message || 'Hostinger mailer settings saved securely.' });
    } catch (err) {
      setMailerStatus({ type: 'error', text: err?.message || 'Failed to save Hostinger mailer settings.' });
    } finally {
      setMailerSaving(false);
    }
  };

  const handleTestMailer = async (mailbox) => {
    setMailerTesting(mailbox);
    setMailerStatus(null);
    try {
      const res = await mailerService.sendTestEmail(mailbox);
      setMailerStatus({ type: 'success', text: res?.message || `Test email sent to ${mailbox}@jerushdentoface.com.` });
    } catch (err) {
      setMailerStatus({ type: 'error', text: err?.message || 'Test delivery failed. Check Hostinger mailbox password and SMTP settings.' });
    } finally {
      setMailerTesting('');
    }
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const inputCls = "w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-700 placeholder-slate-400 outline-none focus:border-brandSky focus:bg-white transition-colors";
  const labelCls = "text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5 block";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-headline font-extrabold text-xl text-slate-800">Settings</h1>
          <p className="text-xs text-slate-400 font-medium mt-1">Configure homepage content, SEO, and contact information</p>
        </div>
        <button onClick={handleSave} className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-headline font-bold text-xs uppercase tracking-wider shadow-md transition-all active:scale-95 ${saved ? 'bg-emerald-500 text-white' : 'bg-gradient-to-r from-brandBlue to-brandSky text-white hover:shadow-lg'}`}>
          <Save className="w-3.5 h-3.5" />
          {saved ? 'Saved!' : 'Save All Settings'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Hero Settings */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h3 className="font-headline font-extrabold text-sm text-slate-800 pb-3 border-b border-slate-100">Hero Section</h3>
          <div>
            <label className={labelCls}>Hero Title</label>
            <input value={hero.title} onChange={(e) => setHero({ ...hero, title: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Hero Subtitle</label>
            <input value={hero.subtitle} onChange={(e) => setHero({ ...hero, subtitle: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Background Video URL</label>
            <input value={hero.videoUrl} onChange={(e) => setHero({ ...hero, videoUrl: e.target.value })} className={inputCls} />
          </div>
        </div>

        {/* Welcome & Chairman */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h3 className="font-headline font-extrabold text-sm text-slate-800 pb-3 border-b border-slate-100">Content Sections</h3>
          <div>
            <label className={labelCls}>Welcome Message</label>
            <textarea value={welcome.message} onChange={(e) => setWelcome({ ...welcome, message: e.target.value })} rows={3} className={`${inputCls} resize-y min-h-[80px]`} />
          </div>
          <div>
            <label className={labelCls}>Chairman's Message</label>
            <textarea value={chairman.message} onChange={(e) => setChairman({ ...chairman, message: e.target.value })} rows={3} className={`${inputCls} resize-y min-h-[80px]`} />
          </div>
        </div>

        {/* Statistics */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h3 className="font-headline font-extrabold text-sm text-slate-800 pb-3 border-b border-slate-100">Milestone Statistics</h3>
          {stats.map((stat, idx) => (
            <div key={idx} className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Label</label>
                <input
                  value={stat.label}
                  onChange={(e) => {
                    const updated = [...stats];
                    updated[idx] = { ...updated[idx], label: e.target.value };
                    setStats(updated);
                  }}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Value</label>
                <input
                  value={stat.value}
                  onChange={(e) => {
                    const updated = [...stats];
                    updated[idx] = { ...updated[idx], value: e.target.value };
                    setStats(updated);
                  }}
                  className={inputCls}
                />
              </div>
            </div>
          ))}
        </div>

        {/* Contact Information */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h3 className="font-headline font-extrabold text-sm text-slate-800 pb-3 border-b border-slate-100">Contact Information</h3>
          <div>
            <label className={labelCls}>Email Address</label>
            <input value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Main Phone</label>
            <input value={contact.mainPhone} onChange={(e) => setContact({ ...contact, mainPhone: e.target.value })} className={inputCls} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Working Days</label>
              <input value={contact.workingDays} onChange={(e) => setContact({ ...contact, workingDays: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Working Hours</label>
              <input value={contact.workingHours} onChange={(e) => setContact({ ...contact, workingHours: e.target.value })} className={inputCls} />
            </div>
          </div>
        </div>

        {/* SEO Settings */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <h3 className="font-headline font-extrabold text-sm text-slate-800 pb-3 border-b border-slate-100">SEO & Meta</h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <label className={labelCls}>Site Title</label>
              <input value={seo.siteTitle} onChange={(e) => setSeo({ ...seo, siteTitle: e.target.value })} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>OG Image URL</label>
              <input value={seo.ogImage} onChange={(e) => setSeo({ ...seo, ogImage: e.target.value })} placeholder="https://..." className={inputCls} />
            </div>
          </div>
          <div>
            <label className={labelCls}>Meta Description</label>
            <textarea value={seo.metaDescription} onChange={(e) => setSeo({ ...seo, metaDescription: e.target.value })} rows={2} className={`${inputCls} resize-y`} />
          </div>
        </div>

        {/* Hostinger Form Mailer (SMTP) */}
        <div className="lg:col-span-2 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-brandBlue/10 text-brandBlue flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <div>
                <h3 className="font-headline font-extrabold text-sm text-slate-800">Hostinger Form Mailer (SMTP)</h3>
                <p className="text-[11px] text-slate-500">
                  Routes Homepage, Contact, Treatment &amp; Medical Tourism forms to <strong className="text-slate-700">enquiry@jerushdentoface.com</strong> and Careers applications to <strong className="text-slate-700">careers@jerushdentoface.com</strong>.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleSaveMailer}
              disabled={mailerSaving}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-brandBlue to-brandSky text-white font-headline font-bold text-xs uppercase tracking-wider shadow-sm hover:shadow-md transition-all cursor-pointer disabled:opacity-60 shrink-0"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{mailerSaving ? 'Saving...' : 'Save Mailer Config'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Hostinger SMTP Host</label>
              <input
                value={mailer.smtpHost}
                onChange={(e) => setMailer({ ...mailer, smtpHost: e.target.value })}
                placeholder="smtp.hostinger.com"
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>SMTP Port</label>
              <input
                type="number"
                value={mailer.smtpPort}
                onChange={(e) => setMailer({ ...mailer, smtpPort: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Encryption</label>
              <select
                value={mailer.smtpEncryption}
                onChange={(e) => {
                  const enc = e.target.value;
                  setMailer({ ...mailer, smtpEncryption: enc, smtpPort: enc === 'tls' ? 587 : 465 });
                }}
                className={inputCls}
              >
                <option value="ssl">SSL / TLS (Port 465 — Recommended)</option>
                <option value="tls">STARTTLS (Port 587)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/80 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-headline font-bold text-xs text-slate-800">Enquiry &amp; Appointment Mailbox</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${mailer.hasEnquiryPassword ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}`}>
                  {mailer.hasEnquiryPassword ? 'SMTP Password Saved' : 'Using Server mail() Fallback'}
                </span>
              </div>
              <div>
                <label className={labelCls}>Mailbox Address</label>
                <input
                  type="email"
                  value={mailer.enquiryEmail}
                  onChange={(e) => setMailer({ ...mailer, enquiryEmail: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Mailbox Password {mailer.hasEnquiryPassword ? '(leave blank to keep current)' : ''}</label>
                <input
                  type="password"
                  value={mailer.enquiryPassword}
                  onChange={(e) => setMailer({ ...mailer, enquiryPassword: e.target.value })}
                  placeholder={mailer.hasEnquiryPassword ? '••••••••••••' : 'Enter Hostinger email password'}
                  autoComplete="new-password"
                  className={inputCls}
                />
              </div>
              <button
                type="button"
                onClick={() => handleTestMailer('enquiry')}
                disabled={mailerTesting !== ''}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-200 hover:border-brandSky text-slate-700 hover:text-brandBlue font-headline font-bold text-[11px] uppercase tracking-wider transition-all cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3 h-3" />
                <span>{mailerTesting === 'enquiry' ? 'Sending Test...' : 'Send Test to enquiry@'}</span>
              </button>
            </div>

            <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/80 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="font-headline font-bold text-xs text-slate-800">Careers Applications Mailbox</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${mailer.hasCareersPassword ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-800'}`}>
                  {mailer.hasCareersPassword ? 'SMTP Password Saved' : 'Using Server mail() Fallback'}
                </span>
              </div>
              <div>
                <label className={labelCls}>Mailbox Address</label>
                <input
                  type="email"
                  value={mailer.careersEmail}
                  onChange={(e) => setMailer({ ...mailer, careersEmail: e.target.value })}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Mailbox Password {mailer.hasCareersPassword ? '(leave blank to keep current)' : ''}</label>
                <input
                  type="password"
                  value={mailer.careersPassword}
                  onChange={(e) => setMailer({ ...mailer, careersPassword: e.target.value })}
                  placeholder={mailer.hasCareersPassword ? '••••••••••••' : 'Enter Hostinger careers email password'}
                  autoComplete="new-password"
                  className={inputCls}
                />
              </div>
              <button
                type="button"
                onClick={() => handleTestMailer('careers')}
                disabled={mailerTesting !== ''}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white border border-slate-200 hover:border-brandSky text-slate-700 hover:text-brandBlue font-headline font-bold text-[11px] uppercase tracking-wider transition-all cursor-pointer disabled:opacity-50"
              >
                <Send className="w-3 h-3" />
                <span>{mailerTesting === 'careers' ? 'Sending Test...' : 'Send Test to careers@'}</span>
              </button>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-slate-50/80 border border-slate-200/80 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-headline font-bold text-xs text-slate-800 block">
                  Google reCAPTCHA v2 (&ldquo;I&apos;m not a robot&rdquo; Server Verification)
                </span>
                <span className="text-[11px] text-slate-500">
                  Site Key <code className="bg-white border border-slate-200 px-1.5 py-0.5 rounded text-[10px]">6LelkEsuAAAAALWgnHGY6McyCpTE5-c60wNR7TFO</code> is active on all 5 website forms.
                </span>
              </div>
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${mailer.hasRecaptchaSecret ? 'bg-emerald-100 text-emerald-700' : 'bg-sky-100 text-brandBlue'}`}>
                {mailer.hasRecaptchaSecret ? 'Google siteverify Active' : 'Widget Active (Add Secret Key for siteverify)'}
              </span>
            </div>
            <div>
              <label className={labelCls}>
                reCAPTCHA Secret Key {mailer.hasRecaptchaSecret ? '(leave blank to keep current)' : '(from Google reCAPTCHA Admin Console)'}
              </label>
              <input
                type="password"
                value={mailer.recaptchaSecret}
                onChange={(e) => setMailer({ ...mailer, recaptchaSecret: e.target.value })}
                placeholder={mailer.hasRecaptchaSecret ? '••••••••••••' : 'Paste Google reCAPTCHA v2 Secret Key'}
                autoComplete="new-password"
                className={inputCls}
              />
            </div>
          </div>

          {(!mailer.hasEnquiryPassword || !mailer.hasCareersPassword) && (
            <div className="rounded-xl px-4 py-3 text-[11.5px] leading-relaxed bg-amber-50/90 border border-amber-200 text-amber-900 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
              <span>
                <strong>Inbox Deliverability Tip:</strong> Emails sent via PHP <code className="bg-amber-100 px-1 rounded">mail()</code> fallback are not DKIM-signed and often land in <strong>Spam</strong>. Enter both Hostinger mailbox passwords above (port 465 SSL) and verify SPF &amp; DKIM TXT records in Hostinger hPanel DNS so every enquiry lands straight in Inbox.
              </span>
            </div>
          )}

          {mailerStatus && (
            <div
              role="status"
              className={`rounded-xl px-4 py-3 text-xs font-semibold flex items-center gap-2 border ${
                mailerStatus.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-rose-50 border-rose-200 text-rose-700'
              }`}
            >
              {mailerStatus.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
              )}
              <span>{mailerStatus.text}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
