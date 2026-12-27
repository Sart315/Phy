import type { Metadata } from 'next';
import PortalHeader from '@/components/PortalHeader';
import PageTransition from '@/components/PageTransition';
import ConfirmedView from '@/components/ConfirmedView';

export const metadata: Metadata = {
  title: 'Application Confirmed — Netlify',
  description: 'Your creator application has been verified and received.',
};

export default function ConfirmedPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F2EFE9] text-[#0F0F0F] transition-colors duration-150 dark:bg-[#121211] dark:text-[#F2EFE9]">
      <PortalHeader
        mode="step"
        backHref="/"
        backLabel="Home"
        stepText="Complete"
      />

      <main className="flex flex-1 items-center justify-center px-6 py-6 sm:px-10 sm:py-8">
        <PageTransition className="w-full max-w-[600px]">
          <ConfirmedView />
        </PageTransition>
      </main>
    </div>
  );
}
