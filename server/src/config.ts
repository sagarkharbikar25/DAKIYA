import path from 'path';
import fs from 'fs';

export const PORT = parseInt(process.env.PORT || '4747', 10);
export const HOST = '127.0.0.1';

// Base root directory (parent of server/ when running in monorepo, or cwd)
const ROOT_DIR = path.resolve(process.cwd());
export const DATA_DIR = process.env.DAKIYA_DATA_DIR || path.join(ROOT_DIR, 'data');
export const DB_PATH = path.join(DATA_DIR, 'dakiya.db');
export const RESUMES_DIR = path.join(DATA_DIR, 'resumes');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
export const SECRET_FILE = path.join(DATA_DIR, '.secret');

// Ensure base data directories exist
export function ensureDataDirsExist(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(RESUMES_DIR)) {
    fs.mkdirSync(RESUMES_DIR, { recursive: true });
  }
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

