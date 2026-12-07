import crypto from 'crypto';
import type { NextFunction, Request, Response } from 'express';
import { db } from './db.ts';

const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SESSION_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

const HASH_KEY = 'admin_password_hash';

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordHash(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (derived.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(derived, expectedBuf);
}

function verifyPlaintextConstantTime(input: string, expected: string): boolean {
  const inputHash = crypto.createHash('sha256').update(input).digest();
  const expectedHash = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(inputHash, expectedHash);
}

function signSessionToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      iat: Date.now(),
      exp: Date.now() + SESSION_TTL_MS,
      nonce: crypto.randomBytes(8).toString('hex'),
    })
  ).toString('base64url');

  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

export function verifySessionToken(token: string): boolean {
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return false;

  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payloadB64).digest('base64url');
  const sigBuf = Buffer.from(sigB64);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return false;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8')) as {
      role?: string;
      exp?: number;
    };
    return parsed.role === 'admin' && typeof parsed.exp === 'number' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

export function getAdminAuthMode(): 'env' | 'claimed' | 'unclaimed' {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass && envPass.length > 0) {
    return 'env';
  }
  const row = db.prepare('SELECT value FROM admin_settings WHERE key = ?').get(HASH_KEY) as
    | { value: string }
    | undefined;
  return row ? 'claimed' : 'unclaimed';
}

export function claimAdminPassword(password: string): { ok: true; token: string } | { ok: false; error: string } {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass && envPass.length > 0) {
    return { ok: false, error: 'Admin password is already configured via server environment.' };
  }

  if (password.length < 8) {
    return { ok: false, error: 'Admin password must be at least 8 characters long.' };
  }

  const hash = hashPassword(password);
  const result = db
    .prepare("INSERT OR IGNORE INTO admin_settings (key, value, updated_at) VALUES (?, ?, datetime('now'))")
    .run(HASH_KEY, hash);

  if (result.changes === 0) {
    return { ok: false, error: 'Admin access has already been set up. Please sign in.' };
  }

  return { ok: true, token: signSessionToken() };
}

export function authenticateAdmin(password: string): { ok: true; token: string } | { ok: false; error: string } {
  const envPass = process.env.ADMIN_PASSWORD?.trim();
  if (envPass && envPass.length > 0) {
    if (verifyPlaintextConstantTime(password, envPass)) {
      return { ok: true, token: signSessionToken() };
    }
    return { ok: false, error: 'Invalid administrator password.' };
  }

  const row = db.prepare('SELECT value FROM admin_settings WHERE key = ?').get(HASH_KEY) as
    | { value: string }
    | undefined;

  if (!row) {
    return { ok: false, error: 'Administrator password has not been configured yet.' };
  }

  if (verifyPasswordHash(password, row.value)) {
    return { ok: true, token: signSessionToken() };
  }

  return { ok: false, error: 'Invalid administrator password.' };
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }

  const token = header.slice('Bearer '.length).trim();
  if (!verifySessionToken(token)) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }

  next();
}
