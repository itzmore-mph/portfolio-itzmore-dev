import { test, expect } from '@playwright/test';
import { caseSchema } from '../src/lib/case-schema';

const base = {
  title: 'Example',
  order: 1,
  kicker: 'Coaching report',
  subtitle: 'What it looks at',
  question: 'Does it work?',
  teaser: 'Short teaser.',
  tags: ['Event data'],
  category: ['coaching'],
  status: 'Course project',
  draft: false,
  links: [{ label: 'Code', href: 'https://github.com/example/repo', kind: 'code' }],
};
const published = {
  ...base,
  audience: 'Coach',
  contribution: 'Sole author.',
  finding: 'A finding.',
  keyFindings: [{ value: '1 of 2', text: 'first.' }, { value: '2 of 2', text: 'second.' }],
  action: 'An action.',
  baseline: 'A baseline.',
  dataRights: 'Open data.',
  validation: ['Hand-checked sequences.'],
  limits: ['Small sample.'],
  sources: [{ label: 'README', url: 'https://github.com/example/repo/blob/abc1234/README.md', commit: 'abc1234', reviewedOn: '2026-12-22' }],
};

test('accepts a complete published case', () => {
  expect(caseSchema.safeParse(published).success).toBe(true);
});

test('rejects incomplete published case', () => {
  const { limits: _omit, ...incomplete } = published;
  const result = caseSchema.safeParse(incomplete);
  expect(result.success).toBe(false);
  expect(JSON.stringify(result.error?.issues)).toContain('limits');
});

test('accepts a draft without case fields', () => {
  expect(caseSchema.safeParse({ ...base, draft: true }).success).toBe(true);
});

test('rejects an unknown status label', () => {
  expect(caseSchema.safeParse({ ...published, status: 'Production system' }).success).toBe(false);
});

test('rejects a published source that is not pinned to a commit', () => {
  const unpinned = { ...published, sources: [{ label: 'README', url: 'https://github.com/example/repo', reviewedOn: '2026-12-22' }] };
  expect(caseSchema.safeParse(unpinned).success).toBe(false);
});

test('a private source names its commit and has no URL', () => {
  const src = { label: 'README', commit: 'abc1234', private: true, reviewedOn: '2026-12-22' };
  expect(caseSchema.safeParse({ ...published, sources: [src] }).success).toBe(true);
  const { commit: _c, ...noCommit } = src;
  expect(caseSchema.safeParse({ ...published, sources: [noCommit] }).success).toBe(false);
  const withUrl = { ...src, url: 'https://github.com/example/repo/blob/abc1234/README.md' };
  expect(caseSchema.safeParse({ ...published, sources: [withUrl] }).success).toBe(false);
  const { private: _p, ...publicNoUrl } = src;
  expect(caseSchema.safeParse({ ...published, sources: [publicNoUrl] }).success).toBe(false);
});

test('defaults the action label to the coach', () => {
  const result = caseSchema.safeParse(published);
  expect(result.success && result.data.actionLabel).toBe('For the coach');
});

test('limits tags to three and key findings to two or three', () => {
  expect(caseSchema.safeParse({ ...published, tags: ['a', 'b', 'c', 'd'] }).success).toBe(false);
  expect(caseSchema.safeParse({ ...published, keyFindings: [published.keyFindings[0]] }).success).toBe(false);
});
