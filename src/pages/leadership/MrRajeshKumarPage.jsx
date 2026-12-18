import React from 'react';
import PageBreadcrumbHero from '../../components/common/PageBreadcrumbHero';
import { ShieldCheck, Award, Building2, MapPin, Briefcase, Users } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function MrRajeshKumarPage() {
  return (
    <div className="w-full bg-[#FAFBFD] font-body text-left relative pt-0 overflow-hidden min-h-screen">
      {/* Subtle Ambient Background Glows */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-brandSky/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 left-0 w-[400px] h-[400px] bg-brandBlue/5 rounded-full blur-3xl pointer-events-none" />

      <PageBreadcrumbHero
        title="Mr. Rajesh Kumar Pious"
        breadcrumbs={[
          { label: 'About Jerush', path: '/about' },
          { label: 'Mr. Rajesh Kumar Pious', active: true }
        ]}
      />

      <div className="max-w-7xl mx-auto px-6 py-14 sm:py-16 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Side: Clean Portrait & Key Role Card */}
          <div className="lg:col-span-5 space-y-6">
            <div className="relative w-full max-w-md mx-auto rounded-3xl overflow-hidden shadow-xl border border-slate-100 bg-white p-4">
              <div className="aspect-[4/5] rounded-2xl overflow-hidden bg-slate-100">
                <img
                  src="/images/team/management/rajesh-kumar.webp"
                  alt="Mr. Rajesh Kumar Pious - Manager, Jerush Groups"
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>

            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-sm max-w-md mx-auto space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-brandBlue/5 flex items-center justify-center text-brandBlue shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h5 className="font-headline font-bold text-xs text-slate-800 uppercase tracking-wide">
                    Designation
                  </h5>
                  <p className="text-sm text-slate-600 font-semibold">Manager, Jerush Groups</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-brandBlue/5 flex items-center justify-center text-brandBlue shrink-0">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h5 className="font-headline font-bold text-xs text-slate-800 uppercase tracking-wide">
                    Division
                  </h5>
                  <p className="text-sm text-slate-600 font-semibold">
                    Hospital Operations &amp; Multi-Centre Administration
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-brandBlue/5 flex items-center justify-center text-brandBlue shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h5 className="font-headline font-bold text-xs text-slate-800 uppercase tracking-wide">
                    Scope
                  </h5>
                  <p className="text-sm text-slate-600 font-semibold">
                    Jerush Groups &amp; Regional Centres
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Side: Executive Profile & Responsibilities */}
          <div className="lg:col-span-7 space-y-8">
            <div>
              <span className="text-xs font-bold text-brandSky uppercase tracking-widest leading-none block mb-2">
                Manager &bull; Jerush Groups
              </span>
              <h2
                style={{ lineHeight: 1.4 }}
                className="font-headline font-extrabold text-3xl sm:text-4xl text-slate-900 leading-[1.4]"
              >
                Mr. Rajesh{' '}
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  Kumar Pious
                </span>
              </h2>
              <p className="text-brandBlue font-semibold text-xs sm:text-sm font-headline tracking-wide uppercase mt-1">
                Hospital Operations &amp; Multi-Centre Administration
              </p>
              <p className="text-slate-800 font-bold font-headline text-base mt-2">
                Facility Management, Team Coordination &amp; Patient Services
              </p>
            </div>

            <div className="space-y-4">
              <h3 className="font-headline font-extrabold text-lg text-slate-900 border-b border-slate-200 pb-2 flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-brandSky" />
                Operational Leadership Focus
              </h3>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-slate-600">
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-brandSky mt-2 shrink-0" />
                  <span>Day-to-Day Hospital Operations &amp; Administration</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-brandSky mt-2 shrink-0" />
                  <span>Clinical Support &amp; Multi-Department Coordination</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-brandSky mt-2 shrink-0" />
                  <span>Front-to-Back Patient Hospitality &amp; Scheduling Flow</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-brandSky mt-2 shrink-0" />
                  <span>Facility Readiness Across Jerush Regional Centres</span>
                </li>
              </ul>
            </div>

            <div className="space-y-4 text-slate-600 text-sm leading-relaxed">
              <h3 className="font-headline font-extrabold text-lg text-slate-900 border-b border-slate-200 pb-2 flex items-center gap-2">
                <Users className="w-5 h-5 text-brandSky" />
                Role at Jerush Groups
              </h3>
              <p>
                Coordinating day-to-day hospital administration, clinical support teams, and seamless
                front-to-back patient hospitality across Jerush Groups so doctors and patients
                experience effortless, punctual care at every visit.
              </p>
              <p>
                Working closely alongside the Executive Leadership and senior clinical board across our
                4 Regional Centres, Mr. Rajesh Kumar Pious ensures every outpatient wing, imaging unit,
                surgical theatre, and patient liaison desk operates smoothly under disciplined
                hospital service standards.
              </p>
            </div>

            <div className="pt-4 flex flex-wrap items-center gap-3">
              <Link
                to="/contact"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-2 px-7 py-3.5 bg-gradient-to-r from-brandBlue to-brandSky text-white font-headline font-bold text-xs uppercase tracking-wider rounded-xl shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all"
              >
                <Building2 className="w-4 h-4" />
                <span>Connect With Our Centres</span>
              </Link>
              <Link
                to="/about"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-white border border-slate-200 hover:border-brandSky text-slate-700 hover:text-brandBlue font-headline font-bold text-xs uppercase tracking-wider rounded-xl shadow-xs transition-all"
              >
                <span>Back to About Jerush</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
