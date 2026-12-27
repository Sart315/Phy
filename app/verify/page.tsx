import type { Metadata } from 'next';
import VerifyForm from '@/components/VerifyForm';

export const metadata: Metadata = {
  title: 'Verify Creator Details — Netlify',
  description: 'Step 2 of 2: Confirm your Instagram username and email address to complete onboarding.',
};

export default function VerifyPage() {
  return (
    <main className="m-0 min-h-[100dvh] w-full p-0 bg-[#161616] text-[#F2EFE9]">
      <VerifyForm />
    </main>
  );
}
