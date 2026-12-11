import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

export default function FormModal({
  open,
  onClose,
  title,
  subtitle,
  subHeader = null,
  footer = null,
  children,
  maxWidth = 'max-w-2xl'
}) {
  // Prevent body scroll and close on Escape key when modal is open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';

      const handleEscape = (e) => {
        if (e.key === 'Escape') {
          onClose();
        }
      };
      window.addEventListener('keydown', handleEscape);

      return () => {
        document.body.style.overflow = '';
        window.removeEventListener('keydown', handleEscape);
      };
    } else {
      document.body.style.overflow = '';
    }
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-md z-[60]"
            onClick={onClose}
          />

          {/* Centered Wrapper */}
          <div className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 15 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className={`${maxWidth} w-full bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl rounded-2xl shadow-[0_25px_55px_-12px_rgba(0,0,0,0.24)] border border-white/60 dark:border-slate-800 flex flex-col max-h-[90vh] overflow-hidden pointer-events-auto`}
            >
              {/* Fixed Header */}
              <div className="flex items-center justify-between px-6 sm:px-8 py-4 sm:py-5 bg-gradient-to-r from-brandBlue/[0.04] to-brandSky/[0.04] dark:from-brandBlue/[0.08] dark:to-brandSky/[0.08] border-b border-slate-100 dark:border-slate-800/70 shrink-0">
                <div className="min-w-0 pr-3">
                  <h3 className="font-headline font-extrabold text-base sm:text-lg text-slate-800 dark:text-white leading-snug truncate">
                    {title}
                  </h3>
                  {subtitle && (
                    <p className="text-xs text-slate-400 dark:text-slate-400 font-medium mt-0.5 truncate">
                      {subtitle}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close modal"
                  className="p-1.5 rounded-lg text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors shrink-0 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Optional Fixed SubHeader (e.g. Tabs) */}
              {subHeader && (
                <div className="shrink-0 border-b border-slate-100 dark:border-slate-800/80 bg-white/90 dark:bg-slate-900/90 px-6 sm:px-8">
                  {subHeader}
                </div>
              )}

              {/* Scrollable Body */}
              <div className="flex-1 min-h-0 overflow-y-auto px-6 sm:px-8 py-5 sm:py-6 bg-white/45 dark:bg-slate-900/45">
                {children}
              </div>

              {/* Optional Fixed Footer (Always-Visible Action Buttons) */}
              {footer && (
                <div className="shrink-0 border-t border-slate-100 dark:border-slate-800/80 bg-white/95 dark:bg-slate-900/95 backdrop-blur-xl px-6 sm:px-8 py-3.5 sm:py-4">
                  {footer}
                </div>
              )}
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
