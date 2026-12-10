import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Home, Stethoscope, Users, PhoneCall, Search } from 'lucide-react';
import { applySeoMetadata } from '../components/common/SeoManager';

export default function NotFoundPage() {
  useEffect(() => {
    applySeoMetadata({
      title: 'Page Not Found | Jerush Dentofacial & Cosmetic Laser Centre',
      description: 'The requested page could not be found. Browse dental, skin, hair, and cosmetic laser treatments at Jerush.',
      noindex: true
    });
  }, []);

  const quickLinks = [
    {
      title: 'All Treatments',
      subtitle: 'Dental, Skin, Hair & Body care',
      to: '/treatments',
      icon: Stethoscope
    },
    {
      title: 'Find Specialists',
      subtitle: 'Browse doctors across all Centres',
      to: '/find-doctors',
      icon: Users
    },
    {
      title: 'Book Consultation',
      subtitle: 'Thuckalay, Chennai, Trichy & UAE',
      to: '/contact',
      icon: PhoneCall
    }
  ];

  return (
    <section className="min-h-[75vh] pt-36 sm:pt-44 pb-20 px-4 sm:px-6 bg-gradient-to-b from-sky-50/70 via-white to-slate-50 flex items-center">
      <div className="max-w-4xl mx-auto text-center w-full">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brandSky/10 text-brandBlue border border-brandSky/25 text-xs font-bold uppercase tracking-widest mb-6">
          <Search className="w-3.5 h-3.5" />
          404 • URL Updated
        </div>

        <h1 className="font-headline font-black text-3xl sm:text-5xl text-slate-900 leading-[1.4]" style={{ lineHeight: 1.4 }}>
          Looking for a Treatment or{' '}
          <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
            Clinic Page?
          </span>
        </h1>

        <p className="text-slate-600 text-base sm:text-lg max-w-2xl mx-auto mt-4 leading-relaxed">
          That link may have moved or been retired during our website upgrade. Explore our specialist care sections below or return to the homepage.
        </p>

        <div className="grid sm:grid-cols-3 gap-4 mt-10 text-left">
          {quickLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className="group p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:border-brandSky/50 hover:shadow-md transition-all flex flex-col justify-between gap-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="w-10 h-10 rounded-xl bg-brandBlue/10 text-brandBlue flex items-center justify-center shrink-0">
                    <Icon className="w-5 h-5" />
                  </span>
                  <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-brandBlue group-hover:translate-x-1 transition-all" />
                </div>
                <div>
                  <h2 className="font-headline font-bold text-base text-slate-900 leading-[1.4]" style={{ lineHeight: 1.4 }}>
                    <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                      {item.title}
                    </span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">{item.subtitle}</p>
                </div>
              </Link>
            );
          })}
        </div>

        <div className="mt-10">
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-gradient-to-r from-brandBlue to-brandSky text-white font-headline font-bold text-sm shadow-lg shadow-brandBlue/25 hover:opacity-95 transition-opacity"
          >
            <Home className="w-4 h-4" />
            Return to Homepage
          </Link>
        </div>
      </div>
    </section>
  );
}
