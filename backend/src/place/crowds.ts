import { prisma } from '../global/db.ts'

// 같은 건물, 분반, 상태, 기분인 사람이 몇 명인지. 이름은 넣지 않아요.
export type Crowd = {
  placeId: string
  classNo: number
  status: string
  mood: string | null
  count: number
}

// 지금 지도에 보일 사람들. 나는 화면에서 따로 그리니까 빼요.
export async function getCrowds(myUserId: number): Promise<Crowd[]> {
  const rows = await prisma.$queryRaw<Crowd[]>`
    SELECT log.placeId, user.classNo, log.status, log.mood, COUNT(*) AS count
    FROM StatusLog AS log
    JOIN User AS user ON user.id = log.userId
    WHERE log.endedAt > ${new Date()}
      AND log.placeId IS NOT NULL
      AND log.userId <> ${myUserId}
    GROUP BY log.placeId, user.classNo, log.status, log.mood
    ORDER BY log.placeId, user.classNo, log.status, log.mood
  `

  // DB가 세어 준 수는 BigInt라서 보통 숫자로 바꿔요
  return rows.map((row) => ({ ...row, count: Number(row.count) }))
}
