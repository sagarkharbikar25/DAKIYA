import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { getDb } from '../db/connection';
import { renderTemplate } from '../services/render.service';

export const subjectsRouter = Router();

const subjectSchema = z.object({
  name: z.string().min(1, 'Subject identifier is required'),
  text: z.string().min(1, 'Subject text is required'),
  kind: z.enum(['application', 'follow_up']).default('application'),
});

// GET /api/subjects
subjectsRouter.get('/', (_req: Request, res: Response) => {
  try {
    const db = getDb();
    const subjects = db
      .prepare('SELECT * FROM subjects WHERE archived = 0 ORDER BY id DESC')
      .all();
    res.json({ subjects });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/subjects
subjectsRouter.post('/', (req: Request, res: Response) => {
  try {
    const parsed = subjectSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid subject', details: parsed.error.issues });
      return;
    }

    const { name, text, kind } = parsed.data;
    const now = new Date().toISOString();
    const db = getDb();

    const result = db
      .prepare(`
        INSERT INTO subjects (name, text, kind, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?)
      `)
      .run(name, text, kind, now, now);

    res.json({
      success: true,
      subject: {
        id: Number(result.lastInsertRowid),
        name,
        text,
        kind,
        created_at: now,
        updated_at: now,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/subjects/:id
subjectsRouter.put('/:id', (req: Request, res: Response) => {
  try {
    const parsed = subjectSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid subject', details: parsed.error.issues });
      return;
    }

    const id = Number(req.params.id);
    const { name, text, kind } = parsed.data;
    const now = new Date().toISOString();
    const db = getDb();

    db.prepare(`
      UPDATE subjects
      SET name = ?, text = ?, kind = ?, updated_at = ?
      WHERE id = ?
    `).run(name, text, kind, now, id);

    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/subjects/:id
subjectsRouter.delete('/:id', (req: Request, res: Response) => {
  try {
    const db = getDb();
    const id = Number(req.params.id);
    db.prepare('DELETE FROM subjects WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/subjects/preview
subjectsRouter.post('/preview', (req: Request, res: Response) => {
  try {
    const text = String(req.body.text || '');
    const variables = req.body.variables || {};
    const rendered = renderTemplate(text, variables);
    res.json({ renderedText: rendered.renderedText, missingVariables: rendered.missingVariables });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

