---
phase: 5
plan: 1
wave: 1
gap_closure: false
---

# Plan 5.1: Google OAuth2, AES-256-GCM Vault & GmailSender

## Objective
Implement secure Google OAuth2 authentication flow with AES-256-GCM token encryption, MIME email generation with PDF attachments, and the GmailSender service with seamless fallback to MockSender when credentials are not yet configured.

## Context
- .gsd/SPEC.md
- PHASE_WISE_PLAN.md
- plan/plan.md (Section 7 Authentication & Google Integration, Section 10.3 Pacing & Sending)

## Tasks

<task type="auto">
  <name>Install nodemailer and types for MIME construction</name>
  <files>
    server/package.json
  </files>
  <action>
    Install `nodemailer` and `@types/nodemailer` in `server` workspace to safely compile RFC 2822 MIME messages with PDF attachments and UTF-8 headers.
  </action>
  <verify>
    npm list --workspace=@dakiya/server nodemailer
  </verify>
  <done>
    `nodemailer` is installed in server workspace.
  </done>
</task>

<task type="auto">
  <name>Implement AES-256-GCM encryption vault for refresh tokens</name>
  <files>
    server/src/services/crypto.service.ts
  </files>
  <action>
    1. Create `server/src/services/crypto.service.ts`:
       - Store or generate machine-local 32-byte secret key in `data/.secret`.
       - Encrypt: `encryptToken(plainText: string): Buffer` using native `node:crypto` AES-256-GCM (12-byte IV + auth tag + ciphertext).
       - Decrypt: `decryptToken(encrypted: Buffer): string` verifying auth tag.
  </action>
  <verify>
    node -e "const { encryptToken, decryptToken } = require('./server/dist/services/crypto.service'); const t = 'test-token-123'; const enc = encryptToken(t); if (decryptToken(enc) !== t) throw new Error('Mismatch'); console.log('Crypto verified');"
  </verify>
  <done>
    Tokens can be securely encrypted and decrypted with authenticated AES-256-GCM.
  </done>
</task>

<task type="auto">
  <name>Implement Gmail Service & Mail Builder</name>
  <files>
    server/src/services/mail-builder.ts
    server/src/services/gmail.service.ts
    server/src/queue/sender.ts
  </files>
  <action>
    1. Create `server/src/services/mail-builder.ts`:
       - Use nodemailer `MailComposer` to build RFC 2822 message buffer.
       - Include `from`, `to`, `subject`, `text`, optional `inReplyTo`, optional `references`.
       - If resume attached, read PDF buffer and attach with `send_as_name`.
       - Export `buildMimeMessage(...)` returning base64url string.
    2. Create `server/src/services/gmail.service.ts`:
       - `getGoogleAuthUrl(clientId, redirectUri)`: Returns Google consent URL with `gmail.send` scope.
       - `exchangeCodeForTokens(code, clientId, clientSecret, redirectUri)`: Exchanges code for refresh and access tokens.
       - `refreshAccessToken(refreshToken, clientId, clientSecret)`: Refreshes access token.
       - `getGmailProfile(accessToken)`: Gets user's email address.
       - `sendGmailMessage(accessToken, rawBase64Url, threadId?)`: Calls `POST /gmail/v1/users/me/messages/send`.
    3. Update `server/src/queue/sender.ts`:
       - Create `GmailSender` implementing `MailSender`.
       - Update `getMailSender()` factory: If `gmail_account` is connected, use `GmailSender`; otherwise fallback to `MockSender` (logging mock status to console).
  </action>
  <verify>
    npm run build --workspace=@dakiya/server
  </verify>
  <done>
    GmailSender and MIME builder handle RFC 2822 compilation, token refresh, and REST dispatch.
  </done>
</task>

<task type="auto">
  <name>Implement Auth routes and Settings UI for Google Connection</name>
  <files>
    server/src/routes/auth.ts
    server/src/index.ts
    client/src/pages/Settings.tsx
  </files>
  <action>
    1. Create `server/src/routes/auth.ts`:
       - `GET /api/auth/google/status`: Returns whether Gmail is connected, email address, connected_at, status ('ok'|'needs_reconnect'), and whether client credentials are saved.
       - `POST /api/auth/google/credentials`: Saves `google_client_id` and `google_client_secret` in `settings` table.
       - `GET /api/auth/google/url`: Returns OAuth consent URL.
       - `GET /api/auth/google/callback`: Receives code, exchanges for tokens, stores encrypted refresh token in `gmail_account`, redirects user back to `/settings?connected=true`.
       - `POST /api/auth/google/disconnect`: Removes credentials and disconnects account.
    2. Register `authRouter` in `server/src/index.ts`.
    3. Update `client/src/pages/Settings.tsx`:
       - Display Gmail Connection Card:
         - If not connected: Client ID & Secret configuration input form, and "Connect with Google" button.
         - If connected: Green checkmark badge, email address, connection timestamp, and "Disconnect" button.
         - Clear status note indicating Mock Mode is active if Google account is not connected yet.
  </action>
  <verify>
    npm run build --workspace=@dakiya/client
  </verify>
  <done>
    User can configure OAuth credentials, connect Gmail, or use Mock Mode seamlessly.
  </done>
</task>

## Must-Haves
- [ ] AES-256-GCM authenticated encryption for refresh tokens using `node:crypto`.
- [ ] RFC 2822 MIME builder with PDF attachment and base64url encoding.
- [ ] Pluggable `MailSender` seamlessly defaults to `MockSender` when Gmail is not connected.
- [ ] Settings UI displays Gmail connection status and OAuth setup fields.

