'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

interface BrandBadgeMenuProps {
  placement?: 'header' | 'footer';
}

export default function BrandBadgeMenu({ placement = 'footer' }: BrandBadgeMenuProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const isFooter = placement === 'footer';

  return (
    <div ref={containerRef} className="relative inline-block shrink-0">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        className={`font-serif font-semibold tracking-[0.01em] text-[#0F0F0F] whitespace-nowrap shrink-0 transition-opacity duration-75 hover:opacity-75 active:scale-[0.97] dark:text-[#FFFFFF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F0F0F] dark:focus-visible:ring-[#F2EFE9] focus-visible:ring-offset-2 rounded-sm cursor-pointer ${
          isFooter ? 'text-[20px]' : 'text-[22px]'
        }`}
      >
        Netlify
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Workspace menu"
          className={`absolute left-0 z-40 min-w-[44px] rounded-xl border border-[#D9D3C7] bg-[#FFFFFF] p-1 shadow-lg dark:border-[#343330] dark:bg-[#1C1C1B] ${
            isFooter ? 'bottom-full mb-2.5' : 'top-full mt-2.5'
          }`}
        >
          <Link
            href="/admin"
            prefetch
            role="menuitem"
            aria-label="Admin panel"
            onClick={() => setOpen(false)}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[14px] font-bold text-[#0F0F0F] transition-[transform,background-color,color] duration-75 ease-out hover:bg-[#0F0F0F] hover:text-[#FFFFFF] active:scale-[0.94] dark:text-[#F2EFE9] dark:hover:bg-[#F2EFE9] dark:hover:text-[#0F0F0F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F0F0F] dark:focus-visible:ring-[#F2EFE9]"
          >
            A
          </Link>
        </div>
      )}
    </div>
  );
}
