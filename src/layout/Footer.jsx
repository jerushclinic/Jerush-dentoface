import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Home, Building2, CalendarCheck, Stethoscope, Plane } from 'lucide-react';

const BRANCHES = [
  {
    name: 'Thuckalay - Kanyakumari',
    title: 'Jerush Dentofacial & Cosmetic Laser Centre',
    address: 'Near Bus stand,\nBrammapuram South,\nThuckalay, Tamil Nadu - 629175',
    phones: ['+91 94891 60055', '+91 94891 60000', '+91 94891 50011'],
    mapEmbedUrl: 'https://maps.google.com/maps?q=Jerush+Dentofacial+Cosmetic+Laser+Centre,+Thuckalay&t=&z=14&ie=UTF8&iwloc=&output=embed'
  },
  {
    name: 'Adyar - Chennai',
    title: 'Jerush Dentofacial & Cosmetic Laser Centre',
    address: 'Chandhini Apartment,\n29, Mahatma Gandhi Rd,\nNear SBI, Shastri Nagar, Adyar,\nChennai, Tamil Nadu - 600020',
    phones: ['+91 97510 10107'],
    mapEmbedUrl: 'https://maps.google.com/maps?q=Jerush+Dentofacial+Cosmetic+Laser+Centre,+Adyar,+Chennai&t=&z=14&ie=UTF8&iwloc=&output=embed'
  },
  {
    name: 'Thenur - Trichy',
    title: 'Jerush Dentofacial & Cosmetic Laser Centre',
    address: 'No. 72, Second floor,\nPattabiraman pillai road, Thenur,\nTrichy, Tamil Nadu – 620017',
    phones: ['+91 94891 60033', '+91 94891 60011'],
    mapEmbedUrl: 'https://maps.google.com/maps?q=Jerush+Dentofacial+Cosmetic+Laser+Centre,+Trichy&t=&z=14&ie=UTF8&iwloc=&output=embed'
  },
  {
    name: 'Fujairah - UAE',
    title: 'Jerush Dental and Aesthetic Laser Clinic LLC',
    address: 'Flat 101 & 102, First Floor,\nFahad Building, Near Talal Market,\nFujairah - UAE',
    phones: ['+971 50 725 3105'],
    mapEmbedUrl: 'https://maps.google.com/maps?q=Jerush+Dental+and+Aesthetic+Laser+Clinic+LLC,+Fujairah&t=&z=14&ie=UTF8&iwloc=&output=embed'
  }
];

