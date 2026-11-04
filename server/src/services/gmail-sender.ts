import { MailSender, OutgoingMail, SendResult } from './sender.interface';
import { getValidAccessToken, sendGmailMessage } from './gmail.service';
import { buildGmailRawMessage } from './mail-builder';

export class GmailSender implements MailSender {
  async send(mail: OutgoingMail): Promise<SendResult> {
    try {
      const { accessToken, fromEmail } = await getValidAccessToken();

      const rawBase64Url = await buildGmailRawMessage({
        fromEmail,
        toEmail: mail.to,
        toName: mail.name,
        subject: mail.subject,
        bodyText: mail.body,
        resumePath: mail.attachmentPath,
        resumeSendAsName: mail.attachmentFilename,
        inReplyTo: mail.inReplyTo,
        references: mail.inReplyTo,
      });

      const res = await sendGmailMessage(accessToken, rawBase64Url, mail.threadId);

      return {
        success: true,
        messageId: res.id,
        threadId: res.threadId,
      };
    } catch (err: any) {
      return {
        success: false,
        messageId: '',
        threadId: '',
        error: err.message,
      };
    }
  }
}

