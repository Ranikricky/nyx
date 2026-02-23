const EARTH_RADIUS_M = 6371000;

export function toRadians(value: number): number {
  return (value * Math.PI) / 180;
}

export function haversineDistanceMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const dLat = toRadians(lat2 - lat1);
  const dLng = toRadians(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLng / 2) ** 2;
  return EARTH_RADIUS_M * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function isInsideCityRadius(
  cityLat: number,
  cityLng: number,
  radiusKm: number,
  userLat: number,
  userLng: number,
  bufferKm = 0
): boolean {
  const distanceKm = haversineDistanceMeters(cityLat, cityLng, userLat, userLng) / 1000;
  return distanceKm <= radiusKm + bufferKm;
}
