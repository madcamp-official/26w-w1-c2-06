import { Router } from 'express'
import { getUserId, requireUser } from '../global/auth.ts'
import { sendOk } from '../global/http.ts'
import { getMyStatus } from '../status/myStatus.ts'
import { getCrowds } from './crowds.ts'

export const placeRouter = Router()

// 지도 보기: 다른 사람들(others)과 나(me)
placeRouter.get('/api/map', requireUser, async (_req, res) => {
  const userId = getUserId(res)
  const others = await getCrowds(userId)
  const me = await getMyStatus(userId)
  sendOk(res, '지도를 조회했습니다.', { others, me })
})
