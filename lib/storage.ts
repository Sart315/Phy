import type { ConfirmedApplication, CreatorApplication, VerificationSubmission } from './portal';
import { formatContestantId } from './portal';

const DRAFT_KEY = 'alder_creator_application_draft';
const CONFIRMED_KEY = 'alder_creator_application_confirmed';
const APPLICATIONS_KEY = 'alder_creator_applications_list';
const SEQUENCE_KEY = 'alder_creator_sequence_counter';

function safeGetStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function saveDraftApplication(draft: CreatorApplication): void {
  const storage = safeGetStorage();
  if (!storage) return;
  try {
    storage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage quota errors in restricted browsing contexts
  }
}

export function loadDraftApplication(): CreatorApplication | null {
  const storage = safeGetStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(DRAFT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CreatorApplication>;
    if (
      typeof parsed.fullName !== 'string' ||
      typeof parsed.last30DaysViews !== 'number' ||
      typeof parsed.instagramUsername !== 'string' ||
      typeof parsed.email !== 'string'
    ) {
      return null;
    }
    return {
      fullName: parsed.fullName,
      last30DaysViews: parsed.last30DaysViews,
      instagramUsername: parsed.instagramUsername,
      email: parsed.email,
    };
  } catch {
    return null;
  }
}

export function clearDraftApplication(): void {
  const storage = safeGetStorage();
  if (!storage) return;
  try {
    storage.removeItem(DRAFT_KEY);
  } catch {
    // Ignore
  }
}

export function loadConfirmedApplication(): ConfirmedApplication | null {
  const storage = safeGetStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(CONFIRMED_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ConfirmedApplication>;
    if (
      typeof parsed.contestantId !== 'string' ||
      typeof parsed.fullName !== 'string' ||
      typeof parsed.instagramUsername !== 'string' ||
      typeof parsed.email !== 'string'
    ) {
      return null;
    }
    return parsed as ConfirmedApplication;
  } catch {
    return null;
  }
}

function extractSequenceNumber(contestantId: string): number {
  const match = contestantId.match(/(\d+)$/);
  if (!match) return 0;
  const parsed = parseInt(match[1], 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

export function completeApplicationSubmission(
  draft: CreatorApplication,
  verification: VerificationSubmission | { contactInfo: string; comments: string },
  options?: { clearDraft?: boolean }
): ConfirmedApplication {
  const storage = safeGetStorage();
  const clearDraft = options?.clearDraft ?? true;
  let existing: ConfirmedApplication[] = [];
  let nextSequence = 1;

  if (storage) {
    try {
      const existingRaw = storage.getItem(APPLICATIONS_KEY);
      existing = parseApplicationsSnapshot(existingRaw);
      const maxExistingSequence = existing.reduce(
        (max, item) => Math.max(max, extractSequenceNumber(item.contestantId)),
        0
      );
      const currentRaw = storage.getItem(SEQUENCE_KEY);
      const current = currentRaw ? parseInt(currentRaw, 10) : 0;
      const safeCurrent = Number.isFinite(current) && current >= 0 ? current : 0;
      nextSequence = Math.max(safeCurrent, maxExistingSequence) + 1;
      storage.setItem(SEQUENCE_KEY, String(nextSequence));
    } catch {
      nextSequence = 1;
    }
  }

  const isContactShape = 'contactInfo' in verification;
  const confirmed: ConfirmedApplication = {
    fullName: draft.fullName,
    last30DaysViews: draft.last30DaysViews,
    instagramUsername: draft.instagramUsername,
    email: draft.email,
    verifiedContact: isContactShape ? verification.contactInfo.trim() : verification.instagramUsername,
    comments: isContactShape ? verification.comments.trim() : '',
    verifiedUsername: isContactShape ? undefined : verification.instagramUsername,
    verifiedEmail: isContactShape ? undefined : verification.email,
    contestantId: formatContestantId(nextSequence),
    submittedAt: new Date().toISOString(),
  };

  if (storage) {
    try {
      storage.setItem(CONFIRMED_KEY, JSON.stringify(confirmed));
      const updated = [confirmed, ...existing.filter((item) => item.contestantId !== confirmed.contestantId)];
      storage.setItem(APPLICATIONS_KEY, JSON.stringify(updated));
      if (clearDraft) {
        storage.removeItem(DRAFT_KEY);
      }
      window.dispatchEvent(new Event('storage'));
    } catch {
      // Ignore
    }
  }

  return confirmed;
}

export function subscribeToStorage(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener('storage', handler);
  return () => window.removeEventListener('storage', handler);
}

export function getDraftSnapshotRaw(): string | null {
  const storage = safeGetStorage();
  if (!storage) return null;
  try {
    return storage.getItem(DRAFT_KEY);
  } catch {
    return null;
  }
}

export function parseDraftSnapshot(raw: string | null): CreatorApplication | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<CreatorApplication>;
    if (
      typeof parsed.fullName !== 'string' ||
      typeof parsed.last30DaysViews !== 'number' ||
      typeof parsed.instagramUsername !== 'string' ||
      typeof parsed.email !== 'string'
    ) {
      return null;
    }
    return {
      fullName: parsed.fullName,
      last30DaysViews: parsed.last30DaysViews,
      instagramUsername: parsed.instagramUsername,
      email: parsed.email,
    };
  } catch {
    return null;
  }
}

