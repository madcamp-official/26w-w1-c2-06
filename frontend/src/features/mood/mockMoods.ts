import type { Status } from '../map/mockData'
import type { Mood } from './moodList'

// 서버가 생기기 전까지 쓰는 가짜 데이터: 다른 사람들이 고른 이모티콘.
// 건물과 상태별로 첫 번째 사람부터 순서대로 적고, null은 안 고른 사람이에요.
const mockMoods: Record<string, Partial<Record<Status, (Mood | null)[]>>> = {
  'dorm-north': { sleep: [null, null, null, 'sleepy'], off: ['fun'] },
  kaimaru: { study: ['hungry', 'debate'] },
  n1: { study: [null, null, null, 'panic', null, null, 'cruise'], rest: ['lazy'] },
  gym: { off: ['fun', 'cruise'] },
  library: { study: [null, null, null, null, null, null, 'cry'], sleep: ['sleepy'] },
  e3: { study: [null, null, null, 'debate', null, null, 'panic'] },
  'dorm-west': { rest: ['lazy'], off: ['fun'] },
  pond: { off: ['debate', 'hungry'] },
  field: { off: [null, 'fun', null, 'cruise'] },
}

// 한 건물에서 어떤 상태인 index번째 사람이 고른 이모티콘. 안 골랐으면 null이에요.
export function getMood(placeId: string, status: Status, index: number): Mood | null {
  return mockMoods[placeId]?.[status]?.[index] ?? null
}
