import type { Metadata } from 'next';
import PortalHeader from '@/components/PortalHeader';
import PageTransition from '@/components/PageTransition';
import ApplyForm from '@/components/ApplyForm';

export const metadata: Metadata = {
  title: 'Creator Application — Netlify',
  description: 'Step 1 of 2: Enter your creator details and recent Instagram reach to qualify for brand introductions.',
};

export default function ApplyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F2EFE9] text-[#0F0F0F] transition-colors duration-150 dark:bg-[#121211] dark:text-[#F2EFE9]">
      <PortalHeader
        mode="step"
        backHref="/"
        backLabel="Home"
        stepText="Step 1 of 2"
      />

      <main className="flex flex-1 items-center justify-center px-6 py-8 sm:px-10 sm:py-10">
        <PageTransition className="w-full max-w-[540px]">
          <ApplyForm />
        </PageTransition>
      </main>
    </div>
  );
}
