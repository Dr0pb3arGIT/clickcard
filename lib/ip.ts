import { createHash } from 'crypto';
export function hashIp(ip?: string | null) { if (!ip) return null; const salt = process.env.IP_HASH_SALT || process.env.SUPABASE_SERVICE_ROLE_KEY || 'dev-salt'; return createHash('sha256').update(`${salt}:${ip}`).digest('hex'); }
