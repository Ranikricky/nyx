interface TrustAdjustment {
  baseTrust: number;
  nearbyUniquePosts: number;
  postsWithinVenueRadius: number;
  validatedReports: number;
  outOfRadiusPosts: number;
  rateLimitViolations: number;
}

export function computeTrustScore(input: TrustAdjustment): number {
  const positive = input.nearbyUniquePosts * 0.03 + input.postsWithinVenueRadius * 0.02;
  const negative = input.validatedReports * 0.2 + input.outOfRadiusPosts * 0.12 + input.rateLimitViolations * 0.05;

  return Math.max(0.2, Math.min(2, input.baseTrust + positive - negative));
}
