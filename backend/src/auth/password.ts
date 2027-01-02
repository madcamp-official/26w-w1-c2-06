import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const scramble = promisify<string, string, number, Buffer>(scrypt)

// 비밀번호를 알아볼 수 없게 바꿔요. 되돌릴 수 없어서 DB를 보는 우리도 비밀번호를 몰라요.
// salt는 사람마다 다른 글자예요. 같은 비밀번호를 써도 저장되는 글자가 달라져요
export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex')
  const hash = await scramble(password, salt, 64)
  return `${salt}:${hash.toString('hex')}`
}

// 로그인할 때 쓴 비밀번호를 똑같이 바꿔서 저장된 것과 같은지 봐요
export async function isSamePassword(password: string, saved: string) {
  const [salt, hash] = saved.split(':')
  return timingSafeEqual(await scramble(password, salt, 64), Buffer.from(hash, 'hex'))
}
