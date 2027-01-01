import { Router } from 'express'
import { getUserId, requireUser } from '../global/auth.ts'
import { sendOk } from '../global/http.ts'
import { checkChoice } from './checkChoice.ts'
import { clearMyStatus, setMyStatus } from './myStatus.ts'

export const statusRouter = Router()

// 상태 남기기, 바꾸기
statusRouter.put('/api/me/status', requireUser, async (req, res) => {
  const choice = checkChoice(req.body)
  const myStatus = await setMyStatus(getUserId(res), choice)
  sendOk(res, '상태를 남겼습니다.', myStatus)
})

// 상태 지우기
statusRouter.delete('/api/me/status', requireUser, async (_req, res) => {
  await clearMyStatus(getUserId(res))
  sendOk(res, '상태를 지웠습니다.')
})
