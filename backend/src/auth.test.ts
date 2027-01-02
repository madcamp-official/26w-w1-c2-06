// 로그인 API 검사. 시험용 DB(camp_mood_test)에서만 돌려요. 시작할 때 내용을 모두 지워요
import assert from 'node:assert/strict'
import type { AddressInfo } from 'node:net'
import { after, beforeEach, test } from 'node:test'
import { app } from './app.ts'
import { prisma } from './global/db.ts'

assert.match(process.env.DATABASE_URL ?? '', /_test$/)
process.env.DEV_LOGIN = '0' // 쿠키만으로 로그인되는지 봐요
const server = app.listen(0)

const person = {
  loginId: 'camper_1',
  password: 'test-pass-1',
  classNo: 2,
  name: '김몰입',
  nickname: '밤샘요정',
}
const me = { classNo: 2, name: '김몰입', nickname: '밤샘요정' }

async function call(method: string, path: string, body?: unknown, cookie = '') {
  const res = await fetch(`http://localhost:${(server.address() as AddressInfo).port}${path}`, {
    method,
    headers: { 'content-type': 'application/json', cookie },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const setCookie = res.headers.get('set-cookie') ?? ''
  const text = await res.text()
  const { message, data } = JSON.parse(text)
  return { code: res.status, text, message, data, setCookie, cookie: setCookie.split(';')[0] }
}
const signUp = (change = {}) => call('POST', '/api/auth/signup', { ...person, ...change })
const logIn = (loginId: string, password: string) =>
  call('POST', '/api/auth/login', { loginId, password })

beforeEach(async () => {
  await prisma.meeting.deleteMany()
  await prisma.user.deleteMany()
})
after(async () => {
  server.close()
  await prisma.$disconnect()
})

test('가입하면 바로 로그인되고, 쿠키로 내 정보를 볼 수 있다', async () => {
  const joined = await signUp()
  assert.equal(joined.code, 200)
  assert.deepEqual(joined.data, me)
  assert.match(joined.setCookie, /HttpOnly/)
  assert.match(joined.setCookie, /Expires=Mon, 01 Feb 2027 15:00:00 GMT/)
  assert.deepEqual((await call('GET', '/api/me', undefined, joined.cookie)).data, me)
  assert.equal((await call('GET', '/api/me')).data, null)
})

test('비밀번호와 쿠키 번호를 그대로 저장하거나 보내지 않는다', async () => {
  const { text, cookie } = await signUp()
  const user = await prisma.user.findFirstOrThrow({ include: { sessions: true } })
  assert.ok(!JSON.stringify(user).includes(person.password))
  assert.ok(!user.sessions[0].id.includes(cookie.split('=')[1]))
  assert.ok(!text.includes('password') && !text.includes(user.passwordHash!))
})

test('같은 분반에 같은 이름은 한 번만 가입할 수 있다', async () => {
  await signUp()
  const again = await signUp({ loginId: 'camper_2', nickname: '다른닉네임' })
  assert.equal(again.code, 409)
  assert.match(again.message, /전에 만든 아이디/)
  const otherClass = await signUp({ loginId: 'camper_3', nickname: '옆분반', classNo: 3 })
  assert.equal(otherClass.code, 200)
})

test('이미 있는 아이디와 닉네임은 쓸 수 없다', async () => {
  await signUp()
  const sameId = await signUp({ loginId: 'CAMPER_1', name: '이몰입', nickname: '다른닉네임' })
  assert.deepEqual([sameId.code, sameId.message], [409, '이미 있는 아이디입니다.'])
  const sameNickname = await signUp({ loginId: 'camper_2', name: '이몰입' })
  assert.deepEqual([sameNickname.code, sameNickname.message], [409, '이미 있는 닉네임입니다.'])
  const nickname = encodeURIComponent(person.nickname)
  assert.equal((await call('GET', '/api/auth/login-id/Camper_1')).data, false)
  assert.equal((await call('GET', '/api/auth/login-id/camper_2')).data, true)
  assert.equal((await call('GET', `/api/auth/nickname/${nickname}`)).data, false)
})

test('가입 버튼을 동시에 여러 번 눌러도 한 명만 생긴다', async () => {
  const results = await Promise.all([1, 2, 3, 4].map(() => signUp()))
  assert.deepEqual(results.map(({ code }) => code).sort(), [200, 409, 409, 409])
  assert.equal(await prisma.user.count(), 1)
})

test('아이디와 비밀번호가 맞아야 로그인된다', async () => {
  await signUp()
  assert.deepEqual((await logIn('Camper_1', person.password)).data, me)
  const wrongPassword = await logIn('camper_1', 'wrong-pass')
  const wrongId = await logIn('nobody', person.password)
  assert.deepEqual([wrongPassword.code, wrongId.code], [401, 401])
  assert.equal(wrongPassword.message, wrongId.message)
  assert.equal(wrongPassword.setCookie, '')
})

test('비밀번호가 없는 사람(구글 가입)은 아이디로 로그인할 수 없다', async () => {
  const { classNo, name, nickname } = person
  await prisma.user.create({ data: { classNo, name, nickname, googleId: 'g1' } })
  assert.equal((await logIn('', '')).code, 401)
})

test('로그아웃하면 그 기기만 로그아웃된다', async () => {
  const laptop = await signUp()
  const phone = await logIn(person.loginId, person.password)
  await call('POST', '/api/auth/logout', undefined, laptop.cookie)
  assert.equal((await call('GET', '/api/me', undefined, laptop.cookie)).data, null)
  assert.deepEqual((await call('GET', '/api/me', undefined, phone.cookie)).data, me)
})

test('로그인한 사람만 상태를 남길 수 있다', async () => {
  const { cookie } = await signUp()
  const study = { placeId: 'n1', status: 'study' }
  assert.equal((await call('PUT', '/api/me/status', study, cookie)).code, 200)
  assert.equal((await call('PUT', '/api/me/status', study)).code, 401)
  assert.equal((await call('PUT', '/api/me/status', study, 'camp_session=fake')).code, 401)
})

test('규칙에 맞지 않는 가입은 400이고 저장하지 않는다', async () => {
  const wrongs = [
    { loginId: 'abc' },
    { loginId: '한글아이디' },
    { password: 'short' },
    { password: 'a'.repeat(65) },
    { password: 12345678 },
    { classNo: 4 },
    { classNo: '2' },
    { name: '  ' },
    { nickname: '아홉글자닉네임이다' },
  ]
  for (const wrong of wrongs) {
    assert.equal((await signUp(wrong)).code, 400, JSON.stringify(wrong))
  }
  assert.equal((await call('POST', '/api/auth/signup')).code, 400)
  assert.equal(await prisma.user.count(), 0)
})
