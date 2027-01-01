import { prisma } from '../global/db.ts'
import type { Choice } from './checkChoice.ts'
import type { Status } from './statusList.ts'

// 다시 누르지 않으면 이 시간 뒤에 지도에서 사라져요.
// 보통 얼마나 걸리는 일인지 어림잡은 값이에요. 써 보고 여기 숫자만 고치면 돼요.
export const keepHours: Record<Status, number> = {
  study: 2,
  sleep: 8,
  eat: 1,
  rest: 1,
  off: 12,
}

// 화면에 보내 줄 칸들
const shownFields = {
  placeId: true,
  status: true,
  mood: true,
  startedAt: true,
  endedAt: true,
}

function hoursAfter(time: Date, hours: number) {
  return new Date(time.getTime() + hours * 60 * 60 * 1000)
}

// 지금 내 상태: 끝나는 시각이 아직 안 지난 기록
export function getMyStatus(userId: number) {
  return prisma.statusLog.findFirst({
    where: { userId, endedAt: { gt: new Date() } },
    select: shownFields,
  })
}

// 상태를 남기거나 바꿔요
export function setMyStatus(userId: number, choice: Choice) {
  // 기다리는 동안 앞에서 바꾼 것까지 읽어요. 없으면 TiDB에서 기록이 겹쳐요
  const readLatest = { isolationLevel: 'ReadCommitted' } as const

  return prisma.$transaction(async (tx) => {
    // 같은 사람이 버튼을 빠르게 두 번 눌러도 기록이 겹치지 않게, 한 번에 하나씩 처리해요
    await tx.$queryRaw`SELECT id FROM User WHERE id = ${userId} FOR UPDATE`

    const now = new Date()
    const endedAt = hoursAfter(now, keepHours[choice.status])
    const current = await tx.statusLog.findFirst({
      where: { userId, endedAt: { gt: now } },
    })

    if (current) {
      const isSame =
        current.placeId === choice.placeId &&
        current.status === choice.status &&
        current.mood === choice.mood

      // 같은 것을 다시 눌렀으면 끝나는 시각만 미뤄요
      if (isSame) {
        return tx.statusLog.update({
          where: { id: current.id },
          data: { endedAt },
          select: shownFields,
        })
      }

      // 다른 것을 눌렀으면 앞의 기록은 지금 끝나요
      await tx.statusLog.update({
        where: { id: current.id },
        data: { endedAt: now },
      })
    }

    return tx.statusLog.create({
      data: { userId, ...choice, startedAt: now, endedAt },
      select: shownFields,
    })
  }, readLatest)
}

// 지도에서 나를 지워요. 지금까지의 기록은 남아요.
export async function clearMyStatus(userId: number) {
  const now = new Date()
  await prisma.statusLog.updateMany({
    where: { userId, endedAt: { gt: now } },
    data: { endedAt: now },
  })
}
