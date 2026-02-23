const instagramHandleRegex = /^[a-zA-Z0-9._]{1,30}$/;

export function normalizeInstagramHandle(handle: string | null | undefined): string {
  const value = (handle ?? "").trim().replace(/^@+/, "");
  if (!instagramHandleRegex.test(value)) {
    return "";
  }
  return value;
}

export function instagramProfileUrl(handle: string | null | undefined): string {
  const normalized = normalizeInstagramHandle(handle);
  return normalized ? `https://instagram.com/${normalized}` : "https://instagram.com";
}
