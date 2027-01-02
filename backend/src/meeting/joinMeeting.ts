import { HttpError } from '../global/http.ts'
import { changeRecruiting } from './lockMeeting.ts'

// 참여하기: 참여자 표에 내 줄을 하나 넣어요
export function joinMeeting(meetingId: number, userId: number) {
  return changeRecruiting(meetingId, async (tx, { maxPeople, userIds }) => {
    if (userIds.includes(userId)) throw new HttpError(409, '이미 참여한 모임입니다.')
    if (userIds.length >= maxPeople) throw new HttpError(409, '자리가 다 찼습니다.')

    await tx.meetingMember.create({ data: { meetingId, userId } })
  })
}

// 참여 취소: 참여자 표에서 내 줄만 지워요
export function leaveMeeting(meetingId: number, userId: number) {
  return changeRecruiting(meetingId, async (tx, { hostId, userIds }) => {
    if (hostId === userId) {
      throw new HttpError(409, '방장은 참여를 취소할 수 없습니다. 모임을 삭제해 주세요.')
    }
    if (!userIds.includes(userId)) throw new HttpError(409, '참여하지 않은 모임입니다.')

    await tx.meetingMember.delete({ where: { meetingId_userId: { meetingId, userId } } })
  })
}
