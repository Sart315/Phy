'use client';

import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Loader2 } from 'lucide-react';

export interface VerifyingOverlayProps {
  isOpen: boolean;
  isHydrated: boolean;
  progress: number;
  activeStep: number;
  contactInfo: string;
  commentsLength: number;
}

export default function VerifyingOverlay({
  isOpen,
  isHydrated,
  progress,
  activeStep,
  contactInfo,
  commentsLength,
}: VerifyingOverlayProps) {
  if (!isHydrated) {
    return null;
  }

  const verificationSteps = [
    {
      label: 'Checking contact info',
      detail: contactInfo,
    },
    {
      label: 'Saving application notes',
      detail:
        commentsLength > 0
          ? `${commentsLength} ${commentsLength === 1 ? 'character' : 'characters'} recorded`
          : 'No comments added',
    },
    {
      label: 'Preparing application record',
      detail: 'Assigning contestant ID',
    },
  ];

  const isComplete = activeStep >= 3;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="verifying-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
          role="status"
          aria-live="polite"
          aria-busy={progress < 100}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#161616] px-5 py-10"
        >
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.985 }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-[440px] rounded-2xl border border-[#2E2D2A] bg-[#1C1C1B] p-7 shadow-[0_24px_64px_-24px_rgba(0,0,0,0.75)] sm:p-9"
          >
            {/* Geometric emblem */}
            <div className="mb-7 flex flex-col items-center text-center">
              <div className="relative mb-5 flex h-14 w-14 items-center justify-center">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 6, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-0 rounded-[8px] border border-[#4A4742]"
                />
                <motion.div
                  animate={{ rotate: -360 }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: 'linear' }}
                  className="absolute inset-2 rounded-[5px] border border-[#C5A059]/80"
                />
                {isComplete ? (
                  <motion.div
                    initial={{ scale: 0.6, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="flex h-6 w-6 items-center justify-center rounded-full bg-[#F2EFE9] text-[#0F0F0F]"
                  >
                    <Check className="h-3.5 w-3.5" strokeWidth={2.75} aria-hidden="true" />
                  </motion.div>
                ) : (
                  <motion.div
                    animate={{ scale: [0.85, 1.15, 0.85], opacity: [0.7, 1, 0.7] }}
                    transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                    className="h-2 w-2 rounded-full bg-[#F2EFE9]"
                  />
                )}
              </div>

              <h2 className="font-serif text-[26px] font-semibold tracking-[-0.02em] text-[#FFFFFF] sm:text-[28px]">
                {isComplete ? 'Details Verified' : 'Verifying Details'}
              </h2>
              <p className="mt-1.5 text-[14.5px] leading-relaxed text-[#A8A49C]">
                {isComplete
                  ? 'Redirecting to your confirmation.'
                  : 'Please keep this page open while we confirm your details.'}
              </p>
            </div>

            {/* Sequential check steps */}
            <ul className="space-y-3 border-y border-[#2C2C2A] py-5">
              {verificationSteps.map((step, index) => {
                const isDone = activeStep > index;
                const isCurrent = activeStep === index;

                return (
                  <li key={step.label} className="flex items-start gap-3.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
                      {isDone ? (
                        <motion.span
                          initial={{ scale: 0.6, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                          className="flex h-5 w-5 items-center justify-center rounded-full bg-[#F2EFE9] text-[#0F0F0F]"
                        >
                          <Check className="h-3 w-3" strokeWidth={2.75} aria-hidden="true" />
                        </motion.span>
                      ) : isCurrent ? (
                        <Loader2
                          className="h-4 w-4 animate-spin text-[#C5A059]"
                          strokeWidth={2.25}
                          aria-hidden="true"
                        />
                      ) : (
                        <span className="h-2.5 w-2.5 rounded-full border border-[#4A4742]" />
                      )}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className={`text-[14.5px] font-medium transition-colors duration-200 ${
                          isDone
                            ? 'text-[#D9D3C7]'
                            : isCurrent
                              ? 'text-[#FFFFFF]'
                              : 'text-[#6F6B64]'
                        }`}
                      >
                        {step.label}
                      </p>
                      {step.detail && (
                        <p
                          className={`mt-0.5 truncate font-mono text-[12.5px] transition-colors duration-200 ${
                            isDone || isCurrent ? 'text-[#8F8B84]' : 'text-[#524F4A]'
                          }`}
                        >
                          {step.detail}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>

            {/* Progress bar & percentage */}
            <div className="mt-5 space-y-2.5">
              <div className="flex items-center justify-between text-[12.5px]">
                <span className="font-medium text-[#A8A49C]">
                  {isComplete ? 'Complete' : 'Verification in progress'}
                </span>
                <span className="font-mono font-medium tabular-nums text-[#F2EFE9]">
                  {progress}%
                </span>
              </div>
              <div className="h-[2px] w-full overflow-hidden rounded-full bg-[#2C2C2A]">
                <motion.div
                  initial={{ width: '4%' }}
                  animate={{ width: `${progress}%` }}
                  transition={{ duration: 0.12, ease: 'linear' }}
                  className="h-full rounded-full bg-[#C5A059]"
                />
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
