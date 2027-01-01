// 모임 API 검사. 시험용 DB(camp_mood_test)에서만 돌려요. 시작할 때 내용을 모두 지워요: npm run win:test
import assert from 'node:assert/strict'
import type { AddressInfo } from 'node:net'
import { after, before, beforeEach, test } from 'node:test'
import { app } from './app.ts'
import { prisma } from './global/db.ts'

assert.match(process.env.DATABASE_URL ?? '', /_test$/)
const MINUTE = 60 * 1000
const server = app.listen(0)
const ids: number[] = [] // 시험용 사용자 4명의 번호

type Shown = {
  id: number
  title: string
  content?: string
  participantCount: number
  myRole: string | null
  status: string
  members: {
    classNo: number
    nickname: string
    name: string | null
    isMe: boolean
  }[]
}

// user: 몇 번째 시험용 사용자로 보낼지. null이면 로그인하지 않은 사람이에요
async function call<T = Shown>(user: number | null, method: string, path: string) {
  const { port } = server.address() as AddressInfo
  const res = await fetch(`http://localhost:${port}/api/meetings${path}`, {
    method,
    headers: { ...(user !== null && { 'x-dev-user': String(ids[user]) }) },
  })
  const text = await res.text()
  return { code: res.status, text, data: (JSON.parse(text) as { data: T }).data }
}

// 모임을 DB에 바로 넣어요. confirm, start는 지금부터 몇 분 뒤인지예요
async function addMeeting(
  title: string,
  confirm: number,
  start: number,
  users: number[], // 첫 번째가 방장
) {
  const { id } = await prisma.meeting.create({
    data: {
      title,
      content: '내용',
      location: '장소',
      minPeople: 2,
      maxPeople: 3,
      hostId: ids[users[0]],
      confirmAt: new Date(Date.now() + confirm * MINUTE),
      startAt: new Date(Date.now() + start * MINUTE),
      members: { create: users.map((user) => ({ userId: ids[user] })) },
    },
  })
  return id
}

before(async () => {
  await prisma.meeting.deleteMany()
  await prisma.user.deleteMany()
  for (const [nickname, classNo] of [['가', 1], ['나', 2], ['다', 3], ['라', 1]] as const) {
    const data = { name: '비밀이름', passwordHash: '비밀번호', nickname, classNo }
    ids.push((await prisma.user.create({ data })).id)
  }
})
beforeEach(() => prisma.meeting.deleteMany())
after(async () => {
  // 모임이 남아 있으면 지도 검사에서 사용자를 지울 수 없어요
  await prisma.meeting.deleteMany()
  server.close()
  await prisma.$disconnect()
})

test('목록은 모집 중과 확정만, 곧 시작하는 것부터 보여 준다', async () => {
  await addMeeting('모집 중', 60, 90, [0])
  await addMeeting('확정', -5, 10, [0, 1])
  await addMeeting('무산', -5, 10, [0])
  await addMeeting('지난 모임', -90, -60, [0, 1])
  const { code, data } = await call<Shown[]>(null, 'GET', '')
  assert.equal(code, 200)
  assert.deepEqual(
    data.map(({ title, status }) => [title, status]),
    [
      ['확정', 'confirmed'],
      ['모집 중', 'recruiting'],
    ],
  )
})

test('지난 모임은 끝났거나 무산된 모임만, 최근 것부터 보여 준다', async () => {
  await addMeeting('모집 중', 60, 90, [0])
  await addMeeting('확정', -5, 10, [0, 1])
  await addMeeting('지난 모임', -90, -60, [0, 1])
  await addMeeting('무산', -5, 10, [0])
  const { data } = await call<Shown[]>(null, 'GET', '/past')
  assert.deepEqual(
    data.map(({ title, status }) => [title, status]),
    [
      ['무산', 'canceled'],
      ['지난 모임', 'confirmed'],
    ],
  )
})

test('목록에 인원수와 내 역할이 있고, 이름과 회원 번호는 없다', async () => {
  await addMeeting('모임', 60, 90, [0, 1])
  const roleOf = async (user: number | null) =>
    (await call<Shown[]>(user, 'GET', '')).data[0].myRole
  assert.equal(await roleOf(0), 'host')
  assert.equal(await roleOf(1), 'member')
  assert.equal(await roleOf(2), null)
  assert.equal(await roleOf(null), null)

  const { data, text } = await call<Shown[]>(0, 'GET', '')
  assert.equal(data[0].participantCount, 2)
  assert.doesNotMatch(text, /비밀|userId|hostId|members/)
})

test('모임 보기에는 내용과 모인 사람이 온 순서대로 있다', async () => {
  const id = await addMeeting('모임', 60, 90, [2, 0])
  const { code, data, text } = await call(0, 'GET', `/${id}`)
  assert.equal(code, 200)
  assert.equal(data.content, '내용')
  assert.deepEqual(
    data.members.map(({ classNo, nickname, isMe }) => [classNo, nickname, isMe]),
    [
      [3, '다', false],
      [1, '가', true],
    ],
  )
  assert.doesNotMatch(text, /비밀|userId|hostId/)
})

test('실명은 성사된 모임의 참여자에게만 보낸다', async () => {
  const recruiting = await addMeeting('모집 중', 60, 90, [0, 1])
  const confirmed = await addMeeting('확정', -5, 10, [0, 1])
  const canceled = await addMeeting('무산', -5, 10, [0])
  const past = await addMeeting('지난 모임', -90, -60, [0, 1])
  const seesNames = async (user: number | null, id: number) =>
    (await call(user, 'GET', `/${id}`)).text.includes('비밀이름')

  assert.equal(await seesNames(0, confirmed), true)
  assert.equal(await seesNames(1, confirmed), true)
  assert.equal(await seesNames(1, past), true)
  assert.equal(await seesNames(2, confirmed), false) // 참여하지 않은 사람
  assert.equal(await seesNames(null, confirmed), false) // 로그인하지 않은 사람
  assert.equal(await seesNames(0, recruiting), false)
  assert.equal(await seesNames(0, canceled), false)
})

test('없는 모임은 404', async () => {
  for (const path of ['/999999999', '/abc', '/0', '/-1', '/1.5', '/99999999999999'])
    assert.equal((await call(0, 'GET', path)).code, 404)
})
