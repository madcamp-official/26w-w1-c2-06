import { HttpError } from '../global/http.ts'
import { changeRecruiting } from './lockMeeting.ts'

// 모임 삭제: 방장만, 확정 시간 전까지만 돼요.
// 참여자에게 삭제됐다고 알려야 해서, 줄을 지우지 않고 삭제한 시각만 적어요.
// 삭제된 모임은 목록, 지난 모임, 모임 보기에 나오지 않아요
export function deleteMeeting(meetingId: number, userId: number) {
  return changeRecruiting(meetingId, async (tx, { hostId }) => {
    if (hostId !== userId) throw new HttpError(403, '방장만 모임을 삭제할 수 있습니다.')

    await tx.meeting.update({ where: { id: meetingId }, data: { deletedAt: new Date() } })
  })
}
