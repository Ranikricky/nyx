const profanityTokens = ["chutiya", "madarchod", "bhenchod", "fuck", "bastard", "asshole", "slut"];

export function hasBlockedLink(text: string): boolean {
  return /(https?:\/\/|www\.|\.com\b|\.in\b|\.org\b|t\.me|discord)/i.test(text);
}

export function hasProfanity(text: string): boolean {
  const value = text.toLowerCase();
  return profanityTokens.some((token) => value.includes(token));
}
