import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import PortalHeader from '@/components/PortalHeader';
import PageTransition from '@/components/PageTransition';
import AdminClient from '@/components/AdminClient';
import {
  ADMIN_COOKIE_NAME,
  isAdminConfigured,
  verifySessionToken,
} from '@/lib/admin-auth';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Admin Panel — Netlify',
  description: 'Protected dashboard for reviewing submitted creator applications.',
};

export default async function AdminPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  const initialAuthenticated = verifySessionToken(token);
  const configured = isAdminConfigured();

  return (
    <div className="flex min-h-screen flex-col bg-[#F2EFE9] text-[#0F0F0F] transition-colors duration-150 dark:bg-[#121211] dark:text-[#F2EFE9]">
      <PortalHeader
        mode="step"
        backHref="/"
        backLabel="Home"
        stepText="Admin"
      />

      <main className="flex flex-1 justify-center px-6 py-8 sm:px-10 sm:py-10">
        <PageTransition className="w-full max-w-6xl">
          <AdminClient
            initialAuthenticated={initialAuthenticated}
            isConfigured={configured}
          />
        </PageTransition>
      </main>
    </div>
  );
}
