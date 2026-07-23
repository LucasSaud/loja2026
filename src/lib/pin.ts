import bcryptjs from 'bcryptjs';

const SALT_ROUNDS = 12;
const MAX_ATTEMPTS = 3;
const LOCKOUT_MINUTES = 5;

// In-memory lockout tracking (resets on server restart)
const lockouts = new Map<string, { count: number; until: number }>();

export async function hashPin(pin: string): Promise<string> {
  return bcryptjs.hash(pin, SALT_ROUNDS);
}

export async function verifyPin(pin: string, hash: string): Promise<boolean> {
  return bcryptjs.compare(pin, hash);
}

export function isLockedOut(employeeId: string): boolean {
  const lock = lockouts.get(employeeId);
  if (!lock) return false;
  if (Date.now() > lock.until) {
    lockouts.delete(employeeId);
    return false;
  }
  return true;
}

export function recordFailedAttempt(employeeId: string): void {
  const lock = lockouts.get(employeeId);
  if (!lock) {
    lockouts.set(employeeId, { count: 1, until: 0 });
    return;
  }
  lock.count++;
  if (lock.count >= MAX_ATTEMPTS) {
    lock.until = Date.now() + LOCKOUT_MINUTES * 60 * 1000;
  }
}

export function clearAttempts(employeeId: string): void {
  lockouts.delete(employeeId);
}

export function validatePinFormat(pin: string): boolean {
  return /^\d{4}$/.test(pin);
}
