import { useEffect, useState } from 'react'

const NIGHT_START = 19 // 저녁 7시부터
const NIGHT_END = 5 // 새벽 5시 전까지

// 확인용: 주소 뒤에 ?time=night 또는 ?time=day를 붙이면 시간과 상관없이 바뀌어요.
// 처음 열 때 한 번만 읽어서, 메뉴를 눌러 주소가 바뀌어도 그대로예요.
const forced = new URLSearchParams(window.location.search).get('time')

function checkIsNight() {
  if (forced === 'night') return true
  if (forced === 'day') return false

  const koreaHour = (new Date().getUTCHours() + 9) % 24
  return koreaHour >= NIGHT_START || koreaHour < NIGHT_END
}

export function useIsNight() {
  const [isNight, setIsNight] = useState(checkIsNight)

  // 화면을 켜 둔 채로 저녁이 되어도 바뀌도록 1분마다 확인해요
  useEffect(() => {
    const timer = setInterval(() => setIsNight(checkIsNight()), 60_000)
    return () => clearInterval(timer)
  }, [])

  // CSS가 밤 색을 쓰도록 html 태그에 표시해요
  useEffect(() => {
    document.documentElement.dataset.theme = isNight ? 'night' : 'day'
  }, [isNight])

  return isNight
}
