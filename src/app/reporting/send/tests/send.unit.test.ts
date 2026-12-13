import { describe, expect, it } from 'vitest';
import type { DestinationKind, Report } from '@/domain/entities/report';
import type { Threat } from '@/domain/entities/threat';
import { DEFAULT_DAILY_LIMITS, MAX_SEND_ATTEMPTS } from '@/domain/reporting/policy';
import { createGoogleSafeBrowsingFake } from '@/infra/providers/google-safe-browsing/fake';
import { createSmtpFake } from '@/infra/providers/smtp/fake';
import { sendReports, type SendReportsDeps } from '../use-case';

const now = new Date('2026-12-09T12:00:00.000Z');

const threat: Threat = {
  id: 'thr_1',
  indicator: 'https://pago-emcali.com.co/login',
  domain: 'pago-emcali.com.co',
  type: 'phishing',
  brandSlug: 'emcali',
  country: 'CO',
  status: 'confirmed',
  confirmedByHuman: true,
  firstSeen: new Date('2026-11-22T00:00:00.000Z'),
  confirmedAt: new Date('2026-11-23T00:00:00.000Z'),
  downAt: null,
  createdAt: new Date('2026-11-22T00:00:00.000Z'),
  updatedAt: new Date('2026-11-23T00:00:00.000Z'),
  deletedAt: null,
};

function report(
  id: string,
  destinationKind: DestinationKind,
  overrides: Partial<Report> = {},
): Report {
  return {
    id,
    threatId: 'thr_1',
    destinationKind,
    destination: destinationKind === 'brand' ? 'seg@emcali.example' : null,
    status: 'queued',
    attempts: 0,
    lastError: null,
    sentAt: null,
    createdAt: now,
    updatedAt: now,
    deletedAt: null,
    ...overrides,
  };
}

function setup(queued: Report[], sentToday: Record<string, number> = {}) {
  const sent: string[] = [];
  const failed: string[] = [];
  const requeued: string[] = [];
  const released: string[] = [];
  const smtp = createSmtpFake();
  const google = createGoogleSafeBrowsingFake();

  const deps: SendReportsDeps = {
    reports: {
      enqueue: async () => 0,
      claimNext: async () => queued.shift() ?? null,
      release: async (id) => {
        released.push(id);
      },
      markSent: async (id) => {
        sent.push(id);
      },
      markFailed: async (id) => {
        failed.push(id);
      },
      requeue: async (id) => {
        requeued.push(id);
      },
      markResolvedByThreat: async () => {},
      countSentToday: async (kind) => sentToday[kind] ?? 0,
    },
    threats: { getById: async (id) => (id === 'thr_1' ? threat : null) },
    reporters: [smtp, google],
    limits: DEFAULT_DAILY_LIMITS,
    batchSize: 10,
    now: () => now,
  };

  return { deps, sent, failed, requeued, released, smtp, google };
}

