import { Router } from 'express'
import { getUserId, requireUser } from '../global/auth.ts'
import { sendOk } from '../global/http.ts'
import { tellMapChanged, tellPersonChanged } from '../place/live.ts'
import { checkChoice } from './checkChoice.ts'
import { clearMyStatus, setMyStatus } from './myStatus.ts'

export const statusRouter = Router()

// 상태 남기기, 바꾸기
statusRouter.put('/api/me/status', requireUser, async (req, res) => {
  const choice = checkChoice(req.body)
  const { person, saved } = await setMyStatus(getUserId(res), choice)
  tellPersonChanged({ ...person, ...choice })
  sendOk(res, '상태를 남겼습니다.', saved)
})

// 상태 지우기
statusRouter.delete('/api/me/status', requireUser, async (_req, res) => {
  await clearMyStatus(getUserId(res))
  tellMapChanged()
  sendOk(res, '상태를 지웠습니다.')
})
