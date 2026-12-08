const WHATSAPP_HOSTS = new Set([
  "api.whatsapp.com",
  "chat.whatsapp.com",
  "wa.me",
  "whatsapp.com",
  "www.whatsapp.com",
]);

export function getWhatsAppUrl(value?: unknown): string | undefined {
  if (typeof value !== "string" || !value.trim()) return undefined;

  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" || !WHATSAPP_HOSTS.has(url.hostname.toLowerCase())) {
      return undefined;
    }
    return url.toString();
  } catch {
    return undefined;
  }
}

export function isWhatsAppUrl(value: string): boolean {
  return value === "" || Boolean(getWhatsAppUrl(value));
}
