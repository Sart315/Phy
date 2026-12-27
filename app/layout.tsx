import type { Metadata } from 'next';
import { Lora, Source_Sans_3, IBM_Plex_Mono } from 'next/font/google';
import './globals.css';
import RouteLoader from '@/components/RouteLoader';

const lora = Lora({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-lora',
  display: 'swap',
});

const sourceSans = Source_Sans_3({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-source-sans',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-ibm-plex-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Netlify — Invite-Only Creator Portal',
  description:
    'Invite-only creator collaboration portal connecting shortlisted Instagram creators with brands seeking managed partnerships.',
  openGraph: {
    title: 'Netlify — Invite-Only Creator Portal',
    description:
      'Invite-only creator collaboration portal connecting shortlisted Instagram creators with brands seeking managed partnerships.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Netlify — Invite-Only Creator Portal',
    description:
      'Invite-only creator collaboration portal connecting shortlisted Instagram creators with brands seeking managed partnerships.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${lora.variable} ${sourceSans.variable} ${ibmPlexMono.variable}`}
    >
      <body
        className="min-h-screen bg-[#F2EFE9] text-[#0F0F0F] font-sans antialiased transition-colors duration-150 dark:bg-[#121211] dark:text-[#F2EFE9]"
        suppressHydrationWarning
      >
        <RouteLoader />
        {children}
      </body>
    </html>
  );
}
