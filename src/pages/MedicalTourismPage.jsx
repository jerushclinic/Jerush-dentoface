import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { enquiryService } from '../services/enquiryService';
import { useFormSecurity, HoneypotField } from '../utils/formSecurity';
import RecaptchaWidget from '../components/common/RecaptchaWidget';
import {
  getPhoneRuleByDialCode,
  sanitizePhoneForCountry,
  validatePhoneForCountry
} from '../utils/phoneCountryRules';
import {
  Calendar,
  ArrowRight,
  Play,
  ChevronRight,
  ChevronLeft,
  MapPin,
  Car,
  Star,
  Quote,
  X,
  CheckCircle2,
  Sparkles,
  Maximize2,
  Globe,
  ChevronDown,
  RotateCcw
} from 'lucide-react';

// Section 1: Hero Carousel Nearby Destinations Data
const HERO_DESTINATIONS = [
  {
    name: 'Vivekananda Rock Memorial',
    image: '/images/medical-tourism/thuckalay-kanyakumari/vivekananda-rock.webp',
    meta: '34 km | ~ 50 min',
    location: 'Kanyakumari Coast'
  },
  {
    name: 'Thirparappu Waterfalls',
    image: '/images/medical-tourism/thuckalay-kanyakumari/thirparappu-waterfalls-pavilion-view.webp',
    meta: '25 km | ~ 40 min',
    location: 'Kodayar River'
  },
  {
    name: 'Padmanabhapuram Palace',
    image: '/images/medical-tourism/thuckalay-kanyakumari/padmanabhapuram-palace.webp',
    meta: '8 km | ~ 15 min',
    location: 'Thuckalay Heritage'
  },
  {
    name: 'Muttom Beach',
    image: '/images/medical-tourism/thuckalay-kanyakumari/muttom-beach.webp',
    meta: '28 km | ~ 45 min',
    location: 'Coastal Lighthouse & Cliffs'
  },
  {
    name: 'Mathur Aqueduct',
    image: '/images/medical-tourism/thuckalay-kanyakumari/mathur-aqueduct.webp',
    meta: '32 km | ~ 50 min',
    location: 'Paharali River Valley'
  },
  {
    name: 'Chitharal Jain Monuments',
    image: '/images/medical-tourism/thuckalay-kanyakumari/chitharal-jain-monuments.webp',
    meta: '18 km | ~ 30 min',
    location: 'Ancient Hilltop Heritage'
  },
  {
    name: 'Suchindram Temple',
    image: '/images/medical-tourism/thuckalay-kanyakumari/suchindram-temple.webp',
    meta: '26 km | ~ 40 min',
    location: 'Thanumalayan Temple'
  },
  {
    name: 'Udhayagiri Fort',
    image: '/images/medical-tourism/thuckalay-kanyakumari/udhayagiri-fort.webp',
    meta: '12 km | ~ 20 min',
    location: 'De Lannoy Memorial Fort'
  }
];

// Section 2: Regional Destinations Data (Thuckalay, Chennai, Trichy)
const REGIONAL_DESTINATIONS = {
  thuckalay: [
    {
      name: 'Vivekananda Rock Memorial',
      image: '/images/medical-tourism/thuckalay-kanyakumari/vivekananda-rock.webp',
      distance: '34 km',
      time: '50 min',
      category: 'Coastal Monument'
    },
    {
      name: 'Thirparappu Waterfalls',
      image: '/images/medical-tourism/thuckalay-kanyakumari/thirparappu-waterfalls-pavilion-view.webp',
      distance: '25 km',
      time: '40 min',
      category: 'Natural Falls'
    },
    {
      name: 'Padmanabhapuram Palace',
      image: '/images/medical-tourism/thuckalay-kanyakumari/padmanabhapuram-palace.webp',
      distance: '8 km',
      time: '15 min',
      category: 'Wooden Architecture'
    },
    {
      name: 'Muttom Beach',
      image: '/images/medical-tourism/thuckalay-kanyakumari/kanyakumari.webp',
      distance: '28 km',
      time: '45 min',
      category: 'Cliff & Lighthouse'
    },
    {
      name: 'Mathur Aqueduct',
      image: '/images/medical-tourism/thuckalay-kanyakumari/mathur-aqueduct.webp',
      distance: '32 km',
      time: '50 min',
      category: 'Trough Bridge'
    },
    {
      name: 'Chitharal Jain Monuments',
      image: '/images/medical-tourism/thuckalay-kanyakumari/chitharal-jain-monuments.webp',
      distance: '18 km',
      time: '30 min',
      category: 'Hilltop Rock Relics'
    },
    {
      name: 'Suchindram Thanumalayan Temple',
      image: '/images/medical-tourism/thuckalay-kanyakumari/suchindram-temple.webp',
      distance: '26 km',
      time: '40 min',
      category: 'Sculpted Heritage'
    },
    {
      name: 'Udhayagiri Fort & Bio-Park',
      image: '/images/medical-tourism/thuckalay-kanyakumari/udhayagiri-fort.webp',
      distance: '12 km',
      time: '20 min',
      category: 'Historic Bastion'
    }
  ],
  chennai: [
    {
      name: 'Marina Beach & Lighthouse',
      image: '/images/medical-tourism/chennai/marina-beach-chennai.webp',
      distance: '14 km',
      time: '30 min',
      category: 'Golden Shoreline'
    },
    {
      name: 'Mahabalipuram Shore Temples',
      image: '/images/medical-tourism/chennai/mahabalipuram.webp',
      distance: '42 km',
      time: '60 min',
      category: 'UNESCO World Heritage'
    },
    {
      name: 'Kapaleeshwarar Temple, Mylapore',
      image: '/images/medical-tourism/chennai/kapaleeshwarar-temple-mylapore-chennai.webp',
      distance: '12 km',
      time: '25 min',
      category: 'Dravidian Architecture'
    },
    {
      name: 'DakshinaChitra Heritage Village',
      image: '/images/medical-tourism/chennai/dakshinachitra-museum-heritage-house-chennai.webp',
      distance: '28 km',
      time: '45 min',
      category: 'Living Museum'
    },
    {
      name: 'Fort St. George & Museum',
      image: '/images/medical-tourism/chennai/fort-st-george-chennai-tamil-nadu-india.webp',
      distance: '16 km',
      time: '35 min',
      category: 'Colonial Landmark'
    },
    {
      name: 'Besant Nagar Beach & Promenade',
      image: '/images/medical-tourism/chennai/besant-nagar-beach-karl-schmidt-memorial-chennai.webp',
      distance: '15 km',
      time: '30 min',
      category: 'Serene Coastal Walk'
    },
    {
      name: 'VGP Marine Kingdom & Aqua Tunnel',
      image: '/images/medical-tourism/chennai/vgp-marine-kingdom-chennai.webp',
      distance: '30 km',
      time: '45 min',
      category: 'Underwater Oceanarium'
    },
    {
      name: 'Guindy National Park & Green Oasis',
      image: '/images/medical-tourism/chennai/guindy-national-childrens-park.webp',
      distance: '10 km',
      time: '20 min',
      category: 'Urban Sanctuary'
    }
  ],
  trichy: [
    {
      name: 'Rockfort Ucchi Pillayar Temple',
      image: '/images/medical-tourism/trichy/rock-fort-temple-trichy.webp',
      distance: '6 km',
      time: '15 min',
      category: 'Ancient Citadel Rock'
    },
    {
      name: 'Srirangam Ranganathaswamy Temple',
      image: '/images/medical-tourism/trichy/ranganathaswamy-temple-srirangam-trichy.webp',
      distance: '9 km',
      time: '20 min',
      category: 'Grandest Temple Complex'
    },
    {
      name: 'Grand Anicut (Kallanai Dam)',
      image: '/images/medical-tourism/trichy/kallanai-dam-trichy.webp',
      distance: '18 km',
      time: '35 min',
      category: 'Ancient Engineering Marvel'
    },
    {
      name: 'Mukkombu Upper Dam & River Park',
      image: '/images/medical-tourism/trichy/mukkombu-dam-trichy.webp',
      distance: '15 km',
      time: '30 min',
      category: 'Scenic River Confluence'
    },
    {
      name: 'Tropical Butterfly Conservatory',
      image: '/images/medical-tourism/trichy/tropical-butterfly-conservatory-trichy.webp',
      distance: '14 km',
      time: '25 min',
      category: 'Asia’s Largest Bio-Park'
    },
    {
      name: 'Pullambadi Silk Weaving Village',
      image: '/images/medical-tourism/trichy/pullambadi-silk-village-trichy.webp',
      distance: '28 km',
      time: '45 min',
      category: 'Traditional Handloom'
    }
  ]
};

const LOCATION_TABS = [
  { id: 'thuckalay', label: 'Near Thuckalay' },
  { id: 'chennai', label: 'Near Chennai' },
  { id: 'trichy', label: 'Near Trichy' }
];

// Section 3: Medical Tourism Package 8 Core Inclusions Data
const PACKAGE_INCLUSIONS = [
  {
    title: 'Airport Pickup & Drop',
    desc: 'Seamless transfers from international & domestic airports',
    icon: '/images/medical-tourism/pickup-drop.webp',
    tag: 'Transit',
    hoverText: 'group-hover/item:text-[#1E97D4]',
    hoverBg: 'hover:bg-sky-50/50'
  },
  {
    title: 'Comfortable Accommodation',
    desc: 'Premium hotel and recovery suites suited for healing',
    icon: '/images/medical-tourism/accommodation.webp',
    tag: 'Stay',
    hoverText: 'group-hover/item:text-[#D97706]',
    hoverBg: 'hover:bg-amber-50/50'
  },
  {
    title: 'Food & Meal Arrangements',
    desc: 'Customised dietary plans and nourishing dining',
    icon: '/images/medical-tourism/food.webp',
    tag: 'Nutrition',
    hoverText: 'group-hover/item:text-[#0284C7]',
    hoverBg: 'hover:bg-sky-50/50'
  },
  {
    title: 'Local Transportation',
    desc: 'Chauffeur-driven local transit between clinic and stay',
    icon: '/images/medical-tourism/car-parking.webp',
    tag: 'Mobility',
    hoverText: 'group-hover/item:text-[#EA580C]',
    hoverBg: 'hover:bg-orange-50/50'
  },
  {
    title: 'Dental, Skin, Hair & Body Treatment Coordination',
    desc: 'Full clinical planning with board-certified specialists',
    icon: '/images/medical-tourism/medical.webp',
    tag: 'Clinical',
    hoverText: 'group-hover/item:text-[#0D9488]',
    hoverBg: 'hover:bg-teal-50/50'
  },
  {
    title: 'Nearby Sightseeing',
    desc: 'Curated relaxing tours of coastal & cultural landmarks',
    icon: '/images/medical-tourism/sightseeing.webp',
    tag: 'Leisure',
    hoverText: 'group-hover/item:text-[#7C3AED]',
    hoverBg: 'hover:bg-purple-50/50'
  },
  {
    title: 'Dedicated Patient Assistance',
    desc: '24/7 personal coordinator & language concierge',
    icon: '/images/medical-tourism/patient-assistance.webp',
    tag: 'Support',
    hoverText: 'group-hover/item:text-[#0891B2]',
    hoverBg: 'hover:bg-cyan-50/50'
  },
  {
    title: 'Return Travel Coordination',
    desc: 'Post-op clearances, fit-to-fly certificates & departure care',
    icon: '/images/medical-tourism/return-travel.webp',
    tag: 'Safe Return',
    hoverText: 'group-hover/item:text-[#2853A4]',
    hoverBg: 'hover:bg-blue-50/50'
  }
];

// Section 4: Jerushaligne Clear Aligners Website & Features
const JERUSHALIGNE_WEBSITE_URL = 'https://jerushaligne.com/best-invisible-aligners';

const JERUSHALIGNE_FEATURES = [
  {
    line1: 'Virtually',
    line2: 'Invisible',
    badge: '100% Discreet',
    icon: '/images/medical-tourism/virtually-insvisible.webp'
  },
  {
    line1: 'Removable',
    line2: '& Convenient',
    badge: 'Eat & Brush Freely',
    icon: '/images/medical-tourism/removable-and-convenient.webp'
  },
  {
    line1: 'Digital',
    line2: 'Smile Plan',
    badge: '3D Simulation',
    icon: '/images/medical-tourism/digital-smile-plan.webp'
  },
  {
    line1: 'Comfortable',
    line2: '& Hygienic',
    badge: 'Zero Metal Wires',
    icon: '/images/medical-tourism/comfort-and-hygenic.webp'
  }
];

// Crisp Circular SVG Flag Badges (Cross-platform safe on Windows/macOS/Mobile)
function CountryFlagIcon({ code, className = 'w-5 h-5' }) {
  const uid = React.useId().replace(/:/g, '');
  if (code === 'uk') {
    const clipId = `uk-clip-${uid}`;
    return (
      <svg viewBox="0 0 60 60" className={`${className} rounded-full shrink-0 shadow-xs ring-1 ring-slate-900/10`} aria-hidden="true">
        <clipPath id={clipId}><circle cx="30" cy="30" r="30" /></clipPath>
        <g clipPath={`url(#${clipId})`}>
          <rect width="60" height="60" fill="#012169" />
          <path d="M0,0 L60,60 M60,0 L0,60" stroke="#fff" strokeWidth="10" />
          <path d="M0,0 L60,60 M60,0 L0,60" stroke="#C8102E" strokeWidth="6" />
          <path d="M30,0 V60 M0,30 H60" stroke="#fff" strokeWidth="16" />
          <path d="M30,0 V60 M0,30 H60" stroke="#C8102E" strokeWidth="10" />
        </g>
      </svg>
    );
  }
  if (code === 'china') {
    const clipId = `cn-clip-${uid}`;
    return (
      <svg viewBox="0 0 60 60" className={`${className} rounded-full shrink-0 shadow-sm ring-1 ring-slate-900/10`} aria-hidden="true">
        <clipPath id={clipId}><circle cx="30" cy="30" r="30" /></clipPath>
        <g clipPath={`url(#${clipId})`}>
          <rect width="60" height="60" fill="#DE2910" />
          <polygon points="18,9 20.2,15.8 27.3,15.8 21.5,20 23.7,26.8 18,22.6 12.3,26.8 14.5,20 8.7,15.8 15.8,15.8" fill="#FFDE00" />
          <polygon points="33,7 33.9,9.6 36.6,9.6 34.4,11.2 35.2,13.8 33,12.2 30.8,13.8 31.6,11.2 29.4,9.6 32.1,9.6" fill="#FFDE00" />
          <polygon points="38,14 38.9,16.6 41.6,16.6 39.4,18.2 40.2,20.8 38,19.2 35.8,20.8 36.6,18.2 34.4,16.6 37.1,16.6" fill="#FFDE00" />
          <polygon points="38,24 38.9,26.6 41.6,26.6 39.4,28.2 40.2,30.8 38,29.2 35.8,30.8 36.6,28.2 34.4,26.6 37.1,26.6" fill="#FFDE00" />
          <polygon points="33,31 33.9,33.6 36.6,33.6 34.4,35.2 35.2,37.8 33,36.2 30.8,37.8 31.6,35.2 29.4,33.6 32.1,33.6" fill="#FFDE00" />
        </g>
      </svg>
    );
  }
  return null;
}

// Section 5: International Patient Stories Highlight Icons
const SEC5_HIGHLIGHT_PILLARS = [
  {
    title: 'Travel, Treat & Explore',
    subtitle: 'Curated dental & wellness holidays',
    icon: '/images/medical-tourism/coastal-travel.webp'
  },
  {
    title: 'Personalised Care',
    subtitle: 'Tailored treatment & recovery support',
    icon: '/images/medical-tourism/tooth-care.webp'
  },
  {
    title: 'Patients from 10+ Countries',
    subtitle: 'Trusted across 3 Tamil Nadu Centres',
    icon: '/images/medical-tourism/community.webp'
  }
];

// Section 5: Featured International Patient Reviews (Thuckalay, Trichy, Chennai)
const PATIENT_STORIES_SEC5 = [
  {
    id: 'chris-rodrek-thuckalay',
    name: 'Chris Rodrek',
    country: 'United Kingdom',
    countryCode: 'uk',
    branch: 'Thuckalay Centre',
    branchShort: 'Thuckalay',
    treatment: 'Dental Implant',
    procedure: 'Single-Tooth Dental Implant & Ceramic Crown',
    image: '/images/medical-tourism/reviews/chris-rodrek-dental-implant.webp',
    portraitShiftX: '-14.5%',
    quote: 'Travelling from the UK to Jerush Thuckalay for my front dental implant was the finest decision I made. From airport pickup to 3D guided placement and Kanyakumari coastal sightseeing, my new smile feels completely natural.',
    journeyNote: '5-Day Smile & Kanyakumari Coastal Stay',
    rating: 5
  },
  {
    id: 'taium-sen-trichy',
    name: 'Taium Sen',
    country: 'China',
    countryCode: 'china',
    branch: 'Trichy Centre',
    branchShort: 'Trichy',
    treatment: 'Crowns & Bridges',
    procedure: '3-Unit CAD/CAM Zirconia Bridge Restoration',
    image: '/images/medical-tourism/reviews/taium-sen-crowns-bridges.webp',
    portraitShiftX: '-10.5%',
    quote: 'I visited Jerush Trichy for my dental bridge and was genuinely impressed by the digital shade precision and gentle care. Exploring Srirangam and Rockfort while my crowns were crafted turned treatment into a relaxing holiday.',
    journeyNote: '4-Day Dental Restoration & Heritage Tour',
    rating: 5
  },
  {
    id: 'belmert-diana-chennai',
    name: 'Belmert Diana',
    country: 'United Kingdom',
    countryCode: 'uk',
    branch: 'Chennai Centre',
    branchShort: 'Chennai',
    treatment: 'Scar Removal',
    procedure: 'Fractional CO2 Laser Neck Scar Revision',
    image: '/images/medical-tourism/reviews/belmert-diana-net scar-removal.webp',
    portraitShiftX: '-13.5%',
    quote: 'After years of feeling self-conscious about my neck surgical scar, the laser dermatology team at Jerush Chennai restored smooth skin texture gently and professionally. Their warmth and structured aftercare gave me renewed confidence.',
    journeyNote: '6-Day Laser Dermatology & Chennai Coastal Stay',
    rating: 5
  }
];

