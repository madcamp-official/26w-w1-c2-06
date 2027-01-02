import { prisma } from '../global/db.ts'
import { HttpError } from '../global/http.ts'
import { toLoginId, type SignUp } from './checkSignUp.ts'
import { hashPassword, isSamePassword } from './password.ts'

// 로그인한 본인에게만 보내는 칸들. 비밀번호는 어디에도 보내지 않아요
const myFields = { classNo: true, name: true, nickname: true }

export function getMe(userId: number) {
  return prisma.user.findUnique({ where: { id: userId }, select: myFields })
}

export async function isLoginIdFree(loginId: string) {
  return (await prisma.user.count({ where: { loginId } })) === 0
}

export async function isNicknameFree(nickname: string) {
  return (await prisma.user.count({ where: { nickname } })) === 0
}

// 이미 있는 것과 겹쳐서 DB가 거절했을 때, 무엇이 겹쳤는지 알려 줘요
async function findTakenReason({ classNo, name, loginId }: SignUp) {
  if ((await prisma.user.count({ where: { classNo, name } })) > 0) {
    return '이미 가입한 이름입니다. 전에 만든 아이디로 로그인해 주세요.'
  }
  return (await isLoginIdFree(loginId)) ? '이미 있는 닉네임입니다.' : '이미 있는 아이디입니다.'
}

// 회원가입. 새 사용자 번호를 돌려줘요.
// 겹치는지는 DB의 UNIQUE가 확인해요. 두 명이 동시에 가입해도 한 명만 돼요
export async function createAccount(signUp: SignUp) {
  const { password, ...user } = signUp
  const passwordHash = await hashPassword(password)
  try {
    const { id } = await prisma.user.create({ data: { ...user, passwordHash } })
    return id
  } catch (err) {
    const isTaken = (err as { code?: string }).code === 'P2002'
    throw isTaken ? new HttpError(409, await findTakenReason(signUp)) : err
  }
}

// 아이디와 비밀번호가 맞으면 사용자 번호를 돌려줘요.
// 아이디가 틀렸는지 비밀번호가 틀렸는지는 알려 주지 않아요
export async function checkLogIn(body: unknown) {
  const input = (body ?? {}) as Record<string, unknown>
  const password = typeof input.password === 'string' ? input.password : ''

  const user = await prisma.user.findUnique({ where: { loginId: toLoginId(input.loginId) } })
  if (!user?.passwordHash || !(await isSamePassword(password, user.passwordHash))) {
    throw new HttpError(401, '아이디나 비밀번호가 맞지 않습니다.')
  }
  return user.id
}
