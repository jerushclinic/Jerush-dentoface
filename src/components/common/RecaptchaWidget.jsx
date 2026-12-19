import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ShieldCheck } from 'lucide-react';

export const RECAPTCHA_SITE_KEY = '6LelkEsuAAAAALWgnHGY6McyCpTE5-c60wNR7TFO';

const RECAPTCHA_SCRIPT_SRC =
  'https://www.google.com/recaptcha/api.js?onload=onJerushRecaptchaReady&render=explicit';

let recaptchaScriptPromise = null;

function loadRecaptchaApi() {
  if (typeof window === 'undefined') {
    return Promise.reject(new Error('No browser window'));
  }
  if (window.grecaptcha && typeof window.grecaptcha.render === 'function') {
    return Promise.resolve(window.grecaptcha);
  }
  if (recaptchaScriptPromise) {
    return recaptchaScriptPromise;
  }

  recaptchaScriptPromise = new Promise((resolve, reject) => {
    const prevCallback = window.onJerushRecaptchaReady;
    window.onJerushRecaptchaReady = () => {
      if (typeof prevCallback === 'function') {
        try {
          prevCallback();
        } catch {
          // Ignore prior callback errors
        }
      }
      if (window.grecaptcha && typeof window.grecaptcha.render === 'function') {
        resolve(window.grecaptcha);
      } else if (window.grecaptcha?.ready) {
        window.grecaptcha.ready(() => resolve(window.grecaptcha));
      } else {
        reject(new Error('reCAPTCHA failed to initialize.'));
      }
    };

    const existingScript = document.querySelector('script[src*="google.com/recaptcha/api.js"]');
    if (existingScript) {
      if (window.grecaptcha?.ready) {
        window.grecaptcha.ready(() => resolve(window.grecaptcha));
      }
      return;
    }

    const script = document.createElement('script');
    script.src = RECAPTCHA_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onerror = () => {
      recaptchaScriptPromise = null;
      reject(new Error('Unable to load Google reCAPTCHA verification widget.'));
    };
    document.head.appendChild(script);
  });

  return recaptchaScriptPromise;
}

/**
 * Reusable Google reCAPTCHA v2 ("I'm not a robot") checkbox widget.
 * Never initializes inside display:none (avoids iframe clipping across mobile/tablet viewports)
 * and automatically uses Google's official 'compact' (164x144) size when container width < 306px.
 */
export default function RecaptchaWidget({
  siteKey = RECAPTCHA_SITE_KEY,
  theme = 'light',
  onVerify,
  onExpire,
  onError,
  resetSignal = 0,
  className = ''
}) {
  const wrapperRef = useRef(null);
  const hostRef = useRef(null);
  const widgetIdRef = useRef(null);
  const initialResetRef = useRef(resetSignal);

  const onVerifyRef = useRef(onVerify);
  const onExpireRef = useRef(onExpire);
  const onErrorRef = useRef(onError);
  onVerifyRef.current = onVerify;
  onExpireRef.current = onExpire;
  onErrorRef.current = onError;

  const [widgetSize, setWidgetSize] = useState(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 360) {
      return 'compact';
    }
    return 'normal';
  });
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadFailed, setLoadFailed] = useState(false);

  // Measure actual form inner width before paint so normal (304px) never clips on narrow cards
  useLayoutEffect(() => {
    const el = wrapperRef.current;
    if (!el) return undefined;

    const updateSize = (width) => {
      if (!width || width <= 0) return;
      const nextSize = width < 306 ? 'compact' : 'normal';
      setWidgetSize((prev) => (prev === nextSize ? prev : nextSize));
    };

    updateSize(el.getBoundingClientRect().width);

    if (typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        updateSize(entry.contentRect.width);
      }
    });
    observer.observe(el);

    return () => observer.disconnect();
  }, []);

  // Render Google reCAPTCHA widget in an always-visible host node (never display:none)
  useEffect(() => {
    let cancelled = false;
    setIsLoaded(false);

    loadRecaptchaApi()
      .then((grecaptcha) => {
        if (cancelled || !hostRef.current) return;
        hostRef.current.innerHTML = '';
        widgetIdRef.current = grecaptcha.render(hostRef.current, {
          sitekey: siteKey,
          theme: theme === 'dark' ? 'dark' : 'light',
          size: widgetSize,
          callback: (token) => {
            onVerifyRef.current?.(token || '');
          },
          'expired-callback': () => {
            onExpireRef.current?.();
          },
          'error-callback': () => {
            onErrorRef.current?.();
          }
        });
        setIsLoaded(true);
        setLoadFailed(false);
      })
      .catch(() => {
        if (!cancelled) {
          setLoadFailed(true);
        }
      });

    return () => {
      cancelled = true;
      widgetIdRef.current = null;
      if (hostRef.current) {
        hostRef.current.innerHTML = '';
      }
    };
  }, [siteKey, theme, widgetSize]);

  useEffect(() => {
    if (resetSignal === initialResetRef.current) return;
    if (
      widgetIdRef.current !== null &&
      typeof window !== 'undefined' &&
      window.grecaptcha &&
      typeof window.grecaptcha.reset === 'function'
    ) {
      try {
        window.grecaptcha.reset(widgetIdRef.current);
      } catch {
        // Ignore reset failures if widget detached
      }
    }
  }, [resetSignal]);

  const isDark = theme === 'dark';
  const boxWidth = widgetSize === 'compact' ? 164 : 304;
  const boxHeight = widgetSize === 'compact' ? 144 : 78;

  return (
    <div ref={wrapperRef} className={`w-full max-w-full ${className}`}>
      <div
        data-jerush-recaptcha="true"
        className={`relative max-w-full ${widgetSize === 'compact' ? 'mx-auto sm:mx-0' : ''}`}
        style={{
          width: `${boxWidth}px`,
          minHeight: `${boxHeight}px`
        }}
      >
        {!isLoaded && !loadFailed && (
          <div
            aria-hidden="true"
            className={`absolute inset-0 rounded-[4px] border flex items-center gap-2.5 px-3.5 animate-pulse pointer-events-none ${
              isDark
                ? 'bg-slate-800/80 border-slate-700 text-slate-300'
                : 'bg-slate-50 border-slate-200 text-slate-500'
            }`}
          >
            <ShieldCheck className="w-5 h-5 text-brandSky shrink-0" />
            <span className="text-xs font-medium leading-snug">
              {widgetSize === 'compact' ? 'Loading security check...' : 'Loading security verification...'}
            </span>
          </div>
        )}
        {loadFailed && (
          <div
            className={`rounded-xl border px-3.5 py-2.5 text-[11px] font-medium ${
              isDark
                ? 'bg-rose-500/10 border-rose-400/30 text-rose-200'
                : 'bg-rose-50 border-rose-200 text-rose-700'
            }`}
          >
            Unable to load Google reCAPTCHA right now. Please disable strict blockers or check your internet connection and reload.
          </div>
        )}
        <div
          ref={hostRef}
          style={{
            width: `${boxWidth}px`,
            minHeight: `${boxHeight}px`
          }}
        />
      </div>
    </div>
  );
}
