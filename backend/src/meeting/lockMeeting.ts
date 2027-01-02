import { prisma } from '../global/db.ts'
import { HttpError } from '../global/http.ts'
import type { Prisma } from '../generated/prisma/client.ts'

// 모집 중인 모임을 바꾸는 일(참여, 참여 취소, 삭제)은 모두 이 함수를 거쳐요.
// 모임 줄을 잠가서 같은 모임은 한 번에 한 사람씩만 바꿔요. 마지막 한 자리에 두 명이 동시에 눌러도 한 명만 들어가요
export function changeRecruiting(
  meetingId: number,
  change: (
    tx: Prisma.TransactionClient,
    meeting: { hostId: number; maxPeople: number; userIds: number[] },
  ) => Promise<unknown>,
) {
  // 기다리는 동안 앞사람이 바꾼 것까지 읽어요. 없으면 예전 인원으로 세어서 정원을 넘을 수 있어요
  const readLatest = { isolationLevel: 'ReadCommitted' } as const

  return prisma.$transaction(async (tx) => {
    await tx.$queryRaw`SELECT id FROM Meeting WHERE id = ${meetingId} FOR UPDATE`

    const meeting = await tx.meeting.findUnique({
      where: { id: meetingId },
      select: {
        hostId: true,
        maxPeople: true,
        confirmAt: true,
        deletedAt: true,
        members: { select: { userId: true } },
      },
    })
    if (!meeting || meeting.deletedAt) throw new HttpError(404, '존재하지 않는 모임입니다.')

    // 확정과 무산은 모인 인원으로 계산해요. 그래서 확정 시간 뒤에 인원이 바뀌면 결과가 뒤집혀요
    if (meeting.confirmAt <= new Date()) {
      throw new HttpError(409, '모집이 끝난 모임입니다.')
    }

    const { hostId, maxPeople, members } = meeting
    await change(tx, { hostId, maxPeople, userIds: members.map(({ userId }) => userId) })
  }, readLatest)
}
