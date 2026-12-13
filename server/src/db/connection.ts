import { DatabaseSync } from 'node:sqlite';
import { DB_PATH, ensureDataDirsExist } from '../config';
import { INIT_SQL } from './schema';

let dbInstance: DatabaseSync | null = null;

export function getDb(): DatabaseSync {
  if (dbInstance) {
    return dbInstance;
  }

  ensureDataDirsExist();
  dbInstance = new DatabaseSync(DB_PATH);

  // High-performance, concurrency-safe PRAGMAs
  dbInstance.exec('PRAGMA journal_mode = WAL;');
  dbInstance.exec('PRAGMA foreign_keys = ON;');
  dbInstance.exec('PRAGMA busy_timeout = 5000;');
  dbInstance.exec('PRAGMA synchronous = NORMAL;');

  // Run schema initialization once if settings table is missing
  const tableCheck = dbInstance
    .prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='settings'")
    .get();

  if (!tableCheck) {
    dbInstance.exec(INIT_SQL);
  }

  return dbInstance;
}
