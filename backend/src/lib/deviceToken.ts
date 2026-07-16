import bcrypt from 'bcryptjs'
import crypto from 'crypto'

// Token wire format: `${deviceId}.${secret}`. Only bcrypt(secret) is stored server-side.
export function generateSecret(): string {
  return crypto.randomBytes(24).toString('base64url')
}

export function buildToken(deviceId: string, secret: string): string {
  return `${deviceId}.${secret}`
}

export function parseToken(token: string): { deviceId: string; secret: string } | null {
  const idx = token.indexOf('.')
  if (idx <= 0 || idx === token.length - 1) return null
  return { deviceId: token.slice(0, idx), secret: token.slice(idx + 1) }
}

export function hashSecret(secret: string): Promise<string> {
  return bcrypt.hash(secret, 12)
}

export function verifySecret(secret: string, hash: string): Promise<boolean> {
  return bcrypt.compare(secret, hash)
}

// 6-digit numeric, zero-padded.
export function generatePairingCode(): string {
  return String(crypto.randomInt(0, 1_000_000)).padStart(6, '0')
}