// Section 6: Sequential Medical Tourism Journey Timeline Steps (Subpixel-aligned to stemCenterY / stemEndX of 196x294 blue-arc-timeline.webp)
const SEC6_TIMELINE_STEPS = [
  {
    step: '01',
    title: 'Travel & Airport Assistance',
    subtitle: 'Personalised welcome & chauffeur pickup',
    icon: '/images/medical-tourism/from-pickup.webp',
    topPx: 24,
    leftPx: 124
  },
  {
    step: '02',
    title: 'Accommodation & Stay',
    subtitle: 'Handpicked suites near our Centres',
    icon: '/images/medical-tourism/top-notch-stay.webp',
    topPx: 103,
    leftPx: 72
  },
  {
    step: '03',
    title: 'Treatment Coordination',
    subtitle: 'Dental, Skin, Hair & Body specialists',
    icon: '/images/medical-tourism/medical-services.webp',
    topPx: 165,
    leftPx: 92
  },
  {
    step: '04',
    title: 'Safe Return & Airport Drop-off',
    subtitle: 'Fit-to-fly clearance & departure care',
    icon: '/images/medical-tourism/airport-drop-off.webp',
    topPx: 228,
    leftPx: 122
  }
];

// Section 6: International Enquiry Country & Dial Code Options
const SEC6_COUNTRIES = [
  { name: 'United Kingdom', dial: '+44', code: 'uk' },
  { name: 'United States', dial: '+1', code: 'us' },
  { name: 'United Arab Emirates', dial: '+971', code: 'ae' },
  { name: 'Australia', dial: '+61', code: 'au' },
  { name: 'Singapore', dial: '+65', code: 'sg' },
  { name: 'China', dial: '+86', code: 'china' },
  { name: 'Canada', dial: '+1', code: 'ca' },
  { name: 'Germany', dial: '+49', code: 'de' },
  { name: 'France', dial: '+33', code: 'fr' },
  { name: 'Malaysia', dial: '+60', code: 'my' },
  { name: 'Maldives', dial: '+960', code: 'mv' },
  { name: 'Sri Lanka', dial: '+94', code: 'lk' },
  { name: 'Oman', dial: '+968', code: 'om' },
  { name: 'Saudi Arabia', dial: '+966', code: 'sa' },
  { name: 'India', dial: '+91', code: 'in' },
  { name: 'Other Country', dial: '+44', code: 'other' }
];

// Section 6: Enquiry Form Treatment Interests
const SEC6_TREATMENT_OPTIONS = [
  { id: 'Dental', label: 'Dental', icon: '/images/medical-tourism/icons/tooth.webp' },
  { id: 'Skin', label: 'Skin', icon: '/images/medical-tourism/icons/skincare-face.webp' },
  { id: 'Hair', label: 'Hair', icon: '/images/medical-tourism/icons/hair-follicle.webp' },
  { id: 'Body', label: 'Body', icon: '/images/medical-tourism/icons/human-body.webp' }
];

// Section 3B: Clinical Medical Tourism Packages (Dental, Skin, Hair, Body)
const CLINICAL_TOURISM_PACKAGES = [
  {
    id: 'Dental',
    title: 'Dental',
    icon: '/images/medical-tourism/icons/tooth.webp',
    image: '/images/medical-services/home-showcase/dental/clear-aligner.webp',
    imageAlt: 'Jerush Digital Dental and Clear Aligner Care',
    heroHeightClass: 'h-32 sm:h-36',
    compactCards: true,
    headerGradient: 'from-[#064BA8] via-[#0B67DE] to-[#0095EA]',
    pillarBg: 'from-[#EFF6FF] via-[#F7FAFF] to-white',
    pillarBorder: 'border-sky-200/75',
    checkColor: 'text-[#0B67DE]',
    ctaStyle: 'bg-[#E6F1FF] hover:bg-[#0B67DE] text-[#064BA8] hover:text-white border-sky-200/90',
    packages: [
      {
        id: 'dental-implant',
        title: 'Dental Implant',
        items: [
          'Doctor consultation',
          'Digital x-ray',
          'Digital Impression',
          'Implant Planning',
          'Full-mouth scaling',
          'Implant Placement',
          'Post-treatment evaluation'
        ]
      },
      {
        id: 'aligner',
        title: 'Aligner',
        highlightText: '(within 2 days at an affordable price)',
        featured: true,
        items: [
          'Orthodontic consultation',
          'Digital X-rays',
          'Scaling and Polishing',
          'Digital Impression',
          'Clear Aligner treatment planning',
          'Aligner Delivery and fixation'
        ]
      },
      {
        id: 'complete-dental-health',
        title: 'Complete Dental Health',
        items: [
          'Comprehensive dental consultation',
          'Digital X-rays (as required)',
          'Oral cancer Screening',
          'Scaling & Polishing',
          'Cavity assessments',
          'Treatment recommendations',
          'Preventive dental care instructions'
        ]
      }
    ]
  },
  {
    id: 'Skin',
    title: 'Skin',
    icon: '/images/medical-tourism/icons/skincare-face.webp',
    image: '/images/medical-services/home-showcase/skin/hydrafacial-1.webp',
    imageAlt: 'Jerush Hydrafacial and Cosmetic Skin Laser Suite',
    heroHeightClass: 'h-40 sm:h-44',
    headerGradient: 'from-[#0776BA] via-[#1396DE] to-[#39B6F2]',
    pillarBg: 'from-[#EDF9FF] via-[#F6FBFF] to-white',
    pillarBorder: 'border-sky-200/75',
    checkColor: 'text-[#0E86CC]',
    ctaStyle: 'bg-[#E5F6FF] hover:bg-[#0E86CC] text-[#0776BA] hover:text-white border-sky-200/90',
    bottomShowcase: {
      title: 'Pico Laser & CO2 Resurfacing',
      subtitle: 'Targeted pigmentation, scar & skin brightening care',
      images: [
        {
          src: '/images/medical-services/home-showcase/skin/pigmentation-removal.webp',
          alt: 'Jerush Pigmentation & Laser Skin Treatment'
        },
        {
          src: '/images/medical-services/home-showcase/skin/co2-laser-therapy.webp',
          alt: 'Jerush CO2 Laser Skin Rejuvenation'
        }
      ]
    },
    packages: [
      {
        id: 'advanced-aesthetic-treatments',
        title: 'Advanced Aesthetic Treatments',
        items: [
          'Skin analysis',
          'Chin Contouring',
          'Pico Laser & Tattoo removal',
          'Pigmentation & Scar removal',
          'Skin Brightening'
        ]
      },
      {
        id: 'skin-rejuvenation-care',
        title: 'Skin Rejuvenation & Care',
        items: [
          'Hydrafacial',
          'Chemical Peel',
          'Anti-ageing skin treatments',
          'Skin rejuvenations',
          'Acne treatments',
          'Co2 laser treatments'
        ]
      }
    ]
  },
  {
    id: 'Hair',
    title: 'Hair',
    icon: '/images/medical-tourism/icons/hair-follicle.webp',
    image: '/images/medical-services/home-showcase/hair/hair-transplant.webp',
    imageAlt: 'Jerush Hair Restoration and Trichology Care',
    heroHeightClass: 'h-40 sm:h-44',
    headerGradient: 'from-[#0A7784] via-[#0E929E] to-[#2CB6C2]',
    pillarBg: 'from-[#ECF9FA] via-[#F5FCFC] to-white',
    pillarBorder: 'border-teal-200/75',
    checkColor: 'text-[#0E8B96]',
    ctaStyle: 'bg-[#E4F7F8] hover:bg-[#0E8B96] text-[#0A7784] hover:text-white border-teal-200/90',
    bottomShowcase: {
      title: 'PRP / GFC & Scalp Therapy',
      subtitle: 'Follicular analysis, scalp therapy & regrowth boosters',
      images: [
        {
          src: '/images/medical-services/home-showcase/hair/gfc-hair-therapy.webp',
          alt: 'Jerush GFC Hair Growth Treatment'
        },
        {
          src: '/images/medical-services/home-showcase/hair/scalp-treatment.webp',
          alt: 'Jerush Complete Hair & Scalp Care'
        }
      ]
    },
    packages: [
      {
        id: 'hair-restoration',
        title: 'Hair Restoration',
        items: [
          'Doctor Consultation',
          'Hair and scalp analysis',
          'Medical Checkup (Lab)',
          'Donor area assessment',
          'Hair Transplant',
          'PRP/GFC or other hair growth treatments'
        ]
      },
      {
        id: 'complete-hair-scalp-care',
        title: 'Complete Hair & Scalp Care',
        items: [
          'Scalp examination',
          'Dandruff assessment',
          'Hair fall evaluation',
          'Scalp treatment',
          'Hair growth treatment'
        ]
      }
    ]
  },
  {
    id: 'Body',
    title: 'Body',
    icon: '/images/medical-tourism/icons/human-body.webp',
    image: '/images/medical-services/home-showcase/body/em-sculpting.webp',
    imageAlt: 'Jerush EM Sculpting and Body Contouring Treatment',
    heroHeightClass: 'h-44 sm:h-48',
    headerGradient: 'from-[#3D46B5] via-[#535DD2] to-[#747EE8]',
    pillarBg: 'from-[#F1F2FF] via-[#F8F9FF] to-white',
    pillarBorder: 'border-indigo-200/75',
    checkColor: 'text-[#515AD0]',
    ctaStyle: 'bg-[#ECEEFF] hover:bg-[#515AD0] text-[#3D46B5] hover:text-white border-indigo-200/90',
    bottomShowcase: {
      title: 'RF Treatment & Result Analysis',
      subtitle: 'Medical checkup, RF body sculpting & tailored nutrition guidance',
      images: [
        {
          src: '/images/medical-services/home-showcase/body/rf-body-contour.webp',
          alt: 'Jerush RF Body Contouring Treatment'
        }
      ]
    },
    packages: [
      {
        id: 'body-contouring',
        title: 'Body Contouring',
        items: [
          'Doctor Consultation',
          'Medical Checkup',
          'Physical Parameter Assessment',
          'EM Sculpting',
          'RF treatment',
          'Nutrition Advice',
          'Result Analysis'
        ]
      }
    ]
  }
];

