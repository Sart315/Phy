'use client';

import { useMemo, useState, useSyncExternalStore, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, ArrowRight } from 'lucide-react';
import {
  type ApplicationErrors,
  validateApplication,
} from '@/lib/portal';
import {
  getDraftSnapshotRaw,
  parseDraftSnapshot,
  saveDraftApplication,
  subscribeToStorage,
} from '@/lib/storage';

export default function ApplyForm() {
  const router = useRouter();
  const draftRaw = useSyncExternalStore(
    subscribeToStorage,
    getDraftSnapshotRaw,
    () => null
  );
  const savedDraft = useMemo(() => parseDraftSnapshot(draftRaw), [draftRaw]);

  const [fullNameEdit, setFullNameEdit] = useState<string | null>(null);
  const [viewsEdit, setViewsEdit] = useState<string | null>(null);
  const [usernameEdit, setUsernameEdit] = useState<string | null>(null);
  const [emailEdit, setEmailEdit] = useState<string | null>(null);
  const [errors, setErrors] = useState<ApplicationErrors>({});
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);

  const fullName = fullNameEdit ?? savedDraft?.fullName ?? '';
  const last30DaysViews = viewsEdit ?? (savedDraft ? String(savedDraft.last30DaysViews) : '');
  const instagramUsername = usernameEdit ?? savedDraft?.instagramUsername ?? '';
  const email = emailEdit ?? savedDraft?.email ?? '';

  function runLiveValidation(next: {
    fullName: string;
    last30DaysViews: string;
    instagramUsername: string;
    email: string;
  }) {
    if (!hasAttemptedSubmit) return;
    const result = validateApplication(next);
    setErrors(result.errors);
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setHasAttemptedSubmit(true);

    const result = validateApplication({
      fullName,
      last30DaysViews,
      instagramUsername,
      email,
    });

    if (!result.valid || !result.data) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    saveDraftApplication(result.data);
    router.push('/verify');
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="w-full rounded-2xl border border-[#D9D3C7] bg-[#FFFFFF] p-6 shadow-[0_14px_40px_-24px_rgba(15,15,15,0.14)] transition-colors duration-150 sm:p-9 dark:border-[#2E2D2A] dark:bg-[#1B1B19] dark:shadow-[0_20px_50px_-26px_rgba(0,0,0,0.65)]"
    >
      <div className="mb-7 space-y-1.5">
        <h1 className="font-serif text-[27px] font-semibold tracking-[-0.02em] text-[#0F0F0F] sm:text-[31px] dark:text-[#FFFFFF]">
          Creator Application
        </h1>
        <p className="text-[15.5px] leading-relaxed text-[#4A4742] dark:text-[#B8B3AA]">
          Enter your details to begin.
        </p>
      </div>

      <div className="space-y-5">
        {/* Full Name */}
        <div className="space-y-1.5">
          <label
            htmlFor="full-name"
            className="block text-[15px] font-semibold text-[#0F0F0F] dark:text-[#F2EFE9]"
          >
            Full Name
          </label>
          <input
            id="full-name"
            name="fullName"
            type="text"
            autoComplete="name"
            placeholder="Priya Nair"
            value={fullName}
            onChange={(e) => {
              const val = e.target.value;
              setFullNameEdit(val);
              runLiveValidation({ fullName: val, last30DaysViews, instagramUsername, email });
            }}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? 'full-name-error' : undefined}
            className={`block h-12 w-full rounded-xl border bg-[#FFFFFF] px-4 text-[15px] text-[#0F0F0F] placeholder:text-[#8A857C] transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#0F0F0F]/15 dark:bg-[#161615] dark:text-[#FFFFFF] dark:placeholder:text-[#78746C] dark:focus:ring-[#F2EFE9]/20 ${
              errors.fullName
                ? 'border-[#0F0F0F] ring-1 ring-[#0F0F0F] dark:border-[#F2EFE9] dark:ring-[#F2EFE9]'
                : 'border-[#D9D3C7] focus:border-[#0F0F0F] dark:border-[#343330] dark:focus:border-[#F2EFE9]'
            }`}
          />
          {errors.fullName && (
            <p
              id="full-name-error"
              role="alert"
              className="flex items-start gap-1.5 rounded-lg bg-[#E5E0D7]/70 px-3 py-1.5 text-[13px] font-semibold text-[#0F0F0F] dark:border dark:border-[#4A4742] dark:bg-[#262522] dark:text-[#F2EFE9]"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.fullName}</span>
            </p>
          )}
        </div>

        {/* Last 30 Days Instagram Total Views */}
        <div className="space-y-1.5">
          <div className="flex items-baseline justify-between gap-4">
            <label
              htmlFor="views-30d"
              className="block text-[15px] font-semibold text-[#0F0F0F] dark:text-[#F2EFE9]"
            >
              Last 30 Days Views
            </label>
            <span className="text-[13px] font-medium text-[#66615A] tabular-nums shrink-0 dark:text-[#948F86]">
              Min. &gt; 1,100
            </span>
          </div>
          <input
            id="views-30d"
            name="last30DaysViews"
            type="number"
            inputMode="numeric"
            min={0}
            step={1}
            placeholder="14500"
            value={last30DaysViews}
            onChange={(e) => {
              const val = e.target.value;
              setViewsEdit(val);
              runLiveValidation({ fullName, last30DaysViews: val, instagramUsername, email });
            }}
            aria-invalid={Boolean(errors.last30DaysViews)}
            aria-describedby={errors.last30DaysViews ? 'views-error' : 'views-hint'}
            className={`block h-12 w-full rounded-xl border bg-[#FFFFFF] px-4 text-[15px] font-mono tabular-nums text-[#0F0F0F] placeholder:font-sans placeholder:text-[#8A857C] transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#0F0F0F]/15 dark:bg-[#161615] dark:text-[#FFFFFF] dark:placeholder:text-[#78746C] dark:focus:ring-[#F2EFE9]/20 ${
              errors.last30DaysViews
                ? 'border-[#0F0F0F] ring-1 ring-[#0F0F0F] dark:border-[#F2EFE9] dark:ring-[#F2EFE9]'
                : 'border-[#D9D3C7] focus:border-[#0F0F0F] dark:border-[#343330] dark:focus:border-[#F2EFE9]'
            }`}
          />
          {errors.last30DaysViews ? (
            <p
              id="views-error"
              role="alert"
              className="flex items-start gap-1.5 rounded-lg bg-[#E5E0D7]/70 px-3 py-1.5 text-[13px] font-semibold text-[#0F0F0F] dark:border dark:border-[#4A4742] dark:bg-[#262522] dark:text-[#F2EFE9]"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.last30DaysViews}</span>
            </p>
          ) : (
            <p id="views-hint" className="text-[13px] text-[#66615A] dark:text-[#948F86]">
              From your Instagram Insights.
            </p>
          )}
        </div>

        {/* Instagram Username */}
        <div className="space-y-1.5">
          <label
            htmlFor="instagram-username"
            className="block text-[15px] font-semibold text-[#0F0F0F] dark:text-[#F2EFE9]"
          >
            Instagram Username
          </label>
          <div
            className={`flex h-12 w-full items-center overflow-hidden rounded-xl border bg-[#FFFFFF] transition-colors duration-150 focus-within:ring-2 focus-within:ring-[#0F0F0F]/15 dark:bg-[#161615] dark:focus-within:ring-[#F2EFE9]/20 ${
              errors.instagramUsername
                ? 'border-[#0F0F0F] ring-1 ring-[#0F0F0F] dark:border-[#F2EFE9] dark:ring-[#F2EFE9]'
                : 'border-[#D9D3C7] focus-within:border-[#0F0F0F] dark:border-[#343330] dark:focus-within:border-[#F2EFE9]'
            }`}
          >
            <span
              aria-hidden="true"
              className="flex h-full select-none items-center border-r border-[#D9D3C7] bg-[#F2EFE9] px-4 text-[15px] font-semibold text-[#4A4742] dark:border-[#343330] dark:bg-[#232220] dark:text-[#D9D3C7]"
            >
              @
            </span>
            <input
              id="instagram-username"
              name="instagramUsername"
              type="text"
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="priya.creates"
              value={instagramUsername}
              onChange={(e) => {
                const val = e.target.value.replace(/^@+/, '');
                setUsernameEdit(val);
                runLiveValidation({ fullName, last30DaysViews, instagramUsername: val, email });
              }}
              aria-invalid={Boolean(errors.instagramUsername)}
              aria-describedby={errors.instagramUsername ? 'username-error' : undefined}
              className="h-full w-full bg-transparent px-4 text-[15px] text-[#0F0F0F] placeholder:text-[#8A857C] focus:outline-none dark:text-[#FFFFFF] dark:placeholder:text-[#78746C]"
            />
          </div>
          {errors.instagramUsername && (
            <p
              id="username-error"
              role="alert"
              className="flex items-start gap-1.5 rounded-lg bg-[#E5E0D7]/70 px-3 py-1.5 text-[13px] font-semibold text-[#0F0F0F] dark:border dark:border-[#4A4742] dark:bg-[#262522] dark:text-[#F2EFE9]"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.instagramUsername}</span>
            </p>
          )}
        </div>

        {/* Gmail Address */}
        <div className="space-y-1.5">
          <label
            htmlFor="gmail-address"
            className="block text-[15px] font-semibold text-[#0F0F0F] dark:text-[#F2EFE9]"
          >
            Gmail Address
          </label>
          <input
            id="gmail-address"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="name@gmail.com"
            value={email}
            onChange={(e) => {
              const val = e.target.value;
              setEmailEdit(val);
              runLiveValidation({ fullName, last30DaysViews, instagramUsername, email: val });
            }}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'email-error' : undefined}
            className={`block h-12 w-full rounded-xl border bg-[#FFFFFF] px-4 text-[15px] text-[#0F0F0F] placeholder:text-[#8A857C] transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-[#0F0F0F]/15 dark:bg-[#161615] dark:text-[#FFFFFF] dark:placeholder:text-[#78746C] dark:focus:ring-[#F2EFE9]/20 ${
              errors.email
                ? 'border-[#0F0F0F] ring-1 ring-[#0F0F0F] dark:border-[#F2EFE9] dark:ring-[#F2EFE9]'
                : 'border-[#D9D3C7] focus:border-[#0F0F0F] dark:border-[#343330] dark:focus:border-[#F2EFE9]'
            }`}
          />
          {errors.email && (
            <p
              id="email-error"
              role="alert"
              className="flex items-start gap-1.5 rounded-lg bg-[#E5E0D7]/70 px-3 py-1.5 text-[13px] font-semibold text-[#0F0F0F] dark:border dark:border-[#4A4742] dark:bg-[#262522] dark:text-[#F2EFE9]"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{errors.email}</span>
            </p>
          )}
        </div>
      </div>

      <div className="mt-8">
        <button
          type="submit"
          className="group inline-flex h-[54px] w-full items-center justify-center gap-2.5 rounded-full bg-[#0F0F0F] px-7 text-[15.5px] font-bold tracking-[0.01em] text-[#FFFFFF] transition-[transform,background-color,color] duration-75 ease-out hover:scale-[1.015] hover:bg-[#242320] active:scale-[0.96] dark:bg-[#F2EFE9] dark:text-[#0F0F0F] dark:hover:bg-[#FFFFFF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#0F0F0F] dark:focus-visible:ring-[#F2EFE9] focus-visible:ring-offset-2 whitespace-nowrap cursor-pointer"
        >
          <span>Verify your Instagram</span>
          <ArrowRight
            className="h-4 w-4 transition-transform duration-75 ease-out group-hover:translate-x-1"
            strokeWidth={2.25}
            aria-hidden="true"
          />
        </button>
      </div>
    </form>
  );
}
