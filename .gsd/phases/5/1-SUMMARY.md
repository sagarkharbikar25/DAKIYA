# Plan 5.1 Summary: Google OAuth2, AES-256-GCM Vault & GmailSender

## What was built
1. **AES-256-GCM Vault (`server/src/services/crypto.service.ts`)**:
   - Implemented machine-local 32-byte master key stored at `data/.secret`.
   - Native `node:crypto` AES-256-GCM authenticated encryption storing 12-byte IV + 16-byte Auth Tag + Ciphertext.
   - Tested and verified round-trip decryption without extra third-party crypto packages.
2. **RFC 2822 MIME Mail Builder (`server/src/services/mail-builder.ts`)**:
   - Built with lightweight `nodemailer` stream transport.
   - Compiles multipart MIME email with UTF-8 headers, body text, and PDF attachments renamed according to `send_as_name`.
   - Supports threading headers `In-Reply-To` and `References`.
   - Exports raw message as base64url string for Gmail REST API.
3. **Gmail REST API & OAuth Service (`server/src/services/gmail.service.ts`)**:
   - Native Node.js `fetch` implementation of Google OAuth 2.0 (`/token`, `/profile`, `/messages/send`).
   - Token refresh cache with automatic re-authorization detection (`needs_reconnect`).
4. **GmailSender & Pluggable MailSender (`server/src/services/gmail-sender.ts`, `server/src/queue/worker.ts`)**:
   - Dynamically checks if `gmail_account` is connected. If connected, sends via `GmailSender`; otherwise falls back seamlessly to `MockSender`.
5. **Auth Router & Settings UI (`server/src/routes/auth.ts`, `client/src/pages/Settings.tsx`)**:
   - UI card for Google OAuth: Input Client ID & Secret, save credentials, initiate Google login, view connected account status, or disconnect.
   - Clear banner stating when Mock Mode is active for development/testing before user enters credentials.

## Verification
- Verified round-trip authenticated encryption/decryption.
- Verified MIME message generation with stream transport.
- Verified TypeScript builds for both `@dakiya/server` and `@dakiya/client`.

