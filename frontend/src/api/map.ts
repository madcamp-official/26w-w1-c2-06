import type { PersonOnMap, Status } from '../features/map/mockData'
import type { Mood } from '../features/mood/moodList'
import type { Me, Team } from '../features/people/profile'

// 내가 고른 것. 캠퍼스 밖이면 placeId가 null이에요.
export type MyChoice = { placeId: string | null; status: Status; mood: Mood | null }

// 확인용 로그인: 주소 뒤에 ?user=2처럼 붙이면 2번 사람이, ?user=guest는 로그인 안 한 사람이 돼요. 로그인을 만들면 지울 거예요.
const devUser = new URLSearchParams(window.location.search).get('user') ?? '1'
const devNames = [
  '밤샘요정',
  '라면러버',
  '졸린판다',
  '버그사냥꾼',
  '민트초코',
  '오리집사',
]
export const devMe: Me | null =
  devUser === 'guest'
    ? null
    : {
        team: (((Number(devUser) - 1) % 3) + 1) as Team,
        nickname: devNames[Number(devUser) - 1] ?? '없는 사람',
        name: `테스트${devUser}`,
      }

async function request(method: string, path: string, body?: unknown) {
  const res = await fetch(path, {
    method,
    headers: { 'content-type': 'application/json', 'x-dev-user': devUser },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`서버가 ${res.status}로 답했어요`)
  return (await res.json()).data
}

// 나를 뺀 사람들과 서버에 저장된 내 상태. 서버의 classNo를 화면에서는 team이라고 불러요
export async function getMap() {
  const { others, me } = await request('GET', '/api/map')
  return {
    others: others.map(({ classNo, ...person }: { classNo: Team }) => ({
      ...person,
      team: classNo,
    })) as PersonOnMap[],
    me: me as MyChoice | null,
  }
}

// 지도가 바뀔 때마다 불러 줘요. 연결이 끊기면 브라우저가 알아서 다시 이어요.
// 돌려주는 함수를 부르면 그만 받아요
export function watchMap(onChange: () => void) {
  const live = new EventSource('/api/map/live')
  live.onopen = onChange // 끊긴 사이에 바뀐 것도 받아요
  live.onmessage = onChange
  return () => live.close()
}

// 빠르게 여러 번 눌러도 누른 순서대로 저장되게 한 줄로 세워요
let lastSave: Promise<unknown> = Promise.resolve()

export function saveMyStatus(choice: MyChoice) {
  const save = lastSave.then(() => request('PUT', '/api/me/status', choice))
  lastSave = save.catch(() => {})
  return save
}
