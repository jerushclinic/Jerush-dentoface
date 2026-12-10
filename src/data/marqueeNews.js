export const defaultMarqueeSettings = {
  enabled: false,
  speed: 'normal', // 'slow' (90s), 'normal' (60s), 'fast' (35s)
  pauseOnHover: true,
  theme: 'dark-gradient', // 'dark-gradient', 'brand-blue', 'sky-glow', 'emerald-notice', 'amber-alert'
  showLiveBadge: true,
  liveBadgeText: 'LIVE UPDATES',
};

export const defaultMarqueeItems = [
  {
    id: 1,
    title: 'International Dental & Skin Consultation — Priority Specialist Booking!',
    badge: 'FEATURED',
    badgeColor: 'bg-emerald-500 text-white',
    link: '/contact',
    linkText: 'Book Consultation',
    isActive: true,
    priority: 1,
  },
  {
    id: 2,
    title: 'German 3D Intraoral Scanning & Jerushaligne Clear Aligners available across all Jerush Centres.',
    badge: 'NEW TECH',
    badgeColor: 'bg-brandSky text-white',
    link: '/dental-care/orthodontic-care/clear-aligners-jerushaligne',
    linkText: 'Explore Aligners',
    isActive: true,
    priority: 2,
  },
  {
    id: 3,
    title: '24/7 Emergency Dental & Maxillofacial Care Line: Call +91 94891 60055',
    badge: 'HELPLINE',
    badgeColor: 'bg-rose-500 text-white',
    link: 'tel:+919489160055',
    linkText: 'Call Helpline',
    isActive: true,
    priority: 3,
  },
  {
    id: 4,
    title: 'UAE Regional Desk — Personalised Smile Makeovers & Laser Dermatology Consultations',
    badge: 'UAE DESK',
    badgeColor: 'bg-amber-500 text-slate-950 font-bold',
    link: 'tel:+971507253105',
    linkText: 'Call UAE Centre',
    isActive: true,
    priority: 4,
  },
  {
    id: 5,
    title: 'Advanced Hair Restoration & Micro-FUE / GFC Diagnostics with Certified Specialists',
    badge: 'FEATURED',
    badgeColor: 'bg-purple-500 text-white',
    link: '/hair-restoration-treatments/hair-transplant',
    linkText: 'Learn More',
    isActive: true,
    priority: 5,
  },
];
