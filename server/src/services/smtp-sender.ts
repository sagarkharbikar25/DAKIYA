import nodemailer, { Transporter, SendMailOptions } from 'nodemailer';
import { MailSender, OutgoingMail, SendResult } from './sender.interface';

export class SmtpSender implements MailSender {
  private transporter: Transporter;
  private user: string;

  constructor(user: string, pass: string) {
    this.user = user;
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user,
        pass,
      },
      connectionTimeout: 8000,
      greetingTimeout: 8000,
      socketTimeout: 12000,
    });
  }

  async send(mail: OutgoingMail): Promise<SendResult> {
    try {
      const attachments = [];
      if (mail.attachmentPath) {
        attachments.push({
          filename: mail.attachmentFilename || 'Resume.pdf',
          path: mail.attachmentPath,
          contentType: 'application/pdf',
        });
      }

      const mailOptions: SendMailOptions = {
        from: `"${mail.name || 'Sagar Kharbikar'}" <${this.user}>`,
        to: mail.to,
        subject: mail.subject,
        text: mail.body,
        html: mail.html,
        attachments,
      };

      if (mail.inReplyTo) {
        mailOptions.inReplyTo = mail.inReplyTo;
        mailOptions.references = mail.inReplyTo;
      }

      const info = await this.transporter.sendMail(mailOptions);

      return {
        success: true,
        messageId: info.messageId,
        threadId: mail.threadId || info.messageId,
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
