const BLOCKED_HOSTS = ['localhost','127.0.0.1','0.0.0.0','::1'];
const BLOCKED_TLDS = ['.onion'];
const BAD_WORDS = ['phishing','malware','credential-steal'];
export function validateDestinationUrl(input: string): { ok: true; url: string } | { ok: false; error: string } {
  try {
    const url = new URL(input);
    if (!['https:', 'http:'].includes(url.protocol)) return { ok:false, error:'Only HTTP and HTTPS URLs are allowed.' };
    if (url.protocol !== 'https:' && process.env.NODE_ENV === 'production') return { ok:false, error:'HTTPS destination URLs are required in production.' };
    const host = url.hostname.toLowerCase();
    if (BLOCKED_HOSTS.includes(host) || host.endsWith('.local')) return { ok:false, error:'Local/private destinations are not allowed.' };
    if (BLOCKED_TLDS.some(tld => host.endsWith(tld))) return { ok:false, error:'This destination domain is not allowed.' };
    if (BAD_WORDS.some(w => input.toLowerCase().includes(w))) return { ok:false, error:'This URL was blocked by abuse prevention rules.' };
    return { ok:true, url:url.toString() };
  } catch { return { ok:false, error:'Enter a valid URL.' }; }
}
export function appUrl(path = '') { return `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}${path}`; }
