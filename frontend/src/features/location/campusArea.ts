// 캠퍼스 경계와 그 안에 있는지 판정하는 계산

export type LatLng = { lat: number; lng: number }

// 브라우저가 알려 준 내 위치. 실제로는 여기서 accuracy(미터)만큼 떨어져 있을 수 있어요
export type MyLocation = LatLng & { accuracy: number }

// 경계에서 이만큼(미터)까지는 캠퍼스 안으로 봐요.
// 위치에는 오차가 있어서, 경계 바로 옆 기숙사에 있는 사람이 밖으로 잡히는 것을 막아요.
const MARGIN = 50

// KAIST 본원의 실제 경계를 따라가는 점 [위도, 경도]. 출처: © OpenStreetMap contributors
const campusBoundary: [number, number][] = [
  [36.36942, 127.37007],
  [36.36964, 127.36995],
  [36.37087, 127.36801],
  [36.37281, 127.36750],
  [36.37434, 127.36675],
  [36.37488, 127.36628],
  [36.37535, 127.36551],
  [36.37576, 127.36355],
  [36.37569, 127.36355],
  [36.37571, 127.36301],
  [36.37601, 127.35919],
  [36.37611, 127.35903],
  [36.37610, 127.35817],
  [36.37605, 127.35801],
  [36.37576, 127.35801],
  [36.37537, 127.35848],
  [36.37505, 127.35848],
  [36.37519, 127.35628],
  [36.37340, 127.35623],
  [36.37233, 127.35640],
  [36.37202, 127.35563],
  [36.37139, 127.35513],
  [36.37000, 127.35514],
  [36.36952, 127.35527],
  [36.36624, 127.35743],
  [36.36667, 127.35821],
  [36.36643, 127.35841],
  [36.36661, 127.35892],
  [36.36656, 127.35947],
  [36.36583, 127.36013],
  [36.36573, 127.36004],
  [36.36414, 127.36091],
  [36.36544, 127.36349],
  [36.36568, 127.36353],
  [36.36593, 127.36403],
  [36.36586, 127.36446],
  [36.36642, 127.36569],
]

// 위도와 경도 1도의 길이(미터). 경도는 대전 위도(36.37도) 기준이에요.
export const METERS_PER_LAT = 111_320
export const METERS_PER_LNG = METERS_PER_LAT * Math.cos((36.37 * Math.PI) / 180)

// 나와 가장 가까운 캠퍼스 안의 자리와 거기까지의 거리(미터). 안에 있으면 내 자리 그대로예요
function findCampusSpot({ lat, lng }: LatLng) {
  // 내 위치를 (0, 0)으로 두고 경계를 미터로 바꿔요
  const points = campusBoundary.map(([pointLat, pointLng]) => ({
    x: (pointLng - lng) * METERS_PER_LNG,
    y: (pointLat - lat) * METERS_PER_LAT,
  }))

  let inside = false
  let distance = Infinity // 경계까지 가장 가까운 거리
  let spot: LatLng = { lat, lng } // 그때의 경계 위의 자리

  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length]
    const dx = b.x - a.x
    const dy = b.y - a.y

    // 오른쪽으로 선을 그었을 때 경계를 홀수 번 만나면 안쪽이에요
    if (a.y > 0 !== b.y > 0 && a.x - (a.y * dx) / dy > 0) inside = !inside

    // 나와 가장 가까운 변 위의 점까지 거리
    const t = Math.min(1, Math.max(0, -(a.x * dx + a.y * dy) / (dx * dx + dy * dy)))
    const x = a.x + t * dx
    const y = a.y + t * dy
    if (Math.hypot(x, y) < distance) {
      distance = Math.hypot(x, y)
      spot = { lat: lat + y / METERS_PER_LAT, lng: lng + x / METERS_PER_LNG }
    }
  })

  return inside ? { lat, lng, distance: 0 } : { ...spot, distance }
}

// 오차 때문에 경계 바로 밖으로 잡힌 사람을 캠퍼스 안쪽 끝으로 옮겨요
export function moveIntoCampus(location: LatLng): LatLng {
  const { lat, lng } = findCampusSpot(location)
  return { lat, lng }
}

// 오차를 생각해도 밖일 때만 true예요. 안인지 밖인지 애매하면 false예요
export function isSurelyOutside(location: MyLocation) {
  return findCampusSpot(location).distance > MARGIN + location.accuracy
}
