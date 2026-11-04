import { Router, Request, Response } from 'express';
import { getDb } from '../db/connection';
import { getTodaySentCount } from '../queue/window';

export const dashboardRouter = Router();

dashboardRouter.get('/', (_req: Request, res: Response) => {
  try {
    const db = getDb();

    // 1. All-time summary counts
    const counts = db
      .prepare(`
        SELECT
          SUM(CASE WHEN status = 'sent' THEN 1 ELSE 0 END) as total_sent,
          SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) as total_failed,
          SUM(CASE WHEN replied = 1 THEN 1 ELSE 0 END) as total_replied
        FROM recipients
      `)
      .get() as any;

    const totalSent = counts?.total_sent || 0;
    const totalFailed = counts?.total_failed || 0;
    const totalReplied = counts?.total_replied || 0;

    // 2. Today's sent vs Daily cap
    const todaySent = getTodaySentCount(db);
    const capRow = db.prepare("SELECT value FROM settings WHERE key = 'daily_cap'").get() as any;
    const dailyCap = parseInt(capRow?.value || '200', 10);

    // 3. Success rate
    const totalAttempted = totalSent + totalFailed;
    const successRate = totalAttempted > 0 ? Math.round((totalSent / totalAttempted) * 100) : 100;

    // 4. Active Campaign (running or scheduled)
    const activeCampaign = db
      .prepare(`
        SELECT c.id, c.name, c.status,
          COUNT(r.id) as total,
          SUM(CASE WHEN r.status = 'sent' THEN 1 ELSE 0 END) as sent,
          SUM(CASE WHEN r.status = 'pending' THEN 1 ELSE 0 END) as pending
        FROM campaigns c
        LEFT JOIN recipients r ON c.id = r.campaign_id
        WHERE c.status IN ('running', 'scheduled')
        GROUP BY c.id
        ORDER BY c.status = 'running' DESC, c.id ASC
        LIMIT 1
      `)
      .get() as any;

    // 5. 14-day history chart
    const fourteenDaysAgo = new Date();
    fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 13);
    const fourteenDaysAgoStr = fourteenDaysAgo.toISOString().slice(0, 10);

    const dailyRows = db
      .prepare(`
        SELECT substr(sent_at, 1, 10) as day, COUNT(*) as cnt
        FROM recipients
        WHERE status = 'sent' AND sent_at >= ?
        GROUP BY day
      `)
      .all(fourteenDaysAgoStr) as Array<{ day: string; cnt: number }>;

    const dayMap = new Map<string, number>();
    for (const r of dailyRows) {
      if (r.day) dayMap.set(r.day, r.cnt);
    }

    const history14d: Array<{ date: string; label: string; count: number }> = [];
    for (let i = 13; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      history14d.push({
        date: iso,
        label,
        count: dayMap.get(iso) || 0,
      });
    }

    res.json({
      total_sent: totalSent,
      total_failed: totalFailed,
      total_replied: totalReplied,
      success_rate: successRate,
      today_sent: todaySent,
      daily_cap: dailyCap,
      active_campaign: activeCampaign || null,
      history_14d: history14d,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

