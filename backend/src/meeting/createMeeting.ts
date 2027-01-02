import { prisma } from '../global/db.ts'
import type { NewMeeting } from './checkMeeting.ts'

// 모임을 만들고 번호를 돌려줘요.
// 만든 사람이 방장이고 첫 번째 참여자예요. 모임과 참여자는 함께 저장돼서, 하나만 저장되는 일이 없어요
export async function createMeeting(hostId: number, meeting: NewMeeting) {
  const { id } = await prisma.meeting.create({
    data: { ...meeting, hostId, members: { create: { userId: hostId } } },
    select: { id: true },
  })
  return id
}
