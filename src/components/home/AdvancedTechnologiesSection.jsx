import React, { useState, useEffect } from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { galleryService, normalizeImageUrl } from '../../services/galleryService';

const SMOOTH_EASE = [0.25, 0.88, 0.32, 1];

// 3 Flagship Clinical Units mirroring /technologies (Dental, Cosmetic, Body Fat Reduction)
// Uses the photo marked "Set as Home Cover" per unit in Admin -> Gallery -> Advanced Technologies,
// automatically falling back to the latest uploaded unit photo (or static asset if empty).
const TECHNOLOGY_UNIT_CARDS = [
  {
    id: 'dental-unit',
    label: 'Dental Unit',
    title: 'Dental & 3D CAD/CAM Unit',
    subtitle: '5-Axis Aligner Milling, Ceramic Lab & Digital Diagnostics',
    dotClass: 'bg-brandSky shadow-[0_0_6px_rgba(56,189,248,0.85)]',
    labelClass: 'text-sky-300',
    fallbackImage: '/images/events/jerushaligne-opening-event/ceramic-teeth-manufacturing-unit.webp',
    link: '/technologies?unit=dental-unit'
  },
  {
    id: 'cosmetic-unit',
    label: 'Cosmetic Unit',
    title: 'Cosmetic & Skin Laser Unit',
    subtitle: 'Fractional CO₂, Pico Lasers & Clinical Aesthetic Systems',
    dotClass: 'bg-sky-300 shadow-[0_0_6px_rgba(125,211,252,0.85)]',
    labelClass: 'text-sky-200',
    fallbackImage: '/images/medical-services/fractional_co2_laser.png',
    link: '/technologies?unit=cosmetic-unit'
  },
  {
    id: 'body-contouring-unit',
    label: 'Body Fat Reduction',
    title: 'Body Fat Reduction & Contouring',
    subtitle: '360° Cryolipolysis Fat Freeze & Non-Invasive Sculpting',
    dotClass: 'bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.85)]',
    labelClass: 'text-emerald-300',
    fallbackImage: '/images/medical-services/body-care/fat-reduction/cryolipolysis-fat-reduction/Cryolipolysis-body-contouring.webp',
    link: '/technologies?unit=body-contouring-unit'
  }
];

