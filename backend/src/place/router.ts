import { Router } from 'express'
import { findUserId } from '../global/auth.ts'
import { sendOk } from '../global/http.ts'
import { getMyStatus } from '../status/myStatus.ts'
import { addScreen } from './live.ts'
import { getPeopleOnMap } from './people.ts'

export const placeRouter = Router()

// 지도 보기: 다른 사람들(others)과 나(me). 로그인 안 한 사람도 볼 수 있고, 그때 me는 null이에요
placeRouter.get('/api/map', async (req, res) => {
  const userId = await findUserId(req)
  const others = await getPeopleOnMap(userId)
  const me = userId === null ? null : await getMyStatus(userId)
  sendOk(res, '지도를 조회했습니다.', { others, me })
})

// 지도가 바뀔 때마다 알림 받기
placeRouter.get('/api/map/live', (_req, res) => addScreen(res))
