import { Router } from 'express'
import { findUserId, getUserId, requireUser } from '../global/auth.ts'
import { HttpError, sendOk } from '../global/http.ts'
import { tellMeetingsChanged } from '../place/live.ts'
import { checkMeeting } from './checkMeeting.ts'
import { closeResult } from './closeResult.ts'
import { createMeeting } from './createMeeting.ts'
import { deleteMeeting } from './deleteMeeting.ts'
import { joinMeeting, leaveMeeting } from './joinMeeting.ts'
import { getMeeting, getMyResults, getOpenMeetings, getPastMeetings } from './readMeetings.ts'

export const meetingRouter = Router()

// 주소의 모임 번호를 숫자로 바꿔요. /api/meetings/abc처럼 이상한 번호면 없는 모임이에요
function toMeetingId(text: unknown) {
  if (typeof text !== 'string' || !/^[1-9]\d{0,8}$/.test(text)) {
    throw new HttpError(404, '존재하지 않는 모임입니다.')
  }
  return Number(text)
}

// 모집 중인 모임 목록. 로그인하지 않아도 볼 수 있어요
meetingRouter.get('/api/meetings', async (req, res) => {
  const meetings = await getOpenMeetings(await findUserId(req))
  sendOk(res, '모임 목록을 조회했습니다.', meetings)
})

// 지난 모임 목록. 아래의 :meetingId보다 먼저 있어야 past를 모임 번호로 착각하지 않아요
meetingRouter.get('/api/meetings/past', async (req, res) => {
  const meetings = await getPastMeetings(await findUserId(req))
  sendOk(res, '지난 모임 목록을 조회했습니다.', meetings)
})

// 모임 하나 보기
meetingRouter.get('/api/meetings/:meetingId', async (req, res) => {
  const meetingId = toMeetingId(req.params.meetingId)
  const meeting = await getMeeting(meetingId, await findUserId(req))
  sendOk(res, '모임을 조회했습니다.', meeting)
})

// 모임 만들기. 로그인한 사람만 할 수 있어요. 화면은 목록으로 돌아가니까 번호만 돌려줘요
meetingRouter.post('/api/meetings', requireUser, async (req, res) => {
  const userId = getUserId(res)
  const newMeeting = checkMeeting(req.body, new Date())
  const meetingId = await createMeeting(userId, newMeeting)
  tellMeetingsChanged()
  sendOk(res, '모임을 만들었습니다.', { id: meetingId })
})

// 참여하기. 바뀐 모임을 돌려줘서 화면을 바로 고칠 수 있어요
meetingRouter.post('/api/meetings/:meetingId/participants', requireUser, async (req, res) => {
  const meetingId = toMeetingId(req.params.meetingId)
  const userId = getUserId(res)
  await joinMeeting(meetingId, userId)
  tellMeetingsChanged()
  sendOk(res, '모임에 참여했습니다.', await getMeeting(meetingId, userId))
})

// 참여 취소. 내 것만 취소할 수 있어서 주소에 회원 번호 대신 me를 써요
meetingRouter.delete('/api/meetings/:meetingId/participants/me', requireUser, async (req, res) => {
  const meetingId = toMeetingId(req.params.meetingId)
  const userId = getUserId(res)
  await leaveMeeting(meetingId, userId)
  tellMeetingsChanged()
  sendOk(res, '참여를 취소했습니다.', await getMeeting(meetingId, userId))
})

// 모임 삭제. 방장만 할 수 있어요
meetingRouter.delete('/api/meetings/:meetingId', requireUser, async (req, res) => {
  await deleteMeeting(toMeetingId(req.params.meetingId), getUserId(res))
  tellMeetingsChanged()
  sendOk(res, '모임을 삭제했습니다.')
})

// 내가 아직 닫지 않은 확정, 무산, 삭제 결과. 삭제한 방장 본인만 빼고 방장과 참여자 모두 받아요
meetingRouter.get('/api/me/meeting-results', requireUser, async (_req, res) => {
  const results = await getMyResults(getUserId(res))
  sendOk(res, '모임 결과를 조회했습니다.', results)
})

// 결과 창의 X를 눌렀을 때. 내 것만 닫혀요
meetingRouter.delete('/api/me/meeting-results/:meetingId', requireUser, async (req, res) => {
  await closeResult(toMeetingId(req.params.meetingId), getUserId(res))
  sendOk(res, '모임 결과를 닫았습니다.')
})
