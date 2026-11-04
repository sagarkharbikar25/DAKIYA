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

  // Enable WAL mode and foreign key constraints
  dbInstance.exec('PRAGMA journal_mode = WAL;');
  dbInstance.exec('PRAGMA foreign_keys = ON;');

  // Run schema initialization
  dbInstance.exec(INIT_SQL);

  return dbInstance;
}
