// 모집 중, 확정, 무산, 삭제. 삭제를 뺀 셋은 프론트의 features/meeting/meetingStatus.ts와 이름과 규칙이 같아요.
export type MeetingStatus = 'recruiting' | 'confirmed' | 'canceled' | 'deleted'

type Meeting = {
  startAt: Date
  confirmAt: Date
  minPeople: number
  participantCount: number
  deletedAt: Date | null
}

// DB에 적어 두지 않고 볼 때마다 계산해요.
// 확정 시간이 되면 그때까지 모인 사람 수로 확정과 무산이 정해져요
export function getMeetingStatus(meeting: Meeting, now: Date): MeetingStatus {
  // 삭제를 가장 먼저 봐요. 삭제된 뒤 확정 시간이 지나도 확정이나 무산이 되지 않아요
  if (meeting.deletedAt !== null) return 'deleted'
  if (meeting.confirmAt > now) return 'recruiting'
  return meeting.participantCount >= meeting.minPeople ? 'confirmed' : 'canceled'
}

// 지난 모임: 시작 시간이 지났거나 무산된 모임
export function isPast(meeting: Meeting, now: Date): boolean {
  return meeting.startAt <= now || getMeetingStatus(meeting, now) === 'canceled'
}
