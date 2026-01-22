import { initializeDatabase } from '@/lib/database/sqlite';

export async function middleware() {
  // Initialize database on first request
  try {
    await initializeDatabase();
  } catch (error) {
    console.error('Database initialization failed:', error);
  }
}

export const config = {
  matcher: '/((?!api|_next/static|_next/image|favicon.ico).*)',
};