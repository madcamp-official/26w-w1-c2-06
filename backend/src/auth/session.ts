import { createHash, randomBytes } from 'node:crypto'
import type { CookieOptions, Request, Response } from 'express'
import { prisma } from '../global/db.ts'
import { HttpError } from '../global/http.ts'

// 로그인은 퇴소하는 2월 1일 밤 12시까지 유지돼요. 늘리려면 이 날짜만 고치면 돼요
const LOGIN_END = new Date('2027-02-02T00:00:00+09:00')

const COOKIE = 'camp_session'
const cookieOptions: CookieOptions = {
  httpOnly: true, // 화면의 코드에서는 쿠키를 읽을 수 없어요
  sameSite: 'lax', // 다른 사이트가 내 이름으로 요청을 보내지 못하게 해요
  secure: process.env.NODE_ENV === 'production', // 배포하면 https에서만 보내요
}

// DB에는 쿠키의 번호를 그대로 두지 않아요. DB가 새어 나가도 그 번호로 로그인할 수 없게요
function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

function readToken(req: Request) {
  return req.get('cookie')?.match(/(?:^|;\s*)camp_session=([\w-]+)/)?.[1]
}

// 로그인 상태로 만들어요: DB에 한 줄 적고 브라우저에 쿠키를 줘요
export async function startSession(res: Response, userId: number) {
  if (new Date() >= LOGIN_END) throw new HttpError(403, '캠프가 끝나서 로그인할 수 없습니다.')

  const token = randomBytes(32).toString('base64url')
  await prisma.session.create({ data: { id: hashToken(token), userId } })
  res.cookie(COOKIE, token, { ...cookieOptions, expires: LOGIN_END })
}

// 쿠키를 보고 누구인지 찾아요. 로그인 안 했으면 null이에요
export async function findSessionUserId(req: Request) {
  const token = readToken(req)
  if (!token || new Date() >= LOGIN_END) return null

  const session = await prisma.session.findUnique({ where: { id: hashToken(token) } })
  return session?.userId ?? null
}

// 로그아웃. 이 브라우저만 로그아웃되고, 다른 기기는 그대로예요
export async function endSession(req: Request, res: Response) {
  const token = readToken(req)
  if (token) await prisma.session.deleteMany({ where: { id: hashToken(token) } })
  res.clearCookie(COOKIE, cookieOptions)
}
