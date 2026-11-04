import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { getDb } from '../db/connection';
import { renderTemplate } from '../services/render.service';

export const templatesRouter = Router();

const templateSchema = z.object({
  name: z.string().min(1, 'Template name is required'),
  body: z.string().min(1, 'Template body is required'),
  kind: z.enum(['application', 'follow_up']).default('application'),
});

// GET /api/templates
templatesRouter.get('/', (_req: Request, res: Response) => {
  try {
    const db = getDb();
    const templates = db
      .prepare('SELECT * FROM templates WHERE archived = 0 ORDER BY id DESC')
      .all();
    res.json({ templates });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/templates/:id
templatesRouter.get('/:id', (req: Request, res: Response) => {
  try {
    const db = getDb();
    const id = Number(req.params.id);
    const template = db.prepare('SELECT * FROM templates WHERE id = ?').get(id);
    if (!template) {
      res.status(404).json({ error: 'Template not found' });
      return;
    }
    res.json({ template });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/templates
templatesRouter.post('/', (req: Request, res: Response) => {
  try {
    const parsed = templateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid template', details: parsed.error.issues });
      return;
    }

    const { name, body, kind } = parsed.data;
    const now = new Date().toISOString();
    const db = getDb();

    const result = db
      .prepare(`
        INSERT INTO templates (name, body, kind, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?)
      `)
      .run(name, body, kind, now, now);

    res.json({
      success: true,
      template: {
        id: Number(result.lastInsertRowid),
        name,
        body,
        kind,
        created_at: now,
        updated_at: now,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/templates/:id
templatesRouter.put('/:id', (req: Request, res: Response) => {
  try {
    const parsed = templateSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid template', details: parsed.error.issues });
      return;
    }

    const id = Number(req.params.id);
    const { name, body, kind } = parsed.data;
    const now = new Date().toISOString();
    const db = getDb();

    db.prepare(`
      UPDATE templates
      SET name = ?, body = ?, kind = ?, updated_at = ?
      WHERE id = ?
    `).run(name, body, kind, now, id);

    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/templates/:id
templatesRouter.delete('/:id', (req: Request, res: Response) => {
  try {
    const db = getDb();
    const id = Number(req.params.id);
    db.prepare('DELETE FROM templates WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/templates/:id/duplicate
templatesRouter.post('/:id/duplicate', (req: Request, res: Response) => {
  try {
    const db = getDb();
    const id = Number(req.params.id);
    const existing = db.prepare('SELECT * FROM templates WHERE id = ?').get(id) as any;
    if (!existing) {
      res.status(404).json({ error: 'Template not found' });
      return;
    }

    const now = new Date().toISOString();
    const copyName = `${existing.name} (Copy)`;

    const result = db
      .prepare(`
        INSERT INTO templates (name, body, kind, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?)
      `)
      .run(copyName, existing.body, existing.kind, now, now);

    res.json({
      success: true,
      template: {
        id: Number(result.lastInsertRowid),
        name: copyName,
        body: existing.body,
        kind: existing.kind,
        created_at: now,
        updated_at: now,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/templates/preview
templatesRouter.post('/preview', (req: Request, res: Response) => {
  try {
    const body = String(req.body.body || '');
    const variables = req.body.variables || {};
    const rendered = renderTemplate(body, variables);
    res.json(rendered);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

