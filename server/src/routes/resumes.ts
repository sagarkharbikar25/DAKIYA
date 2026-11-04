import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import { RESUMES_DIR, ensureDataDirsExist } from '../config';
import { getDb } from '../db/connection';

export const resumesRouter = Router();

ensureDataDirsExist();

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, RESUMES_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uuid = crypto.randomUUID();
    cb(null, `${uuid}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === 'application/pdf' || file.originalname.toLowerCase().endsWith('.pdf')) {
      cb(null, true);
    } else {
      cb(new Error('Only PDF resumes are supported'));
    }
  },
});

// POST /api/resumes
resumesRouter.post('/', upload.single('file'), (req: Request, res: Response) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No PDF file uploaded' });
      return;
    }

    const roleLabel = req.body.role_label || 'General';
    let sendAsName = req.body.send_as_name || req.file.originalname;
    if (!sendAsName.toLowerCase().endsWith('.pdf')) {
      sendAsName += '.pdf';
    }

    const fileBuffer = fs.readFileSync(req.file.path);
    const sha256 = crypto.createHash('sha256').update(fileBuffer).digest('hex');
    const sizeBytes = req.file.size;
    const now = new Date().toISOString();

    const db = getDb();
    const insertStmt = db.prepare(`
      INSERT INTO resumes (role_label, original_name, stored_path, send_as_name, size_bytes, sha256, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const result = insertStmt.run(
      roleLabel,
      req.file.originalname,
      req.file.path,
      sendAsName,
      sizeBytes,
      sha256,
      now
    );

    res.json({
      success: true,
      resume: {
        id: Number(result.lastInsertRowid),
        role_label: roleLabel,
        original_name: req.file.originalname,
        send_as_name: sendAsName,
        size_bytes: sizeBytes,
        created_at: now,
      },
    });
  } catch (err: any) {
    if (req.file && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (_) {}
    }
    res.status(500).json({ error: err.message });
  }
});

// GET /api/resumes
resumesRouter.get('/', (_req: Request, res: Response) => {
  try {
    const db = getDb();
    const resumes = db.prepare('SELECT id, role_label, original_name, send_as_name, size_bytes, created_at FROM resumes WHERE archived = 0 ORDER BY id DESC').all();
    res.json({ resumes });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/resumes/:id/file
resumesRouter.get('/:id/file', (req: Request, res: Response) => {
  try {
    const db = getDb();
    const id = Number(req.params.id);
    const resume = db.prepare('SELECT stored_path, send_as_name FROM resumes WHERE id = ?').get(id) as { stored_path: string; send_as_name: string } | undefined;

    if (!resume || !fs.existsSync(resume.stored_path)) {
      res.status(404).json({ error: 'Resume PDF file not found' });
      return;
    }

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `inline; filename="${resume.send_as_name}"`);
    const stream = fs.createReadStream(resume.stored_path);
    stream.pipe(res);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/resumes/:id
resumesRouter.delete('/:id', (req: Request, res: Response) => {
  try {
    const db = getDb();
    const id = Number(req.params.id);
    const resume = db.prepare('SELECT stored_path FROM resumes WHERE id = ?').get(id) as { stored_path: string } | undefined;

    if (resume && fs.existsSync(resume.stored_path)) {
      try {
        fs.unlinkSync(resume.stored_path);
      } catch (_) {}
    }

    db.prepare('DELETE FROM resumes WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

