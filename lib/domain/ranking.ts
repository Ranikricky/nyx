export function rankingScore(input: {
  views: number;
  saves: number;
  chatVelocity: number;
  postingVelocity: number;
  trustScore: number;
  distanceM: number;
}): number {
  const distanceWeight = 1 / (1 + input.distanceM / 700);
  const heat = input.views * 0.2 + input.saves * 1.2 + input.chatVelocity * 1.5 + input.postingVelocity * 3;
  return heat * Math.max(0.25, input.trustScore) * distanceWeight;
}
