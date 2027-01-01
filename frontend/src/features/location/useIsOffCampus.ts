import { isInsideCampus, type LatLng } from './campusArea'

// 확인용 위치: 주소 뒤에 ?where=outside 또는 ?where=inside를 붙여요.
// 처음 열 때 한 번만 읽어서, 메뉴를 눌러 주소가 바뀌어도 그대로예요.
const testLocations: Record<string, LatLng> = {
  inside: { lat: 36.37421, lng: 127.36543 }, // N1 IT융합빌딩
  outside: { lat: 36.3323, lng: 127.4342 }, // 대전역
}
const where = new URLSearchParams(window.location.search).get('where') ?? ''

// 지금 내 위치. 모르면 null이에요.
// 실제 위치를 연동할 때는 이 함수만 navigator.geolocation을 쓰도록 바꾸면 돼요.
function useMyLocation(): LatLng | null {
  return testLocations[where] ?? null
}

// 내가 캠퍼스 밖에 있는지. 위치를 모르면 밖이라고 보지 않아요.
export function useIsOffCampus() {
  const location = useMyLocation()
  return location !== null && !isInsideCampus(location)
}
