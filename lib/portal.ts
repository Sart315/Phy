export const MIN_VIEWS_EXCLUSIVE = 1100;

export interface CreatorApplication {
  fullName: string;
  last30DaysViews: number;
  instagramUsername: string;
  email: string;
}

export interface VerificationSubmission {
  instagramUsername: string;
  email: string;
}

export interface ContactVerificationSubmission {
  contactInfo: string;
  comments: string;
}

export interface ConfirmedApplication extends CreatorApplication {
  contestantId: string;
  submittedAt: string;
  verifiedUsername?: string;
  verifiedEmail?: string;
  verifiedContact?: string;
  comments?: string;
}

export interface ApplicationErrors {
  fullName?: string;
  last30DaysViews?: string;
  instagramUsername?: string;
  email?: string;
}

export interface VerificationErrors {
  instagramUsername?: string;
  email?: string;
}

export interface ContactVerificationErrors {
  contactInfo?: string;
  comments?: string;
}

export function normalizeUsername(raw: string): string {
  return raw.trim().replace(/^@+/, '').toLowerCase();
}

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function parseViewsInput(raw: string): number {
  const cleaned = raw.replace(/,/g, '').trim();
  if (!cleaned || !/^\d+$/.test(cleaned)) {
    return NaN;
  }
  return Number(cleaned);
}

export function isValidUsername(raw: string): boolean {
  const handle = normalizeUsername(raw);
  return /^[a-z0-9._]{1,30}$/.test(handle) && !handle.startsWith('.') && !handle.endsWith('.') && !handle.includes('..');
}

export function isValidEmail(raw: string): boolean {
  const email = normalizeEmail(raw);
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

export function isValidPhone(raw: string): boolean {
  const trimmed = raw.trim();
  if (!/^[+\d][\d\s\-().]{6,22}$/.test(trimmed)) {
    return false;
  }
  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

export function isValidContactInfo(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (trimmed.includes('@') && !trimmed.startsWith('@')) {
    return isValidEmail(trimmed);
  }
  return isValidPhone(trimmed) || isValidUsername(trimmed);
}

export function isValidGmail(raw: string): boolean {
  const email = normalizeEmail(raw);
  return isValidEmail(email) && (email.endsWith('@gmail.com') || email.endsWith('@googlemail.com'));
}

export function validateApplication(input: {
  fullName: string;
  last30DaysViews: string;
  instagramUsername: string;
  email: string;
}): { valid: boolean; errors: ApplicationErrors; data?: CreatorApplication } {
  const errors: ApplicationErrors = {};
  const fullName = input.fullName.trim();
  const views = parseViewsInput(input.last30DaysViews);
  const instagramUsername = normalizeUsername(input.instagramUsername);
  const email = normalizeEmail(input.email);

  if (fullName.length < 2) {
    errors.fullName = 'Please enter your full name.';
  } else if (fullName.length > 100) {
    errors.fullName = 'Full name must be 100 characters or fewer.';
  }

  if (Number.isNaN(views)) {
    errors.last30DaysViews = 'Please enter a valid whole number for your last 30 days views.';
  } else if (views <= MIN_VIEWS_EXCLUSIVE) {
    errors.last30DaysViews = 'Minimum requirement is more than 1,100 views in the last 30 days to qualify.';
  }

  if (!instagramUsername) {
    errors.instagramUsername = 'Please enter your Instagram username.';
  } else if (!isValidUsername(instagramUsername)) {
    errors.instagramUsername = 'Enter a valid Instagram handle (letters, numbers, periods, and underscores).';
  }

  if (!email) {
    errors.email = 'Please enter your Gmail address.';
  } else if (!isValidGmail(email)) {
    errors.email = 'Please enter a valid Gmail address (e.g. name@gmail.com).';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    data: {
      fullName,
      last30DaysViews: views,
      instagramUsername,
      email,
    },
  };
}

export function validateVerification(input: {
  instagramUsername: string;
  email: string;
}): { valid: boolean; errors: VerificationErrors; data?: VerificationSubmission } {
  const errors: VerificationErrors = {};
  const instagramUsername = normalizeUsername(input.instagramUsername);
  const email = normalizeEmail(input.email);

  if (!instagramUsername) {
    errors.instagramUsername = 'Please enter your Instagram username.';
  } else if (!isValidUsername(instagramUsername)) {
    errors.instagramUsername = 'Enter a valid Instagram handle without spaces or special symbols.';
  }

  if (!email) {
    errors.email = 'Please enter your email address.';
  } else if (!isValidEmail(email)) {
    errors.email = 'Please enter a valid email address.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    data: {
      instagramUsername,
      email,
    },
  };
}

export function validateContactVerification(input: {
  contactInfo: string;
  comments: string;
}): {
  valid: boolean;
  errors: ContactVerificationErrors;
  data?: ContactVerificationSubmission;
} {
  const errors: ContactVerificationErrors = {};
  const contactInfo = input.contactInfo.trim();
  const comments = input.comments.trim();

  if (!contactInfo) {
    errors.contactInfo = 'Please enter a username, email address, or phone number.';
  } else if (!isValidContactInfo(contactInfo)) {
    errors.contactInfo = 'Enter a valid username, email address, or phone number.';
  }

  if (comments.length > 500) {
    errors.comments = 'Comments must be 500 characters or fewer.';
  }

  if (Object.keys(errors).length > 0) {
    return { valid: false, errors };
  }

  return {
    valid: true,
    errors: {},
    data: {
      contactInfo,
      comments,
    },
  };
}

export function formatContestantId(sequenceNumber: number): string {
  const safe = Math.max(1, Math.floor(sequenceNumber));
  return `#fdb${String(safe).padStart(3, '0')}`;
}

export function formatViewsNumber(value: number): string {
  if (!Number.isFinite(value)) return '0';
  return new Intl.NumberFormat('en-US').format(value);
}
