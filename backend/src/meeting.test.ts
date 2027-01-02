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
async function call<T = Shown>(
  user: number | null,
  method: string,
  path: string,
  body?: unknown,
) {
  const { port } = server.address() as AddressInfo
  // /api로 시작하지 않으면 /api/meetings 뒤에 붙여요
  const url = path.startsWith('/api') ? path : `/api/meetings${path}`
  const res = await fetch(`http://localhost:${port}${url}`, {
    method,
    headers: {
      'content-type': 'application/json',
      ...(user !== null && { 'x-dev-user': String(ids[user]) }),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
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

const minutesLater = (minutes: number) =>
  new Date(Date.now() + minutes * MINUTE).toISOString()

// 모임 만들기 화면에서 보내는 값. 바꿀 칸만 넘겨요
const form = (changed: object = {}) => ({
  title: '야식 먹을 사람',
  content: '치킨 먹어요',
  location: 'N1 로비',
  startAt: minutesLater(60),
  confirmAt: minutesLater(30),
  minPeople: 3,
  maxPeople: 5,
  ...changed,
})

before(async () => {
  await prisma.meeting.deleteMany()
  await prisma.user.deleteMany()
  for (const [nickname, classNo] of [['가', 1], ['나', 2], ['다', 3], ['라', 1]] as const) {
    const data = { name: `비밀이름${nickname}`, passwordHash: '비밀번호', nickname, classNo }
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

test('모임을 만들면 만든 사람이 방장이자 첫 참여자가 된다', async () => {
  const created = await call(0, 'POST', '', form({ title: '  야식  ' }))
  assert.equal(created.code, 200)
  const { data } = await call(0, 'GET', `/${created.data.id}`)
  assert.equal(data.title, '야식') // 앞뒤 빈칸은 빼고 저장해요
  assert.equal(data.status, 'recruiting')
  assert.equal(data.myRole, 'host')
  assert.equal(data.participantCount, 1)
  assert.equal(data.members[0].nickname, '가')
  assert.deepEqual(
    (await call<Shown[]>(1, 'GET', '')).data.map(({ id }) => id),
    [data.id],
  )
})

test('규칙에 딱 맞는 값은 받는다', async () => {
  const startAt = minutesLater(60)
  const confirmAt = new Date(Date.parse(startAt) - 10 * MINUTE).toISOString()
  const edge = {
    title: '가'.repeat(20),
    content: '나'.repeat(500),
    location: '다'.repeat(50),
    startAt,
    confirmAt,
    minPeople: 2,
    maxPeople: 10,
  }
  assert.equal((await call(0, 'POST', '', edge)).code, 200)
  assert.equal((await call(0, 'POST', '', form({ minPeople: 4, maxPeople: 4 }))).code, 200)
})

test('규칙에 맞지 않는 모임은 400이고 저장하지 않는다', async () => {
  const wrongs = [
    { title: '   ' },
    { title: '가'.repeat(21) },
    { content: undefined },
    { content: '나'.repeat(501) },
    { location: 3 },
    { location: '다'.repeat(51) },
    { minPeople: 1 },
    { minPeople: 2.5 },
    { maxPeople: 11 },
    { maxPeople: '5' },
    { minPeople: 5, maxPeople: 4 },
    { startAt: '내일' },
    { startAt: '2027-01-01T23:00:00' }, // 시간대가 없어요
    { startAt: minutesLater(39) }, // 확정 시간과 9분 차이
    { confirmAt: minutesLater(-1) },
    { startAt: minutesLater(14 * 24 * 60) }, // 2주 뒤
  ]
  for (const wrong of wrongs)
    assert.equal((await call(0, 'POST', '', form(wrong))).code, 400, JSON.stringify(wrong))
  assert.equal((await call(0, 'POST', '')).code, 400) // 아무것도 안 보냄
  assert.equal(await prisma.meeting.count(), 0)
})

test('로그인하지 않으면 모임을 만들 수 없다', async () => {
  assert.equal((await call(null, 'POST', '', form())).code, 401)
  assert.equal(await prisma.meeting.count(), 0)
})

const join = (user: number | null, id: number) => call(user, 'POST', `/${id}/participants`)
const leave = (user: number | null, id: number) =>
  call(user, 'DELETE', `/${id}/participants/me`)

test('참여하면 인원이 늘고, 취소하면 다시 줄어든다', async () => {
  const id = await addMeeting('모임', 60, 90, [0])
  const joined = await join(1, id)
  assert.equal(joined.code, 200)
  assert.equal(joined.data.participantCount, 2)
  assert.equal(joined.data.myRole, 'member')

  const left = await leave(1, id)
  assert.equal(left.code, 200)
  assert.equal(left.data.participantCount, 1)
  assert.equal(left.data.myRole, null)
  assert.equal((await join(1, id)).code, 200) // 취소한 뒤 다시 참여할 수 있어요
})

test('두 번 참여할 수 없고, 참여하지 않았으면 취소할 수 없다', async () => {
  const id = await addMeeting('모임', 60, 90, [0, 1])
  assert.equal((await join(0, id)).code, 409)
  assert.equal((await join(1, id)).code, 409)
  assert.equal((await leave(2, id)).code, 409)
  assert.equal((await leave(0, id)).code, 409) // 방장은 취소 대신 삭제
  assert.equal(await prisma.meetingMember.count(), 2)
})

test('자리가 다 차면 참여할 수 없다', async () => {
  const id = await addMeeting('모임', 60, 90, [0, 1, 2]) // 최대 3명
  assert.equal((await join(3, id)).code, 409)
})

test('마지막 한 자리에 동시에 눌러도 한 명만 들어간다', async () => {
  const id = await addMeeting('모임', 60, 90, [0, 1])
  const codes = (await Promise.all([join(2, id), join(3, id)])).map(({ code }) => code)
  assert.deepEqual(codes.sort(), [200, 409])
  assert.equal(await prisma.meetingMember.count(), 3)
})

test('같은 사람이 동시에 여러 번 눌러도 한 번만 참여된다', async () => {
  const id = await addMeeting('모임', 60, 90, [0])
  const results = await Promise.all([join(1, id), join(1, id), join(1, id)])
  assert.deepEqual(results.map(({ code }) => code).sort(), [200, 409, 409])
  assert.equal(await prisma.meetingMember.count(), 2)
})

test('확정 시간이 지나면 참여도 취소도 할 수 없다', async () => {
  const id = await addMeeting('확정', -1, 30, [0, 1])
  assert.equal((await join(2, id)).code, 409)
  assert.equal((await leave(1, id)).code, 409)
  assert.equal(await prisma.meetingMember.count(), 2)
})

test('로그인하지 않았거나 없는 모임이면 참여와 취소를 거절한다', async () => {
  const id = await addMeeting('모임', 60, 90, [0])
  assert.equal((await join(null, id)).code, 401)
  assert.equal((await leave(null, id)).code, 401)
  assert.equal((await join(1, 999999999)).code, 404)
  assert.equal((await leave(1, 999999999)).code, 404)
})

const remove = (user: number | null, id: number) => call(user, 'DELETE', `/${id}`)

test('방장이 삭제하면 어느 화면에서도 모임이 보이지 않는다', async () => {
  const other = await addMeeting('다른 모임', 60, 90, [1])
  const id = await addMeeting('모임', 60, 90, [0, 1])
  assert.equal((await remove(0, id)).code, 200)
  assert.equal((await call(0, 'GET', `/${id}`)).code, 404)
  assert.equal((await remove(0, id)).code, 404)
  // 다른 모임은 그대로예요
  assert.equal((await call(0, 'GET', `/${other}`)).data.participantCount, 1)
  const ids = async (path: string) =>
    (await call<Shown[]>(1, 'GET', path)).data.map((meeting) => meeting.id)
  assert.deepEqual(await ids(''), [other])

  // 시간이 지나도 지난 모임에 나오지 않아요
  const past = { confirmAt: new Date(Date.now() - 2 * MINUTE), startAt: new Date(Date.now() - MINUTE) }
  await prisma.meeting.update({ where: { id }, data: past })
  assert.deepEqual(await ids('/past'), [])
  assert.equal((await call(1, 'GET', `/${id}`)).code, 404)
})

test('방장이 아니면 삭제할 수 없다', async () => {
  const id = await addMeeting('모임', 60, 90, [0, 1])
  assert.equal((await remove(1, id)).code, 403)
  assert.equal((await remove(2, id)).code, 403)
  assert.equal((await remove(null, id)).code, 401)
  assert.equal((await call(0, 'GET', `/${id}`)).code, 200)
})

test('확정 시간이 지나면 방장도 삭제할 수 없다', async () => {
  const id = await addMeeting('확정', -1, 30, [0, 1])
  assert.equal((await remove(0, id)).code, 409)
  assert.equal((await call(0, 'GET', `/${id}`)).code, 200)
})

test('삭제와 참여를 동시에 눌러도 삭제된 모임에 들어가지 않는다', async () => {
  const id = await addMeeting('모임', 60, 90, [0])
  const [removed, joined] = await Promise.all([remove(0, id), join(1, id)])
  assert.equal(removed.code, 200)
  // 참여가 먼저면 200, 삭제가 먼저면 404. 참여 직후에 지워져도 404예요
  assert.ok([200, 404].includes(joined.code))
  assert.equal((await join(2, id)).code, 404)
  assert.equal((await leave(1, id)).code, 404)
})

const RESULTS = '/api/me/meeting-results'

test('확정 시간이 지나면 방장과 참여자에게만 결과를 보낸다', async () => {
  await addMeeting('모집 중', 60, 90, [0, 1])
  await addMeeting('확정', -5, 10, [0, 1])
  await addMeeting('무산', -10, 10, [0])
  const titles = async (user: number) =>
    (await call<Shown[]>(user, 'GET', RESULTS)).data.map((m) => [m.title, m.status, m.myRole])

  assert.deepEqual(await titles(0), [
    ['무산', 'canceled', 'host'],
    ['확정', 'confirmed', 'host'],
  ])
  assert.deepEqual(await titles(1), [['확정', 'confirmed', 'member']])
  assert.deepEqual(await titles(2), [])
  assert.equal((await call(null, 'GET', RESULTS)).code, 401)
})

test('결과에서 실명은 확정된 모임에만 있다', async () => {
  await addMeeting('확정', -5, 10, [0, 1])
  await addMeeting('무산', -10, 10, [0])
  const [canceled, confirmed] = (await call<Shown[]>(0, 'GET', RESULTS)).data
  assert.deepEqual(canceled.members.map(({ name }) => name), [null])
  assert.deepEqual(confirmed.members.map(({ name }) => name), ['비밀이름가', '비밀이름나'])
})

test('결과를 닫으면 나에게만 다시 오지 않는다', async () => {
  const id = await addMeeting('확정', -5, 10, [0, 1])
  assert.equal((await call(0, 'DELETE', `${RESULTS}/${id}`)).code, 200)
  assert.equal((await call(0, 'DELETE', `${RESULTS}/${id}`)).code, 200) // 두 번 눌러도 괜찮아요
  assert.equal((await call<Shown[]>(0, 'GET', RESULTS)).data.length, 0)
  assert.equal((await call<Shown[]>(1, 'GET', RESULTS)).data.length, 1)
})

test('확정 시간 전에는 결과를 미리 닫을 수 없다', async () => {
  const id = await addMeeting('모집 중', 60, 90, [0])
  await call(0, 'DELETE', `${RESULTS}/${id}`)
  const member = await prisma.meetingMember.findFirstOrThrow({ where: { meetingId: id } })
  assert.equal(member.resultClosedAt, null)
})

test('방장이 삭제하면 참여자에게만 알리고, 실명은 보내지 않는다', async () => {
  const id = await addMeeting('삭제', 60, 90, [0, 1])
  await remove(0, id)
  assert.deepEqual((await call<Shown[]>(0, 'GET', RESULTS)).data, [])
  assert.deepEqual((await call<Shown[]>(2, 'GET', RESULTS)).data, [])

  const check = async () => {
    const { text, data } = await call<Shown[]>(1, 'GET', RESULTS)
    assert.deepEqual(data.map((m) => [m.title, m.status, m.myRole]), [['삭제', 'deleted', 'member']])
    assert.doesNotMatch(text, /비밀이름|deletedAt|hostId/)
  }
  await check()
  // 확인하기 전에 확정 시간이 지나도 확정이 아니라 삭제예요
  await prisma.meeting.update({ where: { id }, data: { confirmAt: new Date(Date.now() - MINUTE) } })
  await check()
})

test('삭제 알림도 닫으면 다시 오지 않는다', async () => {
  const id = await addMeeting('삭제', 60, 90, [0, 1])
  await remove(0, id)
  assert.equal((await call(1, 'DELETE', `${RESULTS}/${id}`)).code, 200)
  assert.deepEqual((await call<Shown[]>(1, 'GET', RESULTS)).data, [])
})

test('참여를 취소한 사람에게는 삭제를 알리지 않는다', async () => {
  const id = await addMeeting('삭제', 60, 90, [0, 1])
  await leave(1, id)
  await remove(0, id)
  assert.deepEqual((await call<Shown[]>(1, 'GET', RESULTS)).data, [])
})
