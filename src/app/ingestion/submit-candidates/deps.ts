import { createBrandStore } from '@/infra/db/stores/brand-store';
import { createCandidateStore } from '@/infra/db/stores/candidate-store';
import type { Queryable } from '@/infra/db/types';
import type { SubmitCandidatesDeps } from './use-case';

export function createSubmitCandidatesDeps(db: Queryable): SubmitCandidatesDeps {
  return {
    brands: createBrandStore(db),
    candidates: createCandidateStore(db),
    now: () => new Date(),
  };
}
