import nodemailer from 'nodemailer';
import fs from 'node:fs';
import path from 'node:path';

export interface BuildMailOptions {
  fromEmail: string;
  fromName?: string;
  toEmail: string;
  toName?: string;
  subject: string;
  bodyText: string;
  resumePath?: string;
  resumeSendAsName?: string;
  inReplyTo?: string;
  references?: string;
}

const transport = nodemailer.createTransport({
  streamTransport: true,
  buffer: true,
});

/**
 * Builds an RFC 2822 MIME message and returns it as a base64url string ready for Gmail API.
 */
export async function buildGmailRawMessage(opts: BuildMailOptions): Promise<string> {
  const from = opts.fromName ? `"${opts.fromName}" <${opts.fromEmail}>` : opts.fromEmail;
  const to = opts.toName ? `"${opts.toName}" <${opts.toEmail}>` : opts.toEmail;

  const mailOptions: any = {
    from,
    to,
    subject: opts.subject,
    text: opts.bodyText,
  };

  if (opts.inReplyTo) {
    mailOptions.inReplyTo = opts.inReplyTo;
  }
  if (opts.references) {
    mailOptions.references = opts.references;
  }

  if (opts.resumePath && fs.existsSync(opts.resumePath)) {
    const fileBuffer = fs.readFileSync(opts.resumePath);
    const filename = opts.resumeSendAsName || path.basename(opts.resumePath);
    mailOptions.attachments = [
      {
        filename,
        content: fileBuffer,
        contentType: 'application/pdf',
      },
    ];
  }

  const info: any = await transport.sendMail(mailOptions);
  const rawBuffer: Buffer = info.message;

  return rawBuffer.toString('base64url');
}

