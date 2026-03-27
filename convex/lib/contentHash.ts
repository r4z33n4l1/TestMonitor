/** REQ-DIS-003.3: normalize title + URL, then SHA-256 hex. */
export async function computeContentHash(title: string, url?: string): Promise<string> {
  const normalized = `${title.toLowerCase().trim()}|${(url ?? "").toLowerCase().trim()}`;
  const buf = new TextEncoder().encode(normalized);
  const hash = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export function normalizeOptionalString(
  value: string | undefined,
): string | undefined {
  if (value === undefined) return undefined;
  const t = value.trim();
  return t === "" ? undefined : t;
}
