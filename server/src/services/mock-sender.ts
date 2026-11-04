import crypto from 'crypto';
import { MailSender, OutgoingMail, SendResult } from './sender.interface';

export class MockSender implements MailSender {
  async send(mail: OutgoingMail): Promise<SendResult> {
    const randomId = crypto.randomBytes(8).toString('hex');
    const messageId = `mock_msg_${randomId}`;
    const threadId = mail.threadId || `mock_thread_${randomId}`;

    console.log(`[MOCK SENDER] Dispatched email to "${mail.name}" <${mail.to}>`);
    console.log(`              Subject: "${mail.subject}"`);
    if (mail.attachmentFilename) {
      console.log(`              Attachment: ${mail.attachmentFilename}`);
    }

    return {
      success: true,
      messageId,
      threadId,
    };
  }
}

