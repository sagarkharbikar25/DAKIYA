import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { UPLOADS_DIR, ensureDataDirsExist } from '../config';
import { parseFile } from '../services/excel.service';
import { getDb } from '../db/connection';

export const listsRouter = Router();

ensureDataDirsExist();

// Multer upload configuration
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}${ext}`;
    cb(null, uniqueName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15 MB max
  fileFilter: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const allowed = ['.xlsx', '.csv', '.docx', '.pdf', '.txt'];
    if (allowed.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error(`Unsupported file type: ${ext}. Supported formats: .xlsx, .csv, .docx, .pdf, .txt`));
    }
  },
});

// POST /api/lists/upload
listsRouter.post('/upload', upload.single('file'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded' });
      return;
    }

    const customName = req.body.name || path.parse(req.file.originalname).name;
    const parsed = await parseFile(req.file.path, req.file.originalname);

    const db = getDb();
    const now = new Date().toISOString();

    // Insert data_list
    const insertListStmt = db.prepare(`
      INSERT INTO data_lists (name, source_filename, columns_json, column_map_json, total_rows, valid_rows, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const result = insertListStmt.run(
      customName,
      req.file.originalname,
      JSON.stringify(parsed.columns),
      JSON.stringify(parsed.columnMap),
      parsed.totalRows,
      parsed.validRows,
      now
    );

    const listId = Number(result.lastInsertRowid);

    // Insert contacts in batch
    const insertContactStmt = db.prepare(`
      INSERT INTO contacts (list_id, row_no, sort_name, name, email, email_norm, data_json, validity, validity_reason)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const c of parsed.contacts) {
      insertContactStmt.run(
        listId,
        c.rowNo,
        c.sortName,
        c.name,
        c.email,
        c.emailNorm,
        JSON.stringify(c.data),
        c.validity,
        c.validityReason || null
      );
    }

    res.json({
      success: true,
      listId,
      name: customName,
      report: {
        totalRows: parsed.totalRows,
        validRows: parsed.validRows,
        duplicateRows: parsed.duplicateRows,
        invalidRows: parsed.invalidRows,
        suspectRows: parsed.suspectRows,
      },
      columnMap: parsed.columnMap,
    });
  } catch (err: any) {
    // Clean up file if failed
    if (req.file && fs.existsSync(req.file.path)) {
      try {
        fs.unlinkSync(req.file.path);
      } catch (_) {}
    }
    res.status(500).json({ error: err.message });
  }
});

// GET /api/lists
listsRouter.get('/', (_req: Request, res: Response) => {
  try {
    const db = getDb();
    const lists = db.prepare('SELECT * FROM data_lists ORDER BY id DESC').all();
    res.json({ lists });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/lists/:id
listsRouter.get('/:id', (req: Request, res: Response) => {
  try {
    const db = getDb();
    const id = Number(req.params.id);
    const list = db.prepare('SELECT * FROM data_lists WHERE id = ?').get(id);
    if (!list) {
      res.status(404).json({ error: 'Data list not found' });
      return;
    }

    const contacts = db
      .prepare('SELECT * FROM contacts WHERE list_id = ? ORDER BY sort_name ASC')
      .all(id);

    res.json({ list, contacts });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/lists/:id
listsRouter.delete('/:id', (req: Request, res: Response) => {
  try {
    const db = getDb();
    const id = Number(req.params.id);
    db.prepare('DELETE FROM data_lists WHERE id = ?').run(id);
    res.json({ success: true });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});
