import { Router } from 'express'
import { findUserId } from '../global/auth.ts'
import { sendOk } from '../global/http.ts'
import { checkLogIn, createAccount, getMe, isLoginIdFree, isNicknameFree } from './account.ts'
import { checkSignUp, toLoginId } from './checkSignUp.ts'
import { endSession, startSession } from './session.ts'

export const authRouter = Router()

// 내 정보. 로그인 안 했으면 null이에요. 새로고침했을 때 로그인했는지 알 수 있어요
authRouter.get('/api/me', async (req, res) => {
  const userId = await findUserId(req)
  sendOk(res, '내 정보를 조회했습니다.', userId === null ? null : await getMe(userId))
})

// 중복 확인. 쓸 수 있으면 true예요
authRouter.get('/api/auth/login-id/:loginId', async (req, res) => {
  sendOk(res, '아이디를 확인했습니다.', await isLoginIdFree(toLoginId(req.params.loginId)))
})
authRouter.get('/api/auth/nickname/:nickname', async (req, res) => {
  sendOk(res, '닉네임을 확인했습니다.', await isNicknameFree(req.params.nickname.trim()))
})

// 회원가입. 가입하면 바로 로그인돼요
authRouter.post('/api/auth/signup', async (req, res) => {
  const userId = await createAccount(checkSignUp(req.body))
  await startSession(res, userId)
  sendOk(res, '가입했습니다.', await getMe(userId))
})

authRouter.post('/api/auth/login', async (req, res) => {
  const userId = await checkLogIn(req.body)
  await startSession(res, userId)
  sendOk(res, '로그인했습니다.', await getMe(userId))
})

authRouter.post('/api/auth/logout', async (req, res) => {
  await endSession(req, res)
  sendOk(res, '로그아웃했습니다.')
})
