const MAX_IP_LENGTH = 45; // longest textual IPv6 address

// Production sits behind Cloudflare, so x-forwarded-for there holds
// Cloudflare's address; cf-connecting-ip carries the visitor.
export function clientIp(headers: Headers): string {
  const ip =
    headers.get('cf-connecting-ip')?.trim() ||
    headers.get('x-real-ip')?.trim() ||
    headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    '';
  return ip === '' || ip.length > MAX_IP_LENGTH ? 'unknown' : ip;
}
