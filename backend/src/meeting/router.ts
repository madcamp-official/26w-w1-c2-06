import { Router } from 'express'
import { findUserId } from '../global/auth.ts'
import { HttpError, sendOk } from '../global/http.ts'
import { getMeeting, getOpenMeetings, getPastMeetings } from './readMeetings.ts'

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
