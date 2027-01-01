import type { Request, RequestHandler, Response } from 'express'
import { prisma } from './db.ts'
import { HttpError } from './http.ts'

// 구글 로그인을 만들기 전까지 쓰는 임시 로그인:
// x-dev-user 헤더에 적힌 번호의 사용자로 봐요. DEV_LOGIN=1일 때만 돼요.
async function findDevUser(header: string | undefined) {
  if (process.env.DEV_LOGIN !== '1') return null

  const id = Number(header)
  if (!Number.isSafeInteger(id)) return null

  return prisma.user.findUnique({ where: { id } })
}

// 누가 보낸 요청인지. 로그인 안 했으면 null이에요
export async function findUserId(req: Request) {
  const user = await findDevUser(req.get('x-dev-user'))
  return user?.id ?? null
}

// 로그인한 사람만 지나가게 해요. 구글 로그인을 만들면 findDevUser만 바꾸면 돼요.
export const requireUser: RequestHandler = async (req, res, next) => {
  const userId = await findUserId(req)
  if (userId === null) throw new HttpError(401, '로그인이 필요합니다.')

  res.locals.userId = userId
  next()
}

// requireUser를 지나온 사람의 번호
export function getUserId(res: Response): number {
  return res.locals.userId
}
