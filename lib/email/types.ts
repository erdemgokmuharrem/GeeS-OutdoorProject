// lib/email/types.ts
// EmailProvider adapter arayüzü.

export interface EmailAddress {
  email: string;
  name?: string;
}

export interface SendEmailOptions {
  to: EmailAddress | EmailAddress[];
  subject: string;
  html: string;
  text?: string;
  from?: EmailAddress;
  replyTo?: EmailAddress;
  tags?: Record<string, string>;
  correlationId?: string;
}

export interface SendEmailResult {
  messageId: string;
  provider: string;
}

export interface EmailProvider {
  send(options: SendEmailOptions): Promise<SendEmailResult>;
  isAvailable(): boolean;
}
