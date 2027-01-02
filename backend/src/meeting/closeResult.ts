import { prisma } from '../global/db.ts'

// 결과 창을 닫은 시각을 적어 둬요. 그러면 어느 컴퓨터에서도 다시 뜨지 않아요.
// 확정도 삭제도 되기 전에는 닫을 결과가 없으니 아무것도 바꾸지 않아요
export async function closeResult(meetingId: number, userId: number) {
  const now = new Date()
  await prisma.meetingMember.updateMany({
    where: {
      meetingId,
      userId,
      resultClosedAt: null,
      meeting: { OR: [{ confirmAt: { lte: now } }, { deletedAt: { not: null } }] },
    },
    data: { resultClosedAt: now },
  })
}
