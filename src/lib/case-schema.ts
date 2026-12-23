import { z } from 'astro/zod';

/**
 * Status labels separate research, prototypes, course work and competition entries.
 * There is deliberately no label for production or club use: none is verified.
 */
export const statuses = [
  'Course project',
  'Competition entry',
  'Academic research',
  'Research prototype',
  'Ongoing research',
  'Workflow template',
] as const;

export const categories = ['video', 'tracking', 'coaching', 'recruitment'] as const;

const link = z.object({
  label: z.string().min(1),
  href: z.url(),
  kind: z.enum(['case', 'report', 'code', 'video', 'demo', 'site']),
});

const source = z.object({
  label: z.string().min(1),
  /** Link to the reviewed revision. Left out only for a private repository (`private: true`). */
  url: z.url().optional(),
  commit: z.string().regex(/^[0-9a-f]{7,40}$/).optional(),
  private: z.boolean().optional(),
  reviewedOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

/** Fields every published case must state (BUILD-BRIEF: question, audience, contribution, status,
 *  finding and key numbers, action, baseline, data rights, validation, limits, links). Drafts may omit them. */
export const publishedFields = [
  'audience',
  'contribution',
  'finding',
  'keyFindings',
  'action',
  'baseline',
  'dataRights',
  'validation',
  'limits',
  'sources',
] as const;

export const caseSchema = z
  .object({
    title: z.string().min(1),
    order: z.number().int().min(1),
    kicker: z.string().min(1),
    /** One line under the title: what the project looks at. */
    subtitle: z.string().min(1),
    /** Research question, stated on the case page. */
    question: z.string().min(1),
    /** Two or three sentences for cards, the project index and the page description. */
    teaser: z.string().min(1),
    /** At most three methods or data types. */
    tags: z.array(z.string().min(1)).min(1).max(3),
    /** Two or three numbers a reader should take away, each with its meaning. */
    keyFindings: z.array(z.object({ value: z.string().min(1), text: z.string().min(1) })).min(2).max(3).optional(),
    /** Slugs of related cases. */
    related: z.array(z.string().min(1)).min(1).max(2).optional(),
    category: z.array(z.enum(categories)).min(1),
    status: z.enum(statuses),
    draft: z.boolean(),
    /** Team entries are written with "we" (e.g. the AWS entry). Personal work keeps "I". */
    teamEntry: z.boolean().default(false),
    /** Short result line for competition entries, e.g. "Submitted entry, result pending". Never a placement unless published. */
    result: z.string().min(1).optional(),
    links: z.array(link).min(1),
    audience: z.string().min(1).optional(),
    contribution: z.string().min(1).optional(),
    finding: z.string().min(1).optional(),
    action: z.string().min(1).optional(),
    /** Who the action is addressed to on the case page, e.g. "For the coach". */
    actionLabel: z.string().startsWith('For ').default('For the coach'),
    baseline: z.string().min(1).optional(),
    dataRights: z.string().min(1).optional(),
    validation: z.array(z.string().min(1)).min(1).optional(),
    limits: z.array(z.string().min(1)).min(1).optional(),
    sources: z.array(source).min(1).optional(),
  })
  .superRefine((entry, ctx) => {
    if (entry.draft) return;
    for (const field of publishedFields) {
      if (entry[field] === undefined) {
        ctx.addIssue({ code: 'custom', path: [field], message: `Published case needs "${field}".` });
      }
    }
    // Every source of a published case is pinned to the reviewed revision. A private repository
    // cannot be linked, so its source names the commit without a URL instead.
    entry.sources?.forEach((s, i) => {
      if (!s.commit) {
        ctx.addIssue({ code: 'custom', path: ['sources', i, 'commit'], message: 'Published sources must name a pinned commit.' });
      } else if (s.private ? s.url !== undefined : !s.url?.includes(s.commit)) {
        ctx.addIssue({ code: 'custom', path: ['sources', i, 'url'], message: s.private ? 'A private source has no URL.' : 'Published sources must link to a pinned commit.' });
      }
    });
  });

export type CaseEntry = z.infer<typeof caseSchema>;
