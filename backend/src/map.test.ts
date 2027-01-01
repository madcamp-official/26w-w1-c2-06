// 시험용 DB(camp_mood_test)에서만 돌려요. 시작할 때 내용을 모두 지워요: npm test
import assert from 'node:assert/strict'
import type { AddressInfo } from 'node:net'
import { after, before, beforeEach, test } from 'node:test'
import { app } from './app.ts'
import { prisma } from './global/db.ts'
import { keepHours } from './status/myStatus.ts'

assert.match(process.env.DATABASE_URL ?? '', /_test$/)
const HOUR = 60 * 60 * 1000
const server = app.listen(0)
const ids: number[] = []

async function call(user: number | null, method: string, path: string, body?: unknown) {
  const res = await fetch(
    `http://localhost:${(server.address() as AddressInfo).port}${path}`,
    {
      method,
      headers: {
        'content-type': 'application/json',
        ...(user !== null && { 'x-dev-user': String(ids[user]) }),
      },
      body:
        body === undefined
          ? undefined
          : typeof body === 'string'
            ? body
            : JSON.stringify(body),
    },
  )
  return {
    code: res.status,
    text: await res.clone().text(),
    body: (await res.json()) as {
      data: { others: unknown[]; me: { placeId: string } | null }
    },
  }
}
const put = (user: number, body: unknown) => call(user, 'PUT', '/api/me/status', body)
const study = { placeId: 'n1', status: 'study', mood: 'hungry' }

before(async () => {
  await prisma.user.deleteMany()
  for (const classNo of [1, 2, 2])
    ids.push((await prisma.user.create({ data: { name: '비밀이름', classNo } })).id)
})
beforeEach(() => prisma.statusLog.deleteMany())
after(async () => {
  server.close()
  await prisma.$disconnect()
})

test('건물별·분반별로 세고, 나는 빼고, 이름은 안 보낸다', async () => {
  await put(0, study)
  await put(1, study)
  await put(2, study)
  const { body, text } = await call(0, 'GET', '/api/map')
  assert.deepEqual(body.data.others, [{ ...study, classNo: 2, count: 2 }])
  assert.equal(body.data.me?.placeId, 'n1')
  assert.ok(!text.includes('비밀이름') && !text.includes('userId'))
})

test('바꾸면 앞 구간이 끝나고 새 구간이 이어서 시작한다', async () => {
  await put(0, study)
  await put(0, { placeId: 'kaimaru', status: 'eat' })
  const [a, b] = await prisma.statusLog.findMany({ orderBy: { id: 'asc' } })
  assert.equal(a.endedAt.getTime(), b.startedAt.getTime())
  assert.ok(Math.abs(b.startedAt.getTime() - Date.now()) < 5000)
  assert.equal(b.endedAt.getTime() - b.startedAt.getTime(), keepHours.eat * HOUR)
})

test('같은 걸 다시 누르면 새 줄 없이 끝 시간만 늘어난다', async () => {
  await put(0, study)
  const soon = new Date(Date.now() + 1000 * 60)
  await prisma.statusLog.updateMany({ data: { endedAt: soon } })
  await put(0, study)
  const rows = await prisma.statusLog.findMany()
  assert.equal(rows.length, 1)
  assert.ok(rows[0].endedAt.getTime() > Date.now() + 1.9 * HOUR)
})

test('끝 시간이 지나면 지도에서 사라지고 기록은 남는다', async () => {
  await put(1, study)
  await prisma.statusLog.updateMany({
    data: {
      startedAt: new Date(Date.now() - 3 * HOUR),
      endedAt: new Date(Date.now() - HOUR),
    },
  })
  assert.deepEqual((await call(0, 'GET', '/api/map')).body.data.others, [])
  assert.equal((await call(1, 'GET', '/api/map')).body.data.me, null)
  assert.equal(await prisma.statusLog.count(), 1)
})

test('지우면 지도에서 사라지고, 없어도 성공한다', async () => {
  await put(1, study)
  for (let i = 0; i < 2; i++)
    assert.equal((await call(1, 'DELETE', '/api/me/status')).code, 200)
  assert.deepEqual((await call(0, 'GET', '/api/map')).body.data.others, [])
  assert.equal(await prisma.statusLog.count(), 1)
})

test('동시에 여러 번 눌러도 지금 상태는 하나다', async () => {
  const results = await Promise.all(
    ['study', 'eat', 'rest', 'sleep', 'off'].map((status) =>
      put(0, { placeId: 'n1', status }),
    ),
  )
  assert.deepEqual(
    results.map((r) => r.code),
    [200, 200, 200, 200, 200],
  )
  assert.equal(
    await prisma.statusLog.count({ where: { endedAt: { gt: new Date() } } }),
    1,
  )
})

test('캠퍼스 밖은 Day off만 되고 지도에 세지 않는다', async () => {
  assert.equal((await put(1, { placeId: null, status: 'off' })).code, 200)
  assert.deepEqual((await call(0, 'GET', '/api/map')).body.data.others, [])
  assert.equal((await put(1, { placeId: null, status: 'study' })).code, 404)
})

test('잘못된 요청을 거절한다', async () => {
  assert.equal((await put(0, { placeId: 'n1', status: 'CODING' })).code, 400)
  assert.equal((await put(0, { placeId: 'n1', status: 'study', mood: 'x' })).code, 400)
  assert.equal((await put(0, { placeId: 'n99', status: 'study' })).code, 404)
  assert.equal((await put(0, '{깨진')).code, 400)
  assert.equal((await call(null, 'GET', '/api/map')).code, 401)
  assert.equal((await call(null, 'PUT', '/api/me/status', study)).code, 401)
  assert.equal((await call(0, 'GET', '/api/none')).code, 404)
  process.env.DEV_LOGIN = '0'
  assert.equal((await call(0, 'GET', '/api/map')).code, 401)
  process.env.DEV_LOGIN = '1'
})
