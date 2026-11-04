export interface OutgoingMail {
  to: string;
  name: string;
  subject: string;
  body: string;
  html: string;
  attachmentPath?: string;
  attachmentFilename?: string;
  threadId?: string;
  inReplyTo?: string;
}

export interface SendResult {
  success: boolean;
  messageId: string;
  threadId: string;
  error?: string;
}

export interface MailSender {
  send(mail: OutgoingMail): Promise<SendResult>;
}

