export interface VerificationMessage {
  target: string;
  brandName: string;
  verifyToken: string;
  unsubscribeToken: string;
  signingSecret: string;
}
