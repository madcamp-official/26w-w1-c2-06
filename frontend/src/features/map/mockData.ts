export type Status = 'study' | 'sleep' | 'eat' | 'rest' | 'off'

// 서버가 생기기 전까지 쓰는 가짜 데이터: 건물별로 어떤 상태가 몇 명인지
export const mockCrowds: Record<string, Partial<Record<Status, number>>> = {
  'dorm-north': { sleep: 6, off: 1 },
  kaimaru: { eat: 6, study: 2 },
  n1: { study: 7, eat: 1, rest: 1 },
  gym: { rest: 3, off: 2, sleep: 1 },
  library: { study: 7, sleep: 1 },
  e3: { study: 7 },
  'dorm-west': { sleep: 3, rest: 1, off: 1 },
  pond: { rest: 3, off: 2, eat: 1 },
  field: { off: 4 },
}
