// 기록 API 검사. 시험용 DB(camp_mood_test)에서만 돌려요. 시작할 때 내용을 모두 지워요: npm run win:test
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { after, before, beforeEach, test } from "node:test";
import { app } from "./app.ts";
import { prisma } from "./global/db.ts";

assert.match(process.env.DATABASE_URL ?? "", /_test$/);
const DAY = 24 * 60 * 60 * 1000;
const server = app.listen(0);
const ids: number[] = [];

type Count = { placeId: string; status: string; count: number };

async function call(path: string) {
  const { port } = server.address() as AddressInfo;
  const res = await fetch(`http://localhost:${port}/api/records${path}`);
  const text = await res.text();
  const { data } = JSON.parse(text) as {
    data: { firstDay: string | null; hours: Count[][] };
  };
  return { code: res.status, text, data };
}

// 한국 시간으로 적은 기록 한 줄. 예: add(0, "n1", "study", "02T10:00", "02T12:00")
const at = (text: string) => new Date(`2027-01-${text}:00+09:00`);
const add = (
  user: number,
  placeId: string | null,
  status: string,
  from: string,
  to: string,
) =>
  prisma.statusLog.create({
    data: {
      userId: ids[user],
      placeId,
      status,
      startedAt: at(from),
      endedAt: at(to),
    },
  });
const getHours = async () => (await call("/2027-01-01")).data.hours;

before(async () => {
  await prisma.meeting.deleteMany();
  await prisma.user.deleteMany();
  for (const nickname of ["가", "나"]) {
    const data = { name: `비밀이름${nickname}`, nickname, classNo: 1 };
    ids.push((await prisma.user.create({ data })).id);
  }
});
beforeEach(() => prisma.statusLog.deleteMany());
after(async () => {
  server.close();
  await prisma.$disconnect();
});

test("기록이 시작된 날을 한국 날짜로 알려 준다", async () => {
  assert.equal((await call("")).data.firstDay, null);
  await add(0, "n1", "study", "01T00:30", "01T01:00"); // UTC로는 아직 전날이에요
  assert.equal((await call("")).data.firstDay, "2027-01-01");
});

test("한 시간마다 건물과 상태별로 세고, 누구인지는 안 보낸다", async () => {
  await add(0, "n1", "study", "01T10:00", "01T12:00");
  await add(1, "n1", "study", "01T10:00", "01T11:00");
  const { text, data } = await call("/2027-01-01");
  assert.equal(data.hours.length, 24);
  assert.deepEqual(data.hours[9], []);
  assert.deepEqual(data.hours[10], [
    { placeId: "n1", status: "study", count: 2 },
  ]);
  assert.ok(!/userId|nickname|비밀/.test(text));
});

test("한 시간 안에 바꾸면 더 오래 한 것으로 센다", async () => {
  await add(0, "n1", "study", "01T10:00", "01T10:20");
  await add(0, "kaimaru", "eat", "01T10:20", "01T11:00");
  assert.deepEqual((await getHours())[10], [
    { placeId: "kaimaru", status: "eat", count: 1 },
  ]);
});

test("끝난 뒤에는 마지막 건물에 기본 캐릭터로 서 있다", async () => {
  await add(0, "n1", "study", "01T10:00", "01T10:10");
  const hours = await getHours();
  const idle = [{ placeId: "n1", status: "idle", count: 1 }];
  assert.equal(hours[10][0].status, "study"); // 10분이라도 했으면 그 상태예요
  assert.deepEqual(hours[11], idle);
  assert.deepEqual(hours[23], idle);
});

test("전날 밤부터 이어진 기록과 전날 끝난 기록도 센다", async () => {
  await prisma.statusLog.createMany({
    data: [
      {
        userId: ids[0],
        placeId: "dorm-west",
        status: "sleep",
        from: 22,
        to: 30,
      },
      { userId: ids[1], placeId: "gym", status: "rest", from: 20, to: 21 },
    ].map(({ from, to, ...log }) => ({
      ...log,
      startedAt: new Date(at("01T00:00").getTime() - DAY + from * (DAY / 24)),
      endedAt: new Date(at("01T00:00").getTime() - DAY + to * (DAY / 24)),
    })),
  });
  const hours = await getHours();
  const gym = { placeId: "gym", status: "idle", count: 1 };
  assert.ok(hours[5].some(({ status }) => status === "sleep"));
  assert.ok(hours[6].every(({ status }) => status === "idle"));
  assert.deepEqual(
    hours[0].find(({ placeId }) => placeId === "gym"),
    gym,
  );
});

test("캠퍼스 밖에 있으면 세지 않는다", async () => {
  await add(0, "n1", "study", "01T10:00", "01T11:00");
  await add(0, null, "off", "01T11:00", "01T12:00");
  const hours = await getHours();
  assert.deepEqual(hours[11], []);
  assert.deepEqual(hours[12], []);
});

test("오늘, 없는 날짜, 이상한 글자는 거절한다", async () => {
  const today = new Date(Date.now() + 9 * (DAY / 24))
    .toISOString()
    .slice(0, 10);
  for (const day of [today, "2027-02-30", "2099-01-01", "abc"])
    assert.equal((await call(`/${day}`)).code, 400, day);
});
