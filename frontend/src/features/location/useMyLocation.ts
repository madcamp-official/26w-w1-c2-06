import { useEffect, useState } from 'react'
import { METERS_PER_LAT, METERS_PER_LNG, type MyLocation } from './campusArea'

// 확인용 위치: 주소 뒤에 ?where=outside 또는 ?where=inside를 붙여요.
// 처음 열 때 한 번만 읽어서, 메뉴를 눌러 주소가 바뀌어도 그대로예요.
const testLocations: Record<string, MyLocation> = {
  inside: { lat: 36.37421, lng: 127.36543, accuracy: 10 }, // N1 IT융합빌딩
  outside: { lat: 36.3323, lng: 127.4342, accuracy: 10 }, // 대전역
}
const where = new URLSearchParams(window.location.search).get('where') ?? ''
const testLocation = testLocations[where] ?? null

// 가만히 있어도 위치는 조금씩 흔들려요. 오차의 절반(적어도 10m)보다 적게 움직였으면
// 그대로 두고, 전보다 훨씬 정확한 위치가 오면 바로 바꿔요
function chooseLocation(now: MyLocation | null, next: MyLocation) {
  if (!now || next.accuracy < now.accuracy * 0.7) return next
  const moved = Math.hypot(
    (next.lat - now.lat) * METERS_PER_LAT,
    (next.lng - now.lng) * METERS_PER_LNG,
  )
  return moved > Math.max(10, next.accuracy / 2) ? next : now
}

// 지금 내 위치. 모르거나 위치를 허락하지 않았으면 null이에요.
// 화면을 켜 둔 동안 움직이면 새 위치로 바뀌어요. 좌표는 서버로 보내지 않아요.
// 오차가 커도 버리지 않아요. 버리면 잘못 잡힌 옛 위치가 계속 남아요.
export function useMyLocation(isLoggedIn: boolean): MyLocation | null {
  const [location, setLocation] = useState<MyLocation | null>(null)
  const isWatching = isLoggedIn && !testLocation && 'geolocation' in navigator

  useEffect(() => {
    if (!isWatching) return
    const id = navigator.geolocation.watchPosition(
      ({ coords }) => {
        const next = {
          lat: coords.latitude,
          lng: coords.longitude,
          accuracy: coords.accuracy,
        }
        setLocation((now) => chooseLocation(now, next))
      },
      () => setLocation(null), // 허락하지 않으면 어디 있는지 알 수 없어요
      { enableHighAccuracy: true, maximumAge: 10_000 },
    )
    return () => navigator.geolocation.clearWatch(id)
  }, [isWatching])

  if (!isLoggedIn) return null
  return testLocation ?? location
}
