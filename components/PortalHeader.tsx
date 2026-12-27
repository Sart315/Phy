import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import ThemeToggle from '@/components/ThemeToggle';

interface PortalHeaderProps {
  mode: 'home' | 'step';
  backHref?: string;
  backLabel?: string;
  stepText?: string;
}

export default function PortalHeader({
  mode,
  backHref = '/',
  backLabel = 'Home',
  stepText,
}: PortalHeaderProps) {
  if (mode === 'home') {
    return (
      <header className="w-full border-b border-[#D9D3C7] bg-[#F2EFE9] transition-colors duration-150 dark:border-[#2A2926] dark:bg-[#161615]">
        <div className="mx-auto flex h-[68px] max-w-6xl items-center justify-between gap-4 px-6 sm:px-10">
          <Link
            href="/"
            prefetch
            className="font-serif text-[22px] font-semibold tracking-[0.01em] text-[#0F0F0F] whitespace-nowrap shrink-0 transition-opacity duration-75 hover:opacity-75 active:scale-[0.97] dark:text-[#F2EFE9] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F0F0F] dark:focus-visible:ring-[#F2EFE9] focus-visible:ring-offset-2 rounded-sm"
          >
            Netlify
          </Link>
          <div className="flex items-center gap-2.5 sm:gap-3">
            <ThemeToggle />
            <span className="inline-flex items-center rounded-full border border-[#D9D3C7] bg-[#FFFFFF] px-4 py-1.5 text-[12.5px] font-medium tracking-[0.01em] text-[#0F0F0F] whitespace-nowrap shrink-0 dark:border-[#343330] dark:bg-[#232220] dark:text-[#F2EFE9]">
              Creator Portal
            </span>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="w-full border-b border-[#D9D3C7] bg-[#F2EFE9] transition-colors duration-150 dark:border-[#2A2926] dark:bg-[#161615]">
      <div className="mx-auto flex h-[68px] max-w-5xl items-center justify-between gap-4 px-6 sm:px-10">
        <Link
          href={backHref}
          prefetch
          className="inline-flex items-center gap-2 rounded-full border border-transparent px-3 py-1.5 text-[15px] font-semibold text-[#0F0F0F] transition-[transform,background-color,border-color] duration-75 hover:border-[#D9D3C7] hover:bg-[#FFFFFF] active:scale-[0.96] whitespace-nowrap shrink-0 dark:text-[#F2EFE9] dark:hover:border-[#343330] dark:hover:bg-[#232220] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F0F0F] dark:focus-visible:ring-[#F2EFE9]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{backLabel}</span>
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
          {stepText ? (
            <p className="text-[13px] font-medium tracking-[0.01em] text-[#4A4742] whitespace-nowrap shrink-0 dark:text-[#B8B3AA]">
              {stepText}
            </p>
          ) : (
            <span className="font-serif text-[20px] font-semibold tracking-[0.01em] text-[#0F0F0F] whitespace-nowrap shrink-0 dark:text-[#F2EFE9]">
              Netlify
            </span>
          )}
        </div>
      </div>
    </header>
  );
}
