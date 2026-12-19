import React, { useState, useEffect } from 'react';
import { motion, MotionConfig, useReducedMotion } from 'framer-motion';
import HeroSection from '../components/home/HeroSection.jsx';
import UpcomingEventsSection from '../components/home/UpcomingEventsSection.jsx';
import WelcomeSection from '../components/home/WelcomeSection.jsx';
import TreatmentsSection from '../components/home/TreatmentsSection.jsx';
import ChairmansDesk from '../components/home/ChairmansDesk.jsx';
import DoctorsTeam from '../components/home/DoctorsTeam.jsx';
import InfrastructureSection from '../components/home/InfrastructureSection.jsx';
import Testimonials from '../components/home/Testimonials.jsx';
import AdvancedTechnologiesSection from '../components/home/AdvancedTechnologiesSection.jsx';
// Temporarily disabled Medical Insights for future re-enable
// import BlogPreviewSection from '../components/home/BlogPreviewSection.jsx';
import FaqSection from '../components/common/FaqSection.jsx';
import ContactSection from '../components/home/ContactSection.jsx';

import { doctorService } from '../services/doctorService';
import { treatmentService } from '../services/treatmentService';
import { reviewService } from '../services/reviewService';
// import { blogService } from '../services/blogService';

import { doctors as mockDoctors } from '../data/doctors';
import { treatments as mockTreatments } from '../data/treatments';
import { reviews as mockReviews } from '../data/reviews';
// import { blogs as mockBlogs } from '../data/blogs';

const SECTION_EASE = [0.25, 0.88, 0.32, 1];
const SECTION_VIEWPORT = { once: true, amount: 'some', margin: '0px 0px -85px 0px' };

const REVEAL_VARIANTS = {
  rise: {
    initial: { opacity: 0, y: 24 },
    animate: { opacity: 1, y: 0 },
    duration: 1.25
  },
  riseScale: {
    initial: { opacity: 0, y: 26, scale: 0.992 },
    animate: { opacity: 1, y: 0, scale: 1 },
    duration: 1.32
  },
  soft: {
    initial: { opacity: 0, y: 18 },
    animate: { opacity: 1, y: 0 },
    duration: 1.15
  }
};

// Smooth one-by-one GPU-accelerated section entrance (amount: 'some' prevents tall mobile sections staying hidden)
const SectionReveal = ({ children, variant = 'rise', delay = 0 }) => {
  const prefersReducedMotion = useReducedMotion();
  if (prefersReducedMotion) {
    return <div className="w-full">{children}</div>;
  }
  const preset = REVEAL_VARIANTS[variant] || REVEAL_VARIANTS.rise;
  return (
    <motion.div
      className="w-full"
      initial={preset.initial}
      whileInView={preset.animate}
      viewport={SECTION_VIEWPORT}
      transition={{ duration: preset.duration, delay, ease: SECTION_EASE }}
    >
      {children}
    </motion.div>
  );
};

export default function HomePage() {
  const [doctors, setDoctors] = useState(mockDoctors);
  const [treatments, setTreatments] = useState(mockTreatments);
  const [reviews, setReviews] = useState(mockReviews);
  // const [blogs, setBlogs] = useState(mockBlogs.slice(0, 3));

  useEffect(() => {
    // Load all homepage data asynchronously from services and hydrate state
    doctorService.getDoctors().then((data) => {
      if (data && data.length > 0) setDoctors(data);
    });
    treatmentService.getTreatments().then((data) => {
      if (data && data.length > 0) setTreatments(data);
    });
    reviewService.getReviews().then((data) => {
      if (data && data.length > 0) setReviews(data);
    });
    // Temporarily disabled Medical Insights fetch for future re-enable
    // blogService.getRecentBlogs(3).then((data) => {
    //   if (data && data.length > 0) setBlogs(data);
    // });
  }, []);

  return (
    <MotionConfig reducedMotion="user">
    <div className="w-full overflow-x-clip">
      {/* Hero section rendered at true 100% viewport height with zero vertical offset */}
      <HeroSection />

      {/* Internal staggered reveal: portrait + intro + 3 timeline milestones */}
      <WelcomeSection />

      <SectionReveal variant="rise">
        <TreatmentsSection treatments={treatments} />
      </SectionReveal>

      {/* Internal staggered reveal: header + Dr. Bladbin row + Dr. Binila row */}
      <ChairmansDesk />

      {/* Internal staggered reveal: header + controls + doctor carousel */}
      <DoctorsTeam doctors={doctors} />

      {/* Internal staggered reveal: header + 4 infrastructure cards */}
      <InfrastructureSection />

      {/* Internal staggered reveal: header + dual marquee rows */}
      <Testimonials reviews={reviews} />

      {/* Internal staggered reveal: header + 3 technology unit cards + CTA */}
      <AdvancedTechnologiesSection />

      {/* Upcoming Events & Celebrations Book Journal Showcase (placed right after Advanced Clinical Infrastructure) */}
      <SectionReveal variant="riseScale">
        <UpcomingEventsSection />
      </SectionReveal>

      {/* Temporarily hidden Medical Insights / Clinical Journal section for future re-enable
      <SectionReveal variant="rise">
        <BlogPreviewSection blogs={blogs} />
      </SectionReveal>
      */}

      <SectionReveal variant="rise">
        <FaqSection />
      </SectionReveal>

      <SectionReveal variant="riseScale">
        <ContactSection />
      </SectionReveal>
    </div>
    </MotionConfig>
  );
}
