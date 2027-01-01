import { useEffect, useEffectEvent, useState } from 'react'
import { getMap, saveMyStatus, watchMap } from '../../api/map'
import type { LatLng } from '../location/campusArea'
import { findNearestPlace } from '../location/nearestPlace'
import type { Mood } from '../mood/moodList'
import type { PersonOnMap, Status } from './mockData'

// 화면에서 지금 골라진 것. 아직 안 골랐으면 null이에요
type Picked = { placeId: string | null; status: Status | null; mood: Mood | null }

const nothing: Picked = { placeId: null, status: null, mood: null }

// 마지막으로 가까이 있던 건물. 새로고침해도 잊지 않게 이 탭에 적어 둬요
const LAST_NEAR_PLACE = 'camp-last-near-place'

// 서버에서 지도를 받아 오고, 내가 고른 것과 내 위치를 서버에 저장해요
export function useCampMap(location: LatLng | null, isOffCampus: boolean) {
  const [others, setOthers] = useState<PersonOnMap[]>([])
  const [picked, setPicked] = useState<Picked>(nothing)
  const [nearPlaceId, setNearPlaceId] = useState<string | null>(null)
  const [isLoaded, setIsLoaded] = useState(false) // 서버에 있던 내 상태를 받았는지
  const [error, setError] = useState('')

  // 처음 열 때 내 상태까지 한 번 받아요
  useEffect(() => {
    let isOld = false // 늦게 온 옛 답이 그사이 고른 것을 되돌리지 않게 해요
    getMap()
      .then((map) => {
        if (isOld) return
        setOthers(map.others)
        if (map.me?.placeId) setPicked(map.me)
        setIsLoaded(true)
      })
      .catch(() =>
        setError('지도를 불러오지 못했어요. 서버가 켜져 있는지 확인해 주세요.'),
      )
    return () => {
      isOld = true
    }
  }, [])

  // 다른 사람이 바꾸면 새로고침하지 않아도 지도가 바뀌어요
  useEffect(
    () =>
      watchMap(() => {
        getMap()
          .then((map) => setOthers(map.others))
          .catch(() => {}) // 다음 알림에 다시 받아요
      }),
    [],
  )

  function save(next: Picked, before: Picked) {
    const { placeId, status, mood } = next
    // 건물과 상태를 둘 다 골라야 저장하고 지도에 나타나요
    if (!placeId || !status) return

    saveMyStatus({ placeId, status, mood })
      .then(() => {
        setError('')
        if (nearPlaceId) sessionStorage.setItem(LAST_NEAR_PLACE, nearPlaceId)
      })
      .catch(() => {
        setPicked(before) // 저장이 안 됐으면 누르기 전으로 되돌려요
        setError('저장하지 못했어요. 다시 눌러 주세요.')
      })
  }

  // 바뀐 것만 받아서 화면에 먼저 보여 주고 서버에 저장해요
  function pick(change: Partial<Picked>) {
    const next = { ...picked, ...change }
    setPicked(next)
    if (!isOffCampus) save(next, picked)
  }

  // 내 위치가 바뀌면 가장 가까운 건물을 다시 찾아요
  const nowNearPlaceId = location && findNearestPlace(location, nearPlaceId)
  if (nowNearPlaceId !== nearPlaceId) setNearPlaceId(nowNearPlaceId)

  // 다른 건물 근처로 갔을 때만 옮겨요. 그래서 직접 고른 건물은 새로고침해도 움직이기 전까지 그대로예요
  const moveTo = useEffectEvent((placeId: string) => {
    const hasMoved = sessionStorage.getItem(LAST_NEAR_PLACE) !== placeId
    if (placeId === picked.placeId) sessionStorage.setItem(LAST_NEAR_PLACE, placeId)
    else if (hasMoved || !picked.placeId) pick({ placeId })
  })
  useEffect(() => {
    // 위치는 React 밖에서 오는 값이라 여기서 화면을 바꿔도 괜찮아요
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isLoaded && nearPlaceId) moveTo(nearPlaceId)
  }, [isLoaded, nearPlaceId])

  // 캠퍼스를 벗어나면 서버에도 Day off로 알리고, 돌아오면 골랐던 상태를 다시 알려요
  const comeBack = useEffectEvent(() => save(picked, picked))
  useEffect(() => {
    if (!isOffCampus) return
    saveMyStatus({ placeId: null, status: 'off', mood: null }).catch(() =>
      setError('저장하지 못했어요.'),
    )
    return () => comeBack()
  }, [isOffCampus])

  return { others, picked, pick, clearPicked: () => setPicked(nothing), error }
}
