import submitCandidates from '@/app/ingestion/submit-candidates/route';
import { type MountedRoute, mountRoute } from '@/infra/http/mount-route';

/**
 * Every `src/app/<context>/<case>/route.ts`, at `/<context>/<case>`. Listed by hand so the build
 * can bundle them; `routes.unit.test.ts` fails when this list and the folders disagree.
 */
export const routes: Record<string, MountedRoute> = {
  '/ingestion/submit-candidates': mountRoute(submitCandidates),
};
