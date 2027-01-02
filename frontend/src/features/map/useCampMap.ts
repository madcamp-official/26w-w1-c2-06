import { useEffect, useEffectEvent, useRef, useState } from 'react'
import {
  getMap,
  saveMyStatus,
  watchMap,
  type ChangedPerson,
  type MyChoice,
} from '../../api/map'
import type { MyLocation } from '../location/campusArea'
import { findNearestPlace } from '../location/nearestPlace'
import type { Mood } from '../mood/moodList'
import type { PersonOnMap, Status } from './mockData'
import { takeFirstMap } from './preloadMap'

// 화면에서 지금 골라진 것. 상태를 안 골랐으면 idle(기본 캐릭터), 건물을 모르면 null이에요
type Picked = { placeId: string | null; status: Status; mood: Mood | null }

const nothing: Picked = { placeId: null, status: 'idle', mood: null }

// 바뀐 한 사람만 고쳐요. 처음 보는 사람이면 넣고, 캠퍼스 밖으로 나갔으면 빼요
function changePerson(others: PersonOnMap[], changed: ChangedPerson) {
  const { placeId } = changed
  const isSame = (person: PersonOnMap) => person.nickname === changed.nickname
  if (placeId === null) return others.filter((person) => !isSame(person))

  const next = { ...changed, placeId }
  return others.some(isSame)
    ? others.map((person) => (isSame(person) ? next : person))
    : [...others, next]
}

// 서버에서 지도를 받아 오고, 내가 고른 것과 내 위치를 서버에 저장해요
export function useCampMap(
  location: MyLocation | null,
  isOffCampus: boolean,
  myNickname: string | undefined, // 로그인 전이면 undefined
) {
  const [others, setOthers] = useState<PersonOnMap[]>([])
  const [picked, setPicked] = useState<Picked>(nothing)
  const [nearPlaceId, setNearPlaceId] = useState<string | null>(null)
  const [isLoaded, setIsLoaded] = useState(false) // 서버에 있던 내 상태를 받았는지
  const [error, setError] = useState('')
  const saveCount = useRef(0) // 지금까지 저장한 횟수
  const savingCount = useRef(0) // 아직 답을 기다리는 저장의 수

  const personCount = useRef(0) // 다른 사람이 바뀌었다는 알림을 받은 횟수

  // 처음 열 때 내 상태까지 한 번 받아요
  useEffect(() => {
    let isOld = false // 늦게 온 옛 답이 그사이 고른 것을 되돌리지 않게 해요
    takeFirstMap()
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

  // 화면의 나를 서버에 저장된 나와 맞춰요. 시간이 지났으면 기본 캐릭터가 되고,
  // 다른 탭에서 상태를 바꿨으면 이 탭도 바뀌어요. 안 맞추면 이 탭이 옛 상태를 다시 저장해 버려요
  const syncMe = useEffectEvent((saved: MyChoice | null) => {
    // 건물을 몰라서 아직 저장하지 못한 것은 그대로 둬요
    const isSaved = isLoaded && !isOffCampus && picked.placeId
    if (!isSaved) return
    if (!saved) setPicked({ ...picked, status: 'idle', mood: null })
    else if (saved.placeId) setPicked(saved)
  })

  // 다른 사람이 바꾸면 새로고침하지 않아도 지도가 바뀌어요
  useEffect(() => {
    function refresh() {
      const countBefore = saveCount.current
      const personBefore = personCount.current
      getMap()
        .then((map) => {
          // 받는 사이에 누가 바뀌었으면 옛 답이라 다시 받아요
          if (personCount.current !== personBefore) return refresh()
          setOthers(map.others)
          // 받는 사이에 내가 새로 고른 것이 있으면 옛 답이라 쓰지 않아요
          const isFresh =
            savingCount.current === 0 && saveCount.current === countBefore
          if (isFresh) syncMe(map.me)
        })
        .catch(() => {}) // 다음 알림에 다시 받아요
    }

    return watchMap(refresh, (person) => {
      // 다른 탭에서 내가 바꿨으면 내 상태까지 다시 받아요
      if (person.nickname === myNickname) return refresh()
      personCount.current += 1
      setOthers((others) => changePerson(others, person))
    })
  }, [myNickname])

  function save(next: Picked, before: Picked) {
    const { placeId, status, mood } = next
    // 건물을 알아야 저장하고 지도에 나타나요
    if (!placeId) return

    saveCount.current += 1
    savingCount.current += 1
    saveMyStatus({ placeId, status, mood })
      .then(() => setError(''))
      .catch(() => {
        // 서버가 아직 idle을 모르면 저장이 안 돼요. 위치만 잡힌 나는 내 화면에라도 그대로 보여요
        if (status === 'idle') return
        setPicked(before) // 저장이 안 됐으면 누르기 전으로 되돌려요
        setError('저장하지 못했어요. 다시 눌러 주세요.')
      })
      .finally(() => {
        savingCount.current -= 1
      })
  }

  // 바뀐 것만 받아서 화면에 먼저 보여 주고 서버에 저장해요
  function pick(change: Partial<Picked>) {
    // 건물은 늘 내 위치에서 가장 가까운 곳이에요. 위치를 모르면 마지막 건물 그대로예요
    const placeId = nearPlaceId ?? picked.placeId
    const next = { ...picked, placeId, ...change }
    setPicked(next)
    if (!isOffCampus) save(next, picked)
  }

  // 내 위치가 바뀌면 가장 가까운 건물을 다시 찾아요
  const nowNearPlaceId = location && findNearestPlace(location, nearPlaceId)
  if (nowNearPlaceId !== nearPlaceId) setNearPlaceId(nowNearPlaceId)

  // 다른 건물 근처로 가면 나도 옮겨요
  const moveTo = useEffectEvent((placeId: string) => {
    if (placeId !== picked.placeId) pick({ placeId })
  })
  useEffect(() => {
    // 위치는 React 밖에서 오는 값이라 여기서 화면을 바꿔도 괜찮아요
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (isLoaded && nearPlaceId) moveTo(nearPlaceId)
  }, [isLoaded, nearPlaceId])

  // 캠퍼스를 벗어나면 서버에도 Day off로 알리고, 돌아오면 골랐던 상태를 다시 알려요
  const comeBack = useEffectEvent(() => save(picked, picked))
  useEffect(() => {
    // 서버에 있던 내 상태를 먼저 받아야 돌아왔을 때 되살릴 수 있어요
    if (!isLoaded || !isOffCampus) return
    saveMyStatus({ placeId: null, status: 'off', mood: null }).catch(() =>
      setError('저장하지 못했어요.'),
    )
    return () => comeBack()
  }, [isLoaded, isOffCampus])

  return { others, picked, pick, error }
}
