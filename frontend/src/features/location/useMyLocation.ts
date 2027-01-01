import { useEffect, useState } from 'react'
import type { LatLng } from './campusArea'

// 확인용 위치: 주소 뒤에 ?where=outside 또는 ?where=inside를 붙여요.
// 처음 열 때 한 번만 읽어서, 메뉴를 눌러 주소가 바뀌어도 그대로예요.
const testLocations: Record<string, LatLng> = {
  inside: { lat: 36.37421, lng: 127.36543 }, // N1 IT융합빌딩
  outside: { lat: 36.3323, lng: 127.4342 }, // 대전역
}
const where = new URLSearchParams(window.location.search).get('where') ?? ''
const testLocation = testLocations[where] ?? null

const MAX_ERROR = 100 // 이보다 더(미터) 틀릴 수 있다고 하면 쓰지 않아요

// 지금 내 위치. 모르거나 위치를 허락하지 않았으면 null이에요.
// 화면을 켜 둔 동안 움직이면 새 위치로 바뀌어요. 좌표는 서버로 보내지 않아요.
export function useMyLocation(isLoggedIn: boolean): LatLng | null {
  const [location, setLocation] = useState<LatLng | null>(null)
  const isWatching = isLoggedIn && !testLocation && 'geolocation' in navigator

  useEffect(() => {
    if (!isWatching) return
    const id = navigator.geolocation.watchPosition(
      ({ coords }) => {
        if (coords.accuracy > MAX_ERROR) return
        setLocation({ lat: coords.latitude, lng: coords.longitude })
      },
      () => setLocation(null), // 허락하지 않으면 건물을 직접 골라요
      { enableHighAccuracy: true, maximumAge: 10_000 },
    )
    return () => navigator.geolocation.clearWatch(id)
  }, [isWatching])

  if (!isLoggedIn) return null
  return testLocation ?? location
}