export default function Footer() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLinkClick = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCentresClick = (e) => {
    e.preventDefault();
    if (location.pathname === '/contact') {
      const el = document.getElementById('regional-centres');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      navigate('/contact#regional-centres', { replace: true });
    } else {
      navigate('/contact#regional-centres');
      setTimeout(() => {
        const el = document.getElementById('regional-centres');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 380);
    }
  };

  const isHomeActive = location.pathname === '/';
  const isHospitalsActive = location.pathname === '/contact' && location.hash === '#regional-centres';
  const isConsultActive = location.pathname === '/contact' && location.hash !== '#regional-centres';
  const isServicesActive =
    location.pathname.startsWith('/treatments') ||
    location.pathname.startsWith('/dental-care') ||
    location.pathname.startsWith('/skin-care') ||
    location.pathname.startsWith('/hair-restoration-treatments') ||
    location.pathname.startsWith('/body-care');
  const isTourismActive = location.pathname.startsWith('/medical-tourism');

  const handleScrollToSection = (sectionId, e) => {
    e.preventDefault();
    navigate('/');
    setTimeout(() => {
      const element = document.getElementById(sectionId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }, 150);
  };

  return (
    <>
      <footer className="bg-primary text-slate-400 font-body border-t border-slate-800 pt-11 sm:pt-14 lg:pt-16 text-left pb-32 lg:pb-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 lg:gap-12">
          {/* Column 1: Brand & Bio */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <img src="/images/logo/logo-white.webp" alt="Jerush Logo" className="max-h-12 w-auto object-contain"
                onError={(e) => { e.target.style.display = 'none'; }} />
            </div>
            <p className="text-sm leading-relaxed mt-2 text-slate-400">
              Leading Multispeciality Dental & Cosmetic Laser Centre in Tamil Nadu and Dubai. Dedicated to
              premium healthcare with clinical precision and ethics.
            </p>
            {/* Pinned Accreditations */}
            <div className="flex items-center gap-3 mt-4 text-xs font-semibold uppercase text-slate-500">
              <span className="px-2.5 py-1 border border-slate-800 rounded bg-slate-900/50">ISO 9001:2015</span>
              <span className="px-2.5 py-1 border border-slate-800 rounded bg-slate-900/50">Dental | Cosmetic| Skin Excellence</span>
            </div>
            {/* Social Media Links */}
            <div className="flex items-center gap-4 mt-6">
              <a href="https://facebook.com" target="_blank" rel="noreferrer" className="text-slate-400 hover:text-brandSky transition-colors" aria-label="Facebook">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M9 8H7v3h2v9h4v-9h3.6l.4-3h-4V6.5c0-.8.2-1 1-1h3V2h-4c-3.3 0-5 1.7-5 5V8z" />
                </svg>
              </a>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" className="text-slate-400 hover:text-brandSky transition-colors" aria-label="Instagram">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37zm1.5-4.87h.01" />
                </svg>
              </a>
              <a href="https://www.youtube.com/@jerushdentofacialandcosmetic" target="_blank" rel="noreferrer" className="text-slate-400 hover:text-brandSky transition-colors" aria-label="YouTube">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M23.5 6.2c-.2-1.5-1.5-2.7-3-2.9C17.7 3 12 3 12 3s-5.7 0-8.5.3c-1.5.2-2.8 1.4-3 2.9C.2 9 0 12 0 12s0 3 .3 5.8c.2 1.5 1.5 2.7 3 2.9 2.8.3 8.5.3 8.5.3s5.7 0 8.5-.3c1.5-.2 2.8-1.4 3-2.9.3-2.8.3-5.8.3-5.8s0-3-.3-5.8zM9.5 15.5V8.5l6.5 3.5-6.5 3.5z" />
                </svg>
              </a>
              <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="text-slate-400 hover:text-brandSky transition-colors" aria-label="LinkedIn">
                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.779-1.75-1.75s.784-1.75 1.75-1.75 1.75.779 1.75 1.75-.784 1.75-1.75 1.75zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="font-headline font-semibold text-white text-sm uppercase tracking-wider mb-6 pb-2 border-b border-slate-800">
              Quick Links
            </h4>
            <ul className="flex flex-col gap-3.5 text-sm">
              <li><Link to="/" onClick={handleLinkClick} className="hover:text-brandSky transition-colors">Home</Link></li>
              <li><a href="#" onClick={(e) => handleScrollToSection('jerush-about-welcome', e)} className="hover:text-brandSky transition-colors">Our Legacy</a></li>
              <li><a href="#" onClick={(e) => handleScrollToSection('jerush-doctors', e)} className="hover:text-brandSky transition-colors">Meet Our Specialists</a></li>
              <li><Link to="/technologies" onClick={handleLinkClick} className="hover:text-brandSky transition-colors">Advanced Technologies</Link></li>
              <li><Link to="/smile-transformations" onClick={handleLinkClick} className="hover:text-brandSky transition-colors">Smile Transformations</Link></li>
              <li><Link to="/blog" onClick={handleLinkClick} className="hover:text-brandSky transition-colors">Medical Insights (Blog)</Link></li>
              <li><Link to="/editorial-standards" onClick={handleLinkClick} className="hover:text-brandSky transition-colors">Editorial Standards</Link></li>
              <li><Link to="/contact" onClick={handleLinkClick} className="hover:text-brandSky transition-colors">Contact & Locations</Link></li>
            </ul>
          </div>

          {/* Column 3: Primary Treatments */}
          <div>
            <h4 className="font-headline font-semibold text-white text-sm uppercase tracking-wider mb-6 pb-2 border-b border-slate-800">
              Specialities
            </h4>
            <ul className="flex flex-col gap-3.5 text-sm">
              <li><Link to="/treatments" onClick={handleLinkClick} className="hover:text-brandSky transition-colors">Clear Aligners (Jerushaligne)</Link></li>
              <li><Link to="/treatments" onClick={handleLinkClick} className="hover:text-brandSky transition-colors">Advanced Dental Implants</Link></li>
              <li><Link to="/treatments" onClick={handleLinkClick} className="hover:text-brandSky transition-colors">CO₂ Fractional Lasers</Link></li>
              <li><Link to="/treatments" onClick={handleLinkClick} className="hover:text-brandSky transition-colors">GFC Hair Restoration</Link></li>
              <li><Link to="/treatments" onClick={handleLinkClick} className="hover:text-brandSky transition-colors">Emsella Pelvic Wellness</Link></li>
            </ul>
          </div>

          {/* Column 4: Contact details */}
          <div>
            <h4 className="font-headline font-semibold text-white text-sm uppercase tracking-wider mb-6 pb-2 border-b border-slate-800">
              Connect Support
            </h4>
            <ul className="flex flex-col gap-4 text-sm text-slate-400">
              <li className="flex items-start gap-3">
                <svg className="w-5 h-5 text-brandSky shrink-0 mt-0.5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>Thuckalay, Trichy, Chennai (India) & Deira, Dubai (UAE)</span>
              </li>
              <li className="flex items-center gap-3">
                <svg className="w-5 h-5 text-brandSky shrink-0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 01-.321.988l-1.305.98a10.582 10.582 0 004.872 4.872l.98-1.305a1 1 0 01.988-.321l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <a href="tel:+919489160055" className="hover:text-brandSky font-bold text-white transition-colors">+91 94891 60055</a>
              </li>
              <li className="flex items-center gap-3">
                <svg className="w-5 h-5 text-brandSky shrink-0" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <a href="mailto:enquiry@jerushdentoface.com" className="hover:text-brandSky transition-colors">enquiry@jerushdentoface.com</a>
              </li>
            </ul>
          </div>
        </div>

        {/* Clinic Branches Locations Grid (Shown Across All Pages) */}
        <div className="max-w-7xl mx-auto px-6 border-t border-slate-800/80 pt-12 mt-12">
          <div className="mb-8">
            <h4 className="font-headline font-bold text-white text-base uppercase tracking-wider">
              Our Clinic Locations
            </h4>
            <p className="text-xs text-slate-500 mt-1">
              Visit any of our state-of-the-art branch clinics across India & the UAE.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {BRANCHES.map((branch) => (
              <div key={branch.name} className="bg-slate-900/40 border border-brandBlue/40 hover:border-brandSky/60 hover:bg-slate-900/60 rounded-2xl p-5 flex flex-col justify-between transition-all duration-300 shadow-[0_0_15px_rgba(30,151,212,0.1)] hover:shadow-[0_0_25px_rgba(30,151,212,0.35)]">
                <div className="flex flex-col gap-2.5">
                  <div>
                    <h5 className="font-headline font-extrabold text-white text-[13px] tracking-wide leading-snug">
                      {branch.title}
                    </h5>
                    <span className="text-[10px] text-brandSky font-bold uppercase tracking-wider mt-0.5 block">
                      {branch.name}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed whitespace-pre-line font-medium">
                    {branch.address}
                  </p>
                </div>

                <div className="flex flex-col gap-1.5 mt-4 pt-3 border-t border-slate-800/40">
                  <span className="text-[9px] uppercase tracking-widest text-slate-500 font-extrabold mb-0.5">
                    Phone Numbers
                  </span>
                  {branch.phones.map((phone) => (
                    <a
                      key={phone}
                      href={`tel:${phone.replace(/[^+\d]/g, '')}`}
                      className="text-xs text-slate-300 hover:text-brandSky font-bold flex items-center gap-1.5 transition-colors"
                    >
                      <svg className="w-3.5 h-3.5 text-slate-500 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.94.725l.548 2.2a1 1 0 01-.321.988l-1.305.98a10.582 10.582 0 004.872 4.872l.98-1.305a1 1 0 01.988-.321l2.2.548a1 1 0 01.725.94V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                      </svg>
                      {phone}
                    </a>
                  ))}

                  {/* Inline Map Iframe */}
                  <div className="w-full h-32 rounded-xl overflow-hidden mt-3 border border-slate-800">
                    <iframe
                      src={branch.mapEmbedUrl}
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      allowFullScreen=""
                      loading="lazy"
                      title={`${branch.name} Map`}
                      referrerPolicy="no-referrer-when-downgrade"
                    ></iframe>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Copyright Bar */}
        <div className="max-w-7xl mx-auto px-6 border-t border-slate-800/80 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-500 mb-4 lg:mb-8">
          <p>&copy; {new Date().getFullYear()} Jerush Dentofacial & Cosmetic Laser Centre. All rights reserved. Developed by Jerush Digital Tech</p>
          <p className="flex items-center gap-3 sm:gap-4 flex-wrap justify-center">
            <Link to="/editorial-standards" onClick={handleLinkClick} className="hover:text-brandSky transition-colors">Editorial Standards</Link>
            <span className="text-slate-800">|</span>
            <Link to="/privacy-policy" onClick={handleLinkClick} className="hover:text-brandSky transition-colors">Privacy Policy</Link>
            <span className="text-slate-800">|</span>
            <Link to="/terms-conditions" onClick={handleLinkClick} className="hover:text-brandSky transition-colors">Terms of Use</Link>
          </p>
        </div>
      </footer>

      {/* Slim Sleek Dark-Glass Mobile & Tablet Bottom Bar (Hidden on Desktop >= 1024px) */}
      <nav aria-label="Mobile quick navigation" className="jerush-mobile-bottombar lg:hidden">
        <div className="w-full max-w-[400px] mx-auto bg-[#071324]/90 backdrop-blur-xl border border-white/15 rounded-[18px] px-1 py-1 grid grid-cols-5 items-center shadow-[0_8px_24px_rgba(2,6,23,0.45)]">
          {/* Tab 1: Home */}
          <Link
            to="/"
            onClick={handleLinkClick}
            className={`relative flex flex-col items-center justify-center gap-[3px] py-1 px-0.5 rounded-xl border-0 outline-none focus:outline-none transition-colors duration-200 active:scale-95 ${
              isHomeActive ? 'text-sky-300' : 'text-slate-300/85 hover:text-white'
            }`}
          >
            {isHomeActive && (
              <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-4 h-[2px] rounded-full bg-brandSky" />
            )}
            <Home className={`w-[17px] h-[17px] shrink-0 ${isHomeActive ? 'stroke-[2.2]' : 'stroke-[1.75]'}`} />
            <span className={`font-headline text-[9.5px] leading-none ${isHomeActive ? 'font-bold text-sky-300' : 'font-medium'}`}>
              Home
            </span>
          </Link>

          {/* Tab 2: Hospitals (Regional Centres) */}
          <a
            href="/contact#regional-centres"
            onClick={handleCentresClick}
            className={`relative flex flex-col items-center justify-center gap-[3px] py-1 px-0.5 rounded-xl border-0 outline-none focus:outline-none transition-colors duration-200 active:scale-95 ${
              isHospitalsActive ? 'text-sky-300' : 'text-slate-300/85 hover:text-white'
            }`}
          >
            {isHospitalsActive && (
              <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-4 h-[2px] rounded-full bg-brandSky" />
            )}
            <Building2 className={`w-[17px] h-[17px] shrink-0 ${isHospitalsActive ? 'stroke-[2.2]' : 'stroke-[1.75]'}`} />
            <span className={`font-headline text-[9.5px] leading-none ${isHospitalsActive ? 'font-bold text-sky-300' : 'font-medium'}`}>
              Hospitals
            </span>
          </a>

          {/* Tab 3: Center Action — Consult */}
          <Link
            to="/contact"
            onClick={handleLinkClick}
            className="relative flex flex-col items-center justify-center gap-[2px] py-0.5 px-0.5 rounded-xl border-0 outline-none focus:outline-none text-white transition-transform duration-200 active:scale-95"
          >
            <span
              className={`w-[26px] h-[26px] rounded-full bg-gradient-to-tr from-brandBlue via-[#187AC2] to-brandSky flex items-center justify-center shadow-[0_3px_10px_rgba(30,151,212,0.45)] ${
                isConsultActive ? 'ring-2 ring-sky-300/70' : ''
              }`}
            >
              <CalendarCheck className="w-[14px] h-[14px] stroke-[2.2] text-white" />
            </span>
            <span className="font-headline text-[9.5px] font-semibold leading-none text-sky-200">
              Consult
            </span>
          </Link>

          {/* Tab 4: Services */}
          <Link
            to="/treatments"
            onClick={handleLinkClick}
            className={`relative flex flex-col items-center justify-center gap-[3px] py-1 px-0.5 rounded-xl border-0 outline-none focus:outline-none transition-colors duration-200 active:scale-95 ${
              isServicesActive ? 'text-sky-300' : 'text-slate-300/85 hover:text-white'
            }`}
          >
            {isServicesActive && (
              <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-4 h-[2px] rounded-full bg-brandSky" />
            )}
            <Stethoscope className={`w-[17px] h-[17px] shrink-0 ${isServicesActive ? 'stroke-[2.2]' : 'stroke-[1.75]'}`} />
            <span className={`font-headline text-[9.5px] leading-none ${isServicesActive ? 'font-bold text-sky-300' : 'font-medium'}`}>
              Services
            </span>
          </Link>

          {/* Tab 5: Tourism (Medical Tourism) */}
          <Link
            to="/medical-tourism"
            onClick={handleLinkClick}
            className={`relative flex flex-col items-center justify-center gap-[3px] py-1 px-0.5 rounded-xl border-0 outline-none focus:outline-none transition-colors duration-200 active:scale-95 ${
              isTourismActive ? 'text-sky-300' : 'text-slate-300/85 hover:text-white'
            }`}
          >
            {isTourismActive && (
              <span className="absolute -top-1 left-1/2 -translate-x-1/2 w-4 h-[2px] rounded-full bg-brandSky" />
            )}
            <Plane className={`w-[17px] h-[17px] shrink-0 ${isTourismActive ? 'stroke-[2.2]' : 'stroke-[1.75]'}`} />
            <span className={`font-headline text-[9.5px] leading-none ${isTourismActive ? 'font-bold text-sky-300' : 'font-medium'}`}>
              Tourism
            </span>
          </Link>
        </div>
      </nav>
    </>
  );
}
