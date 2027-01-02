import {
  isSurelyOutside,
  METERS_PER_LAT,
  METERS_PER_LNG,
  type LatLng,
  type MyLocation,
} from './campusArea'

// 지도에 있는 9곳의 실제 위치 [위도, 경도]. 기숙사는 여러 동이에요.
// 출처: © OpenStreetMap contributors
export const placeSpots: Record<string, [number, number][]> = {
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

const MAX_ERROR = 500 // 이보다 더(미터) 틀릴 수 있으면 어느 건물인지 알 수 없어요
const MIN_GAIN = 20 // 경계에서 왔다 갔다 하지 않게, 이만큼은 더 가까워야 옮겨요

function getDistance(from: LatLng, placeId: string) {
  const distances = placeSpots[placeId].map(([lat, lng]) =>
    Math.hypot((lat - from.lat) * METERS_PER_LAT, (lng - from.lng) * METERS_PER_LNG),
  )
  return Math.min(...distances)
}

// 9곳 중 가장 가까운 건물. 캠퍼스 밖이거나 오차가 너무 크면 null이에요.
// nowPlaceId는 지금까지 있던 건물이에요
export function findNearestPlace(location: MyLocation, nowPlaceId: string | null) {
  if (isSurelyOutside(location) || location.accuracy > MAX_ERROR) return null

  const placeIds = Object.keys(placeSpots)
  const nearest = placeIds.reduce((a, b) =>
    getDistance(location, b) < getDistance(location, a) ? b : a,
  )

  // 오차가 클수록 확실히 가까워졌을 때만 옮겨요
  const minGain = Math.max(MIN_GAIN, location.accuracy)
  const stays =
    nowPlaceId &&
    getDistance(location, nowPlaceId) < getDistance(location, nearest) + minGain
  return stays ? nowPlaceId : nearest
}
