import { describe, expect, it } from 'vitest';
import type { CandidateSubmission } from '@/domain/entities/candidate';
import type { SubmitCandidatesRequest } from '../dto';
import {
  MAX_NEW_CANDIDATES_PER_HOUR,
  submitCandidates,
  type SubmitCandidatesDeps,
} from '../use-case';

const now = new Date('2026-12-13T14:25:00.000Z');
const hour = new Date('2026-12-13T14:00:00.000Z');

function setup(options: { createdLastHour?: number } = {}) {
  const recorded: CandidateSubmission[] = [];
  const counted: Date[] = [];
  const deps: SubmitCandidatesDeps = {
    brands: {
      officialDomains: async () => [{ brandSlug: 'bancolombia', domain: 'bancolombia.com.co' }],
    },
    candidates: {
      countCreatedSince: async (since) => {
        counted.push(since);
        return options.createdLastHour ?? 0;
      },
      record: async (submissions) => void recorded.push(...submissions),
    },
    now: () => now,
  };
  return { deps, recorded, counted };
}

function request(
  items: { domain: string; url?: string | null; hour?: Date }[],
  source: SubmitCandidatesRequest['source'] = 'sms'
): SubmitCandidatesRequest {
  return {
    source,
    items: items.map((item) => ({
      domain: item.domain,
      url: item.url ?? null,
      hour: item.hour ?? hour,
    })),
  };
}

describe('submitCandidates', () => {
  it('records each candidate with its source and answers how many were accepted', async () => {
    const { deps, recorded } = setup();
    const result = await submitCandidates(
      request([{ domain: 'pagos-banco.test', url: 'https://pagos-banco.test/pago' }]),
      deps
    );

    expect(result).toEqual({ accepted: 1 });
    expect(recorded).toEqual([
      {
        domain: 'pagos-banco.test',
        url: 'https://pagos-banco.test/pago',
        source: 'sms',
        firstSeenHour: hour,
        lastSeenHour: hour,
      },
    ]);
  });

  it('merges repeated items of one request into one submission spanning their hours', async () => {
    const { deps, recorded } = setup();
    const earlier = new Date('2026-12-13T09:00:00.000Z');
    await submitCandidates(
      request(
        [
          { domain: 'raro.example', hour },
          { domain: 'raro.example', hour: earlier },
          { domain: 'otro.example' },
        ],
        'browsing'
      ),
      deps
    );

    expect(recorded).toEqual([
      {
        domain: 'raro.example',
        url: null,
        source: 'browsing',
        firstSeenHour: earlier,
        lastSeenHour: hour,
      },
      {
        domain: 'otro.example',
        url: null,
        source: 'browsing',
        firstSeenHour: hour,
        lastSeenHour: hour,
      },
    ]);
  });

  it('keeps the same domain with and without a URL apart', async () => {
    const { deps, recorded } = setup();
    await submitCandidates(
      request([{ domain: 'a.example' }, { domain: 'a.example', url: 'https://a.example/x' }]),
      deps
    );
    expect(recorded.map((item) => item.url)).toEqual([null, 'https://a.example/x']);
  });

  it.each([
    ['an official domain', { domain: 'bancolombia.com.co' }],
    ['a subdomain of an official domain', { domain: 'sucursal.bancolombia.com.co' }],
    ['a URL on an official host', { domain: 'com.co', url: 'https://www.bancolombia.com.co/' }],
  ])('counts but never stores %s', async (_name, item) => {
    const { deps, recorded, counted } = setup();
    await expect(submitCandidates(request([item]), deps)).resolves.toEqual({ accepted: 1 });
    expect(recorded).toEqual([]);
    expect(counted).toEqual([]);
  });

  it('stores the rest of a request that has an official domain', async () => {
    const { deps, recorded } = setup();
    const result = await submitCandidates(
      request([{ domain: 'bancolombia.com.co' }, { domain: 'bancolombia-pagos.example' }]),
      deps
    );
    expect(result).toEqual({ accepted: 2 });
    expect(recorded.map((item) => item.domain)).toEqual(['bancolombia-pagos.example']);
  });

  it.each([
    ['in the future', new Date('2026-12-13T15:00:00.000Z')],
    ['older than 7 days', new Date('2026-12-06T13:00:00.000Z')],
  ])('rejects the whole request when an hour is %s', async (_name, badHour) => {
    const { deps, recorded } = setup();
    await expect(
      submitCandidates(
        request([{ domain: 'a.example' }, { domain: 'b.example', hour: badHour }]),
        deps
      )
    ).rejects.toMatchObject({ kind: 'invalid' });
    expect(recorded).toEqual([]);
  });

  it.each([
    ['the current hour', hour],
    ['exactly 7 days before the current hour', new Date('2026-12-06T14:00:00.000Z')],
  ])('accepts %s', async (_name, okHour) => {
    const { deps, recorded } = setup();
    await submitCandidates(request([{ domain: 'a.example', hour: okHour }]), deps);
    expect(recorded).toHaveLength(1);
  });

  it('accepts the next hour within the clock skew allowance', async () => {
    const { deps, recorded } = setup();
    deps.now = () => new Date('2026-12-13T14:55:00.000Z');
    await submitCandidates(
      request([{ domain: 'a.example', hour: new Date('2026-12-13T15:00:00.000Z') }]),
      deps
    );
    expect(recorded).toHaveLength(1);
  });

  it('refuses new candidates once the hourly global bound is reached', async () => {
    const { deps, recorded, counted } = setup({ createdLastHour: MAX_NEW_CANDIDATES_PER_HOUR });
    await expect(submitCandidates(request([{ domain: 'a.example' }]), deps)).rejects.toMatchObject({
      kind: 'tooManyRequests',
    });
    expect(counted).toEqual([new Date('2026-12-13T13:25:00.000Z')]);
    expect(recorded).toEqual([]);
  });
});
