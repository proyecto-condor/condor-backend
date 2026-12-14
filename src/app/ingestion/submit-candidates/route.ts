import { defineRoute } from '@/infra/http/define-route';
import { createSubmitCandidatesDeps } from './deps';
import { MAX_BODY_BYTES, SubmitCandidatesRequestSchema } from './dto';
import { submitCandidates } from './use-case';

export default defineRoute({
  // Public: the apps have no accounts; the person opted in on the device (ADR 0010).
  auth: 'public',
  schema: SubmitCandidatesRequestSchema,
  maxBodyBytes: MAX_BODY_BYTES,
  deps: ({ db }) => createSubmitCandidatesDeps(db),
  handler: submitCandidates,
});
