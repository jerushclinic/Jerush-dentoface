import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp } from 'lucide-react';

export default function BackToTop() {
  const [isVisible, setIsVisible] = useState(false);
  const isVisibleRef = useRef(false);
  const progressCircleRef = useRef(null);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        const nextVisible = scrollY > 400;

        if (nextVisible !== isVisibleRef.current) {
          isVisibleRef.current = nextVisible;
          setIsVisible(nextVisible);
        }

        // Direct DOM update on strokeDashoffset avoids React re-renders during scroll
        if (progressCircleRef.current && nextVisible) {
          const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
          if (totalHeight > 0) {
            const progress = Math.min(100, Math.max(0, (scrollY / totalHeight) * 100));
            progressCircleRef.current.style.strokeDashoffset = String(119.38 - (119.38 * progress) / 100);
          }
        }

        ticking = false;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth',
    });
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 20 }}
          whileHover={{ scale: 1.1, y: -2 }}
          whileTap={{ scale: 0.9 }}
          onClick={scrollToTop}
          className="jerush-back-to-top fixed bottom-[126px] lg:bottom-[140px] min-[1281px]:bottom-[82px] right-3 sm:right-6 z-[94] w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center bg-white/95 backdrop-blur-md text-brandBlue border border-slate-200/90 rounded-full shadow-[0_8px_22px_rgba(15,23,42,0.14)] cursor-pointer transition-all hover:bg-brandBlue hover:text-white"
          aria-label="Back to top"
        >
          {/* Scroll Progress Ring SVG */}
          <svg className="absolute -inset-1 w-[52px] h-[52px] sm:w-[56px] sm:h-[56px] -rotate-90 pointer-events-none" viewBox="0 0 44 44">
            {/* Background circle */}
            <circle
              cx="22"
              cy="22"
              r="19"
              fill="none"
              stroke="rgba(30, 151, 212, 0.16)"
              strokeWidth="2.4"
            />
            {/* Progress circle */}
            <circle
              ref={progressCircleRef}
              cx="22"
              cy="22"
              r="19"
              fill="none"
              stroke="#1E97D4"
              strokeWidth="2.4"
              strokeDasharray={119.38}
              strokeDashoffset={119.38}
              strokeLinecap="round"
              className="jerush-back-to-top-ring"
            />
          </svg>
          <ArrowUp className="w-[18px] h-[18px] sm:w-5 sm:h-5 stroke-[2.4] relative z-10" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}
