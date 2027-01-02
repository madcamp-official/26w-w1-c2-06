import { prisma } from '../global/db.ts'
import type { Prisma } from '../generated/prisma/client.ts'
import { HttpError } from '../global/http.ts'
import { getMeetingStatus, isPast } from './meetingStatus.ts'

// 내가 방장인지, 참여자인지, 아직 참여하지 않았는지(null)
type MyRole = 'host' | 'member' | null

// 목록에서 읽을 칸들. 내용(content)은 길어서 모임 보기에서만 보내요
const listFields = {
  id: true,
  hostId: true,
  title: true,
  location: true,
  startAt: true,
  confirmAt: true,
  minPeople: true,
  maxPeople: true,
  deletedAt: true,
  members: { select: { userId: true } },
} as const

type MeetingRow = {
  hostId: number
  startAt: Date
  confirmAt: Date
  minPeople: number
  deletedAt: Date | null
  members: { userId: number }[]
}

function getMyRole(meeting: MeetingRow, myUserId: number | null): MyRole {
  if (myUserId === null) return null
  if (meeting.hostId === myUserId) return 'host'
  return meeting.members.some(({ userId }) => userId === myUserId) ? 'member' : null
}

// DB에서 읽은 모임을 화면에 보낼 모양으로 바꿔요.
// 회원 번호(hostId, userId)와 삭제한 시각은 빼고, 인원수와 내 역할을 계산해서 넣어요
function toShown<T extends MeetingRow>(row: T, myUserId: number | null, now: Date) {
  const { hostId, deletedAt, members, ...rest } = row
  const participantCount = members.length
  return {
    ...rest,
    participantCount,
    myRole: getMyRole(row, myUserId),
    status: getMeetingStatus({ ...row, participantCount }, now),
  }
}

// 모집 중이거나 확정되어 시작을 기다리는 모임: 곧 시작하는 것부터
export async function getOpenMeetings(myUserId: number | null) {
  const now = new Date()
  const rows = await prisma.meeting.findMany({
    where: { startAt: { gt: now }, deletedAt: null },
    orderBy: [{ startAt: 'asc' }, { id: 'asc' }],
    select: listFields,
  })
  // 시작 전이어도 무산된 모임은 지난 모임으로 가요
  return rows
    .filter((row) => !isPast({ ...row, participantCount: row.members.length }, now))
    .map((row) => toShown(row, myUserId, now))
}

// 지난 모임: 최근 것부터
export async function getPastMeetings(myUserId: number | null) {
  const now = new Date()
  const rows = await prisma.meeting.findMany({
    where: { confirmAt: { lte: now }, deletedAt: null },
    orderBy: [{ startAt: 'desc' }, { id: 'desc' }],
    select: listFields,
  })
  return rows
    .filter((row) => isPast({ ...row, participantCount: row.members.length }, now))
    .map((row) => toShown(row, myUserId, now))
}

// 모임 하나를 자세히 보여 줄 때 읽을 칸들. 내용과 모인 사람까지 있어요
const detailFields = {
  ...listFields,
  content: true,
  members: {
    // 먼저 온 사람부터. 방장이 항상 첫 번째예요
    orderBy: [{ joinedAt: 'asc' }, { id: 'asc' }],
    // User에서는 여기 적은 칸만 읽어요. 비밀번호 같은 칸이 섞여 나가면 안 돼요
    select: {
      userId: true,
      user: { select: { classNo: true, nickname: true, name: true } },
    },
  },
} satisfies Prisma.MeetingSelect

type DetailRow = Prisma.MeetingGetPayload<{ select: typeof detailFields }>

function toDetail(row: DetailRow, myUserId: number | null, now: Date) {
  const meeting = toShown(row, myUserId, now)

  // 실명은 성사된 모임을 같이 하는 사람에게만 보내요
  const canSeeNames = meeting.status === 'confirmed' && meeting.myRole !== null
  const members = row.members.map(({ userId, user }) => ({
    classNo: user.classNo,
    nickname: user.nickname,
    name: canSeeNames ? user.name : null,
    isMe: userId === myUserId,
  }))

  return { ...meeting, members }
}

// 모임 하나 보기
export async function getMeeting(meetingId: number, myUserId: number | null) {
  const row = await prisma.meeting.findUnique({
    where: { id: meetingId, deletedAt: null },
    select: detailFields,
  })
  if (!row) throw new HttpError(404, '존재하지 않는 모임입니다.')

  return toDetail(row, myUserId, new Date())
}

// 확정 시간이 지났거나 방장이 삭제했는데, 내가 아직 결과 창을 닫지 않은 모임: 먼저 정해진 것부터.
// 삭제한 방장 본인에게는 알리지 않아요
export async function getMyResults(myUserId: number) {
  const now = new Date()
  const rows = await prisma.meeting.findMany({
    where: {
      members: { some: { userId: myUserId, resultClosedAt: null } },
      OR: [
        { deletedAt: null, confirmAt: { lte: now } },
        { deletedAt: { not: null }, hostId: { not: myUserId } },
      ],
    },
    select: detailFields,
  })
  const decidedAt = (row: DetailRow) => (row.deletedAt ?? row.confirmAt).getTime()
  return rows
    .sort((a, b) => decidedAt(a) - decidedAt(b) || a.id - b.id)
    .map((row) => toDetail(row, myUserId, now))
}
