'use client';

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Check, Copy, ArrowRight } from 'lucide-react';
import { formatViewsNumber } from '@/lib/portal';
import {
  getConfirmedSnapshotRaw,
  parseConfirmedSnapshot,
  subscribeToStorage,
} from '@/lib/storage';

const noopSubscribe = () => () => {};

export default function ConfirmedView() {
  const router = useRouter();
  const isHydrated = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
  const confirmedRaw = useSyncExternalStore(
    subscribeToStorage,
    getConfirmedSnapshotRaw,
    () => null
  );
  const record = useMemo(() => parseConfirmedSnapshot(confirmedRaw), [confirmedRaw]);
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (isHydrated && !record) {
      router.replace('/');
    }
  }, [isHydrated, record, router]);

  const isReady = isHydrated && record !== null;

  async function handleCopyId() {
    if (!record) return;
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    try {
      await navigator.clipboard.writeText(record.contestantId);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = record.contestantId;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    copyTimerRef.current = window.setTimeout(() => {
      copyTimerRef.current = null;
      setCopied(false);
    }, 2000);
  }

  if (!isReady || !record) {
    return (
      <div
        aria-busy="true"
        className="w-full rounded-2xl border border-[#D9D3C7] bg-[#FFFFFF] p-8 sm:p-9 dark:border-[#2E2D2A] dark:bg-[#1B1B19]"
      >
        <div className="mx-auto flex max-w-sm flex-col items-center space-y-4">
          <div className="h-12 w-12 animate-pulse rounded-full bg-[#E5E0D7] dark:bg-[#2A2A28]" />
          <div className="h-7 w-56 animate-pulse rounded bg-[#E5E0D7] dark:bg-[#2A2A28]" />
          <div className="h-24 w-full animate-pulse rounded-xl bg-[#E5E0D7] dark:bg-[#2A2A28]" />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-4">
      <div className="rounded-2xl border border-[#D9D3C7] bg-[#FFFFFF] p-6 shadow-[0_14px_40px_-24px_rgba(15,15,15,0.14)] transition-colors duration-150 sm:p-9 dark:border-[#2E2D2A] dark:bg-[#1B1B19] dark:shadow-[0_20px_50px_-26px_rgba(0,0,0,0.65)]">
        {/* Success Header */}
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="mb-3.5 flex h-12 w-12 items-center justify-center rounded-full bg-[#0F0F0F] ring-4 ring-[#F2EFE9] dark:bg-[#F2EFE9] dark:ring-[#262522]">
            <Check className="h-5 w-5 text-[#FFFFFF] dark:text-[#0F0F0F]" strokeWidth={2.5} aria-hidden="true" />
          </div>
          <h1 className="font-serif text-[27px] font-semibold tracking-[-0.025em] text-[#0F0F0F] sm:text-[31px] text-balance dark:text-[#FFFFFF]">
            Application Received
          </h1>
          <p className="mt-1.5 text-[15px] text-[#4A4742] dark:text-[#B8B3AA]">
            Keep your ID for future updates.
          </p>
        </div>

        {/* Contestant ID Display */}
        <div className="mb-5 flex flex-col items-center justify-between gap-3 rounded-xl border border-[#D9D3C7] bg-[#FAF8F4] px-5 py-4 sm:flex-row dark:border-[#343330] dark:bg-[#141413]">
          <div className="text-center sm:text-left">
            <p className="text-[12px] font-semibold uppercase tracking-[0.1em] text-[#66615A] dark:text-[#948F86]">
              Contestant ID
            </p>
            <p
              data-testid="contestant-id"
              className="mt-0.5 font-mono text-[27px] font-semibold tracking-tight text-[#0F0F0F] tabular-nums sm:text-[31px] dark:text-[#FFFFFF]"
            >
              {record.contestantId}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyId}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#0F0F0F] px-5 text-[13.5px] font-bold text-[#FFFFFF] transition-[transform,background-color,color] duration-75 ease-out hover:scale-[1.03] hover:bg-[#242320] active:scale-[0.96] dark:bg-[#F2EFE9] dark:text-[#0F0F0F] dark:hover:bg-[#FFFFFF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F0F0F] focus-visible:ring-offset-2 whitespace-nowrap cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" strokeWidth={2.25} aria-hidden="true" />
                <span>Copy ID</span>
              </>
            )}
          </button>
        </div>

        {/* Important Note Callout */}
        <div className="mb-6 rounded-xl border border-[#D9D3C7] border-l-[3px] border-l-[#9A7B3C] bg-[#FAF8F4]/70 px-4 py-3.5 text-[14px] leading-relaxed text-[#4A4742] dark:border-[#2E2D2A] dark:border-l-[#C5A059] dark:bg-[#161615] dark:text-[#B8B3AA]">
          <strong className="font-bold text-[#0F0F0F] dark:text-[#FFFFFF]">Note:</strong>{' '}
          We will inform you within 3 business days with all details on your email. Every selected collaboration is paid, and payment details will also be shared by email.
        </div>

        {/* Submission Summary Table — always displays initially submitted form details */}
        <div>
          <h2 className="mb-2.5 text-[12px] font-bold uppercase tracking-[0.12em] text-[#66615A] dark:text-[#948F86]">
            Summary
          </h2>
          <dl className="divide-y divide-[#E5E0D7] rounded-xl border border-[#D9D3C7] bg-[#FFFFFF] dark:divide-[#2A2926] dark:border-[#2E2D2A] dark:bg-[#161615]">
            <div className="flex flex-col justify-between gap-0.5 px-4 py-3 sm:flex-row sm:items-center sm:px-5">
              <dt className="text-[13px] text-[#66615A] dark:text-[#948F86]">Full Name</dt>
              <dd className="text-[15px] font-semibold text-[#0F0F0F] dark:text-[#FFFFFF]">{record.fullName}</dd>
            </div>
            <div className="flex flex-col justify-between gap-0.5 px-4 py-3 sm:flex-row sm:items-center sm:px-5">
              <dt className="text-[13px] text-[#66615A] dark:text-[#948F86]">Username</dt>
              <dd className="font-mono text-[14.5px] font-semibold text-[#0F0F0F] dark:text-[#FFFFFF]">
                @{record.instagramUsername}
              </dd>
            </div>
            <div className="flex flex-col justify-between gap-0.5 px-4 py-3 sm:flex-row sm:items-center sm:px-5">
              <dt className="text-[13px] text-[#66615A] dark:text-[#948F86]">Email</dt>
              <dd className="text-[15px] font-semibold text-[#0F0F0F] break-all dark:text-[#FFFFFF]">
                {record.email}
              </dd>
            </div>
            <div className="flex flex-col justify-between gap-0.5 px-4 py-3 sm:flex-row sm:items-center sm:px-5">
              <dt className="text-[13px] text-[#66615A] dark:text-[#948F86]">30-Day Views</dt>
              <dd className="font-mono text-[14.5px] font-semibold text-[#0F0F0F] tabular-nums dark:text-[#FFFFFF]">
                {formatViewsNumber(record.last30DaysViews)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="mt-6 flex items-center justify-end border-t border-[#E5E0D7] pt-5 dark:border-[#2A2926]">
          <Link
            href="/"
            prefetch
            className="group inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[#0F0F0F] bg-[#FFFFFF] px-6 text-[14.5px] font-bold text-[#0F0F0F] transition-[transform,background-color,color] duration-75 ease-out hover:bg-[#0F0F0F] hover:text-[#FFFFFF] active:scale-[0.96] dark:border-[#F2EFE9] dark:bg-transparent dark:text-[#F2EFE9] dark:hover:bg-[#F2EFE9] dark:hover:text-[#0F0F0F] whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F0F0F] focus-visible:ring-offset-2"
          >
            <span>Back to Home</span>
            <ArrowRight className="h-4 w-4 transition-transform duration-75 ease-out group-hover:translate-x-1" strokeWidth={2.25} aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}
