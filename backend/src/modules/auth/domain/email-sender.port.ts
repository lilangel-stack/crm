export const EMAIL_SENDER_PORT = Symbol('EMAIL_SENDER_PORT');

export interface PasswordResetEmailPayload {
  to: string;
  firstName: string;
  resetUrl: string;
  expiresInMinutes: number;
}

export interface EmailSenderPort {
  sendPasswordResetEmail(payload: PasswordResetEmailPayload): Promise<void>;
}