describe('sendReports', () => {
  it('sends each queued report through the reporter for its destination', async () => {
    const { deps, sent, smtp, google } = setup([
      report('rpt_1', 'brand'),
      report('rpt_2', 'google-safe-browsing'),
    ]);

    const result = await sendReports(deps);

    expect(result).toEqual({ sent: 2, failed: 0, deferred: 0, retried: 0 });
    expect(sent).toEqual(['rpt_1', 'rpt_2']);
    expect(smtp.sent).toHaveLength(1);
    expect(google.reported).toHaveLength(1);
  });

  it('defers a report when the daily limit for its destination is reached', async () => {
    const { deps, sent, released, google } = setup(
      [report('rpt_1', 'google-safe-browsing')],
      { 'google-safe-browsing': DEFAULT_DAILY_LIMITS['google-safe-browsing'] },
    );

    const result = await sendReports(deps);

    expect(result).toEqual({ sent: 0, failed: 0, deferred: 1, retried: 0 });
    expect(sent).toEqual([]);
    expect(google.reported).toHaveLength(0);
    expect(released).toEqual(['rpt_1']);
  });

  it('releases a deferred report only after the run, so the run does not claim it again', async () => {
    const queued = [report('rpt_1', 'google-safe-browsing')];
    const { deps, released } = setup(queued, {
      'google-safe-browsing': DEFAULT_DAILY_LIMITS['google-safe-browsing'],
    });
    deps.reports.release = async (id) => {
      released.push(id);
      queued.push(report(id, 'google-safe-browsing'));
    };

    const result = await sendReports(deps);

    expect(result.deferred).toBe(1);
    expect(released).toEqual(['rpt_1']);
  });

  it('stops at the batch size', async () => {
    const { deps, sent } = setup([report('rpt_1', 'brand'), report('rpt_2', 'brand')]);
    deps.batchSize = 1;

    await sendReports(deps);

    expect(sent).toEqual(['rpt_1']);
  });

  it('fails when no reporter supports the destination', async () => {
    const { deps, failed } = setup([report('rpt_1', 'registrar')]);
    deps.reporters = [createGoogleSafeBrowsingFake()];

    const result = await sendReports(deps);

    expect(result.failed).toBe(1);
    expect(failed).toEqual(['rpt_1']);
  });

  it('fails when the threat no longer exists', async () => {
    const { deps, failed } = setup([report('rpt_1', 'brand', { threatId: 'thr_missing' })]);

    const result = await sendReports(deps);

    expect(result.failed).toBe(1);
    expect(failed).toEqual(['rpt_1']);
  });

  it('refuses to send a threat a human did not confirm (RE-3)', async () => {
    const { deps, sent, failed } = setup([report('rpt_1', 'brand')]);
    deps.threats.getById = async () => ({ ...threat, confirmedByHuman: false });

    const result = await sendReports(deps);

    expect(result).toEqual({ sent: 0, failed: 1, deferred: 0, retried: 0 });
    expect(sent).toEqual([]);
    expect(failed).toEqual(['rpt_1']);
  });

  it('sends up to the daily limit, counting what was already sent once', async () => {
    const { deps, sent } = setup(
      [
        report('rpt_1', 'google-safe-browsing'),
        report('rpt_2', 'google-safe-browsing'),
        report('rpt_3', 'google-safe-browsing'),
        report('rpt_4', 'google-safe-browsing'),
      ],
      { 'google-safe-browsing': 1 },
    );
    deps.limits = { ...DEFAULT_DAILY_LIMITS, 'google-safe-browsing': 3 };
    let alreadySent = 1;
    deps.reports.countSentToday = async () => alreadySent;
    deps.reports.markSent = async (id) => {
      sent.push(id);
      alreadySent += 1;
    };

    const result = await sendReports(deps);

    expect(result).toEqual({ sent: 2, failed: 0, deferred: 2, retried: 0 });
    expect(sent).toEqual(['rpt_1', 'rpt_2']);
  });

  it('requeues a report whose provider failed so a later run retries it', async () => {
    const { deps, requeued, failed } = setup([report('rpt_1', 'brand')]);
    deps.reporters = [createSmtpFake({ fail: true })];

    const result = await sendReports(deps);

    expect(result).toEqual({ sent: 0, failed: 0, deferred: 0, retried: 1 });
    expect(requeued).toEqual(['rpt_1']);
    expect(failed).toEqual([]);
  });

  it('gives up after the last allowed attempt', async () => {
    const { deps, requeued, failed } = setup([
      report('rpt_1', 'brand', { attempts: MAX_SEND_ATTEMPTS - 1 }),
    ]);
    deps.reporters = [createSmtpFake({ fail: true })];

    const result = await sendReports(deps);

    expect(result).toEqual({ sent: 0, failed: 1, deferred: 0, retried: 0 });
    expect(requeued).toEqual([]);
    expect(failed).toEqual(['rpt_1']);
  });
});