export default function MedicalTourismPage() {
  // ─── Section 1 (Hero Carousel) State ─────────────────────────────
  const heroCarouselRef = useRef(null);
  const [heroIsPaused, setHeroIsPaused] = useState(false);

  // ─── Section 2 (Regional Destinations) State ─────────────────────
  const [activeRegion, setActiveRegion] = useState('thuckalay');
  const sec2CarouselRef = useRef(null);
  const [sec2IsPaused, setSec2IsPaused] = useState(false);
  const [sec2ActiveIdx, setSec2ActiveIdx] = useState(0);

  // ─── Section 5 (International Patient Stories) State ─────────────
  const [activeStoryIdx, setActiveStoryIdx] = useState(0);
  const [sec5IsPaused, setSec5IsPaused] = useState(false);
  const [selectedStoryModal, setSelectedStoryModal] = useState(null);
  const sec5ThumbsRef = useRef(null);

  // ─── Section 6 (International Enquiry & Timeline) State ──────────
  const [sec6ActiveStep, setSec6ActiveStep] = useState(0);
  const [enquiryForm, setEnquiryForm] = useState({
    fullName: '',
    email: '',
    dialCode: '+44',
    phone: '',
    country: 'United Kingdom',
    arrivalDate: '',
    arrivalTime: '',
    treatments: ['Dental'],
    message: ''
  });
  const [enquirySubmitting, setEnquirySubmitting] = useState(false);
  const [enquiryError, setEnquiryError] = useState('');
  const [submittedEnquiry, setSubmittedEnquiry] = useState(null);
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

  const handleSelectClinicalPackage = (disciplineId, packageTitle = '') => {
    setSubmittedEnquiry(null);
    setEnquiryForm((prev) => {
      const nextTreatments = prev.treatments.includes(disciplineId)
        ? prev.treatments
        : [...prev.treatments, disciplineId];
      const nextMessage = packageTitle
        ? `Interested in the ${packageTitle} (${disciplineId}) medical tourism package.`
        : prev.message || `Interested in ${disciplineId} medical tourism packages.`;
      return {
        ...prev,
        treatments: nextTreatments,
        message: nextMessage
      };
    });
    const el = document.getElementById('international-enquiry');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  /** Redirect clicks anywhere in the Jerushaligne promotion section to jerushaligne.com (ignoring text-selection drags). */
  const handleOpenJerushaligneWebsite = () => {
    const selectedText = window.getSelection?.()?.toString?.() || '';
    if (selectedText.trim().length > 0) return;
    window.open(JERUSHALIGNE_WEBSITE_URL, '_blank', 'noopener,noreferrer');
  };

  // SEO Page Title and Meta updates
  useEffect(() => {
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) {
      metaDesc.setAttribute(
        'content',
        'Jerush coordinates airport pickup, personalised dental, skin and body treatment planning, luxury accommodation, meals, sightseeing and patient support for international visitors.'
      );
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  // ─── Section 1 Card-by-Card Scroll ──────────────────────────────
  const scrollHero = (direction = 'next') => {
    if (!heroCarouselRef.current) return;
    const container = heroCarouselRef.current;
    const firstCard = container.querySelector('[data-card]');
    const gap = 16;
    const cardWidth = firstCard ? firstCard.offsetWidth : 195;
    const step = cardWidth + gap;

    const maxScroll = container.scrollWidth - container.clientWidth;

    if (direction === 'next') {
      if (container.scrollLeft >= maxScroll - step / 2) {
        container.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        container.scrollBy({ left: step, behavior: 'smooth' });
      }
    } else {
      if (container.scrollLeft <= step / 2) {
        container.scrollTo({ left: maxScroll, behavior: 'smooth' });
      } else {
        container.scrollBy({ left: -step, behavior: 'smooth' });
      }
    }
  };

  // Section 1: 5-second automatic progression
  useEffect(() => {
    if (heroIsPaused) return;
    const timer = setInterval(() => {
      scrollHero('next');
    }, 5000);
    return () => clearInterval(timer);
  }, [heroIsPaused]);

  // ─── Section 2 Card-by-Card Scroll ──────────────────────────────
  const getSec2Metrics = () => {
    const container = sec2CarouselRef.current;
    if (!container) return null;
    const firstCard = container.querySelector('[data-sec2-card]');
    const gap = parseFloat(window.getComputedStyle(container).columnGap) || 16;
    const cardWidth = firstCard ? firstCard.offsetWidth : container.clientWidth;
    const step = cardWidth + gap;
    const maxScroll = Math.max(0, container.scrollWidth - container.clientWidth);
    const maxIdx = step > 0 ? Math.round(maxScroll / step) : 0;
    return { container, step, maxScroll, maxIdx };
  };

  const handleSec2Scroll = () => {
    const metrics = getSec2Metrics();
    if (!metrics || metrics.step <= 0) return;
    const idx = Math.min(
      metrics.maxIdx,
      Math.max(0, Math.round(metrics.container.scrollLeft / metrics.step))
    );
    setSec2ActiveIdx((prev) => (prev === idx ? prev : idx));
  };

  const scrollToSec2Index = (targetIdx) => {
    const metrics = getSec2Metrics();
    if (!metrics) return;
    const clamped = Math.min(metrics.maxIdx, Math.max(0, targetIdx));
    setSec2ActiveIdx(clamped);
    metrics.container.scrollTo({
      left: Math.min(clamped * metrics.step, metrics.maxScroll),
      behavior: 'smooth'
    });
  };

  const scrollSec2 = (direction = 'next') => {
    const metrics = getSec2Metrics();
    if (!metrics) return;
    const currentIdx = metrics.step > 0
      ? Math.round(metrics.container.scrollLeft / metrics.step)
      : sec2ActiveIdx;
    const targetIdx = direction === 'next'
      ? (currentIdx >= metrics.maxIdx ? 0 : currentIdx + 1)
      : (currentIdx <= 0 ? metrics.maxIdx : currentIdx - 1);
    scrollToSec2Index(targetIdx);
  };

  // Section 2: 5-second auto-slide per tab
  useEffect(() => {
    if (sec2IsPaused) return;
    const timer = setInterval(() => {
      scrollSec2('next');
    }, 5000);
    return () => clearInterval(timer);
  }, [sec2IsPaused, activeRegion]);

  // Reset scroll position on tab change
  const handleTabChange = (regionId) => {
    setActiveRegion(regionId);
    setSec2ActiveIdx(0);
    if (sec2CarouselRef.current) {
      sec2CarouselRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  };

  const currentRegionalList = REGIONAL_DESTINATIONS[activeRegion] || REGIONAL_DESTINATIONS.thuckalay;

  // ─── Section 5 Story Carousel Controls ───────────────────────────
  const activeStory = PATIENT_STORIES_SEC5[activeStoryIdx] || PATIENT_STORIES_SEC5[0];

  const handlePrevStory = () => {
    setActiveStoryIdx((prev) => (prev - 1 + PATIENT_STORIES_SEC5.length) % PATIENT_STORIES_SEC5.length);
  };

  const handleNextStory = () => {
    setActiveStoryIdx((prev) => (prev + 1) % PATIENT_STORIES_SEC5.length);
  };

  // Sync horizontal thumbnail scroll on mobile when active story changes
  useEffect(() => {
    const container = sec5ThumbsRef.current;
    if (!container) return;
    const activeBtn = container.querySelectorAll('[data-sec5-thumb]')[activeStoryIdx];
    if (activeBtn && container.scrollWidth > container.clientWidth) {
      const targetLeft = activeBtn.offsetLeft - container.clientWidth / 2 + activeBtn.clientWidth / 2;
      container.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    }
  }, [activeStoryIdx]);

  useEffect(() => {
    if (sec5IsPaused || selectedStoryModal) return;
    const timer = setInterval(() => {
      setActiveStoryIdx((prev) => (prev + 1) % PATIENT_STORIES_SEC5.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [sec5IsPaused, selectedStoryModal]);

  useEffect(() => {
    if (!selectedStoryModal) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setSelectedStoryModal(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedStoryModal]);

  // ─── Section 6 Sequential Timeline Pulse & Enquiry Handlers ─────
  useEffect(() => {
    const stepTimer = setInterval(() => {
      setSec6ActiveStep((prev) => (prev + 1) % SEC6_TIMELINE_STEPS.length);
    }, 2400);
    return () => clearInterval(stepTimer);
  }, []);

  const todayISO = new Date().toISOString().split('T')[0];

  const activeEnquiryPhoneRule = getPhoneRuleByDialCode(enquiryForm.dialCode);

  const handleEnquiryFieldChange = (e) => {
    const { name, value } = e.target;
    if (enquiryError) setEnquiryError('');
    if (name === 'country') {
      const matched = SEC6_COUNTRIES.find((c) => c.name === value);
      const nextDial = matched ? matched.dial : enquiryForm.dialCode;
      setEnquiryForm((prev) => ({
        ...prev,
        country: value,
        dialCode: nextDial,
        phone: sanitizePhoneForCountry(prev.phone, nextDial)
      }));
      return;
    }
    if (name === 'dialCode') {
      setEnquiryForm((prev) => ({
        ...prev,
        dialCode: value,
        phone: sanitizePhoneForCountry(prev.phone, value)
      }));
      return;
    }
    if (name === 'phone') {
      setEnquiryForm((prev) => ({
        ...prev,
        phone: sanitizePhoneForCountry(value, prev.dialCode)
      }));
      return;
    }
    setEnquiryForm((prev) => ({ ...prev, [name]: value }));
  };

  const toggleEnquiryTreatment = (treatmentId) => {
    setEnquiryForm((prev) => {
      const exists = prev.treatments.includes(treatmentId);
      const nextList = exists
        ? prev.treatments.filter((item) => item !== treatmentId)
        : [...prev.treatments, treatmentId];
      return {
        ...prev,
        treatments: nextList.length > 0 ? nextList : [treatmentId]
      };
    });
  };

  const handleEnquirySubmit = async (e) => {
    e.preventDefault();
    if (enquiryForm.fullName.trim().length < 2) {
      setEnquiryError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(enquiryForm.email.trim())) {
      setEnquiryError('Please enter a valid email address.');
      return;
    }
    const phoneErr = validatePhoneForCountry(enquiryForm.phone, enquiryForm.dialCode);
    if (phoneErr) {
      setEnquiryError(phoneErr);
      return;
    }

    const guard = validateBeforeSubmit({
      fullName: enquiryForm.fullName,
      email: enquiryForm.email,
      location: enquiryForm.country,
      message: enquiryForm.message
    });
    if (guard.silentBotDrop) {
      setSubmittedEnquiry({ ...enquiryForm });
      return;
    }
    if (guard.error) {
      setEnquiryError(guard.error);
      return;
    }

    setEnquiryError('');
    setEnquirySubmitting(true);
    const snapshot = { ...enquiryForm };

    try {
      await enquiryService.submitEnquiry({
        formType: 'medical-tourism',
        sourcePage: '/medical-tourism',
        fullName: enquiryForm.fullName.trim(),
        email: enquiryForm.email.trim(),
        countryCode: enquiryForm.dialCode,
        phone: enquiryForm.phone.trim(),
        country: enquiryForm.country,
        preferredDate: enquiryForm.arrivalDate,
        arrivalTime: enquiryForm.arrivalTime,
        treatments: enquiryForm.treatments,
        message: enquiryForm.message.trim(),
        ...getSecurityPayload()
      });
      setSubmittedEnquiry(snapshot);
      resetFormGuard();
    } catch (err) {
      resetRecaptcha();
      setEnquiryError(err?.message || 'Unable to submit enquiry right now. Please try again or reach our desk directly.');
    } finally {
      setEnquirySubmitting(false);
    }
  };

  const handleResetEnquiry = () => {
    setSubmittedEnquiry(null);
    resetFormGuard();
    setEnquiryForm({
      fullName: '',
      email: '',
      dialCode: '+44',
      phone: '',
      country: 'United Kingdom',
      arrivalDate: '',
      arrivalTime: '',
      treatments: ['Dental'],
      message: ''
    });
  };

  return (
    <div className="min-h-screen bg-[#071324] font-body text-slate-100 flex flex-col selection:bg-brandSky selection:text-white">

      {/* ─────────────────────────────────────────────────────────────
          SECTION 1: HERO BANNER (International Patient Care)
          Scenic Kanyakumari Sunset Backdrop + Medical Traveler Foreground + Seamless Cards
          Full-screen (100vh) on desktop so subsequent sections stay cleanly below the fold
      ────────────────────────────────────────────────────────────── */}
      <section id="medical-tourism-hero" className="relative w-full min-h-screen pt-24 sm:pt-28 lg:pt-28 xl:pt-32 pb-3 sm:pb-4 lg:pb-5 flex flex-col justify-between overflow-hidden bg-[#031530]">

        {/* Scenic Background Layer: Sunset Kanyakumari Coastal Horizon */}
        <div className="absolute inset-0 select-none pointer-events-none z-0">
          <img
            src="/images/medical-tourism/thuckalay-kanyakumari/kanyakumari.webp"
            alt="Kanyakumari Coast Sunset"
            className="w-full h-full object-cover object-[center_right] xl:object-right opacity-50 sm:opacity-60"
            loading="eager"
            fetchPriority="high"
          />

          {/* Deep Oceanic Navy Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#031530] via-[#052655]/95 via-35% md:via-48% to-[#031530]/25 md:to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#071324] via-transparent to-[#031530]/60 lg:to-[#031530]/40" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#031530]/85 via-transparent to-[#071324] opacity-95" />

          {/* Atmospheric Glow Spheres */}
          <div className="absolute top-1/4 left-10 w-96 h-96 bg-sky-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-16 left-1/3 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
        </div>

        {/* ─────────────────────────────────────────────────────────────
            Medical Traveler Cutout Foreground Layer (Desktop / Tablet)
            Calibrated for square crop (748x768) - shifted slightly leftward for optimal framing
        ────────────────────────────────────────────────────────────── */}
        <div className="hidden md:flex absolute right-[12%] md:right-[20%] lg:right-[25%] xl:right-[28%] 2xl:right-[31%] bottom-[155px] md:bottom-[165px] lg:bottom-[175px] xl:bottom-[185px] pointer-events-none select-none z-10 w-[340px] md:w-[390px] lg:w-[440px] xl:w-[480px] 2xl:w-[520px] items-end justify-end">
          <motion.img
            initial={{ opacity: 0, x: 25, scale: 0.95 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
            src="/images/medical-tourism/medical-traveler.webp"
            alt="International Medical Traveler at Jerush Hospital"
            className="w-full h-auto max-h-[420px] md:max-h-[460px] lg:max-h-[490px] xl:max-h-[520px] 2xl:max-h-[550px] object-contain object-bottom drop-shadow-[0_20px_45px_rgba(0,0,0,0.65)]"
            loading="eager"
            fetchPriority="high"
          />
        </div>

        {/* Hero Top Content Area */}
        <div className="relative z-20 jerush-container mx-auto px-4 sm:px-6 lg:px-8 w-full max-w-7xl pt-2 sm:pt-6">
          <div className="max-w-2xl lg:max-w-3xl">

            {/* Eyebrow Badge: INTERNATIONAL PATIENT CARE ─── */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-5"
            >
              <span className="font-headline font-bold text-xs sm:text-sm tracking-[0.22em] sm:tracking-[0.26em] text-sky-200 uppercase">
                INTERNATIONAL PATIENT CARE
              </span>
              <span className="h-[2px] w-10 sm:w-16 bg-gradient-to-r from-cyan-400 via-sky-300 to-transparent rounded-full shadow-[0_0_10px_rgba(34,211,238,0.9)]" />
            </motion.div>

            {/* Main Headline: Two-Color Title Convention & 1.40 Line-Height */}
            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1, ease: 'easeOut' }}
              className="font-headline font-black text-2xl sm:text-4xl md:text-5xl lg:text-[54px] xl:text-[58px] text-white tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              Your Health Journey.<br />
              <span className="bg-gradient-to-r from-sky-200 via-cyan-200 to-white bg-clip-text text-transparent">
                Our Complete Care.
              </span>
            </motion.h1>

            {/* Description Paragraph */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2, ease: 'easeOut' }}
              className="mt-3 sm:mt-5 text-xs sm:text-base md:text-[17px] text-slate-200/90 leading-relaxed font-normal max-w-xl"
            >
              Jerush coordinates airport pickup, personalised dental, skin and body treatment planning, accommodation, meals, sightseeing and patient support for international visitors from arrival to your safe return.
            </motion.p>

            {/* CTA Action Buttons: Sleek and compact on mobile, expansive on desktop */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3, ease: 'easeOut' }}
              className="mt-4 sm:mt-8 flex items-center gap-2.5 sm:gap-4"
            >
              {/* Primary Glowing Cyan/Blue Pill Button */}
              <Link
                to="/contact?inquiry=medical-tourism"
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2.5 px-3.5 sm:px-6 py-2.5 sm:py-3.5 rounded-full bg-gradient-to-r from-[#00D2FF] via-[#009CEE] to-[#0072FF] text-white font-headline font-bold text-xs sm:text-sm md:text-base shadow-[0_0_20px_rgba(0,180,255,0.4)] hover:shadow-[0_0_30px_rgba(0,180,255,0.7)] hover:scale-[1.02] active:scale-[0.98] transition-all group shrink-0"
              >
                <Calendar className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white shrink-0" />
                <span className="sm:hidden">Plan Journey</span>
                <span className="hidden sm:inline">Plan Your Medical Journey</span>
                <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white group-hover:translate-x-1 transition-transform shrink-0" />
              </Link>

              {/* Secondary Translucent Glass Pill Button */}
              <Link
                to="/treatments"
                className="inline-flex items-center justify-center gap-1.5 sm:gap-2.5 px-3 sm:px-5 py-2.5 sm:py-3.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/35 hover:border-white/60 text-white font-headline font-semibold text-xs sm:text-sm md:text-base backdrop-blur-md hover:scale-[1.02] active:scale-[0.98] transition-all group shrink-0"
              >
                <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-white flex items-center justify-center shrink-0 shadow-xs">
                  <Play className="w-2 h-2 sm:w-2.5 sm:h-2.5 text-[#0072FF] fill-[#0072FF] ml-0.5" />
                </span>
                <span className="sm:hidden">Treatments</span>
                <span className="hidden sm:inline">Explore Treatments</span>
              </Link>
            </motion.div>

          </div>

          {/* ─────────────────────────────────────────────────────────────
              Mobile Dedicated Traveler Showcase
              Enlarged scale for prominent, heroic mobile visual presence
          ────────────────────────────────────────────────────────────── */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35, ease: 'easeOut' }}
            className="md:hidden relative w-full flex justify-center items-center my-3 xs:my-4 pt-1"
          >
            <div className="relative w-[310px] xs:w-[350px] sm:w-[400px] h-[340px] xs:h-[380px] sm:h-[430px] flex items-end justify-center">
              {/* Soft ambient warm sunset glow */}
              <div className="absolute inset-0 bg-gradient-to-t from-sky-400/25 via-amber-400/15 to-transparent rounded-full blur-2xl pointer-events-none scale-110" />
              <img
                src="/images/medical-tourism/medical-traveler.webp"
                alt="International Medical Traveler"
                className="relative z-10 w-full h-full object-contain object-bottom drop-shadow-[0_20px_40px_rgba(0,0,0,0.75)]"
                loading="eager"
              />
            </div>
          </motion.div>

        </div>

        {/* ─────────────────────────────────────────────────────────────
            Bottom Carousel: Explore Nearby Destinations
            EXACTLY 4 cards at a time on desktop with ZERO cropping
            2 cards at a time on mobile with independent header controls
        ────────────────────────────────────────────────────────────── */}
        <div className="relative z-20 mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 w-full max-w-[1520px] mt-auto pb-1 sm:pb-2">
          <motion.div
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.4, ease: 'easeOut' }}
            className="flex flex-col lg:flex-row lg:items-center gap-3 sm:gap-6 xl:gap-8"
          >

            {/* Title Block with Cyan Glow Underline & Mobile Controls */}
            <div className="shrink-0 lg:w-44 xl:w-48 flex items-center justify-between lg:block">
              <div>
                <h2 className="font-headline font-black text-lg sm:text-2xl lg:text-[23px] text-white leading-tight">
                  Explore Nearby<br className="hidden lg:inline" /> <span className="lg:inline">Destinations</span>
                </h2>
                <div className="w-12 h-1 bg-gradient-to-r from-cyan-400 to-transparent rounded-full mt-1.5 sm:mt-2.5 shadow-[0_0_10px_rgba(34,211,238,0.8)]" />
              </div>

              {/* Mobile Carousel Arrow Controls (avoiding bottom chat button) */}
              <div className="flex md:hidden items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => scrollHero('prev')}
                  aria-label="Previous destination"
                  className="w-8 h-8 rounded-full border border-sky-300/50 bg-[#06244f]/80 backdrop-blur-md flex items-center justify-center text-white active:scale-95 transition-all shadow-sm"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollHero('next')}
                  aria-label="Next destination"
                  className="w-8 h-8 rounded-full border border-sky-300/50 bg-[#06244f]/80 backdrop-blur-md flex items-center justify-center text-white active:scale-95 transition-all shadow-sm"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Destination Cards Strip */}
            <div className="relative flex-1 min-w-0 flex items-center gap-2 sm:gap-3.5">

              {/* Desktop Previous Button */}
              <button
                type="button"
                onClick={() => scrollHero('prev')}
                aria-label="Previous destination"
                className="hidden md:flex w-10 h-10 rounded-full border border-sky-300/60 bg-[#06244f]/80 backdrop-blur-md items-center justify-center text-white hover:bg-cyan-400 hover:text-slate-950 hover:border-cyan-200 hover:scale-105 active:scale-95 transition-all shadow-[0_0_15px_rgba(0,180,255,0.25)] shrink-0 cursor-pointer z-10"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>

              {/* Scrollable Container with Exactly 4 Cards on Desktop (Zero Cropping) */}
              <div
                ref={heroCarouselRef}
                onMouseEnter={() => setHeroIsPaused(true)}
                onMouseLeave={() => setHeroIsPaused(false)}
                className="flex items-center gap-3 md:gap-3.5 lg:gap-4 overflow-x-auto no-scrollbar scroll-smooth py-2 px-0.5 w-full snap-x snap-mandatory"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              >
                {HERO_DESTINATIONS.map((dest) => (
                  <div
                    key={dest.name}
                    data-card
                    className="shrink-0 w-[calc((100%-12px)/2)] md:w-[calc((100%-28px)/3)] lg:w-[calc((100%-48px)/4)] snap-start rounded-2xl overflow-hidden border border-cyan-400/50 hover:border-cyan-300 shadow-[0_8px_25px_rgba(2,16,38,0.55)] hover:shadow-[0_12px_30px_rgba(0,180,255,0.4)] backdrop-blur-md bg-[#071E3D]/85 transition-all duration-300 group/card flex flex-col"
                  >
                    {/* Destination Image - 100% clean & frame-focused with no text/badge inside */}
                    <div className="h-[105px] xs:h-[115px] sm:h-[125px] md:h-[135px] lg:h-[135px] xl:h-[145px] w-full overflow-hidden bg-slate-900 relative">
                      <img
                        src={dest.image}
                        alt={dest.name}
                        loading="lazy"
                        className="w-full h-full object-cover object-center group-hover/card:scale-108 transition-transform duration-500"
                      />
                    </div>

                    {/* Destination Bottom Info Block */}
                    <div className="p-2.5 sm:p-3 bg-gradient-to-b from-[#0B254D]/95 to-[#061833]/95 flex flex-col justify-between border-t border-white/10 flex-1">
                      <h3 className="font-headline font-bold text-xs sm:text-[13px] lg:text-sm text-white line-clamp-1 group-hover/card:text-cyan-200 transition-colors">
                        {dest.name}
                      </h3>

                      <div className="flex items-center gap-1.5 mt-1 sm:mt-1.5 text-amber-400">
                        <img
                          src="/images/medical-tourism/location-pin-icon.webp"
                          alt="Location"
                          className="w-3 h-3 sm:w-3.5 sm:h-3.5 object-contain shrink-0"
                          onError={(e) => {
                            e.currentTarget.style.display = 'none';
                            if (e.currentTarget.nextSibling) {
                              e.currentTarget.nextSibling.style.display = 'inline-block';
                            }
                          }}
                        />
                        <MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400 shrink-0 hidden" />
                        <span className="text-[10px] sm:text-xs text-sky-200/90 font-medium tracking-tight truncate">
                          {dest.meta}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Next Button */}
              <button
                type="button"
                onClick={() => scrollHero('next')}
                aria-label="Next destination"
                className="hidden md:flex w-10 h-10 rounded-full border border-sky-300/60 bg-[#06244f]/80 backdrop-blur-md items-center justify-center text-white hover:bg-cyan-400 hover:text-slate-950 hover:border-cyan-200 hover:scale-105 active:scale-95 transition-all shadow-[0_0_15px_rgba(0,180,255,0.25)] shrink-0 cursor-pointer z-10"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

            </div>
          </motion.div>
        </div>

      </section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 2: EXPLORE NEARBY DESTINATIONS (Regional Showcase)
          Light Bluish Tropical Background + Palm Watermark + Decorative Corner Leaves
          Interactive Glassmorphic Filter Tabs (Thuckalay, Chennai, Trichy)
      ────────────────────────────────────────────────────────────── */}
      <section id="explore-destinations" className="relative py-16 sm:py-20 lg:py-24 overflow-hidden bg-gradient-to-b from-[#E6F3FA] via-[#EEF8FC] to-[#DDF0F9] text-slate-800">

        {/* Tropical Palm Background Watermark */}
        <div className="absolute inset-0 pointer-events-none select-none z-0">
          <img
            src="/images/medical-tourism/tropical-palm-bg.webp"
            alt="Tropical Palms Background"
            className="w-full h-full object-cover object-center opacity-40 mix-blend-multiply"
          />
        </div>

        {/* ─── Corner Decorative Palm Leaves (Soft organic luxury depth) ─── */}
        <div className="absolute inset-0 pointer-events-none select-none z-10 overflow-hidden">
          {/* Top-Left Sunlit Palm Fronds */}
          <motion.img
            initial={{ opacity: 0, x: -30, y: -20 }}
            whileInView={{ opacity: 0.38, x: 0, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: 'easeOut' }}
            src="/images/medical-tourism/Sunlit Tropical Palm Fronds.webp"
            alt="Sunlit Palm Fronds"
            className="absolute -top-12 -left-12 sm:-top-8 sm:-left-8 w-60 sm:w-80 lg:w-[420px] object-contain opacity-35"
          />
          {/* Top-Left Blurred Leaf for Depth */}
          <motion.img
            initial={{ opacity: 0, scale: 0.9 }}
            whileInView={{ opacity: 0.28, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            src="/images/medical-tourism/blurred-leaf-left.webp"
            alt="Blurred Leaf Left"
            className="absolute -top-4 -left-4 w-44 sm:w-60 lg:w-72 object-contain opacity-25 blur-[1.5px]"
          />
          {/* Top-Right Blurred Palm Frond */}
          <motion.img
            initial={{ opacity: 0, x: 30, y: -20 }}
            whileInView={{ opacity: 0.32, x: 0, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: 'easeOut' }}
            src="/images/medical-tourism/blurred-leaf-right.webp"
            alt="Blurred Leaf Right"
            className="absolute -top-10 -right-8 sm:-top-6 sm:-right-6 w-52 sm:w-72 lg:w-88 object-contain opacity-30 blur-[1px]"
          />
        </div>

        {/* Section 2 Main Content Container */}
        <div className="relative z-20 jerush-container mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 w-full max-w-[1520px]">

          {/* Header Typography: Eyebrow + Destinations Title with Cyan Smile Curve */}
          <div className="text-center max-w-3xl mx-auto">

            {/* Eyebrow: ── EXPLORE NEARBY ── */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="flex items-center justify-center gap-3 mb-2"
            >
              <span className="h-[1.5px] w-8 sm:w-12 bg-sky-500/70 rounded-full" />
              <span className="font-headline font-bold text-xs sm:text-sm tracking-[0.24em] text-[#0A4D8C] uppercase">
                EXPLORE NEARBY
              </span>
              <span className="h-[1.5px] w-8 sm:w-12 bg-sky-500/70 rounded-full" />
            </motion.div>

            {/* Grand Title: Destinations with Curved Cyan Smile Underline */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.1 }}
              className="relative inline-block mx-auto text-center"
            >
              <h2 className="font-headline font-black text-4xl sm:text-5xl lg:text-[56px] text-[#0B254E] tracking-tight leading-none">
                Destinations
              </h2>
              {/* Curved Cyan Smile Underline Accent */}
              <div className="flex justify-center -mt-0.5">
                <svg
                  className="w-44 sm:w-56 h-3.5 text-cyan-400"
                  viewBox="0 0 200 12"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M3 9C55 2 145 2 197 9"
                    stroke="currentColor"
                    strokeWidth="3.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </motion.div>

            {/* Subtitle Paragraph */}
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.2 }}
              className="mt-3.5 sm:mt-4 text-xs sm:text-sm md:text-base text-slate-600 leading-relaxed font-normal max-w-2xl mx-auto"
            >
              Combine your treatment with a refreshing travel experience. Discover beautiful attractions, cultural landmarks and serene getaways near our centres.
            </motion.p>

            {/* ─── Glassmorphic Filter Pill Tabs (Near Thuckalay, Near Chennai, Near Trichy) ─── */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.3 }}
              className="mt-6 sm:mt-8 flex justify-center"
            >
              <div className="bg-white/85 backdrop-blur-md p-1.5 rounded-full shadow-[0_8px_30px_rgba(0,80,180,0.08)] border border-white/90 inline-flex items-center gap-1 sm:gap-2">
                {LOCATION_TABS.map((tab) => {
                  const isActive = activeRegion === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => handleTabChange(tab.id)}
                      className={`relative px-4 sm:px-6 py-2 sm:py-2.5 rounded-full font-headline text-xs sm:text-sm transition-all duration-300 flex items-center gap-1.5 sm:gap-2 cursor-pointer ${isActive
                        ? 'bg-gradient-to-r from-[#0066FF] to-[#009CEE] text-white font-bold shadow-[0_4px_16px_rgba(0,102,255,0.35)]'
                        : 'text-[#0B254E]/75 hover:text-[#0066FF] font-semibold hover:bg-white/50'
                        }`}
                    >
                      <MapPin className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-white' : 'text-[#0066FF]'}`} />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>

          </div>

          {/* ─── Destination Cards Carousel ─── */}
          <div className="relative mt-8 sm:mt-12">
            <motion.div
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: 0.35 }}
              className="relative flex items-center gap-2 sm:gap-3.5"
            >

              {/* Previous Button */}
              <button
                type="button"
                onClick={() => scrollSec2('prev')}
                aria-label="Previous destination"
                className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white/95 border border-white shadow-[0_4px_16px_rgba(0,60,140,0.12)] text-[#0066FF] flex items-center justify-center hover:bg-cyan-50 hover:scale-105 active:scale-95 transition-all shrink-0 z-20 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              {/* Scroll Container: 1 Card/Frame on Mobile, 2 on sm, 3 on md, 4 on lg */}
              <div
                ref={sec2CarouselRef}
                onScroll={handleSec2Scroll}
                onMouseEnter={() => setSec2IsPaused(true)}
                onMouseLeave={() => setSec2IsPaused(false)}
                className="flex items-center gap-4 overflow-x-auto no-scrollbar scroll-smooth py-3 px-0 w-full snap-x snap-mandatory"
                style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              >
                <AnimatePresence mode="wait">
                  {currentRegionalList.map((dest, idx) => (
                    <motion.div
                      key={`${activeRegion}-${dest.name}`}
                      data-sec2-card
                      initial={{ opacity: 0, scale: 0.94 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.45, delay: idx * 0.05 }}
                      className="shrink-0 w-full sm:w-[calc((100%-16px)/2)] md:w-[calc((100%-32px)/3)] lg:w-[calc((100%-48px)/4)] snap-start snap-always rounded-3xl overflow-hidden border border-white shadow-[0_12px_35px_rgba(7,45,100,0.12)] hover:shadow-[0_18px_40px_rgba(0,100,220,0.2)] bg-slate-900 relative group flex flex-col h-[340px] lg:h-[360px] cursor-pointer transition-all duration-300 hover:-translate-y-1"
                    >
                      {/* Destination Full-Bleed Photograph */}
                      <img
                        src={dest.image}
                        alt={dest.name}
                        loading="lazy"
                        className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-108 transition-transform duration-700 select-none pointer-events-none"
                      />

                      {/* Top-Right Frosted Distance Pill Badge */}
                      <div className="absolute top-3.5 right-3.5 z-10 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md border border-white/70 shadow-sm text-xs font-bold text-slate-800 tracking-tight">
                        {dest.distance}
                      </div>

                      {/* Bottom Deep Navy Glass Gradient Footer */}
                      <div className="absolute inset-x-0 bottom-0 z-10 pt-16 pb-4 px-4 bg-gradient-to-t from-[#052148] via-[#072F66]/90 to-transparent flex flex-col justify-end">

                        <div className="flex items-start gap-2.5">
                          {/* Cyan Vertical Accent Bar */}
                          <div className="w-1 h-8 bg-cyan-400 rounded-full shrink-0 mt-0.5 shadow-[0_0_8px_rgba(34,211,238,0.7)]" />

                          <div className="min-w-0 flex-1">
                            {/* Destination Title */}
                            <h3 className="font-headline font-bold text-[15px] sm:text-sm lg:text-[15px] text-white leading-snug line-clamp-2 group-hover:text-cyan-200 transition-colors">
                              {dest.name}
                            </h3>

                            {/* Meta Row: Car Icon + Travel Duration + Circular Arrow Button */}
                            <div className="flex items-center justify-between mt-2">

                              {/* Car Icon + Duration */}
                              <div className="flex items-center gap-1.5 text-sky-100">
                                <img
                                  src="/images/medical-tourism/car-icon.webp"
                                  alt="Car"
                                  className="w-4 h-4 object-contain brightness-0 invert opacity-95 shrink-0"
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none';
                                    if (e.currentTarget.nextSibling) {
                                      e.currentTarget.nextSibling.style.display = 'inline-block';
                                    }
                                  }}
                                />
                                <Car className="w-3.5 h-3.5 text-sky-200 hidden shrink-0" />
                                <span className="text-xs font-semibold text-sky-100 tracking-tight">
                                  {dest.time}
                                </span>
                              </div>

                              {/* Circular Action Arrow Button */}
                              <div className="w-7 h-7 rounded-full bg-gradient-to-r from-sky-400 to-blue-600 flex items-center justify-center text-white shadow-md group-hover:scale-110 group-hover:shadow-[0_0_12px_rgba(56,189,248,0.7)] transition-all shrink-0">
                                <ChevronRight className="w-3.5 h-3.5" />
                              </div>

                            </div>
                          </div>
                        </div>

                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>

              {/* Next Button */}
              <button
                type="button"
                onClick={() => scrollSec2('next')}
                aria-label="Next destination"
                className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-gradient-to-r from-[#0066FF] to-[#009CEE] text-white shadow-[0_4px_18px_rgba(0,102,255,0.4)] flex items-center justify-center hover:scale-105 active:scale-95 transition-all shrink-0 z-20 cursor-pointer"
              >
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

            </motion.div>

            {/* Mobile Single-Card Frame Pagination Dots */}
            <div className="flex sm:hidden items-center justify-center gap-1.5 mt-3">
              {currentRegionalList.map((dest, idx) => (
                <button
                  key={`sec2-dot-${activeRegion}-${dest.name}`}
                  type="button"
                  onClick={() => scrollToSec2Index(idx)}
                  aria-label={`View ${dest.name}`}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${idx === sec2ActiveIdx
                    ? 'w-6 bg-[#0066FF] shadow-[0_2px_8px_rgba(0,102,255,0.4)]'
                    : 'w-2 bg-sky-400/45 hover:bg-sky-500/70'
                    }`}
                />
              ))}
            </div>
          </div>

        </div>

        {/* Bottom Tropical Blue Wave Ribbon */}
        <div className="absolute inset-x-0 bottom-0 pointer-events-none select-none z-0">
          <svg
            className="w-full h-10 sm:h-14 lg:h-16 text-[#0088FF]/15"
            viewBox="0 0 1440 80"
            fill="none"
            preserveAspectRatio="none"
          >
            <path
              d="M0,45 C320,80 500,10 800,45 C1100,85 1300,20 1440,50 L1440,80 L0,80 Z"
              fill="url(#sec2-wave-grad)"
            />
            <defs>
              <linearGradient id="sec2-wave-grad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#0066CC" stopOpacity="0.35" />
                <stop offset="50%" stopColor="#00A3FF" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#00E5FF" stopOpacity="0.45" />
              </linearGradient>
            </defs>
          </svg>
        </div>

      </section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 3: COMPLETE MEDICAL TOURISM PACKAGE
          Unified Scenic Seascape Background (packages-bg.webp)
          Top Row: Eyebrow + 3-line Headline ("Package" Italic Gradient) + Soaring Jet + Cheerful Family
          Center Island: Frosted White Capsule with Dashed Flight Arc & 8 Luxury Feature Squircles
          Bottom CTA: Deep Royal Navy Capsule "Enquire About Our Package" with Arrow Circle
      ────────────────────────────────────────────────────────────── */}
      <section id="medical-tourism-package" className="relative py-16 sm:py-24 lg:py-28 overflow-hidden text-slate-800 bg-[#E6F4FC] -mt-px">

        {/* Single Seamless Unified Background: packages-bg.webp */}
        <div className="absolute -inset-0.5 pointer-events-none select-none z-0">
          <img
            src="/images/medical-tourism/packages-bg.webp"
            alt="Medical Tourism Package Coastal Background"
            className="w-full h-full object-cover object-center"
            loading="eager"
          />
        </div>

        {/* Left Side Corner Blurred Decorative Palm Leaf */}
        <motion.img
          initial={{ opacity: 0, x: -30, y: -20 }}
          whileInView={{ opacity: 0.35, x: 0, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
          src="/images/medical-tourism/blurred-leaf-left.webp"
          alt="Tropical Palm Leaf"
          className="absolute -top-6 -left-6 sm:-top-8 sm:-left-8 w-48 sm:w-64 lg:w-80 object-contain opacity-35 pointer-events-none select-none z-10 blur-[1px]"
        />

        {/* Section 3 Main Content Container */}
        <div className="relative z-20 jerush-container mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 w-full max-w-[1520px]">

          {/* ─── Top Row: Headline + Jet Aircraft + Cheerful Family Showcase ─── */}
          <div className="relative grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-6 items-end">

            {/* Left Column (Badge, Headline, Subtitle) */}
            <div className="lg:col-span-5 xl:col-span-5 relative z-10 text-left pb-4 sm:pb-8 lg:pb-14">

              {/* Eyebrow Pill: JERUSH MEDICAL TOURISM */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="inline-flex items-center gap-2.5 px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full bg-white/90 backdrop-blur-md border border-sky-200/90 shadow-[0_2px_12px_rgba(0,102,255,0.08)] mb-4 sm:mb-6"
              >
                <span className="w-5 h-5 sm:w-6 sm:h-6 rounded-lg bg-gradient-to-br from-[#0066FF] to-[#009CEE] text-white flex items-center justify-center font-bold shadow-xs">
                  <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect width="18" height="13" x="3" y="8" rx="2" ry="2" />
                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                    <path d="M12 11v6" />
                    <path d="M9 14h6" />
                  </svg>
                </span>
                <span className="font-headline font-bold text-xs sm:text-[13px] tracking-[0.14em] sm:tracking-[0.18em] text-[#0B254E] uppercase">
                  JERUSH MEDICAL TOURISM
                </span>
              </motion.div>

              {/* Main Headline: Two-Color Title Convention & 1.40 Line-Height */}
              <motion.h2
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: 0.1 }}
                className="font-headline font-black text-3xl xs:text-4xl sm:text-5xl lg:text-[46px] xl:text-[54px] text-[#081E48] tracking-tight leading-[1.3] sm:leading-[1.38]"
                style={{ lineHeight: 1.38 }}
              >
                Your Complete<br />
                Medical Tourism<br />
                <span className="font-headline font-black bg-gradient-to-r from-[#0062E6] via-[#009CEE] to-[#00D2FF] bg-clip-text text-transparent relative inline-block pr-2">
                  Package
                  {/* Curved Accent Underline (starts blue, warms into golden-amber tip) */}
                  <svg
                    className="absolute -bottom-1 sm:-bottom-2 left-0 w-full h-2.5 sm:h-3.5 pointer-events-none"
                    viewBox="0 0 180 12"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M2 9C50 1.5 130 1.5 178 9"
                      stroke="url(#packageUnderlineGrad)"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                    />
                    <defs>
                      <linearGradient id="packageUnderlineGrad" x1="0" y1="0" x2="180" y2="0" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#0066FF" />
                        <stop offset="0.6" stopColor="#00C2FF" />
                        <stop offset="1" stopColor="#F59E0B" />
                      </linearGradient>
                    </defs>
                  </svg>
                </span>
              </motion.h2>

              {/* Subtitle Description */}
              <motion.p
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: 0.2 }}
                className="mt-4 sm:mt-6 text-sm sm:text-base md:text-[17px] text-slate-600 leading-relaxed font-normal max-w-xl"
              >
                Treatment, travel, stay and personalised care all in one seamless package.
              </motion.p>
            </div>

            {/* Right Column: Repositioned & Enlarged Family Showcase sitting directly down on the Facility Box */}
            <div className="lg:col-span-7 xl:col-span-7 relative flex items-end justify-center lg:justify-start lg:-ml-2 xl:pl-4 mt-8 lg:mt-0">

              {/* Soaring Commercial Jet with Contrail in the Sky (Flying from Left across to Right) */}
              <motion.div
                initial={{ opacity: 0, x: -60, y: 30 }}
                whileInView={{ opacity: 1, x: 0, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, ease: 'easeOut' }}
                className="absolute -top-14 xs:-top-18 sm:-top-22 md:-top-26 lg:-top-28 -left-8 sm:-left-14 md:-left-20 lg:-left-24 xl:-left-28 w-48 xs:w-56 sm:w-72 lg:w-84 xl:w-96 pointer-events-none select-none z-30"
              >
                <motion.img
                  animate={{
                    y: [-4, 4, -4],
                    x: [-2, 2, -2]
                  }}
                  transition={{
                    y: { repeat: Infinity, duration: 5, ease: 'easeInOut' },
                    x: { repeat: Infinity, duration: 6, ease: 'easeInOut' }
                  }}
                  src="/images/medical-tourism/blue-jet.webp"
                  alt="International Jet Soaring to India"
                  className="w-full h-auto object-contain drop-shadow-[0_12px_24px_rgba(0,0,0,0.18)]"
                  loading="lazy"
                />
              </motion.div>

              {/* Glowing Organic Curved Frame + Cheerful Family Cutout (Tucked directly into top of Facility Box) */}
              <div className="relative z-10 w-full max-w-[380px] xs:max-w-[450px] sm:max-w-[540px] md:max-w-[600px] lg:max-w-[650px] xl:max-w-[700px] flex items-end justify-center -mb-6 sm:-mb-8 md:-mb-12 lg:-mb-16 xl:-mb-20">

                {/* Glowing Organic Sky-Blue Bubble Backdrop */}
                <motion.img
                  initial={{ opacity: 0, scale: 0.92 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1, ease: 'easeOut' }}
                  src="/images/medical-tourism/glowing-blue-bob.webp"
                  alt="Luxury Medical Tourism Atmosphere"
                  className="w-full h-auto object-contain select-none pointer-events-none drop-shadow-[0_18px_40px_rgba(0,102,255,0.18)]"
                  loading="lazy"
                />

                {/* Cheerful Family Transparent Cutout Overlay */}
                <motion.img
                  initial={{ opacity: 0, y: 35, scale: 0.94 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 1, delay: 0.15, ease: 'easeOut' }}
                  src="/images/medical-tourism/cheerful-family.webp"
                  alt="Cheerful Family Travelling for Medical Treatment"
                  className="absolute bottom-0 inset-x-0 w-[88%] sm:w-[85%] mx-auto h-auto object-contain object-bottom drop-shadow-[0_20px_40px_rgba(0,0,0,0.22)] select-none pointer-events-none z-10"
                  loading="lazy"
                />

              </div>

            </div>

          </div>

          {/* ─── Center Island: The 8-Feature Luxury Capsule Card (Facility Box) ─── */}
          <div className="relative z-20 w-full max-w-[1360px] mx-auto mt-0">

            {/* Giant White Frosted Glass Capsule Card */}
            <motion.div
              initial={{ opacity: 0, y: 35 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.85, ease: 'easeOut' }}
              className="relative z-20 rounded-[2rem] sm:rounded-[2.5rem] lg:rounded-[3rem] bg-white/95 backdrop-blur-2xl border border-white/95 shadow-[0_20px_60px_rgba(3,27,78,0.12),0_4px_24px_rgba(0,140,255,0.08)] p-4 sm:p-6 lg:p-8 xl:p-10 overflow-hidden"
            >
              {/* Responsive Inclusions Grid: 4 columns on lg/xl, 2 on sm/md, 1 on mobile */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
                {PACKAGE_INCLUSIONS.map((item, idx) => {
                  const isDesktopLastCol = idx % 4 === 3;
                  const isDesktopFirstRow = idx < 4;
                  const isTabletLeftCol = idx % 2 === 0;
                  const isTabletNotLastRow = idx < 6;

                  return (
                    <motion.div
                      key={item.title}
                      initial={{ opacity: 0, y: 18 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.45, delay: idx * 0.04 }}
                      className={`flex items-center gap-3.5 sm:gap-4 p-3.5 sm:p-5 lg:p-6 transition-all duration-300 ${item.hoverBg} group/item cursor-default border-b sm:border-b-0 border-slate-100 last:border-b-0 ${!isDesktopLastCol ? 'lg:border-r lg:border-slate-100/90' : 'lg:border-r-0'
                        } ${isDesktopFirstRow ? 'lg:border-b lg:border-slate-100/90' : 'lg:border-b-0'
                        } ${isTabletLeftCol ? 'sm:border-r sm:border-slate-100/80' : 'sm:border-r-0'
                        } ${isTabletNotLastRow ? 'sm:border-b sm:border-slate-100/80' : 'sm:border-b-0'
                        }`}
                    >
                      {/* 3D Embossed Luxury Squircle Icon */}
                      <div className="w-12 h-12 sm:w-14 sm:h-14 lg:w-16 lg:h-16 shrink-0 transition-transform duration-300 group-hover/item:scale-108 group-hover/item:rotate-1">
                        <img
                          src={item.icon}
                          alt={item.title}
                          className="w-full h-full object-contain drop-shadow-[0_6px_14px_rgba(0,0,0,0.08)]"
                          loading="lazy"
                        />
                      </div>

                      {/* Clean Bold Title Matching Each Item's Logo Color on Hover */}
                      <div className="flex-1 min-w-0">
                        <h3 className={`font-headline font-bold text-xs sm:text-[13px] md:text-sm lg:text-[15px] xl:text-[15.5px] text-[#0B254E] leading-snug tracking-tight ${item.hoverText} transition-colors duration-300`}>
                          {item.title}
                        </h3>
                      </div>
                    </motion.div>
                  );
                })}
              </div>

            </motion.div>

          </div>

          {/* ─── Bottom CTA Pill Button: "Enquire About Our Package" ─── */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-8 sm:mt-11 lg:mt-14 flex justify-center relative z-20"
          >
            <Link
              to="/contact?inquiry=medical-tourism-package"
              className="inline-flex items-center gap-3 sm:gap-4 px-7 sm:px-9 py-3.5 sm:py-4 rounded-full bg-gradient-to-r from-[#031B4E] via-[#0A3B7E] to-[#0A4D92] text-white font-headline font-bold text-sm sm:text-base shadow-[0_10px_25px_rgba(3,27,78,0.25)] hover:shadow-[0_15px_35px_rgba(0,102,255,0.4)] hover:scale-[1.02] active:scale-[0.98] transition-all group"
            >
              <span>Enquire About Our Package</span>
              <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white flex items-center justify-center text-[#031B4E] group-hover:translate-x-1 transition-transform shadow-sm">
                <ArrowRight className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
              </span>
            </Link>
          </motion.div>

        </div>

      </section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 3B: CLINICAL TREATMENT PACKAGES
          4-Pillar Side-by-Side Architecture (Dental | Skin | Hair | Body)
          Clean Frosted Pillars, Unobstructed Header Photos & Bottom Experience Pill
      ────────────────────────────────────────────────────────────── */}
      <section
        id="clinical-tourism-packages"
        className="relative py-16 sm:py-20 lg:py-24 overflow-hidden bg-gradient-to-b from-[#EAF5FC] via-[#F7FBFF] to-[#FFFDF6] text-slate-800 -mt-px"
      >
        {/* Soft Atmospheric Background Accents */}
        <div className="pointer-events-none select-none absolute inset-0 overflow-hidden z-0">
          <div className="absolute -top-24 -left-24 w-96 h-96 rounded-full bg-brandSky/10 blur-3xl" />
          <div className="absolute -bottom-24 -right-24 w-[28rem] h-[28rem] rounded-full bg-brandBlue/10 blur-3xl" />
        </div>

        <div className="relative z-10 jerush-container mx-auto px-4 sm:px-6 lg:px-8 xl:px-10 w-full max-w-[1480px]">

          {/* Clean Section Headline */}
          <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-sky-200/90 shadow-xs mb-4"
            >
              <Sparkles className="w-3.5 h-3.5 text-brandBlue" />
              <span className="font-headline font-black text-[11px] sm:text-xs tracking-[0.18em] text-[#031B4E] uppercase">
                MEDICAL TOURISM TREATMENT PACKAGES
              </span>
            </motion.div>

            <motion.h2
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.6, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
              className="font-headline font-black text-3xl sm:text-4xl lg:text-[44px] text-slate-900 tracking-tight leading-[1.4]"
              style={{ lineHeight: 1.4 }}
            >
              Comprehensive{' '}
              <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                Clinical Packages
              </span>{' '}
              in Jerush
            </motion.h2>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.6, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="mt-2.5 text-sm sm:text-base lg:text-[17px] text-slate-600 leading-relaxed max-w-2xl mx-auto"
            >
              Plan your treatment and a refreshing travel experience with Jerush across Dental, Skin, Hair and Body Care.
            </motion.p>
          </div>

          {/* 4-Column Pillar Grid: 1 Col Mobile -> 2 Cols Tablet -> 4 Side-by-Side Columns Desktop */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5 lg:gap-6 items-stretch">
            {CLINICAL_TOURISM_PACKAGES.map((pillar, pillarIdx) => (
              <motion.div
                key={pillar.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.1 }}
                transition={{ duration: 0.5, delay: pillarIdx * 0.07, ease: [0.22, 1, 0.36, 1] }}
                whileHover={{ y: -5 }}
                className={`rounded-[26px] bg-gradient-to-b ${pillar.pillarBg} border ${pillar.pillarBorder} shadow-[0_18px_45px_rgba(3,27,78,0.06)] hover:shadow-[0_24px_55px_rgba(3,27,78,0.1)] transition-all duration-300 overflow-hidden flex flex-col h-full`}
              >
                {/* Distinct Coloured Pillar Header Bar */}
                <div className={`bg-gradient-to-r ${pillar.headerGradient} px-5 py-3.5 flex items-center justify-between gap-3`}>
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-white/95 shadow-xs flex items-center justify-center shrink-0">
                      <img
                        src={pillar.icon}
                        alt=""
                        className="w-5 h-5 object-contain"
                        loading="lazy"
                      />
                    </div>
                    <h3 className="font-headline font-black text-xl text-white tracking-tight truncate">
                      {pillar.title}
                    </h3>
                  </div>
                  <span className="text-[11px] font-headline font-bold text-white/90 bg-white/15 px-2.5 py-1 rounded-full shrink-0">
                    {pillar.packages.length} {pillar.packages.length === 1 ? 'Package' : 'Packages'}
                  </span>
                </div>

                {/* Pillar Inner Body */}
                <div className="p-3.5 sm:p-4 flex flex-col flex-1 gap-3">
                  {/* Clean Unobstructed Treatment Photo Strip */}
                  <div className={`${pillar.heroHeightClass || 'aspect-[16/10]'} w-full rounded-2xl overflow-hidden bg-slate-100 border border-white shadow-xs shrink-0`}>
                    <img
                      src={pillar.image}
                      alt={pillar.imageAlt}
                      className="w-full h-full object-cover object-center"
                      loading="lazy"
                    />
                  </div>

                  {/* Structured White Package Sub-Cards */}
                  <div className={`${pillar.compactCards ? 'space-y-2.5' : 'space-y-3'} flex-1 flex flex-col`}>
                    {pillar.packages.map((pkg) => (
                      <div
                        key={pkg.id}
                        className={`rounded-2xl ${pillar.compactCards ? 'p-3.5' : 'p-4'} transition-shadow ${pkg.featured
                          ? 'bg-gradient-to-br from-[#FFF9E4] via-[#FEF3C7]/85 to-[#FDEAA8]/80 border border-amber-200/90 shadow-xs'
                          : 'bg-white/95 border border-white shadow-[0_6px_22px_rgba(3,27,78,0.04)]'
                          }`}
                      >
                        <h4 className="font-headline font-extrabold text-[15.5px] sm:text-[16px] text-[#031B4E] leading-snug">
                          {pkg.title}
                        </h4>
                        {pkg.highlightText && (
                          <p className="text-[11px] font-bold text-amber-800 mt-0.5 mb-2">
                            {pkg.highlightText}
                          </p>
                        )}

                        <ul className={`${pkg.highlightText ? 'mt-1.5' : 'mt-2.5'} ${pillar.compactCards ? 'space-y-1.5' : 'space-y-2'}`}>
                          {pkg.items.map((item) => (
                            <li
                              key={item}
                              className="flex items-start gap-2.5 text-slate-700 text-[13px] font-medium leading-[1.4]"
                            >
                              <CheckCircle2
                                className={`w-4 h-4 shrink-0 mt-0.5 ${pkg.featured ? 'text-amber-600' : pillar.checkColor
                                  }`}
                              />
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}

                    {pillar.bottomShowcase && (
                      <div className="rounded-2xl bg-white/95 border border-white shadow-[0_6px_22px_rgba(3,27,78,0.04)] p-3.5 mt-auto">
                        <div
                          className={`grid gap-2.5 ${pillar.bottomShowcase.images.length > 1 ? 'grid-cols-2' : 'grid-cols-1'
                            }`}
                        >
                          {pillar.bottomShowcase.images.map((thumb) => (
                            <div
                              key={thumb.src}
                              className={`${pillar.bottomShowcase.images.length > 1
                                ? 'aspect-[4/3]'
                                : 'aspect-[16/9]'
                                } w-full rounded-xl overflow-hidden bg-slate-100 border border-slate-100`}
                            >
                              <img
                                src={thumb.src}
                                alt={thumb.alt}
                                className="w-full h-full object-cover object-center"
                                loading="lazy"
                              />
                            </div>
                          ))}
                        </div>
                        <div className="mt-2.5 px-0.5">
                          <h4 className="font-headline font-bold text-[13.5px] text-[#031B4E] leading-snug">
                            {pillar.bottomShowcase.title}
                          </h4>
                          <p className="text-[11.5px] text-slate-500 mt-0.5 leading-snug">
                            {pillar.bottomShowcase.subtitle}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Clean Anchored Footer Enquire Pill */}
                  <div className="pt-1 mt-auto">
                    <button
                      type="button"
                      onClick={() => handleSelectClinicalPackage(pillar.id)}
                      className={`w-full py-2.5 px-4 rounded-xl border font-headline font-bold text-xs sm:text-[13px] transition-all flex items-center justify-center gap-2 cursor-pointer group ${pillar.ctaStyle}`}
                    >
                      <span>Enquire {pillar.title} Package</span>
                      <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Bottom Unified Experience Banner Pill (Matches Reference Poster) */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.55, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="mt-9 sm:mt-11 flex justify-center"
          >
            <button
              type="button"
              onClick={() => {
                setSubmittedEnquiry(null);
                setEnquiryForm((prev) => ({
                  ...prev,
                  treatments: ['Dental', 'Skin', 'Hair', 'Body'],
                  message:
                    prev.message ||
                    'Interested in a complete Medical Tourism experience across Dental, Skin, Hair & Body care.'
                }));
                document.getElementById('international-enquiry')?.scrollIntoView({
                  behavior: 'smooth',
                  block: 'start'
                });
              }}
              className="inline-flex items-center gap-3.5 sm:gap-5 px-6 sm:px-8 py-3.5 sm:py-4 rounded-2xl sm:rounded-full bg-gradient-to-r from-[#031B4E] via-[#0B479D] to-[#0077E6] text-white shadow-[0_16px_38px_rgba(3,27,78,0.22)] hover:shadow-[0_20px_46px_rgba(0,102,255,0.34)] hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer group text-left"
            >
              <span className="w-10 h-10 rounded-xl bg-white/95 text-[#031B4E] flex items-center justify-center shrink-0 shadow-xs">
                <svg
                  className="w-5 h-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <rect x="3" y="7" width="18" height="14" rx="2.5" />
                  <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                  <path d="M12 11v6" />
                  <path d="M9 14h6" />
                </svg>
              </span>

              <div>
                <p className="font-headline font-black text-sm sm:text-base lg:text-[17px] leading-tight">
                  A Complete Medical Tourism Experience
                </p>
                <p className="text-[11.5px] sm:text-xs text-sky-100 font-medium mt-0.5 tracking-wide">
                  Dental &nbsp;|&nbsp; Skin &nbsp;|&nbsp; Hair &nbsp;|&nbsp; Body Care &nbsp;&mdash;&nbsp; All in One Journey
                </p>
              </div>

              <span className="hidden sm:flex w-8 h-8 rounded-full bg-white text-[#031B4E] items-center justify-center shrink-0 group-hover:translate-x-1 transition-transform">
                <ArrowRight className="w-4 h-4" />
              </span>
            </button>
          </motion.div>

        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 4: JERUSHALIGNE CLEAR ALIGNERS PROMOTION
          Warm Golden Wave Background (yellow-bg.webp)
          Left Column: Eyebrow + 2-line Headline + Description + 4 Feature Cards + 2 Action Buttons
          Right Column: Model Thumbs Up & Jerushaligne Aligner Kit Showcase
      ────────────────────────────────────────────────────────────── */}
      <section
        id="jerushaligne-aligners"
        onClick={handleOpenJerushaligneWebsite}
        className="relative py-16 sm:py-20 lg:py-24 overflow-hidden text-slate-800 bg-[#FEEB9A] -mt-1 sm:-mt-1.5 cursor-pointer"
      >

        {/* Yellow Wave Background */}
        <div className="absolute -inset-0.5 pointer-events-none select-none z-0">
          <img
            src="/images/medical-tourism/yellow-bg.webp"
            alt="Jerushaligne Yellow Wave Background"
            className="w-full h-full object-cover object-center"
            loading="lazy"
          />
        </div>

        {/* Section 4 Main Content Container */}
        <div className="relative z-10 jerush-container mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 w-full max-w-[1520px]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">

            {/* Left Content Column */}
            <div className="lg:col-span-7 xl:col-span-6 text-left">

              {/* Eyebrow: JERUSH CLEAR ALIGNERS + Amber Bar */}
              <motion.div
                initial={{ opacity: 0, y: 15 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
                className="flex items-center gap-3 mb-3 sm:mb-4"
              >
                <span className="font-headline font-black text-xs sm:text-sm tracking-[0.22em] text-[#0A2240] uppercase">
                  JERUSH CLEAR ALIGNERS
                </span>
                <span className="h-[2.5px] w-12 sm:w-16 bg-gradient-to-r from-amber-500 to-amber-300 rounded-full shadow-xs" />
              </motion.div>

              {/* Main Headline: Two-Color Convention & 1.40 Line-Height */}
              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: 0.1 }}
                className="font-headline font-black text-3xl xs:text-4xl sm:text-5xl lg:text-[46px] xl:text-[52px] text-[#0A2240] tracking-tight leading-[1.3] sm:leading-[1.38]"
                style={{ lineHeight: 1.38 }}
              >
                A Clearer, More Confident Smile<br />
                with <span className="bg-gradient-to-r from-[#0A2240] via-brandBlue to-[#0284C7] bg-clip-text text-transparent font-black">Jerushaligne</span>
              </motion.h2>

              {/* Description Paragraph */}
              <motion.p
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: 0.2 }}
                className="mt-3 sm:mt-5 text-sm sm:text-base lg:text-[17px] text-slate-800/90 leading-relaxed font-normal max-w-xl"
              >
                Our in-house clear aligner brand, Jerushaligne, offers a comfortable, virtually invisible and personalised way to straighten your teeth.
              </motion.p>

              {/* 4 Feature Cards Row */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-3.5 lg:gap-4 mt-6 sm:mt-8">
                {JERUSHALIGNE_FEATURES.map((feat, idx) => (
                  <motion.div
                    key={`${feat.line1}-${feat.line2}`}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: idx * 0.08 }}
                    className="relative group cursor-pointer"
                  >
                    {/* Glowing Aura on Hover */}
                    <div className="absolute -inset-0.5 bg-gradient-to-b from-amber-300/70 via-amber-200/40 to-amber-400/50 rounded-[22px] sm:rounded-[26px] blur-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300 -z-10" />

                    <div className="relative h-full flex flex-col items-center justify-between text-center p-3.5 sm:p-4 lg:p-4.5 rounded-[20px] sm:rounded-[24px] bg-gradient-to-b from-white/95 via-white/90 to-[#FFFDF5]/95 backdrop-blur-xl border border-white/90 shadow-[0_8px_24px_rgba(217,119,6,0.08)] group-hover:shadow-[0_18px_36px_rgba(217,119,6,0.22)] group-hover:-translate-y-1.5 transition-all duration-300 overflow-hidden">

                      {/* Top Specular Shine Accent */}
                      <div className="absolute inset-x-0 top-0 h-[2.5px] bg-gradient-to-r from-transparent via-amber-300 to-transparent" />

                      {/* 3D Icon Area with Atmospheric Warm Glow */}
                      <div className="relative w-full h-20 sm:h-24 lg:h-26 flex items-center justify-center my-1">
                        {/* Radial Ambient Halo */}
                        <div className="absolute w-16 h-16 sm:w-20 sm:h-20 bg-amber-400/25 rounded-full blur-xl pointer-events-none group-hover:scale-130 transition-transform duration-500" />

                        {/* 3D Render Image - Large, Crisp, and Expressive */}
                        <img
                          src={feat.icon}
                          alt={`${feat.line1} ${feat.line2}`}
                          className="relative z-10 w-auto h-full max-h-[75px] sm:max-h-[92px] lg:max-h-[100px] object-contain drop-shadow-[0_8px_16px_rgba(217,119,6,0.14)] group-hover:scale-110 group-hover:-translate-y-1 transition-transform duration-500"
                          loading="lazy"
                        />
                      </div>

                      {/* Card Typography */}
                      <div className="w-full mt-2 sm:mt-2.5 flex flex-col items-center">
                        {/* 2-Line Bold Title */}
                        <h4 className="font-headline font-black text-xs sm:text-[13px] lg:text-[14px] text-[#0A2240] tracking-tight leading-snug group-hover:text-amber-700 transition-colors">
                          <span className="block">{feat.line1}</span>
                          <span className="block">{feat.line2}</span>
                        </h4>

                        {/* Value Badge Pill */}
                        <span className="inline-block mt-2 px-2.5 py-0.5 rounded-full bg-amber-500/10 group-hover:bg-amber-500/20 border border-amber-300/70 text-amber-900 font-bold text-[10px] sm:text-[11px] tracking-wide transition-colors">
                          {feat.badge}
                        </span>

                        {/* Subtle Bottom Accent Indicator */}
                        <div className="w-6 h-1 rounded-full bg-amber-300/60 group-hover:w-10 group-hover:bg-amber-500 transition-all duration-300 mt-2" />
                      </div>

                    </div>
                  </motion.div>
                ))}
              </div>

              {/* 2 Action Buttons */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: 0.3 }}
                className="flex flex-wrap items-center gap-3.5 sm:gap-5 mt-6 sm:mt-8"
              >
                {/* Primary Button: Internal Clear Aligners Page (excluded from external Jerushaligne redirect) */}
                <Link
                  to="/dental-care/orthodontic-care/clear-aligners-jerushaligne"
                  onClick={(e) => {
                    e.stopPropagation();
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="inline-flex items-center gap-2.5 px-6 sm:px-7 py-3 sm:py-3.5 rounded-full bg-[#0A2240] hover:bg-[#061830] text-white font-headline font-bold text-xs sm:text-sm shadow-[0_6px_20px_rgba(10,34,64,0.3)] hover:shadow-[0_8px_25px_rgba(10,34,64,0.45)] hover:scale-[1.02] active:scale-[0.98] transition-all group"
                >
                  <svg className="w-4 h-4 text-amber-400 group-hover:rotate-6 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2C8.5 2 6 4 6 7c0 3 1.5 5.5 2.5 8 .5 1.5.5 3.5 1 5 .5 1.5 1.5 2 2.5 2s2-.5 2.5-2c.5-1.5.5-3.5 1-5 1-2.5 2.5-5 2.5-8 0-3-2.5-5-6-5z" />
                  </svg>
                  <span>Explore Clear Aligners</span>
                  <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform" />
                </Link>

                {/* Secondary Button: External Jerushaligne Website */}
                <a
                  href={JERUSHALIGNE_WEBSITE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-2.5 px-5 sm:px-6 py-3 sm:py-3.5 rounded-full bg-white/70 hover:bg-white/95 border-2 border-[#0A2240]/80 hover:border-[#0A2240] text-[#0A2240] font-headline font-bold text-xs sm:text-sm backdrop-blur-md shadow-xs hover:scale-[1.02] active:scale-[0.98] transition-all group cursor-pointer"
                >
                  <span className="w-5 h-5 rounded-full bg-[#0A2240] flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform shadow-xs">
                    <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
                  </span>
                  <span>Watch How It Works</span>
                </a>
              </motion.div>

            </div>

            {/* Right Showcase Column (Model & Kit) */}
            <div className="lg:col-span-5 xl:col-span-6 relative flex items-end justify-center lg:justify-end mt-8 lg:mt-0">
              <div className="relative w-full max-w-[420px] xs:max-w-[480px] sm:max-w-[560px] lg:max-w-[620px] xl:max-w-[680px] flex items-end justify-center">

                {/* Floating Clear Aligner Ambient Accent */}
                <div className="absolute -top-8 -right-4 sm:-top-12 sm:-right-6 w-28 sm:w-36 lg:w-44 opacity-80 pointer-events-none select-none z-0 hidden sm:block">
                  <img
                    src="/images/medical-tourism/virtually-insvisible.webp"
                    alt=""
                    className="w-full h-full object-contain rotate-12 drop-shadow-[0_15px_30px_rgba(245,158,11,0.25)] animate-pulse"
                  />
                </div>

                {/* Ambient Warm Golden Glow behind the Kit */}
                <div className="absolute inset-0 bg-gradient-to-t from-amber-400/25 via-amber-300/15 to-transparent rounded-full blur-3xl pointer-events-none scale-95" />

                {/* Main Model & Kit Showcase Image */}
                <motion.img
                  initial={{ opacity: 0, y: 30, scale: 0.95 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.9, ease: 'easeOut' }}
                  src="/images/medical-tourism/Jerushaligne Aligner Kit Showcase.webp"
                  alt="Jerushaligne Clear Aligner Kit Showcase"
                  className="relative z-10 w-full h-auto object-contain object-bottom drop-shadow-[0_25px_45px_rgba(0,0,0,0.18)]"
                  loading="lazy"
                />

              </div>
            </div>

          </div>
        </div>

      </section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 5: INTERNATIONAL PATIENT STORIES
          Airy Sky-Blue Mist + Dotted World Map & Soaring Jet + Coastal Waves
          Left Column: Patient Stories Eyebrow + Two-Color Headline (1.40 LH) + 3 Highlight Badges
          Right Column: Clean Patient Cutout + Before/After Showcase Stage & Sculpted Blue Quote Wing
      ────────────────────────────────────────────────────────────── */}
      <section
        id="international-patient-stories"
        className="relative py-16 sm:py-20 lg:py-24 overflow-hidden bg-gradient-to-b from-[#F4F9FF] via-[#E8F4FF] to-[#D6ECFF] text-slate-800 -mt-px"
      >

        {/* Background Decor Layer: Dotted Map + Flight Path + Kanyakumari Coast Mist + Ocean Waves */}
        <div className="absolute inset-0 pointer-events-none select-none z-0 overflow-hidden">

          {/* Subtle Top-Right Dotted World Map Watermark with Soft Radial Fade */}
          <div
            className="absolute -top-6 right-0 w-[85%] sm:w-[68%] lg:w-[58%] h-[320px] sm:h-[420px] opacity-35 mix-blend-multiply"
            style={{
              WebkitMaskImage: 'radial-gradient(ellipse 75% 70% at 65% 40%, black 35%, transparent 95%)',
              maskImage: 'radial-gradient(ellipse 75% 70% at 65% 40%, black 35%, transparent 95%)'
            }}
          >
            <img
              src="/images/medical-tourism/dotted-world-map.webp"
              alt=""
              className="w-full h-full object-cover object-center"
              loading="lazy"
            />
          </div>

          {/* Flight Route Dotted Arc + Pin + Animated Jet in Upper Right Sky */}
          <div className="hidden sm:block absolute top-6 right-[6%] lg:right-[8%] w-[300px] lg:w-[420px] h-[140px]">
            <svg viewBox="0 0 420 140" fill="none" className="w-full h-full overflow-visible">
              <path
                d="M 48,72 Q 195,8 335,34"
                stroke="#0284C7"
                strokeWidth="2"
                strokeDasharray="5 6"
                strokeOpacity="0.45"
                strokeLinecap="round"
              />
            </svg>
            {/* Glowing Origin Pin */}
            <div className="absolute left-[26px] top-[34px] w-9 h-9 lg:w-11 lg:h-11 drop-shadow-[0_6px_12px_rgba(2,132,199,0.28)]">
              <img
                src="/images/medical-tourism/location-pin-icon.webp"
                alt=""
                className="w-full h-full object-contain"
                loading="lazy"
              />
            </div>
            {/* Drifting Blue Aircraft */}
            <motion.div
              animate={{ x: [0, 8, 0], y: [0, -5, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="absolute right-[10px] top-[6px] w-16 lg:w-20 drop-shadow-[0_8px_14px_rgba(3,105,161,0.22)]"
            >
              <img
                src="/images/medical-tourism/blue-jet.webp"
                alt=""
                className="w-full h-full object-contain rotate-[6deg]"
                loading="lazy"
              />
            </motion.div>
          </div>

          {/* Bottom-Left Softly Masked Coastal Kanyakumari Silhouette */}
          <div
            className="hidden md:block absolute bottom-6 left-0 w-[340px] lg:w-[430px] h-[180px] lg:h-[220px] opacity-35"
            style={{
              WebkitMaskImage: 'radial-gradient(ellipse 85% 85% at 30% 80%, black 20%, transparent 78%)',
              maskImage: 'radial-gradient(ellipse 85% 85% at 30% 80%, black 20%, transparent 78%)'
            }}
          >
            <img
              src="/images/medical-tourism/thuckalay-kanyakumari/valluvar.webp"
              alt=""
              className="w-full h-full object-cover object-[75%_40%]"
              loading="lazy"
            />
          </div>

          {/* Flowing Multi-Layered Bottom Ocean Waves SVG */}
          <div className="absolute inset-x-0 bottom-0 h-20 sm:h-28 lg:h-32">
            <svg viewBox="0 0 1440 130" fill="none" preserveAspectRatio="none" className="w-full h-full">
              <defs>
                <linearGradient id="sec5-wave-back" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.18" />
                  <stop offset="50%" stopColor="#0EA5E9" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#0284C7" stopOpacity="0.42" />
                </linearGradient>
                <linearGradient id="sec5-wave-front" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#7DD3FC" stopOpacity="0.28" />
                  <stop offset="45%" stopColor="#38BDF8" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#0066FF" stopOpacity="0.58" />
                </linearGradient>
              </defs>
              <path
                d="M0,78 C240,120 480,30 760,72 C1040,115 1260,36 1440,62 L1440,130 L0,130 Z"
                fill="url(#sec5-wave-back)"
              />
              <path
                d="M0,104 C280,55 560,122 860,82 C1120,48 1310,98 1440,76 L1440,130 L0,130 Z"
                fill="url(#sec5-wave-front)"
              />
            </svg>
          </div>

        </div>

        {/* Main Content Container */}
        <div className="relative z-10 jerush-container mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 w-full max-w-[1520px]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 xl:gap-12 items-center">

            {/* ─── Left Column: Editorial Heading & 3D Highlight Pillars (4 cols on Desktop) ─── */}
            <div className="lg:col-span-4 text-left flex flex-col justify-center">

              {/* Patient Stories Eyebrow Pill */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="mb-4 sm:mb-5"
              >
                <span className="inline-flex items-center gap-2.5 pl-1.5 pr-4 py-1.5 rounded-full bg-white/90 border border-sky-200/80 shadow-[0_6px_18px_rgba(0,102,255,0.08)] backdrop-blur-md">
                  <span className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#0052CC] to-[#0099FF] flex items-center justify-center text-white shadow-sm">
                    <Play className="w-3 h-3 fill-current ml-0.5" />
                  </span>
                  <span className="font-headline font-bold text-xs sm:text-sm text-[#0A2240] tracking-wide">
                    Patient Stories
                  </span>
                </span>
              </motion.div>

              {/* Two-Color Display Headline with Strict 1.40 Line-Height */}
              <motion.h2
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.65, delay: 0.08 }}
                className="font-headline font-black text-3xl sm:text-[40px] lg:text-[34px] xl:text-[42px] text-[#0A2240] tracking-tight leading-[1.4]"
                style={{ lineHeight: 1.4 }}
              >
                Trusted by <br />
                <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                  International Patients
                </span>
              </motion.h2>

              {/* Signature Sky Underline Bar */}
              <motion.div
                initial={{ opacity: 0, scaleX: 0.6 }}
                whileInView={{ opacity: 1, scaleX: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.16 }}
                className="origin-left w-14 h-1 rounded-full bg-gradient-to-r from-brandBlue to-brandSky mt-2.5 sm:mt-3"
              />

              {/* Subheading Copy */}
              <motion.p
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.65, delay: 0.2 }}
                className="mt-4 sm:mt-5 text-sm sm:text-[15px] lg:text-base text-slate-600 leading-relaxed max-w-md"
              >
                Real experiences from patients around the world who chose Jerush for their dental, skin, hair and body care treatments in India.
              </motion.p>

              {/* 3 Signature Highlight Rows with 3D Squircle Icons */}
              <div className="mt-6 sm:mt-8 space-y-3 sm:space-y-3.5">
                {SEC5_HIGHLIGHT_PILLARS.map((pillar, idx) => (
                  <motion.div
                    key={pillar.title}
                    initial={{ opacity: 0, x: -18 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: 0.22 + idx * 0.09 }}
                    className="flex items-center gap-3.5 sm:gap-4 p-2 -ml-2 rounded-2xl hover:bg-white/75 hover:shadow-[0_8px_22px_rgba(0,102,255,0.08)] transition-all duration-300 group cursor-default"
                  >
                    <div className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-2">
                      <img
                        src={pillar.icon}
                        alt={pillar.title}
                        className="w-full h-full object-contain drop-shadow-[0_6px_12px_rgba(0,102,255,0.16)]"
                        loading="lazy"
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-headline font-extrabold text-sm sm:text-[15px] text-[#0A2240] group-hover:text-brandBlue transition-colors">
                        {pillar.title}
                      </h3>
                      <p className="text-xs text-slate-500 font-medium leading-snug">
                        {pillar.subtitle}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </div>

            </div>

            {/* ─── Right Column: Showcase Card + 3 Patient Selector Cards + CTA (8 cols on Desktop) ─── */}
            <div
              className="lg:col-span-8 flex flex-col"
              onMouseEnter={() => setSec5IsPaused(true)}
              onMouseLeave={() => setSec5IsPaused(false)}
            >

              {/* Featured Patient Review Showcase Card */}
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7 }}
                className="relative rounded-[26px] sm:rounded-[32px] border-2 border-white bg-gradient-to-br from-white via-[#F5FAFF] to-[#DFEEFF] shadow-[0_24px_60px_rgba(14,75,155,0.16)] overflow-hidden"
              >
                <div className="relative flex flex-col lg:flex-row items-stretch lg:min-h-[370px] xl:min-h-[400px]">

                  {/* Left Studio Visual Stage (Patient Portrait + Full Before & After Result, Zero Overlaid Text) */}
                  <div className="lg:w-[56%] relative flex items-end justify-center pt-5 sm:pt-6 px-3 sm:px-6 lg:px-4 pb-0 overflow-hidden min-h-[220px] sm:min-h-[290px] lg:min-h-[370px]">
                    {/* Soft Studio Luminance Glow */}
                    <div
                      className="absolute inset-0 pointer-events-none"
                      style={{
                        background: 'radial-gradient(circle at 46% 52%, rgba(255,255,255,0.96) 0%, rgba(219,238,255,0.5) 62%, transparent 100%)'
                      }}
                    />

                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeStory.id}
                        initial={{ opacity: 0, x: 18, scale: 0.98 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: -18, scale: 0.98 }}
                        transition={{ duration: 0.42, ease: 'easeOut' }}
                        className="relative z-10 w-full flex items-end justify-center"
                      >
                        <img
                          src={activeStory.image}
                          alt={`${activeStory.name} — ${activeStory.treatment} at ${activeStory.branch}`}
                          className="w-full h-auto max-h-[235px] sm:max-h-[300px] lg:max-h-[355px] xl:max-h-[385px] object-contain object-bottom drop-shadow-[0_12px_25px_rgba(10,34,64,0.08)] select-none"
                          loading="eager"
                        />
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* Desktop Floating Circular Play / Inspect Case Button at Dividing Seam */}
                  <button
                    type="button"
                    onClick={() => setSelectedStoryModal(activeStory)}
                    aria-label={`Inspect ${activeStory.name}'s full patient case`}
                    title="Inspect full patient story & transformation"
                    className="hidden lg:flex absolute left-[55.5%] top-1/2 -translate-x-1/2 -translate-y-1/2 z-30 w-12 h-12 xl:w-14 xl:h-14 rounded-full bg-white hover:bg-sky-50 border-2 border-sky-100 shadow-[0_10px_28px_rgba(0,102,255,0.3)] items-center justify-center text-[#0066FF] hover:scale-110 active:scale-95 transition-all cursor-pointer group"
                  >
                    <Play className="w-5 h-5 fill-current ml-0.5 group-hover:scale-110 transition-transform" />
                  </button>

                  {/* Right Sculpted Blue Review Wing (Powered by blue-panel-patient-stories-text-bg.png) */}
                  <div className="lg:w-[46%] lg:-ml-[2%] relative flex flex-col justify-between p-5 sm:p-7 lg:pl-14 xl:pl-16 lg:pr-8 lg:py-8 text-white z-20 bg-gradient-to-br from-[#0052B4] via-[#0068D6] to-[#0099EE] lg:bg-none overflow-hidden">

                    {/* Desktop Sculpted Curved Panel Artwork */}
                    <img
                      src="/images/medical-tourism/blue-panel-patient-stories-text-bg.png"
                      alt=""
                      aria-hidden="true"
                      className="hidden lg:block absolute max-w-none pointer-events-none select-none z-0 object-fill"
                      style={{ top: '-3%', left: '0%', width: '103%', height: '109%' }}
                    />

                    {/* Mobile Subtle Light Wave Accent */}
                    <div className="lg:hidden absolute -bottom-12 -right-12 w-48 h-48 rounded-full bg-sky-300/20 blur-2xl pointer-events-none" />

                    {/* Review Content Stack */}
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={`quote-${activeStory.id}`}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.35 }}
                        className="relative z-10 flex flex-col justify-between h-full gap-4"
                      >

                        {/* Top Origin + Branch Badge & Treatment Tag */}
                        <div>
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-2 bg-white text-[#0A2240] rounded-full px-3 py-1.5 shadow-[0_6px_16px_rgba(3,27,78,0.18)] text-xs font-headline font-bold">
                              <CountryFlagIcon code={activeStory.countryCode} className="w-4 h-4" />
                              <span>{activeStory.country}</span>
                              <span className="text-slate-300">&bull;</span>
                              <span className="text-brandBlue">{activeStory.branchShort}</span>
                            </span>
                          </div>

                          <div className="mt-3 flex items-center gap-1.5 text-sky-200 text-[11px] sm:text-xs font-bold uppercase tracking-wider">
                            <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                            <span>{activeStory.treatment}</span>
                          </div>
                        </div>

                        {/* Quote Body */}
                        <div className="relative">
                          <Quote className="w-6 h-6 sm:w-7 sm:h-7 text-sky-300/65 mb-1.5 rotate-180" />
                          <p className="text-white/95 font-medium italic text-sm sm:text-[15px] leading-relaxed">
                            &ldquo;{activeStory.quote}&rdquo;
                          </p>
                        </div>

                        {/* Bottom Row: Patient Name + 5 Gold Stars + Mobile Quick-Inspect Trigger */}
                        <div className="pt-3 border-t border-white/15 flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <div className="font-headline font-black text-sm sm:text-base text-white leading-tight">
                              {activeStory.name}
                            </div>
                            <div className="text-[11px] sm:text-xs text-sky-100/85 font-medium mt-0.5">
                              {activeStory.branch}
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <div className="flex items-center gap-0.5" aria-label={`${activeStory.rating} out of 5 stars`}>
                              {[...Array(activeStory.rating)].map((_, starIdx) => (
                                <Star
                                  key={starIdx}
                                  className="w-4 h-4 fill-[#FACC15] text-[#FACC15] drop-shadow-[0_2px_4px_rgba(0,0,0,0.2)]"
                                />
                              ))}
                            </div>

                            <button
                              type="button"
                              onClick={() => setSelectedStoryModal(activeStory)}
                              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white text-[#0A2240] font-headline font-bold text-[11px] shadow-md active:scale-95 transition-transform cursor-pointer"
                            >
                              <Maximize2 className="w-3 h-3 text-brandBlue" />
                              <span>View Case</span>
                            </button>
                          </div>
                        </div>

                      </motion.div>
                    </AnimatePresence>

                  </div>

                </div>
              </motion.div>

              {/* ─── Interactive 3-Patient Selector Carousel Row ─── */}
              <div className="mt-5 sm:mt-6 flex items-center gap-2 sm:gap-3.5">

                {/* Previous Story Arrow */}
                <button
                  type="button"
                  onClick={handlePrevStory}
                  aria-label="Previous patient story"
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 hover:bg-white border border-sky-200/80 shadow-[0_6px_16px_rgba(0,102,255,0.12)] text-[#0066FF] flex items-center justify-center hover:scale-105 active:scale-95 transition-all shrink-0 cursor-pointer"
                >
                  <ChevronLeft className="w-[18px] h-[18px] sm:w-5 sm:h-5" />
                </button>

                {/* 3 Patient Thumbnail Cards (Clean Split Card Layout: Zero Text Over Face) */}
                <div
                  ref={sec5ThumbsRef}
                  className="flex-1 flex sm:grid sm:grid-cols-3 gap-2.5 sm:gap-3.5 overflow-x-auto no-scrollbar snap-x snap-mandatory py-1 px-0.5"
                >
                  {PATIENT_STORIES_SEC5.map((story, idx) => {
                    const isActive = idx === activeStoryIdx;
                    return (
                      <button
                        key={story.id}
                        data-sec5-thumb
                        type="button"
                        onClick={() => setActiveStoryIdx(idx)}
                        className={`snap-center shrink-0 min-w-[225px] sm:min-w-0 text-left rounded-2xl p-2 sm:p-2.5 transition-all duration-300 flex items-center gap-2.5 sm:gap-3 cursor-pointer border-2 ${isActive
                          ? 'bg-white border-[#0077FF] shadow-[0_12px_28px_rgba(0,102,255,0.2)] ring-2 ring-sky-300/40 scale-[1.01]'
                          : 'bg-white/80 hover:bg-white border-white/95 hover:border-sky-200 shadow-[0_6px_18px_rgba(14,75,155,0.08)] opacity-85 hover:opacity-100'
                          }`}
                      >
                        {/* Clean Cropped Portrait Square (Face Only, Zero Text Overlay) */}
                        <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-xl bg-gradient-to-b from-[#EAF4FF] to-[#D2E8FF] border border-sky-100 relative overflow-hidden shrink-0">
                          <img
                            src={story.image}
                            alt={story.name}
                            className="absolute top-0 left-0 max-w-none h-[155%] w-auto pointer-events-none select-none"
                            style={{ transform: `translateX(${story.portraitShiftX}) translateY(-1%)` }}
                            loading="lazy"
                          />
                        </div>

                        {/* Clean Readable Info Stack */}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <CountryFlagIcon code={story.countryCode} className="w-3.5 h-3.5" />
                            <span className={`text-[10px] sm:text-[11px] font-bold uppercase tracking-wider truncate ${isActive ? 'text-brandBlue' : 'text-slate-500'}`}>
                              {story.branchShort}
                            </span>
                          </div>
                          <div className="font-headline font-extrabold text-xs sm:text-[13px] text-[#0A2240] truncate mt-0.5">
                            {story.name}
                          </div>
                          <div className="text-[11px] text-slate-600 font-semibold truncate">
                            {story.treatment}
                          </div>
                        </div>

                        {/* Status / Play Indicator */}
                        <div
                          className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors ${isActive
                            ? 'bg-[#0066FF] text-white shadow-sm'
                            : 'bg-sky-50 text-sky-600'
                            }`}
                        >
                          <Play className="w-2.5 h-2.5 fill-current ml-0.5" />
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Next Story Arrow */}
                <button
                  type="button"
                  onClick={handleNextStory}
                  aria-label="Next patient story"
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white/95 hover:bg-white border border-sky-200/80 shadow-[0_6px_16px_rgba(0,102,255,0.12)] text-[#0066FF] flex items-center justify-center hover:scale-105 active:scale-95 transition-all shrink-0 cursor-pointer"
                >
                  <ChevronRight className="w-[18px] h-[18px] sm:w-5 sm:h-5" />
                </button>

              </div>

              {/* Pagination Dots */}
              <div className="flex items-center justify-center gap-2 mt-4">
                {PATIENT_STORIES_SEC5.map((story, idx) => (
                  <button
                    key={`dot-${story.id}`}
                    type="button"
                    onClick={() => setActiveStoryIdx(idx)}
                    aria-label={`View story ${idx + 1}: ${story.name}`}
                    className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${idx === activeStoryIdx
                      ? 'w-7 bg-[#0066FF] shadow-[0_2px_8px_rgba(0,102,255,0.4)]'
                      : 'w-2 bg-sky-400/50 hover:bg-sky-500/75'
                      }`}
                  />
                ))}
              </div>

              {/* Bottom Primary CTA Button: "Watch All Patient Stories" */}
              <div className="mt-5 sm:mt-6 flex justify-center">
                <Link
                  to="/video-testimonials"
                  className="inline-flex items-center gap-3 px-6 sm:px-8 py-3.5 sm:py-4 rounded-full bg-gradient-to-r from-[#0052CC] via-[#0077FF] to-[#0099FF] text-white font-headline font-bold text-xs sm:text-sm md:text-base shadow-[0_12px_30px_rgba(0,102,255,0.32)] hover:shadow-[0_16px_40px_rgba(0,102,255,0.45)] hover:scale-[1.02] active:scale-[0.98] transition-all group"
                >
                  <span className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white flex items-center justify-center text-[#0066FF] shadow-sm group-hover:scale-110 transition-transform">
                    <Play className="w-3 h-3 fill-current ml-0.5" />
                  </span>
                  <span>Watch All Patient Stories</span>
                  <ArrowRight className="w-4 h-4 sm:w-[18px] sm:h-[18px] text-white group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>

            </div>

          </div>
        </div>

      </section>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 5 LIGHTBOX MODAL: FULL CASE & BEFORE/AFTER STORY
      ────────────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {selectedStoryModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedStoryModal(null)}
            className="fixed inset-0 z-[1000] bg-slate-950/75 backdrop-blur-md flex items-center justify-center p-4 sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedStoryModal.name} patient story details`}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ duration: 0.28, ease: 'easeOut' }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl rounded-3xl bg-white border border-sky-100 shadow-2xl overflow-hidden text-slate-800"
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setSelectedStoryModal(null)}
                aria-label="Close modal"
                className="absolute top-3.5 right-3.5 z-20 w-9 h-9 rounded-full bg-slate-900/10 hover:bg-slate-900/20 text-slate-800 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="grid grid-cols-1 md:grid-cols-12">
                {/* Enlarged Clinical Before/After Visual Showcase */}
                <div className="md:col-span-7 bg-gradient-to-br from-[#F4FAFF] via-[#E8F4FF] to-[#D8ECFF] p-5 sm:p-7 flex items-end justify-center">
                  <img
                    src={selectedStoryModal.image}
                    alt={`${selectedStoryModal.name} — ${selectedStoryModal.treatment}`}
                    className="w-full h-auto max-h-[340px] object-contain object-bottom drop-shadow-[0_14px_28px_rgba(10,34,64,0.12)]"
                  />
                </div>

                {/* Detailed Review & International Stay Context */}
                <div className="md:col-span-5 p-6 sm:p-7 flex flex-col justify-between bg-white">
                  <div>
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-xs font-bold text-[#0A2240]">
                      <CountryFlagIcon code={selectedStoryModal.countryCode} className="w-4 h-4" />
                      <span>{selectedStoryModal.country}</span>
                      <span className="text-sky-400">&bull;</span>
                      <span className="text-brandBlue">{selectedStoryModal.branch}</span>
                    </div>

                    <h3 className="mt-3 font-headline font-black text-xl sm:text-2xl text-[#0A2240]">
                      {selectedStoryModal.name}
                    </h3>
                    <p className="text-xs sm:text-sm font-bold text-brandBlue mt-0.5">
                      {selectedStoryModal.procedure}
                    </p>

                    <p className="mt-4 text-sm text-slate-600 italic leading-relaxed">
                      &ldquo;{selectedStoryModal.quote}&rdquo;
                    </p>

                    <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200/80 rounded-xl px-3 py-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                      <span>{selectedStoryModal.journeyNote}</span>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-0.5">
                      {[...Array(selectedStoryModal.rating)].map((_, i) => (
                        <Star key={i} className="w-4 h-4 fill-[#FACC15] text-[#FACC15]" />
                      ))}
                    </div>

                    <Link
                      to="/contact?inquiry=medical-tourism"
                      onClick={() => setSelectedStoryModal(null)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#031B4E] to-[#0066FF] text-white font-headline font-bold text-xs shadow-md hover:shadow-lg hover:scale-[1.02] transition-all"
                    >
                      <span>Plan Similar Journey</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ─────────────────────────────────────────────────────────────
          SECTION 6: INTERNATIONAL ENQUIRY & END-TO-END TIMELINE
          Tropical Palm Horizon (tropical-palm-bg.webp) + Gliding Jet + Corner Palm Fronds
          Left Column: Eyebrow + Headline + Sequential Curved Timeline (blue-arc-timeline.webp)
          Right Column: Frosted White Enquiry Form Card with 13 Custom Blue 3D Icons & Arrival Date/Time Fields
      ────────────────────────────────────────────────────────────── */}
      <section
        id="international-enquiry"
        className="relative py-16 sm:py-20 lg:py-24 overflow-hidden bg-gradient-to-b from-[#D6ECFF] via-[#E5F4FE] to-[#D4EDFD] text-slate-800 -mt-px"
      >

        {/* Background Decor Layer: Tropical Palm Ocean Horizon + Dotted World Map + Gliding Jet + Corner Fronds */}
        <div className="absolute inset-0 pointer-events-none select-none z-0 overflow-hidden">

          {/* Tropical Palm & Ocean Wave Base Overlay */}
          <img
            src="/images/medical-tourism/tropical-palm-bg.webp"
            alt=""
            aria-hidden="true"
            className="w-full h-full object-cover object-bottom opacity-80"
            loading="lazy"
          />

          {/* Top Soft Transition Mist Blending Into Section 5 Bottom */}
          <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#D6ECFF] via-[#D6ECFF]/60 to-transparent" />

          {/* Subtle Top-Center Dotted World Map Watermark */}
          <div
            className="absolute top-0 left-1/2 -translate-x-1/2 w-[90%] sm:w-[75%] lg:w-[62%] h-[300px] sm:h-[380px] opacity-30 mix-blend-multiply"
            style={{
              WebkitMaskImage: 'radial-gradient(ellipse 75% 75% at 50% 38%, black 25%, transparent 90%)',
              maskImage: 'radial-gradient(ellipse 75% 75% at 50% 38%, black 25%, transparent 90%)'
            }}
          >
            <img
              src="/images/medical-tourism/dotted-world-map.webp"
              alt=""
              className="w-full h-full object-cover object-center"
              loading="lazy"
            />
          </div>

          {/* Top-Left Corner Palm Frond Accent (Anchored Flush to Corner) */}
          <motion.img
            initial={{ opacity: 0, x: -16, y: -12 }}
            whileInView={{ opacity: 0.45, x: 0, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1.0, ease: 'easeOut' }}
            src="/images/medical-tourism/small-leaf-lerft.webp"
            alt=""
            className="absolute -top-4 -left-4 w-36 sm:w-48 lg:w-60 object-contain opacity-45"
            loading="lazy"
          />

          {/* Top-Right Corner Blurred Palm Frond Accent */}
          <motion.img
            initial={{ opacity: 0, x: 16, y: -12 }}
            whileInView={{ opacity: 0.4, x: 0, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1.0, ease: 'easeOut' }}
            src="/images/medical-tourism/blurred-leaf-right.webp"
            alt=""
            className="absolute -top-4 -right-4 w-36 sm:w-48 lg:w-56 object-contain opacity-40 blur-[0.5px]"
            loading="lazy"
          />

          {/* Slowly Gliding Jet Aircraft Along Upper-Sky Flight Path */}
          <div className="absolute top-6 sm:top-8 inset-x-0 h-28 sm:h-36 overflow-hidden pointer-events-none">
            <motion.div
              initial={{ x: '-20vw', y: 24, opacity: 0 }}
              animate={{
                x: ['-20vw', '5vw', '85vw', '112vw'],
                y: [24, 14, -18, -26],
                opacity: [0, 1, 1, 0]
              }}
              transition={{
                duration: 20,
                repeat: Infinity,
                ease: 'linear',
                times: [0, 0.1, 0.88, 1]
              }}
              className="w-36 sm:w-48 lg:w-56 drop-shadow-[0_10px_18px_rgba(3,105,161,0.18)]"
            >
              <img
                src="/images/medical-tourism/blue-jet.webp"
                alt="International Medical Travel Flight"
                className="w-full h-auto object-contain"
                loading="lazy"
              />
            </motion.div>
          </div>

        </div>

        {/* Main Content Container */}
        <div className="relative z-10 jerush-container mx-auto px-4 sm:px-6 lg:px-8 xl:px-12 w-full max-w-[1520px]">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 xl:gap-12 items-center">

            {/* ─── Left Column: Eyebrow + Two-Color Headline + Sequential Arc Timeline ─── */}
            <div className="lg:col-span-6 flex flex-col justify-center text-left">

              <div>
                {/* Eyebrow Pill: International Enquiry */}
                <motion.div
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5 }}
                  className="mb-3.5 sm:mb-4"
                >
                  <span className="inline-flex items-center gap-2.5 pl-1.5 pr-4 py-1.5 rounded-full bg-white/90 border border-sky-200/80 shadow-[0_6px_18px_rgba(0,102,255,0.08)] backdrop-blur-md">
                    <span className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#0052CC] to-[#0099FF] flex items-center justify-center text-white shadow-sm">
                      <Globe className="w-3.5 h-3.5" />
                    </span>
                    <span className="font-headline font-bold text-xs sm:text-sm text-[#0A2240] tracking-wide">
                      International Enquiry
                    </span>
                  </span>
                </motion.div>

                {/* Two-Color Headline with Strict 1.40 Line-Height */}
                <motion.h2
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.65, delay: 0.08 }}
                  className="font-headline font-black text-3xl sm:text-[38px] lg:text-[38px] xl:text-[44px] text-[#0A2240] tracking-tight leading-[1.4]"
                  style={{ lineHeight: 1.4 }}
                >
                  Get in Touch for Your <br className="hidden sm:inline" />
                  <span className="bg-gradient-to-r from-brandBlue to-brandSky bg-clip-text text-transparent">
                    Medical Tourism Plan
                  </span>
                </motion.h2>

                {/* Subtitle Copy */}
                <motion.p
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.65, delay: 0.16 }}
                  className="mt-3 sm:mt-4 text-sm sm:text-[15px] lg:text-base text-slate-600 leading-relaxed max-w-xl"
                >
                  Share your treatment needs and travel dates. Our personalised international patient care team will assist you from arrival to safe return home.
                </motion.p>

                {/* Open Sequential Orbital Arc Timeline (Matches Reference UI Without Heavy Cards) */}
                <div className="mt-6 sm:mt-7">

                  {/* Tablet & Desktop: True Pixel-Aligned Orbital Curve (sm:+) */}
                  <div className="hidden sm:block relative h-[278px] w-full max-w-[540px] lg:ml-4 xl:ml-8">

                    {/* Visible Curved Orbital Spine (blue-arc-timeline.webp at exact 2:3 native ratio 196x294) */}
                    <motion.img
                      initial={{ opacity: 0, scaleY: 0.78 }}
                      whileInView={{ opacity: 1, scaleY: 1 }}
                      viewport={{ once: true, amount: 0.3 }}
                      transition={{ duration: 0.85, ease: 'easeOut' }}
                      src="/images/medical-tourism/blue-arc-timeline.webp"
                      alt=""
                      aria-hidden="true"
                      className="absolute left-0 top-0 w-[196px] h-[294px] object-contain pointer-events-none select-none z-0 origin-top"
                      loading="lazy"
                    />

                    {/* 4 Unobstructed Circular Milestones Centered Exactly on Each Stem Tip */}
                    {SEC6_TIMELINE_STEPS.map((item, idx) => {
                      const isHighlighted = idx === sec6ActiveStep;
                      return (
                        <div
                          key={item.step}
                          style={{ top: `${item.topPx}px`, left: `${item.leftPx}px` }}
                          className="absolute -translate-y-1/2 z-10"
                        >
                          <motion.div
                            initial={{ opacity: 0, x: -16, scale: 0.8 }}
                            whileInView={{ opacity: 1, x: 0, scale: 1 }}
                            viewport={{ once: true, amount: 0.25 }}
                            transition={{ duration: 0.55, delay: 0.25 + idx * 0.24, ease: 'easeOut' }}
                            onMouseEnter={() => setSec6ActiveStep(idx)}
                            className="flex items-center gap-3.5 group cursor-default"
                          >
                            {/* Circular 3D Milestone Badge Snapped Dead-Center to Stem Tip */}
                            <div className="relative w-12 h-12 shrink-0">
                              {isHighlighted && (
                                <motion.span
                                  layoutId="sec6-orbital-ring"
                                  transition={{ type: 'spring', stiffness: 260, damping: 24 }}
                                  className="absolute -inset-1 rounded-full bg-[#0077FF]/20 ring-2 ring-[#0077FF]/50 blur-[0.5px] pointer-events-none"
                                />
                              )}
                              <img
                                src={item.icon}
                                alt={item.title}
                                className={`relative z-10 w-full h-full object-contain rounded-full transition-transform duration-300 drop-shadow-[0_8px_16px_rgba(0,102,255,0.22)] ${isHighlighted ? 'scale-105' : 'group-hover:scale-105'
                                  }`}
                                loading="lazy"
                              />
                            </div>

                            {/* Clean Open Editorial Typography (No Boxy White Background) */}
                            <div className="py-0.5">
                              <h3
                                className={`font-headline font-extrabold text-[15px] xl:text-base leading-tight whitespace-nowrap transition-colors ${isHighlighted ? 'text-brandBlue' : 'text-[#0A2240] group-hover:text-brandBlue'
                                  }`}
                              >
                                {item.title}
                              </h3>
                              <p className="text-[11px] sm:text-xs text-slate-600 font-medium leading-tight mt-0.5 whitespace-nowrap">
                                {item.subtitle}
                              </p>
                            </div>
                          </motion.div>
                        </div>
                      );
                    })}

                  </div>

                  {/* Mobile (< sm): Clean Vertical Sequential Spine Timeline (Zero Horizontal Overflow) */}
                  <div className="sm:hidden relative pl-3 space-y-4">
                    <div className="absolute left-[29px] top-5 bottom-5 w-0.5 bg-gradient-to-b from-[#0052CC] via-[#0088FF] to-sky-300/60 rounded-full pointer-events-none" />
                    {SEC6_TIMELINE_STEPS.map((item, idx) => {
                      const isHighlighted = idx === sec6ActiveStep;
                      return (
                        <motion.div
                          key={`mobile-${item.step}`}
                          initial={{ opacity: 0, x: -16 }}
                          whileInView={{ opacity: 1, x: 0 }}
                          viewport={{ once: true, amount: 0.25 }}
                          transition={{ duration: 0.5, delay: 0.15 + idx * 0.2, ease: 'easeOut' }}
                          className="relative z-10 flex items-center gap-3.5"
                        >
                          <div
                            className={`w-11 h-11 rounded-full shrink-0 transition-transform duration-300 ${isHighlighted ? 'scale-110 ring-2 ring-[#0077FF]/45' : ''
                              }`}
                          >
                            <img
                              src={item.icon}
                              alt={item.title}
                              className="w-full h-full object-contain drop-shadow-[0_6px_12px_rgba(0,102,255,0.2)]"
                              loading="lazy"
                            />
                          </div>
                          <div className="min-w-0">
                            <h3 className={`font-headline font-extrabold text-sm leading-tight ${isHighlighted ? 'text-brandBlue' : 'text-[#0A2240]'}`}>
                              {item.title}
                            </h3>
                            <p className="text-xs text-slate-600 font-medium leading-snug mt-0.5">
                              {item.subtitle}
                            </p>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>

                </div>
              </div>

            </div>

            {/* ─── Right Column: International Enquiry Form Card ─── */}
            <div className="lg:col-span-6 relative z-30 flex items-center">
              <motion.div
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7 }}
                className="w-full rounded-[26px] sm:rounded-[32px] bg-white/95 backdrop-blur-xl border-2 border-white shadow-[0_28px_70px_rgba(14,75,155,0.18)] overflow-hidden"
              >

                {/* Form Top Curved Blue Header */}
                <div className="relative px-6 sm:px-8 py-6 sm:py-7 bg-gradient-to-r from-[#0052CC] via-[#0077FF] to-[#0099FF] text-white overflow-hidden">
                  {/* Subtle Curved Wave Highlight in Header Corner */}
                  <div
                    className="hidden sm:block absolute -right-12 -bottom-16 w-72 h-44 rounded-full bg-sky-300/25 pointer-events-none"
                    style={{ transform: 'rotate(-16deg)' }}
                  />
                  <div className="relative z-10 flex items-center gap-4">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 shrink-0 rounded-2xl bg-white/15 p-1 backdrop-blur-sm border border-white/25 shadow-md flex items-center justify-center">
                      <img
                        src="/images/medical-tourism/icons/mail-click.webp"
                        alt="International Enquiry"
                        className="w-full h-full object-contain drop-shadow"
                        loading="lazy"
                      />
                    </div>
                    <div>
                      <h3 className="font-headline font-black text-xl sm:text-2xl text-white tracking-tight">
                        International Enquiry
                      </h3>
                      <p className="text-xs sm:text-sm text-sky-100 font-medium mt-0.5">
                        Let us know your treatment goals &amp; travel schedule
                      </p>
                    </div>
                  </div>
                </div>

                {/* Form Body / Submission Confirmation View */}
                <div className="p-4 sm:p-7 lg:p-8">
                  <AnimatePresence mode="wait">
                    {submittedEnquiry ? (
                      <motion.div
                        key="enquiry-success"
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.96 }}
                        transition={{ duration: 0.35 }}
                        className="py-6 sm:py-10 text-center space-y-5"
                      >
                        <div className="w-16 h-16 mx-auto rounded-full bg-emerald-50 border-2 border-emerald-200 flex items-center justify-center text-emerald-600 shadow-sm">
                          <CheckCircle2 className="w-9 h-9" />
                        </div>

                        <div className="space-y-2 max-w-md mx-auto">
                          <h4 className="font-headline font-black text-xl sm:text-2xl text-[#0A2240]">
                            Enquiry Received, {submittedEnquiry.fullName || 'Guest'}!
                          </h4>
                          <p className="text-sm text-slate-600 leading-relaxed">
                            Our International Patient Care Desk has received your plan and will respond to <span className="font-semibold text-[#0A2240]">{submittedEnquiry.email}</span> within 24 hours.
                          </p>
                        </div>

                        {/* Submitted Itinerary Snapshot */}
                        <div className="max-w-md mx-auto rounded-2xl bg-sky-50/70 border border-sky-100 p-4 text-left text-xs space-y-2 text-slate-700">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-slate-500 font-medium">Country &amp; Phone:</span>
                            <span className="font-bold text-[#0A2240]">
                              {submittedEnquiry.country} ({submittedEnquiry.dialCode} {submittedEnquiry.phone})
                            </span>
                          </div>
                          {submittedEnquiry.arrivalDate && (
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-slate-500 font-medium">Date &amp; Time of Arrival:</span>
                              <span className="font-bold text-brandBlue">
                                {submittedEnquiry.arrivalDate}
                                {submittedEnquiry.arrivalTime ? ` at ${submittedEnquiry.arrivalTime} IST` : ''}
                              </span>
                            </div>
                          )}
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-slate-500 font-medium">Treatment Interest:</span>
                            <span className="font-bold text-[#0A2240]">
                              {submittedEnquiry.treatments.join(', ')}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={handleResetEnquiry}
                          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-slate-100 hover:bg-slate-200 text-[#0A2240] font-headline font-bold text-xs sm:text-sm transition-colors cursor-pointer"
                        >
                          <RotateCcw className="w-4 h-4 text-brandBlue" />
                          <span>Send Another Enquiry</span>
                        </button>
                      </motion.div>
                    ) : (
                      <motion.form
                        key="enquiry-form"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onSubmit={handleEnquirySubmit}
                        onFocus={ensureChallengeFresh}
                        className="space-y-4 relative"
                        noValidate
                      >
                        <HoneypotField value={honeypot} onChange={setHoneypot} />

                        {/* Row 1: Full Name & Email Address */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          <div>
                            <label htmlFor="sec6-fullName" className="sr-only">Full Name</label>
                            <div className="flex items-center gap-2.5 h-12 px-3.5 rounded-xl bg-slate-50/70 hover:bg-white focus-within:bg-white border border-slate-200 focus-within:border-[#0077FF] focus-within:ring-2 focus-within:ring-sky-200/70 transition-all">
                              <img
                                src="/images/medical-tourism/icons/profile.webp"
                                alt=""
                                className="w-5 h-5 object-contain shrink-0"
                                loading="lazy"
                              />
                              <input
                                id="sec6-fullName"
                                type="text"
                                name="fullName"
                                required
                                value={enquiryForm.fullName}
                                onChange={handleEnquiryFieldChange}
                                placeholder="Full Name *"
                                className="w-full bg-transparent text-sm text-[#0A2240] placeholder:text-slate-400 focus:outline-none font-medium"
                              />
                            </div>
                          </div>

                          <div>
                            <label htmlFor="sec6-email" className="sr-only">Email Address</label>
                            <div className="flex items-center gap-2.5 h-12 px-3.5 rounded-xl bg-slate-50/70 hover:bg-white focus-within:bg-white border border-slate-200 focus-within:border-[#0077FF] focus-within:ring-2 focus-within:ring-sky-200/70 transition-all">
                              <img
                                src="/images/medical-tourism/icons/envelope.webp"
                                alt=""
                                className="w-5 h-5 object-contain shrink-0"
                                loading="lazy"
                              />
                              <input
                                id="sec6-email"
                                type="email"
                                name="email"
                                required
                                value={enquiryForm.email}
                                onChange={handleEnquiryFieldChange}
                                placeholder="Email Address *"
                                className="w-full bg-transparent text-sm text-[#0A2240] placeholder:text-slate-400 focus:outline-none font-medium"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Row 2: Phone Number (Dial Code + Number) & Your Country */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          <div>
                            <label htmlFor="sec6-phone" className="sr-only">Phone Number</label>
                            <div className="flex items-center gap-2 h-12 px-3 rounded-xl bg-slate-50/70 hover:bg-white focus-within:bg-white border border-slate-200 focus-within:border-[#0077FF] focus-within:ring-2 focus-within:ring-sky-200/70 transition-all">
                              <img
                                src="/images/medical-tourism/icons/telephone.webp"
                                alt=""
                                className="w-5 h-5 object-contain shrink-0"
                                loading="lazy"
                              />
                              <div className="relative flex items-center shrink-0">
                                <select
                                  name="dialCode"
                                  aria-label="Country Dial Code"
                                  value={enquiryForm.dialCode}
                                  onChange={handleEnquiryFieldChange}
                                  className="appearance-none bg-transparent pr-4 pl-0.5 text-xs sm:text-sm font-bold text-[#0A2240] focus:outline-none cursor-pointer"
                                >
                                  {Array.from(new Set(SEC6_COUNTRIES.map((c) => c.dial))).map((dial) => (
                                    <option key={dial} value={dial}>{dial}</option>
                                  ))}
                                </select>
                                <ChevronDown className="w-3.5 h-3.5 text-slate-400 pointer-events-none absolute right-0" />
                              </div>
                              <span className="w-px h-5 bg-slate-200 shrink-0" />
                              <input
                                id="sec6-phone"
                                type="tel"
                                inputMode="numeric"
                                name="phone"
                                required
                                maxLength={activeEnquiryPhoneRule.maxDigits}
                                value={enquiryForm.phone}
                                onChange={handleEnquiryFieldChange}
                                placeholder={activeEnquiryPhoneRule.placeholder}
                                className="w-full min-w-0 bg-transparent text-sm text-[#0A2240] placeholder:text-slate-400 focus:outline-none font-medium"
                              />
                            </div>
                          </div>

                          <div>
                            <label htmlFor="sec6-country" className="sr-only">Your Country</label>
                            <div className="relative flex items-center gap-2.5 h-12 px-3.5 rounded-xl bg-slate-50/70 hover:bg-white focus-within:bg-white border border-slate-200 focus-within:border-[#0077FF] focus-within:ring-2 focus-within:ring-sky-200/70 transition-all">
                              <img
                                src="/images/medical-tourism/icons/location-blue.webp"
                                alt=""
                                className="w-5 h-5 object-contain shrink-0"
                                loading="lazy"
                              />
                              <select
                                id="sec6-country"
                                name="country"
                                value={enquiryForm.country}
                                onChange={handleEnquiryFieldChange}
                                className="appearance-none w-full bg-transparent pr-5 text-sm text-[#0A2240] font-medium focus:outline-none cursor-pointer"
                              >
                                {SEC6_COUNTRIES.map((c) => (
                                  <option key={c.name} value={c.name}>{c.name}</option>
                                ))}
                              </select>
                              <ChevronDown className="w-4 h-4 text-slate-400 pointer-events-none absolute right-3.5" />
                            </div>
                          </div>
                        </div>

                        {/* Row 3: International Flight Arrival Date & Expected Arrival Time */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                          <div>
                            <label
                              htmlFor="sec6-arrivalDate"
                              className="block text-[11px] font-headline font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                            >
                              Date of Arrival
                            </label>
                            <div className="flex items-center gap-2.5 h-12 px-3.5 rounded-xl bg-slate-50/70 hover:bg-white focus-within:bg-white border border-slate-200 focus-within:border-[#0077FF] focus-within:ring-2 focus-within:ring-sky-200/70 transition-all">
                              <img
                                src="/images/medical-tourism/icons/calendar.webp"
                                alt=""
                                className="w-5 h-5 object-contain shrink-0"
                                loading="lazy"
                              />
                              <input
                                id="sec6-arrivalDate"
                                type="date"
                                name="arrivalDate"
                                min={todayISO}
                                required
                                value={enquiryForm.arrivalDate}
                                onChange={handleEnquiryFieldChange}
                                className="w-full bg-transparent text-sm text-[#0A2240] focus:outline-none font-medium"
                              />
                            </div>
                          </div>

                          <div>
                            <label
                              htmlFor="sec6-arrivalTime"
                              className="block text-[11px] font-headline font-bold uppercase tracking-wider text-slate-600 mb-1.5"
                            >
                              Time (Arrival IST)
                            </label>
                            <div className="flex items-center gap-2.5 h-12 px-3.5 rounded-xl bg-slate-50/70 hover:bg-white focus-within:bg-white border border-slate-200 focus-within:border-[#0077FF] focus-within:ring-2 focus-within:ring-sky-200/70 transition-all">
                              <img
                                src="/images/medical-tourism/icons/timepicker-clock.webp"
                                alt=""
                                className="w-5 h-5 object-contain shrink-0"
                                loading="lazy"
                              />
                              <input
                                id="sec6-arrivalTime"
                                type="time"
                                name="arrivalTime"
                                required
                                value={enquiryForm.arrivalTime}
                                onChange={handleEnquiryFieldChange}
                                className="w-full bg-transparent text-sm text-[#0A2240] focus:outline-none font-medium"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Row 4: Treatment Interest Selector Pills */}
                        <div className="pt-0.5">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-headline font-bold text-xs sm:text-sm text-[#0A2240]">
                              Treatment Interest
                            </span>
                            <span className="text-[11px] text-slate-400 font-medium">
                              Select one or more
                            </span>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                            {SEC6_TREATMENT_OPTIONS.map((opt) => {
                              const isSelected = enquiryForm.treatments.includes(opt.id);
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() => toggleEnquiryTreatment(opt.id)}
                                  aria-pressed={isSelected}
                                  className={`h-12 px-3 rounded-xl border transition-all flex items-center justify-center gap-2 cursor-pointer font-headline font-bold text-xs sm:text-[13px] ${isSelected
                                    ? 'bg-sky-50 border-[#0077FF] text-[#0A2240] shadow-[0_6px_16px_rgba(0,102,255,0.14)] ring-2 ring-sky-200/70'
                                    : 'bg-white border-slate-200 hover:border-sky-300 text-slate-700 hover:bg-sky-50/40'
                                    }`}
                                >
                                  <img
                                    src={opt.icon}
                                    alt=""
                                    className="w-5 h-5 object-contain shrink-0"
                                    loading="lazy"
                                  />
                                  <span>{opt.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Row 5: Treatment / Travel Notes Textarea */}
                        <div>
                          <label htmlFor="sec6-message" className="sr-only">Message &amp; Special Requests</label>
                          <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-slate-50/70 hover:bg-white focus-within:bg-white border border-slate-200 focus-within:border-[#0077FF] focus-within:ring-2 focus-within:ring-sky-200/70 transition-all">
                            <img
                              src="/images/medical-tourism/icons/typing-chat.webp"
                              alt=""
                              className="w-5 h-5 object-contain shrink-0 mt-0.5"
                              loading="lazy"
                            />
                            <textarea
                              id="sec6-message"
                              name="message"
                              rows={3}
                              value={enquiryForm.message}
                              onChange={handleEnquiryFieldChange}
                              placeholder="Tell us about your treatment needs, preferred Centre (Thuckalay / Trichy / Chennai), flight details or any special requests..."
                              className="w-full bg-transparent text-sm text-[#0A2240] placeholder:text-slate-400 focus:outline-none font-medium resize-y min-h-[76px]"
                            />
                          </div>
                        </div>

                        {/* Google reCAPTCHA v2 ("I'm not a robot") */}
                        <div className="pt-0.5">
                          <RecaptchaWidget
                            theme="light"
                            resetSignal={recaptchaResetSignal}
                            onVerify={(token) => {
                              setRecaptchaToken(token);
                              if (enquiryError) setEnquiryError('');
                            }}
                            onExpire={() => setRecaptchaToken('')}
                            onError={() => setRecaptchaToken('')}
                          />
                        </div>

                        {enquiryError && (
                          <div role="alert" className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                            {enquiryError}
                          </div>
                        )}

                        {/* Row 6: Send Enquiry Submit Capsule Button */}
                        <div className="pt-1">
                          <button
                            type="submit"
                            disabled={enquirySubmitting}
                            className="w-full py-3.5 sm:py-4 px-7 rounded-full bg-gradient-to-r from-[#0052CC] via-[#0077FF] to-[#0099FF] hover:from-[#0044AA] hover:via-[#0066EE] hover:to-[#0088EE] text-white font-headline font-bold text-sm sm:text-base shadow-[0_12px_30px_rgba(0,102,255,0.34)] hover:shadow-[0_16px_38px_rgba(0,102,255,0.48)] hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-3 cursor-pointer disabled:opacity-70 group"
                          >
                            {enquirySubmitting ? (
                              <span>Submitting International Enquiry...</span>
                            ) : (
                              <>
                                <img
                                  src="/images/medical-tourism/icons/paper-airplane.webp"
                                  alt=""
                                  className="w-5 h-5 object-contain shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                                  loading="lazy"
                                />
                                <span>Send Enquiry</span>
                                <ArrowRight className="w-[18px] h-[18px] text-white group-hover:translate-x-1 transition-transform" />
                              </>
                            )}
                          </button>
                        </div>

                      </motion.form>
                    )}
                  </AnimatePresence>
                </div>

              </motion.div>
            </div>

          </div>
        </div>

        {/* Bottom Subtle Translucent Ocean Wave Crest Grounding the Desk Edge */}
        <div className="pointer-events-none select-none absolute inset-x-0 bottom-0 h-14 sm:h-16 lg:h-20 z-20">
          <svg viewBox="0 0 1440 90" fill="none" preserveAspectRatio="none" className="w-full h-full">
            <defs>
              <linearGradient id="sec6-crest-grad" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#0284C7" stopOpacity="0.22" />
                <stop offset="45%" stopColor="#38BDF8" stopOpacity="0.32" />
                <stop offset="100%" stopColor="#0052CC" stopOpacity="0.48" />
              </linearGradient>
            </defs>
            <path
              d="M0,55 C260,18 520,76 820,42 C1080,14 1280,58 1440,34 L1440,90 L0,90 Z"
              fill="url(#sec6-crest-grad)"
            />
          </svg>
        </div>

      </section>
    </div>
  );
}
