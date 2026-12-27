'use client';

import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';

export default function RouteLoader() {
  const pathname = usePathname();
  const isFirstRender = useRef(true);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const activeMs = isFirstRender.current ? 380 : 220;
    if (isFirstRender.current) {
      isFirstRender.current = false;
    } else {
      const rafId = window.requestAnimationFrame(() => {
        setVisible(true);
      });
      const timer = window.setTimeout(() => {
        setVisible(false);
      }, activeMs);
      return () => {
        window.cancelAnimationFrame(rafId);
        window.clearTimeout(timer);
      };
    }

    const timer = window.setTimeout(() => {
      setVisible(false);
    }, activeMs);

    return () => {
      window.clearTimeout(timer);
    };
  }, [pathname]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key={pathname}
          initial={{ opacity: 1 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14, ease: [0.22, 1, 0.36, 1] }}
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0F0F0F]"
        >
          <div className="relative flex h-12 w-12 items-center justify-center">
            <motion.div
              initial={{ rotate: 0, scale: 0.9 }}
              animate={{ rotate: 90, scale: 1 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-0 rounded-[4px] border border-[#5A564F]"
            />
            <motion.div
              initial={{ rotate: 45, scale: 0.78 }}
              animate={{ rotate: -45, scale: 1 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="absolute inset-2 rounded-[2px] border border-[#D9D3C7]"
            />
            <div className="h-1.5 w-1.5 rounded-full bg-[#FFFFFF]" />
          </div>

          <span className="mt-4 font-serif text-[20px] font-medium tracking-[0.03em] text-[#F2EFE9]">
            Netlify
          </span>

          <div className="mt-3 h-[1.5px] w-32 overflow-hidden bg-[#2E2D2A]">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.34, ease: [0.22, 1, 0.36, 1] }}
              className="h-full w-full origin-left bg-[#F2EFE9]"
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
