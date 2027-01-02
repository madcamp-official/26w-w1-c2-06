import { HttpError } from '../global/http.ts'
import { changeRecruiting } from './lockMeeting.ts'

// 모임 삭제: 방장만, 확정 시간 전까지만 돼요.
// 모임 줄을 지우면 그 모임의 참여자 줄도 DB가 함께 지워요. 지난 모임에도 남지 않아요
export function deleteMeeting(meetingId: number, userId: number) {
  return changeRecruiting(meetingId, async (tx, { hostId }) => {
    if (hostId !== userId) throw new HttpError(403, '방장만 모임을 삭제할 수 있습니다.')

    await tx.meeting.delete({ where: { id: meetingId } })
  })
}
