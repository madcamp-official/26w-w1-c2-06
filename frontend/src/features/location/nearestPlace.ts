import { METERS_PER_LAT, METERS_PER_LNG, type LatLng } from './campusArea'

// 지도에 있는 9곳의 실제 위치 [위도, 경도]. 기숙사는 여러 동이에요.
// 출처: © OpenStreetMap contributors
const placeSpots: Record<string, [number, number][]> = {
  'dorm-north': [
    [36.37378, 127.35835], // N14 사랑관
    [36.37383, 127.35751], // N16 소망관
    [36.37433, 127.35891], // N17 성실관
    [36.37473, 127.35917], // N18 진리관
    [36.37395, 127.3567], // N19 아름관
    [36.37525, 127.35894], // N20 신뢰관
    [36.37588, 127.35858], // N21 지혜관
  ],
  n1: [[36.37419, 127.3657]],
  kaimaru: [[36.37384, 127.35945]],
  gym: [[36.37247, 127.36159]],
  library: [[36.36935, 127.36269]],
  e3: [[36.36828, 127.36477]],
  field: [[36.36956, 127.36844]],
  'dorm-west': [
    [36.36682, 127.35769], // W4-1 여울관
    [36.36716, 127.35726], // W4-2 나들관
    [36.36817, 127.35714], // W4-3 다솜관
    [36.36847, 127.35664], // W4-4 희망관
  ],
  pond: [[36.36801, 127.36258]],
}

const MAX_DISTANCE = 120 // 이보다 멀면(미터) 어느 건물에도 있지 않다고 봐요
const MIN_GAIN = 20 // 경계에서 왔다 갔다 하지 않게, 이만큼은 더 가까워야 옮겨요

function getDistance(from: LatLng, placeId: string) {
  const distances = placeSpots[placeId].map(([lat, lng]) =>
    Math.hypot((lat - from.lat) * METERS_PER_LAT, (lng - from.lng) * METERS_PER_LNG),
  )
  return Math.min(...distances)
}

// 가장 가까운 건물. 근처에 없으면 null이에요. nowPlaceId는 지금까지 있던 건물이에요
export function findNearestPlace(location: LatLng, nowPlaceId: string | null) {
  const placeIds = Object.keys(placeSpots)
  const nearest = placeIds.reduce((a, b) =>
    getDistance(location, b) < getDistance(location, a) ? b : a,
  )
  const distance = getDistance(location, nearest)
  if (distance > MAX_DISTANCE) return null

  const stays = nowPlaceId && getDistance(location, nowPlaceId) < distance + MIN_GAIN
  return stays ? nowPlaceId : nearest
}
