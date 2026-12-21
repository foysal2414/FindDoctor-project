const radians = (degrees) => (degrees * Math.PI) / 180

export function getDistanceKm(from, to) {
  if (!from || !to || !Number.isFinite(Number(from.lat)) || !Number.isFinite(Number(from.lng))
    || !Number.isFinite(Number(to.lat)) || !Number.isFinite(Number(to.lng))) return null

  const earthRadiusKm = 6371
  const latitudeDifference = radians(Number(to.lat) - Number(from.lat))
  const longitudeDifference = radians(Number(to.lng) - Number(from.lng))
  const value = Math.sin(latitudeDifference / 2) ** 2
    + Math.cos(radians(Number(from.lat))) * Math.cos(radians(Number(to.lat)))
    * Math.sin(longitudeDifference / 2) ** 2
  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value))
}

export function formatDistance(distance) {
  return distance == null ? 'Distance unavailable' : `${distance.toFixed(1)} km away`
}
