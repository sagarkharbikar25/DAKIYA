# Plan 4.1 Summary: Queue Worker & Safe Pacing Loop

## Objective Accomplished
Built Dakiya's central sending engine:
1. **MailSender Interface**: Clean abstraction with `MockSender` provider for offline testing and safe pacing validation.
2. **Timing & Window Guard**: IST timezone calculation (`Asia/Kolkata`), window hours check (default 19:00 - 23:00), and daily sending cap enforcement.
3. **Queue Worker Loop**: 1-second interval loop executing against SQLite WAL queue, picking up pending recipients, dispatching via `currentSender`, recording message and thread IDs, logging attempt/sent events, and taking scheduled breaks.
4. **State Persistence**: Inter-mail delays and batch breaks stored directly in `queue_state.next_send_at` across restarts.

## Verification
- Verified queue worker picking up pending recipients, updating recipient to `'sent'` with mock message and thread IDs.
- Verified campaign status cleanly transitioning to `'completed'`.
- Verified events logged in `send_events` table.

## Files Created/Updated
- `server/src/services/sender.interface.ts`
- `server/src/services/mock-sender.ts`
- `server/src/queue/window.ts`
- `server/src/queue/worker.ts`
- `server/src/index.ts`

