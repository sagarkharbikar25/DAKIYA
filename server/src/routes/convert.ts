import { Router, Request, Response } from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { UPLOADS_DIR } from '../config';
import { extractTextFromFile, extractContactsFromText, createExcelBuffer, ExtractedContact } from '../services/converter.service';
import { parseFile } from '../services/excel.service';
import { getDb } from '../db/connection';

export const convertRouter = Router();

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOADS_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `convert_${Date.now()}_${Math.random().toString(36).substring(2, 7)}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 }, // 15 MB
});

// POST /api/convert/extract
convertRouter.post('/extract', upload.single('file'), async (req: Request, res: Response) => {
  try {
    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded' });
      return;
    }

    const ext = path.extname(req.file.originalname).toLowerCase();
    let contacts: ExtractedContact[] = [];
    let totalEmailsFound = 0;
    let duplicatesRemoved = 0;

    if (ext === '.xlsx' || ext === '.csv') {
      // Reuse existing excel parser
      const parsed = await parseFile(req.file.path, req.file.originalname);
      contacts = parsed.contacts.map((c, idx) => ({
        id: `c_${idx}`,
        name: c.name || c.firstName || 'Recipient',
        email: c.emailNorm || c.email,
        company: c.data.company || '',
        role: c.data.role || '',
      }));
      totalEmailsFound = parsed.totalRows;
      duplicatesRemoved = parsed.duplicateRows;
    } else {
      // PDF, DOCX, TXT
      const rawText = await extractTextFromFile(req.file.path, req.file.originalname);
      const result = extractContactsFromText(rawText);
      contacts = result.contacts;
      totalEmailsFound = result.totalEmailsFound;
      duplicatesRemoved = result.duplicatesRemoved;
    }

    // Clean up temporary uploaded file
    try {
      if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    } catch {}

    res.json({
      success: true,
      fileName: req.file.originalname,
      totalEmailsFound,
      duplicatesRemoved,
      contacts,
    });
  } catch (err: any) {
    console.error('Extraction error:', err);
    res.status(500).json({ error: err.message || 'Failed to extract contacts from file' });
  }
});

// POST /api/convert/export-excel
convertRouter.post('/export-excel', async (req: Request, res: Response) => {
  try {
    const { contacts, filename = 'dakiya_contacts.xlsx' } = req.body;
    if (!contacts || !Array.isArray(contacts)) {
      res.status(400).json({ error: 'Missing or invalid contacts array' });
      return;
    }

    const buffer = await createExcelBuffer(contacts);
    const safeFilename = filename.endsWith('.xlsx') ? filename : `${filename}.xlsx`;

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename="${safeFilename}"`);
    res.send(buffer);
  } catch (err: any) {
    console.error('Export Excel error:', err);
    res.status(500).json({ error: err.message || 'Failed to generate Excel file' });
  }
});

// POST /api/convert/save-list
convertRouter.post('/save-list', (req: Request, res: Response) => {
  try {
    const { name, contacts } = req.body;
    if (!name || !contacts || !Array.isArray(contacts) || contacts.length === 0) {
      res.status(400).json({ error: 'Name and contacts are required' });
      return;
    }

    const db = getDb();
    const now = new Date().toISOString();

    const columns = ['name', 'email', 'company', 'role'];
    const columnMap = { name: 'name', email: 'email', company: 'company', role: 'role' };

    const insertListStmt = db.prepare(`
      INSERT INTO data_lists (name, source_filename, columns_json, column_map_json, total_rows, valid_rows, created_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const result = insertListStmt.run(
      name.trim(),
      `${name.trim()}.xlsx`,
      JSON.stringify(columns),
      JSON.stringify(columnMap),
      contacts.length,
      contacts.length,
      now
    );

    const listId = Number(result.lastInsertRowid);

    const insertContactStmt = db.prepare(`
      INSERT INTO data_list_contacts (list_id, row_no, name, sort_name, first_name, email, email_norm, validity, data_json)
      VALUES (?, ?, ?, ?, ?, ?, ?, 'valid', ?)
    `);

    db.exec('BEGIN TRANSACTION;');
    try {
      contacts.forEach((c: ExtractedContact, index: number) => {
        const firstName = c.name.split(' ')[0] || c.name;
        insertContactStmt.run(
          listId,
          index + 1,
          c.name,
          c.name.toLowerCase(),
          firstName,
          c.email,
          c.email.toLowerCase(),
          JSON.stringify({ name: c.name, email: c.email, company: c.company, role: c.role })
        );
      });
      db.exec('COMMIT;');
    } catch (txErr) {
      db.exec('ROLLBACK;');
      throw txErr;
    }

    res.json({ success: true, listId });
  } catch (err: any) {
    console.error('Save list error:', err);
    res.status(500).json({ error: err.message || 'Failed to save data list' });
  }
});