export default function AdvancedTechnologiesSection() {
  const [unitPhotosMap, setUnitPhotosMap] = useState({});

  useEffect(() => {
    let cancelled = false;

    const syncUnitCovers = () => {
      galleryService
        .getTechnologyPhotos()
        .then((photos) => {
          if (cancelled || !Array.isArray(photos)) return;
          const map = {};
          for (const photo of photos) {
            const unitId = photo.unit;
            if (!unitId) continue;
            const photoUrl = normalizeImageUrl(photo.image_url);
            if (!photoUrl) continue;
            if (!map[unitId]) {
              map[unitId] = { cover: photoUrl, pinned: false, count: 0 };
            }
            if ((photo.is_home_cover === true || Number(photo.is_home_cover) === 1) && !map[unitId].pinned) {
              map[unitId].cover = photoUrl;
              map[unitId].pinned = true;
            }
            map[unitId].count += 1;
          }
          setUnitPhotosMap(map);
        })
        .catch(() => {});
    };

    syncUnitCovers();

    const handleUpdated = () => syncUnitCovers();
    const handleStorage = (e) => {
      if (e.key === 'jerush_technology_gallery') syncUnitCovers();
    };
    const handleFocus = () => {
      if (!document.hidden) syncUnitCovers();
    };

    window.addEventListener('jerush_tech_gallery_updated', handleUpdated);
    window.addEventListener('storage', handleStorage);
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleFocus);

    return () => {
      cancelled = true;
      window.removeEventListener('jerush_tech_gallery_updated', handleUpdated);
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleFocus);
    };
  }, []);

  return (
    <section
      id="advanced-technologies"
      className="w-full py-9 sm:py-14 lg:py-20 bg-gradient-to-b from-white via-slate-50/70 to-white relative overflow-hidden font-body text-left select-none border-t border-slate-100"
    >
      {/* Soft atmospheric ambient glows (zero-blur radial gradients) */}
      <div
        className="absolute top-10 left-1/4 w-[560px] h-[560px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(40,83,164,0.08) 0%, transparent 70%)' }}
      />
      <div
        className="absolute bottom-10 right-10 w-[560px] h-[560px] rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(30,151,212,0.08) 0%, transparent 70%)' }}
      />

      <div className="max-w-[1440px] xl:max-w-[1600px] 2xl:max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-10 xl:px-12 relative z-10">
        {/* ─── 1. SECTION HEADER ─── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some', margin: '0px 0px -85px 0px' }}
          transition={{ duration: 1.1, ease: SMOOTH_EASE }}
          className="max-w-4xl mb-6 sm:mb-10 lg:mb-14"
        >
          <span className="text-xs font-bold tracking-widest text-brandBlue uppercase mb-3 block font-headline">
            Advanced Clinical Infrastructure
          </span>

          <h2
            style={{ lineHeight: 1.4 }}
            className="font-headline font-extrabold text-3xl sm:text-4xl lg:text-[44px] xl:text-[48px] text-slate-900 leading-[1.4] tracking-tight"
          >
            Cutting-Edge Technologies Across{' '}
            <span className="bg-gradient-to-r from-brandBlue via-[#1479BD] to-brandSky bg-clip-text text-transparent">
              Dental, Cosmetic &amp; Body Fat Reduction
            </span>
          </h2>

          <p className="text-secondary text-sm sm:text-base lg:text-[17px] mt-3.5 leading-relaxed max-w-2xl font-medium">
            Every procedure at Jerush centres is driven by international medical-grade technology — combining 3D digital accuracy, aesthetic laser renewal, and non-invasive body fat reduction.
          </p>
        </motion.div>

        {/* ─── 2. REFINED 3x1 UNIT SHOWCASE GRID (LIVE SYNCED WITH ADMIN GALLERY) ─── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 lg:gap-7 xl:gap-8">
          {TECHNOLOGY_UNIT_CARDS.map((unit, idx) => {
            const liveInfo = unitPhotosMap[unit.id];
            const imageSrc = liveInfo?.cover || unit.fallbackImage;
            const photoCount = liveInfo?.count || 0;

            return (
              <motion.div
                key={unit.id}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some', margin: '0px 0px -70px 0px' }}
                transition={{ duration: 1.15, delay: 0.2 + idx * 0.25, ease: SMOOTH_EASE }}
                whileHover={{ y: -8, transition: { duration: 0.28, ease: 'easeOut' } }}
              >
                <Link
                  to={unit.link}
                  style={{
                    WebkitMaskImage: '-webkit-radial-gradient(white, black)',
                    maskImage: 'radial-gradient(white, black)'
                  }}
                  className="group relative h-[460px] sm:h-[510px] lg:h-[520px] xl:h-[560px] rounded-[28px] overflow-hidden bg-slate-900 isolate border border-slate-200/80 shadow-[0_10px_30px_rgba(15,23,42,0.07)] hover:shadow-[0_24px_54px_rgba(20,121,189,0.24)] hover:border-brandSky/60 transition-all duration-300 flex flex-col justify-end p-6 sm:p-7 xl:p-8 cursor-pointer"
                >
                  {/* Full-Bleed Edge-to-Edge Equipment Photo */}
                  <img
                    key={imageSrc}
                    src={imageSrc}
                    alt={unit.title}
                    onError={(e) => {
                      if (e.currentTarget.dataset.fallbackApplied !== '1' && unit.fallbackImage) {
                        e.currentTarget.dataset.fallbackApplied = '1';
                        e.currentTarget.src = unit.fallbackImage;
                      }
                    }}
                    className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                    loading="lazy"
                    decoding="async"
                  />

                  {/* Balanced Bottom-Only Dark Scrim (keeps the upper equipment photo bright & crystal clear) */}
                  <div
                    className="absolute inset-x-0 bottom-0 h-60 sm:h-64 pointer-events-none z-10"
                    style={{
                      background:
                        'linear-gradient(to top, rgba(2, 6, 23, 0.92) 0%, rgba(2, 6, 23, 0.58) 52%, rgba(2, 6, 23, 0) 100%)'
                    }}
                  />

                  {/* Crisp Content Footer */}
                  <div className="relative z-20">
                    {/* Subtle Unit Tag */}
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-950/75 backdrop-blur-md border border-white/15 mb-3 shadow-xs">
                      <span className={`w-1.5 h-1.5 rounded-full ${unit.dotClass}`} />
                      <span className={`text-[10px] font-extrabold tracking-[0.16em] uppercase font-headline ${unit.labelClass}`}>
                        {unit.label}
                      </span>
                      {photoCount > 0 && (
                        <span className="text-[10px] font-bold text-white/75 ml-0.5">
                          · {photoCount}
                        </span>
                      )}
                    </div>

                    {/* Unit Title */}
                    <h3 className="font-headline font-extrabold text-[19px] sm:text-[21px] xl:text-2xl text-white leading-snug tracking-tight group-hover:text-brandSky transition-colors drop-shadow-sm">
                      {unit.title}
                    </h3>

                    {/* Subtitle */}
                    <p className="text-slate-200/90 text-xs sm:text-[13.5px] font-medium mt-1.5 line-clamp-1">
                      {unit.subtitle}
                    </p>

                    {/* Action Link Row */}
                    <div className="mt-4 pt-3.5 border-t border-white/15 flex items-center justify-between text-xs font-headline font-bold text-white/95 group-hover:text-brandSky transition-colors">
                      <span className="uppercase tracking-wider text-[11px] font-bold">
                        Explore {unit.label}
                      </span>
                      <div className="w-8 h-8 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-white group-hover:bg-gradient-to-r group-hover:from-brandBlue group-hover:to-brandSky group-hover:border-transparent group-hover:shadow-[0_4px_14px_rgba(20,121,189,0.45)] flex items-center justify-center transition-all duration-300 group-hover:scale-110">
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>

        {/* ─── 3. VIEW MORE AT BOTTOM ─── */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some', margin: '0px 0px -60px 0px' }}
          transition={{ duration: 1.05, delay: 0.45, ease: SMOOTH_EASE }}
          className="mt-7 sm:mt-11 lg:mt-14 text-center"
        >
          <Link
            to="/technologies"
            className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-gradient-to-r from-brandBlue to-brandSky text-white font-headline font-bold text-xs uppercase tracking-wider shadow-md hover:shadow-xl hover:scale-[1.02] active:scale-95 transition-all cursor-pointer"
          >
            <span>View All Technologies &amp; Equipment</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
