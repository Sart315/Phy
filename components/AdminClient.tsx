'use client';

import { useMemo, useState, useSyncExternalStore, type FormEvent } from 'react';
import { AlertCircle, Loader2, Lock, LogOut, Search, Trash2 } from 'lucide-react';
import { formatViewsNumber } from '@/lib/portal';
import {
  clearAllApplications,
  deleteApplicationById,
  getApplicationsSnapshotRaw,
  parseApplicationsSnapshot,
  subscribeToStorage,
} from '@/lib/storage';

interface AdminClientProps {
  initialAuthenticated: boolean;
  isConfigured: boolean;
}

const noopSubscribe = () => () => {};

function formatSubmittedDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export default function AdminClient({
  initialAuthenticated,
  isConfigured,
}: AdminClientProps) {
  const [authenticated, setAuthenticated] = useState(initialAuthenticated);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const isHydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
  const rawApplications = useSyncExternalStore(
    subscribeToStorage,
    getApplicationsSnapshotRaw,
    () => null
  );
  const applications = useMemo(
    () => (authenticated && isHydrated ? parseApplicationsSnapshot(rawApplications) : []),
    [authenticated, isHydrated, rawApplications]
  );

  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return applications;
    return applications.filter(
      (item) =>
        item.contestantId.toLowerCase().includes(q) ||
        item.fullName.toLowerCase().includes(q) ||
        item.instagramUsername.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        (item.verifiedContact ?? '').toLowerCase().includes(q) ||
        (item.comments ?? '').toLowerCase().includes(q) ||
        (item.verifiedUsername ?? '').toLowerCase().includes(q) ||
        (item.verifiedEmail ?? '').toLowerCase().includes(q)
    );
  }, [applications, searchQuery]);

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (isSubmitting) return;
    setError('');
    setIsSubmitting(true);

    try {
      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });

      const data = (await response.json().catch(() => ({}))) as { error?: string };

      if (!response.ok) {
        setError(data.error || 'Invalid credentials.');
        setIsSubmitting(false);
        return;
      }

      setPassword('');
      setAuthenticated(true);
    } catch {
      setError('Unable to reach server. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleLogout() {
    if (isLoggingOut) return;
    setIsLoggingOut(true);
    try {
      await fetch('/api/admin/logout', { method: 'POST' });
    } finally {
      setAuthenticated(false);
      setSearchQuery('');
      setIsLoggingOut(false);
    }
  }

  if (!authenticated) {
    return (
      <div className="mx-auto mt-8 w-full max-w-[440px]">
        <form
          onSubmit={handleLogin}
          noValidate
          className="rounded-2xl border border-[#D9D3C7] bg-[#FFFFFF] p-6 transition-colors duration-150 sm:p-9 dark:border-[#2E2D2A] dark:bg-[#1B1B19]"
        >
          <div className="mb-7 space-y-2 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#0F0F0F] text-[#FFFFFF] dark:bg-[#F2EFE9] dark:text-[#0F0F0F]">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <h1 className="font-serif text-[27px] font-semibold tracking-[-0.02em] text-[#0F0F0F] dark:text-[#FFFFFF]">
              Admin Access
            </h1>
            <p className="text-[15px] text-[#4A4742] dark:text-[#B8B3AA]">
              Enter your admin password to view submissions.
            </p>
          </div>

          {!isConfigured && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2 rounded-xl border border-[#0F0F0F] bg-[#E5E0D7]/70 px-4 py-3 text-[13.5px] font-medium text-[#0F0F0F] dark:border-[#4A4742] dark:bg-[#262522] dark:text-[#F2EFE9]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Admin access is not configured yet. Set <code className="font-mono font-semibold">ADMIN_PASSWORD</code> in your Secrets environment panel.
              </span>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="admin-password"
              className="block text-[15px] font-semibold text-[#0F0F0F] dark:text-[#F2EFE9]"
            >
              Password
            </label>
            <input
              id="admin-password"
              name="password"
              type="password"
              autoComplete="current-password"
              placeholder="Enter admin password"
              value={password}
              disabled={isSubmitting || !isConfigured}
              onChange={(e) => {
                setPassword(e.target.value);
                if (error) setError('');
              }}
              className="block h-12 w-full rounded-xl border border-[#D9D3C7] bg-[#FFFFFF] px-4 text-[15px] text-[#0F0F0F] placeholder:text-[#8A857C] transition-colors duration-150 focus:border-[#0F0F0F] focus:outline-none focus:ring-2 focus:ring-[#0F0F0F]/15 disabled:cursor-not-allowed disabled:bg-[#F2EFE9] dark:border-[#343330] dark:bg-[#161615] dark:text-[#FFFFFF] dark:placeholder:text-[#78746C] dark:focus:border-[#F2EFE9] dark:focus:ring-[#F2EFE9]/20 dark:disabled:bg-[#232220]"
            />
            {error && (
              <p
                role="alert"
                className="flex items-start gap-1.5 rounded-lg bg-[#E5E0D7]/70 px-3 py-1.5 text-[13px] font-semibold text-[#0F0F0F] dark:border dark:border-[#4A4742] dark:bg-[#262522] dark:text-[#F2EFE9]"
              >
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{error}</span>
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting || !isConfigured}
            className="mt-7 inline-flex h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#0F0F0F] px-7 text-[15.5px] font-bold text-[#FFFFFF] transition-[transform,background-color,color] duration-75 ease-out hover:scale-[1.015] hover:bg-[#242320] active:scale-[0.96] disabled:cursor-not-allowed disabled:bg-[#4A4742] disabled:hover:scale-100 dark:bg-[#F2EFE9] dark:text-[#0F0F0F] dark:hover:bg-[#FFFFFF] dark:disabled:bg-[#4A4742] dark:disabled:text-[#D9D3C7] cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Signing in...</span>
              </>
            ) : (
              <span>Sign In</span>
            )}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[#D9D3C7] pb-5 sm:flex-row sm:items-end dark:border-[#2A2926]">
        <div>
          <p className="text-[12.5px] font-bold uppercase tracking-[0.14em] text-[#66615A] dark:text-[#948F86]">
            Protected Dashboard
          </p>
          <h1 className="mt-1 font-serif text-[28px] font-semibold tracking-[-0.02em] text-[#0F0F0F] sm:text-[32px] dark:text-[#FFFFFF]">
            Creator Applications
          </h1>
          <p className="mt-1 text-[14.5px] text-[#4A4742] dark:text-[#B8B3AA]">
            {applications.length} {applications.length === 1 ? 'submission' : 'submissions'} saved in this browser.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {applications.length > 0 && (
            <button
              type="button"
              onClick={clearAllApplications}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-full border border-[#D9D3C7] bg-[#FFFFFF] px-4 text-[13.5px] font-semibold text-[#0F0F0F] transition-[transform,border-color,background-color] duration-75 ease-out hover:border-[#0F0F0F] hover:bg-[#E5E0D7]/50 active:scale-[0.96] dark:border-[#343330] dark:bg-[#1B1B19] dark:text-[#F2EFE9] dark:hover:border-[#F2EFE9] cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Clear All</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleLogout}
            disabled={isLoggingOut}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#0F0F0F] px-5 text-[13.5px] font-bold text-[#FFFFFF] transition-[transform,background-color,color] duration-75 ease-out hover:bg-[#242320] active:scale-[0.96] dark:bg-[#F2EFE9] dark:text-[#0F0F0F] dark:hover:bg-[#FFFFFF] cursor-pointer disabled:opacity-60"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* Search bar */}
      <div className="relative max-w-md">
        <Search
          className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#66615A] dark:text-[#948F86]"
          aria-hidden="true"
        />
        <input
          type="search"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by ID, name, username, or email"
          aria-label="Search applications"
          className="block h-11 w-full rounded-full border border-[#D9D3C7] bg-[#FFFFFF] pl-11 pr-4 text-[14.5px] text-[#0F0F0F] placeholder:text-[#8A857C] focus:border-[#0F0F0F] focus:outline-none focus:ring-2 focus:ring-[#0F0F0F]/15 dark:border-[#343330] dark:bg-[#1B1B19] dark:text-[#FFFFFF] dark:placeholder:text-[#78746C] dark:focus:border-[#F2EFE9] dark:focus:ring-[#F2EFE9]/20"
        />
      </div>

      {filteredApplications.length === 0 ? (
        <div className="rounded-2xl border border-[#D9D3C7] bg-[#FFFFFF] p-10 text-center dark:border-[#2E2D2A] dark:bg-[#1B1B19]">
          <p className="font-serif text-[20px] font-semibold text-[#0F0F0F] dark:text-[#FFFFFF]">
            {applications.length === 0 ? 'No applications yet' : 'No matching records'}
          </p>
          <p className="mt-1.5 text-[14.5px] text-[#4A4742] dark:text-[#B8B3AA]">
            {applications.length === 0
              ? 'Submitted creator applications will appear here.'
              : 'Try a different search term.'}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#D9D3C7] bg-[#FFFFFF] dark:border-[#2E2D2A] dark:bg-[#1B1B19]">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[960px] border-collapse text-left text-[14px]">
              <thead className="border-b border-[#D9D3C7] bg-[#F2EFE9] text-[12px] font-bold uppercase tracking-[0.06em] text-[#4A4742] dark:border-[#2A2926] dark:bg-[#161615] dark:text-[#B8B3AA]">
                <tr>
                  <th className="px-4 py-3.5">ID</th>
                  <th className="px-4 py-3.5">Name</th>
                  <th className="px-4 py-3.5">30-Day Views</th>
                  <th className="px-4 py-3.5">Username</th>
                  <th className="px-4 py-3.5">Email</th>
                  <th className="px-4 py-3.5">Contact Info</th>
                  <th className="px-4 py-3.5">Comments</th>
                  <th className="px-4 py-3.5">Date</th>
                  <th className="px-4 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5E0D7] dark:divide-[#2A2926]">
                {filteredApplications.map((item) => (
                  <tr key={item.contestantId} className="transition-colors hover:bg-[#F2EFE9]/50 dark:hover:bg-[#232220]/70">
                    <td className="px-4 py-3.5 font-mono font-semibold text-[#0F0F0F] whitespace-nowrap tabular-nums dark:text-[#FFFFFF]">
                      {item.contestantId}
                    </td>
                    <td className="px-4 py-3.5 font-semibold text-[#0F0F0F] whitespace-nowrap dark:text-[#FFFFFF]">
                      {item.fullName}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[#0F0F0F] whitespace-nowrap tabular-nums dark:text-[#FFFFFF]">
                      {formatViewsNumber(item.last30DaysViews)}
                    </td>
                    <td className="px-4 py-3.5 font-mono text-[#4A4742] whitespace-nowrap dark:text-[#B8B3AA]">
                      @{item.instagramUsername}
                    </td>
                    <td className="px-4 py-3.5 text-[#4A4742] dark:text-[#B8B3AA]">
                      {item.email}
                    </td>
                    <td className="px-4 py-3.5 font-mono font-semibold text-[#0F0F0F] whitespace-nowrap dark:text-[#FFFFFF]">
                      {item.verifiedContact || (item.verifiedUsername ? `@${item.verifiedUsername}` : '—')}
                    </td>
                    <td className="min-w-[160px] max-w-[280px] whitespace-pre-wrap break-words px-4 py-3.5 text-[#0F0F0F] dark:text-[#FFFFFF]">
                      {item.comments?.trim() ? item.comments : '—'}
                    </td>
                    <td className="px-4 py-3.5 text-[#66615A] whitespace-nowrap dark:text-[#948F86]">
                      {formatSubmittedDate(item.submittedAt)}
                    </td>
                    <td className="px-4 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => deleteApplicationById(item.contestantId)}
                        aria-label={`Delete ${item.contestantId}`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-transparent text-[#66615A] transition-colors hover:border-[#D9D3C7] hover:bg-[#E5E0D7] hover:text-[#0F0F0F] dark:text-[#948F86] dark:hover:border-[#343330] dark:hover:bg-[#232220] dark:hover:text-[#F2EFE9] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
