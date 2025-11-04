export function tokensOf(t: string, cap = 25): string[] {
  const arr = (t || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length >= 2);
  return Array.from(new Set(arr)).slice(0, cap);
}
