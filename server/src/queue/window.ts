import { DatabaseSync } from 'node:sqlite';

export interface IstTime {
  dateStr: string; // YYYY-MM-DD
  timeStr: string; // HH:MM
  hours: number;
  minutes: number;
}

export function getIstTime(date = new Date()): IstTime {
  // Convert to Asia/Kolkata (UTC + 5:30)
  const istOffset = 5.5 * 60 * 60 * 1000;
  const istDate = new Date(date.getTime() + istOffset);

  const year = istDate.getUTCFullYear();
  const month = String(istDate.getUTCMonth() + 1).padStart(2, '0');
  const day = String(istDate.getUTCDate()).padStart(2, '0');
  const hours = istDate.getUTCHours();
  const minutes = istDate.getUTCMinutes();

  return {
    dateStr: `${year}-${month}-${day}`,
    timeStr: `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`,
    hours,
    minutes,
  };
}

export function isInsideWindow(windowStart = '19:00', windowEnd = '23:00', date = new Date()): boolean {
  const ist = getIstTime(date);
  const currentMinutes = ist.hours * 60 + ist.minutes;

  const [startH, startM] = windowStart.split(':').map(Number);
  const [endH, endM] = windowEnd.split(':').map(Number);

  const startMinutes = (startH || 0) * 60 + (startM || 0);
  const endMinutes = (endH || 0) * 60 + (endM || 0);

  if (startMinutes <= endMinutes) {
    return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
  } else {
    // Crosses midnight (e.g. 22:00 to 02:00)
    return currentMinutes >= startMinutes || currentMinutes <= endMinutes;
  }
}

export function getTodaySentCount(db: DatabaseSync): number {
  const ist = getIstTime();
  // Count sent recipients matching today's IST date
  const rows = db
    .prepare(`
      SELECT COUNT(*) as count
      FROM recipients
      WHERE status = 'sent'
        AND sent_at IS NOT NULL
        AND date(sent_at, '+330 minutes') = ?
    `)
    .get(ist.dateStr) as { count: number };

  return rows.count;
}

export function isDailyCapReached(db: DatabaseSync, dailyCap: number): boolean {
  const sentToday = getTodaySentCount(db);
  return sentToday >= dailyCap;
}

