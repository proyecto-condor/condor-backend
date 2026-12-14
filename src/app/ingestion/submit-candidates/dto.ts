import { z } from 'zod';
import { CANDIDATE_SOURCES } from '@/domain/entities/candidate';
import { parseCandidateDomain } from './candidate-domain';
import { isWholeHour } from './candidate-hour';
import { parseCandidateUrl } from './candidate-url';

export const MAX_ITEMS_PER_REQUEST = 50;
/** 50 items at the longest domain and URL, with room for JSON that escapes every `/`. */
export const MAX_BODY_BYTES = 256 * 1024;

const item = z
  .strictObject({
    domain: z.string().max(253),
    url: z.string().max(2048).nullish(),
    hour: z.iso.datetime({ offset: true }),
  })
  .transform((value, context) => {
    const domain = parseCandidateDomain(value.domain);
    if (domain === null) {
      context.addIssue({ code: 'custom', path: ['domain'], message: 'not a public domain' });
      return z.NEVER;
    }

    const url = value.url == null ? null : parseCandidateUrl(value.url, domain);
    if (value.url != null && url === null) {
      context.addIssue({ code: 'custom', path: ['url'], message: 'not an http(s) URL on domain' });
      return z.NEVER;
    }

    const hour = new Date(value.hour);
    if (!isWholeHour(hour)) {
      context.addIssue({ code: 'custom', path: ['hour'], message: 'not truncated to the hour' });
      return z.NEVER;
    }

    return { domain, url, hour };
  });

export const SubmitCandidatesRequestSchema = z
  .strictObject({
    source: z.enum(CANDIDATE_SOURCES),
    items: z.array(item).min(1).max(MAX_ITEMS_PER_REQUEST),
  })
  .superRefine((request, context) => {
    if (request.source === 'sms') return;
    request.items.forEach((candidate, index) => {
      if (candidate.url !== null) {
        context.addIssue({
          code: 'custom',
          path: ['items', index, 'url'],
          message: 'only sms candidates carry a URL',
        });
      }
    });
  });

export type SubmitCandidatesRequest = z.output<typeof SubmitCandidatesRequestSchema>;
