import React from 'react';
import { motion } from 'framer-motion';

const INFRASTRUCTURE_ITEMS = [
  {
    number: '01',
    title: 'Modern Outpatient Facilities',
    image: '/images/infrastructure/ip-op-facilities.webp'
  },
  {
    number: '02',
    title: 'Patient-First Care',
    image: '/images/infrastructure/superior-patient-care.webp'
  },
  {
    number: '03',
    title: 'Sterile Operatory Suites',
    image: '/images/infrastructure/sterile-operatory-suites.webp'
  },
  {
    number: '04',
    title: 'Centres of Excellence',
    image: '/images/infrastructure/centres-of-excellence.webp'
  }
];

export default function InfrastructureSection() {
  return (
    <section id="clinical-infrastructure" className="w-full pt-8 pb-9 sm:py-14 lg:py-20 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 relative overflow-hidden transition-colors duration-300 text-left">
      {/* Subtle ambient lighting glows (zero-blur radial gradients for low-GPU speed) */}
      <div
        className="absolute top-1/4 -right-40 w-[520px] h-[520px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(30,151,212,0.09) 0%, transparent 70%)' }}
      />
      <div
        className="absolute bottom-1/4 -left-40 w-[520px] h-[520px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(40,83,164,0.09) 0%, transparent 70%)' }}
      />

      <div className="max-w-[1440px] xl:max-w-[1600px] 2xl:max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 relative z-10">
        
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some', margin: '0px 0px -85px 0px' }}
          transition={{ duration: 1.1, ease: [0.25, 0.88, 0.32, 1] }}
          className="max-w-3xl mb-6 sm:mb-10 lg:mb-14"
        >
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-brandBlue/5 dark:bg-brandBlue/15 border border-brandBlue/15 dark:border-brandBlue/30 text-brandBlue dark:text-brandSky text-[11px] font-bold uppercase tracking-wider font-headline shadow-xs mb-4">
            <span className="w-2 h-2 rounded-full bg-brandSky relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brandSky opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-brandSky"></span>
            </span>
            <span>State-of-the-Art Care</span>
          </div>

          <h2 style={{ lineHeight: 1.4 }} className="font-headline font-extrabold text-3xl sm:text-4xl lg:text-[46px] xl:text-[50px] text-slate-900 dark:text-white leading-[1.4] tracking-tight">
            Patient Facilities &{' '}
            <span className="bg-gradient-to-r from-brandBlue via-[#1479BD] to-brandSky bg-clip-text text-transparent">
              Infrastructure
            </span>
          </h2>

          <p className="text-secondary dark:text-slate-400 text-sm sm:text-base lg:text-[17px] mt-3.5 leading-relaxed max-w-2xl font-medium">
            We combine clinical expertise with premium hospital infrastructure to ensure your journey is safe, comfortable, and outstanding. Explore our advanced amenities designed for global healthcare standards.
          </p>
        </motion.div>

        {/* Enhanced Image Showcase Cards Grid (Hardware accelerated & optimized with bulletproof corner clipping) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 lg:gap-7 xl:gap-8">
          {INFRASTRUCTURE_ITEMS.map((item, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 'some', margin: '0px 0px -70px 0px' }}
              transition={{ duration: 1.15, delay: 0.18 + idx * 0.22, ease: [0.25, 0.88, 0.32, 1] }}
              whileHover={{ y: -8, transition: { duration: 0.28, ease: 'easeOut' } }}
              style={{
                WebkitMaskImage: '-webkit-radial-gradient(white, black)',
                maskImage: 'radial-gradient(white, black)'
              }}
              className="group relative h-[460px] sm:h-[500px] lg:h-[510px] xl:h-[560px] 2xl:h-[600px] rounded-[28px] overflow-hidden bg-slate-900 isolate shadow-[0_4px_20px_-4px_rgba(0,0,0,0.08)] hover:shadow-[0_20px_45px_-10px_rgba(0,102,204,0.26)] transition-all duration-300 flex flex-col justify-end cursor-pointer select-none"
            >
              {/* Full Background Clinic Image */}
              <img
                src={item.image}
                alt={item.title}
                width="800"
                height="1000"
                loading="lazy"
                decoding="async"
                className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
              />

              {/* Balanced Bottom-Only Gradient Scrim (rich contrast behind title while keeping upper photo crisp) */}
              <div className="absolute inset-x-0 bottom-0 h-48 xl:h-52 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent pointer-events-none z-10"></div>

              {/* Crisp High-Precision Rounded Border Overlay */}
              <div className="absolute inset-0 rounded-[28px] border border-slate-200/70 dark:border-slate-800 group-hover:border-brandSky/60 transition-colors duration-300 pointer-events-none z-20"></div>

              {/* Minimal Top Index Tag */}
              <div className="absolute top-5 left-5 z-20">
                <span className="inline-flex items-center justify-center px-3 py-1 rounded-full bg-slate-900/80 backdrop-blur-sm text-white/90 font-headline font-bold text-[11px] uppercase tracking-wider border border-white/15 shadow-sm">
                  {item.number}
                </span>
              </div>

              {/* Single Clean Title Overlay */}
              <div className="relative z-20 p-6 sm:p-7 xl:p-8">
                <h3 className="font-headline font-extrabold text-lg sm:text-xl xl:text-2xl text-white leading-snug group-hover:text-brandSky transition-colors duration-300 drop-shadow-md">
                  {item.title}
                </h3>
              </div>
            </motion.div>
          ))}
        </div>

      </div>
    </section>
  );
}