export function getConfirmedSnapshotRaw(): string | null {
  const storage = safeGetStorage();
  if (!storage) return null;
  try {
    return storage.getItem(CONFIRMED_KEY);
  } catch {
    return null;
  }
}

export function parseConfirmedSnapshot(raw: string | null): ConfirmedApplication | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<ConfirmedApplication>;
    if (
      typeof parsed.contestantId !== 'string' ||
      typeof parsed.fullName !== 'string' ||
      typeof parsed.instagramUsername !== 'string' ||
      typeof parsed.email !== 'string'
    ) {
      return null;
    }
    return parsed as ConfirmedApplication;
  } catch {
    return null;
  }
}

export function getApplicationsSnapshotRaw(): string | null {
  const storage = safeGetStorage();
  if (!storage) return null;
  try {
    return storage.getItem(APPLICATIONS_KEY);
  } catch {
    return null;
  }
}

export function parseApplicationsSnapshot(raw: string | null): ConfirmedApplication[] {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is ConfirmedApplication => {
      if (!item || typeof item !== 'object') return false;
      const candidate = item as Partial<ConfirmedApplication>;
      const hasLegacyFields =
        typeof candidate.verifiedUsername === 'string' &&
        typeof candidate.verifiedEmail === 'string';
      const hasContactFields = typeof candidate.verifiedContact === 'string';
      return (
        typeof candidate.contestantId === 'string' &&
        typeof candidate.fullName === 'string' &&
        typeof candidate.last30DaysViews === 'number' &&
        typeof candidate.instagramUsername === 'string' &&
        typeof candidate.email === 'string' &&
        typeof candidate.submittedAt === 'string' &&
        (hasContactFields || hasLegacyFields)
      );
    });
  } catch {
    return [];
  }
}

export function deleteApplicationById(contestantId: string): void {
  const storage = safeGetStorage();
  if (!storage) return;
  try {
    const current = parseApplicationsSnapshot(storage.getItem(APPLICATIONS_KEY));
    const next = current.filter((item) => item.contestantId !== contestantId);
    storage.setItem(APPLICATIONS_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event('storage'));
  } catch {
    // Ignore
  }
}

export function clearAllApplications(): void {
  const storage = safeGetStorage();
  if (!storage) return;
  try {
    storage.removeItem(APPLICATIONS_KEY);
    window.dispatchEvent(new Event('storage'));
  } catch {
    // Ignore
  }
}
