import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatContestantId,
  formatViewsNumber,
  isValidContactInfo,
  isValidEmail,
  isValidGmail,
  isValidPhone,
  isValidUsername,
  normalizeUsername,
  parseViewsInput,
  validateApplication,
  validateContactVerification,
  validateVerification,
} from './portal';

test('normalizeUsername strips leading @ and lowercases', () => {
  assert.equal(normalizeUsername('  @Studio.Maya  '), 'studio.maya');
  assert.equal(normalizeUsername('@@alex_creates'), 'alex_creates');
});

test('parseViewsInput handles commas and rejects non-numeric input', () => {
  assert.equal(parseViewsInput('1,250'), 1250);
  assert.equal(parseViewsInput('1101'), 1101);
  assert.equal(Number.isNaN(parseViewsInput('12k')), true);
  assert.equal(Number.isNaN(parseViewsInput('')), true);
});

test('validateApplication rejects 1100 views or fewer with exact message', () => {
  const exactBoundary = validateApplication({
    fullName: 'Priya Nair',
    last30DaysViews: '1100',
    instagramUsername: 'priya.nair',
    email: 'priya.nair@gmail.com',
  });
  assert.equal(exactBoundary.valid, false);
  assert.equal(
    exactBoundary.errors.last30DaysViews,
    'Minimum requirement is more than 1,100 views in the last 30 days to qualify.'
  );

  const belowBoundary = validateApplication({
    fullName: 'Priya Nair',
    last30DaysViews: '850',
    instagramUsername: 'priya.nair',
    email: 'priya.nair@gmail.com',
  });
  assert.equal(belowBoundary.valid, false);
  assert.ok(belowBoundary.errors.last30DaysViews);
});

test('validateApplication accepts 1101 views and valid gmail', () => {
  const result = validateApplication({
    fullName: 'Priya Nair',
    last30DaysViews: '1,101',
    instagramUsername: '@Priya.Creates',
    email: 'Priya.Nair@gmail.com',
  });
  assert.equal(result.valid, true);
  assert.deepEqual(result.data, {
    fullName: 'Priya Nair',
    last30DaysViews: 1101,
    instagramUsername: 'priya.creates',
    email: 'priya.nair@gmail.com',
  });
});

test('validateApplication rejects non-Gmail addresses', () => {
  assert.equal(isValidGmail('user@gmail.com'), true);
  assert.equal(isValidGmail('user@yahoo.com'), false);
  const res = validateApplication({
    fullName: 'Rohan Mehta',
    last30DaysViews: '5000',
    instagramUsername: 'rohan.daily',
    email: 'rohan@outlook.com',
  });
  assert.equal(res.valid, false);
  assert.ok(res.errors.email);
});

test('validateVerification validates username and general email format', () => {
  assert.equal(isValidUsername('maya.studio'), true);
  assert.equal(isValidUsername('.invalid'), false);
  assert.equal(isValidUsername('bad..name'), false);
  assert.equal(isValidEmail('creator@example.com'), true);

  const valid = validateVerification({
    instagramUsername: '@maya.studio',
    email: 'maya@example.com',
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.data, {
    instagramUsername: 'maya.studio',
    email: 'maya@example.com',
  });

  const invalid = validateVerification({
    instagramUsername: 'bad handle!',
    email: 'not-an-email',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.instagramUsername);
  assert.ok(invalid.errors.email);
});

test('validateContactVerification accepts username, email, or phone plus comments', () => {
  assert.equal(isValidPhone('+1 (415) 555-0192'), true);
  assert.equal(isValidPhone('123'), false);
  assert.equal(isValidContactInfo('@maya.studio'), true);
  assert.equal(isValidContactInfo('maya@example.com'), true);
  assert.equal(isValidContactInfo('+91 98765 43210'), true);
  assert.equal(isValidContactInfo('bad@invalid'), false);

  const ok = validateContactVerification({
    contactInfo: '+1 (415) 555-0192',
    comments: 'Lifestyle and travel reels creator.',
  });
  assert.equal(ok.valid, true);
  assert.deepEqual(ok.data, {
    contactInfo: '+1 (415) 555-0192',
    comments: 'Lifestyle and travel reels creator.',
  });

  const empty = validateContactVerification({
    contactInfo: '   ',
    comments: 'Hello',
  });
  assert.equal(empty.valid, false);
  assert.ok(empty.errors.contactInfo);

  const tooLong = validateContactVerification({
    contactInfo: 'maya.studio',
    comments: 'a'.repeat(501),
  });
  assert.equal(tooLong.valid, false);
  assert.ok(tooLong.errors.comments);
});

test('formatContestantId generates sequential #fdb codes starting at #fdb001', () => {
  assert.equal(formatContestantId(1), '#fdb001');
  assert.equal(formatContestantId(2), '#fdb002');
  assert.equal(formatContestantId(12), '#fdb012');
  assert.equal(formatContestantId(105), '#fdb105');
  assert.equal(formatContestantId(0), '#fdb001');
});

test('formatViewsNumber formats thousands cleanly', () => {
  assert.equal(formatViewsNumber(14500), '14,500');
});
