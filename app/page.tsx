import Link from 'next/link';
import { ArrowRight, Users, Mail, Handshake, Phone } from 'lucide-react';
import PortalHeader from '@/components/PortalHeader';
import PageTransition from '@/components/PageTransition';
import BrandBadgeMenu from '@/components/BrandBadgeMenu';

const PROCESS_PILLARS = [
  {
    index: '01',
    title: 'Brand Outreach',
    description: 'Brands request curated Instagram creators.',
    icon: Users,
  },
  {
    index: '02',
    title: 'Direct Contact',
    description: 'We introduce shortlisted creators to brands.',
    icon: Mail,
  },
  {
    index: '03',
    title: 'Managed Deals',
    description: 'We coordinate every campaign end to end.',
    icon: Handshake,
  },
] as const;

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F2EFE9] text-[#0F0F0F] transition-colors duration-150 dark:bg-[#121211] dark:text-[#F2EFE9]">
      <PortalHeader mode="home" />

      <main className="relative flex min-h-[calc(100vh-68px)] items-center overflow-hidden">
        {/* Subtle warm editorial top glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[420px] bg-[radial-gradient(ellipse_70%_55%_at_50%_0%,rgba(197,160,89,0.12),transparent_72%)] dark:bg-[radial-gradient(ellipse_70%_55%_at_50%_0%,rgba(197,160,89,0.10),transparent_72%)]"
        />

        <PageTransition className="relative mx-auto w-full max-w-6xl px-6 py-14 sm:px-10 sm:py-20">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-3">
              <span className="h-px w-6 bg-[#9A7B3C]/60 dark:bg-[#C5A059]/60" aria-hidden="true" />
              <p className="text-[12.5px] font-bold tracking-[0.2em] text-[#7D6330] uppercase dark:text-[#C5A059]">
                Invite-Only
              </p>
              <span className="h-px w-6 bg-[#9A7B3C]/60 dark:bg-[#C5A059]/60" aria-hidden="true" />
            </div>

            <h1 className="mt-5 font-serif text-[clamp(2.5rem,4.9vw,4.15rem)] font-semibold leading-[1.05] tracking-[-0.03em] text-[#0F0F0F] text-balance dark:text-[#FFFFFF]">
              Connecting Creators with Brands.
            </h1>

            <p className="mx-auto mt-5 max-w-xl text-[16.5px] leading-[1.68] text-[#4A4742] sm:text-[17.5px] dark:text-[#B8B3AA]">
              Brands come to Netlify to find Instagram creators. We make the introductions and manage each collaboration.
            </p>

            <div className="mt-9 flex justify-center">
              <Link
                href="/apply"
                prefetch
                className="group inline-flex h-[56px] items-center justify-center gap-3 rounded-full bg-[#0F0F0F] px-9 text-[15.5px] font-bold tracking-[0.01em] text-[#FFFFFF] shadow-[0_10px_28px_-12px_rgba(15,15,15,0.45)] transition-[transform,background-color,color,box-shadow] duration-100 ease-out hover:scale-[1.02] hover:bg-[#242320] hover:shadow-[0_14px_34px_-12px_rgba(15,15,15,0.52)] active:scale-[0.96] dark:bg-[#F2EFE9] dark:text-[#0F0F0F] dark:shadow-[0_10px_28px_-12px_rgba(0,0,0,0.65)] dark:hover:bg-[#FFFFFF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#9A7B3C] dark:focus-visible:ring-[#C5A059] focus-visible:ring-offset-2 focus-visible:ring-offset-[#F2EFE9] dark:focus-visible:ring-offset-[#121211] whitespace-nowrap shrink-0"
              >
                <span>Start Application</span>
                <ArrowRight
                  className="h-4.5 w-4.5 transition-transform duration-100 ease-out group-hover:translate-x-1"
                  strokeWidth={2.25}
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>

          <section
            aria-label="How Netlify works"
            className="mx-auto mt-16 max-w-5xl border-t border-[#D9D3C7]/80 pt-10 sm:mt-20 sm:pt-12 dark:border-[#2A2926]"
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
              {PROCESS_PILLARS.map(({ index, title, description, icon: Icon }) => (
                <div
                  key={title}
                  className="group flex h-full flex-col justify-start rounded-2xl border border-[#D9D3C7] bg-[#FFFFFF] p-6 shadow-[0_8px_24px_-18px_rgba(15,15,15,0.16)] transition-[transform,border-color,box-shadow] duration-150 ease-out hover:-translate-y-0.5 hover:border-[#9A7B3C] hover:shadow-[0_16px_32px_-20px_rgba(15,15,15,0.2)] sm:p-7 dark:border-[#2E2D2A] dark:bg-[#1B1B19] dark:shadow-[0_12px_30px_-20px_rgba(0,0,0,0.6)] dark:hover:border-[#C5A059]"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#D9D3C7] bg-[#FAF8F4] text-[#0F0F0F] transition-colors duration-150 group-hover:border-[#9A7B3C]/60 dark:border-[#343330] dark:bg-[#232220] dark:text-[#F2EFE9] dark:group-hover:border-[#C5A059]/60">
                      <Icon className="h-[18px] w-[18px]" strokeWidth={1.85} aria-hidden="true" />
                    </div>
                    <span className="font-mono text-[13px] font-semibold text-[#7D6330] tabular-nums dark:text-[#C5A059]">
                      {index}
                    </span>
                  </div>
                  <div className="mt-6">
                    <h2 className="font-serif text-[20px] font-semibold tracking-[-0.015em] text-[#0F0F0F] dark:text-[#FFFFFF]">
                      {title}
                    </h2>
                    <p className="mt-2 text-[15px] leading-relaxed text-[#4A4742] dark:text-[#B8B3AA]">
                      {description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </PageTransition>
      </main>

      <footer className="border-t border-[#D9D3C7] bg-[#E9E4DB] text-[#0F0F0F] transition-colors duration-150 dark:border-[#2A2926] dark:bg-[#161615] dark:text-[#F2EFE9]">
        <div className="mx-auto max-w-6xl px-6 py-11 sm:px-10 sm:py-14">
          <div className="flex flex-col justify-between gap-8 sm:flex-row sm:items-start">
            <div className="max-w-sm space-y-2.5">
              <BrandBadgeMenu placement="footer" />
              <p className="text-[14.5px] leading-relaxed text-[#4A4742] dark:text-[#B8B3AA]">
                Invite-only creator collaboration agency managing direct partnerships between brands and Instagram creators.
              </p>
            </div>

            <div className="space-y-3 text-[14.5px]">
              <p className="text-[12px] font-bold uppercase tracking-[0.14em] text-[#66615A] dark:text-[#948F86]">
                Contact
              </p>
              <ul className="space-y-2.5">
                <li>
                  <a
                    href="mailto:netlify@gmail.com"
                    className="inline-flex items-center gap-2.5 font-medium text-[#0F0F0F] transition-opacity duration-75 hover:opacity-70 dark:text-[#F2EFE9]"
                  >
                    <Mail className="h-4 w-4 text-[#66615A] dark:text-[#948F86]" aria-hidden="true" />
                    <span>netlify@gmail.com</span>
                  </a>
                </li>
                <li>
                  <a
                    href="tel:+14155550192"
                    className="inline-flex items-center gap-2.5 font-medium text-[#0F0F0F] transition-opacity duration-75 hover:opacity-70 dark:text-[#F2EFE9]"
                  >
                    <Phone className="h-4 w-4 text-[#66615A] dark:text-[#948F86]" aria-hidden="true" />
                    <span>+1 (415) 555-0192</span>
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-8 flex flex-col justify-between gap-2 border-t border-[#D9D3C7] pt-6 text-[13px] text-[#66615A] sm:flex-row sm:items-center dark:border-[#2A2926] dark:text-[#948F86]">
            <p>© 2026 Netlify. All rights reserved.</p>
            <p>Creator Collaboration Agency</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
