import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from './schema';
import path from 'path';

let db: ReturnType<typeof drizzle> | null = null;
let sqlite: Database.Database | null = null;

export async function initializeDatabase() {
  try {
    // For now, use development database path
    // TODO: Add Tauri-specific path handling for production
    const dbPath = path.join(process.cwd(), 'loja2026.db');

    console.log('Initializing database at:', dbPath);

    // Create SQLite connection
    sqlite = new Database(dbPath);
    
    // Enable foreign keys
    sqlite.pragma('foreign_keys = ON');
    
    // Configure for performance
    sqlite.pragma('journal_mode = WAL');
    sqlite.pragma('synchronous = NORMAL');
    sqlite.pragma('cache_size = 1000000');
    sqlite.pragma('temp_store = memory');
    sqlite.pragma('mmap_size = 268435456'); // 256MB

    // Create Drizzle instance
    db = drizzle(sqlite, { schema });

    console.log('Database initialized successfully');
    return db;
  } catch (error) {
    console.error('Failed to initialize database:', error);
    throw error;
  }
}

export function getDatabase() {
  if (!db) {
    throw new Error('Database not initialized. Call initializeDatabase() first.');
  }
  return db;
}

export function getSqlite() {
  if (!sqlite) {
    throw new Error('SQLite not initialized. Call initializeDatabase() first.');
  }
  return sqlite;
}

export async function closeDatabase() {
  if (sqlite) {
    sqlite.close();
    sqlite = null;
    db = null;
    console.log('Database connection closed');
  }
}