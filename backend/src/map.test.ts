// 시험용 DB(camp_mood_test)에서만 돌려요. 시작할 때 내용을 모두 지워요: npm test
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { after, before, beforeEach, test } from "node:test";
import { app } from "./app.ts";
import { prisma } from "./global/db.ts";
import { keepHours } from "./status/myStatus.ts";

assert.match(process.env.DATABASE_URL ?? "", /_test$/);
const HOUR = 60 * 60 * 1000;
const server = app.listen(0);
const ids: number[] = [];

async function call(
  user: number | null,
  method: string,
  path: string,
  body?: unknown,
) {
  const res = await fetch(
    `http://localhost:${(server.address() as AddressInfo).port}${path}`,
    {
      method,
      headers: {
        "content-type": "application/json",
        ...(user !== null && { "x-dev-user": String(ids[user]) }),
      },
      body:
        body === undefined
          ? undefined
          : typeof body === "string"
            ? body
            : JSON.stringify(body),
    },
  );
  return {
    code: res.status,
    text: await res.clone().text(),
    body: (await res.json()) as {
      data: {
        others: unknown[];
        me: { placeId: string; status: string } | null;
      };
    },
  };
}
const put = (user: number, body: unknown) =>
  call(user, "PUT", "/api/me/status", body);
const study = { placeId: "n1", status: "study", mood: "hungry" };
const idlePerson = {
  placeId: "n1",
  status: "idle",
  mood: null,
  classNo: 2,
  nickname: "나",
};

before(async () => {
  await prisma.user.deleteMany();
  for (const [nickname, classNo] of [
    ["가", 1],
    ["나", 2],
    ["다", 2],
  ] as const) {
    const data = {
      name: `비밀이름${nickname}`,
      passwordHash: "비밀번호",
      nickname,
      classNo,
    };
    ids.push((await prisma.user.create({ data })).id);
  }
});
beforeEach(() => prisma.statusLog.deleteMany());
after(async () => {
  server.close();
  await prisma.$disconnect();
});

test("분반과 닉네임을 보내고, 나는 빼고, 실명과 비밀번호는 안 보낸다", async () => {
  await put(0, study);
  await put(1, study);
  await put(2, study);
  const { body, text } = await call(0, "GET", "/api/map");
  assert.deepEqual(body.data.others, [
    { ...study, classNo: 2, nickname: "나" },
    { ...study, classNo: 2, nickname: "다" },
  ]);
  assert.equal(body.data.me?.placeId, "n1");
  assert.ok(!text.includes("비밀") && !text.includes("userId"));
});

test("바꾸면 앞 구간이 끝나고 새 구간이 이어서 시작한다", async () => {
  await put(0, study);
  await put(0, { placeId: "kaimaru", status: "eat" });
  const [a, b] = await prisma.statusLog.findMany({ orderBy: { id: "asc" } });
  assert.equal(a.endedAt.getTime(), b.startedAt.getTime());
  assert.ok(Math.abs(b.startedAt.getTime() - Date.now()) < 5000);
  assert.equal(
    b.endedAt.getTime() - b.startedAt.getTime(),
    keepHours.eat * HOUR,
  );
});

test("같은 걸 다시 누르면 새 줄 없이 끝 시간만 늘어난다", async () => {
  await put(0, study);
  const soon = new Date(Date.now() + 1000 * 60);
  await prisma.statusLog.updateMany({ data: { endedAt: soon } });
  await put(0, study);
  const rows = await prisma.statusLog.findMany();
  assert.equal(rows.length, 1);
  assert.ok(rows[0].endedAt.getTime() > Date.now() + 1.9 * HOUR);
});

test("끝 시간이 지나면 마지막 건물에 기본 캐릭터로 보이고 기록은 그대로다", async () => {
  await put(1, study);
  await prisma.statusLog.updateMany({
    data: {
      startedAt: new Date(Date.now() - 3 * HOUR),
      endedAt: new Date(Date.now() - HOUR),
    },
  });
  assert.deepEqual((await call(0, "GET", "/api/map")).body.data.others, [
    idlePerson,
  ]);
  assert.equal((await call(1, "GET", "/api/map")).body.data.me?.status, "idle");
  assert.equal((await prisma.statusLog.findFirst())?.status, "study");
});

test("지우면 기본 캐릭터가 되고, 없어도 성공한다", async () => {
  await put(1, study);
  for (let i = 0; i < 2; i++)
    assert.equal((await call(1, "DELETE", "/api/me/status")).code, 200);
  assert.deepEqual((await call(0, "GET", "/api/map")).body.data.others, [
    idlePerson,
  ]);
  assert.equal(await prisma.statusLog.count(), 1);
});

test("상태를 안 골라도 위치만으로 기본 캐릭터가 보인다", async () => {
  assert.equal((await put(1, { placeId: "n1", status: "idle" })).code, 200);
  assert.deepEqual((await call(0, "GET", "/api/map")).body.data.others, [
    idlePerson,
  ]);
});

test("여러 번 바꾸고 시간이 지나면 마지막 건물에만 한 명으로 보인다", async () => {
  await put(1, { placeId: "kaimaru", status: "sleep" });
  await put(1, study);
  await call(1, "DELETE", "/api/me/status");
  assert.deepEqual((await call(0, "GET", "/api/map")).body.data.others, [
    idlePerson,
  ]);
});

test("동시에 여러 번 눌러도 지금 상태는 하나다", async () => {
  const results = await Promise.all(
    ["study", "eat", "rest", "sleep", "off"].map((status) =>
      put(0, { placeId: "n1", status }),
    ),
  );
  assert.deepEqual(
    results.map((r) => r.code),
    [200, 200, 200, 200, 200],
  );
  assert.equal(
    await prisma.statusLog.count({ where: { endedAt: { gt: new Date() } } }),
    1,
  );
});

test("새 상태도 남길 수 있고, 정해진 시간 뒤에 끝난다", async () => {
  for (const status of ["exercise", "game", "clean", "social"] as const) {
    await prisma.statusLog.deleteMany();
    assert.equal((await put(1, { placeId: "gym", status })).code, 200);
    assert.deepEqual((await call(0, "GET", "/api/map")).body.data.others, [
      { ...idlePerson, placeId: "gym", status },
    ]);
    const log = await prisma.statusLog.findFirstOrThrow();
    assert.equal(
      log.endedAt.getTime() - log.startedAt.getTime(),
      keepHours[status] * HOUR,
    );
  }
});

test("캠퍼스 밖은 Day off만 되고 지도에 안 보인다", async () => {
  assert.equal((await put(1, { placeId: null, status: "off" })).code, 200);
  assert.deepEqual((await call(0, "GET", "/api/map")).body.data.others, []);
  assert.equal((await put(1, { placeId: null, status: "study" })).code, 404);
});

test("로그인 안 한 사람은 지도를 보기만 하고 바꿀 수 없다", async () => {
  await put(1, study);
  const { code, body } = await call(null, "GET", "/api/map");
  assert.equal(code, 200);
  assert.deepEqual(body.data.others, [
    { ...study, classNo: 2, nickname: "나" },
  ]);
  assert.equal(body.data.me, null);
  assert.equal((await call(null, "PUT", "/api/me/status", study)).code, 401);
  assert.equal((await call(null, "DELETE", "/api/me/status")).code, 401);
  assert.equal(await prisma.statusLog.count(), 1);
});

test(
  "누가 바꾸면 지도를 보고 있는 화면에 바로 알린다",
  { timeout: 5000 },
  async () => {
    const stop = new AbortController();
    const { port } = server.address() as AddressInfo;
    const live = await fetch(`http://localhost:${port}/api/map/live`, {
      signal: stop.signal,
    });
    const reader = live.body!.pipeThrough(new TextDecoderStream()).getReader();
    await reader.read(); // 연결됐다는 첫 줄
    await put(1, study);
    const { value = "" } = await reader.read();
    const [event, data] = value.trimEnd().split("\ndata: ");
    assert.equal(event, "event: person");
    // 실명과 사용자 번호가 섞여 나가면 안 돼요
    assert.deepEqual(JSON.parse(data), { ...study, classNo: 2, nickname: "나" });
    stop.abort();
  },
);

test("잘못된 요청을 거절한다", async () => {
  assert.equal((await put(0, { placeId: "n1", status: "CODING" })).code, 400);
  assert.equal(
    (await put(0, { placeId: "n1", status: "study", mood: "x" })).code,
    400,
  );
  assert.equal((await put(0, { placeId: "n99", status: "study" })).code, 404);
  assert.equal((await put(0, "{깨진")).code, 400);
  assert.equal((await call(null, "PUT", "/api/me/status", study)).code, 401);
  assert.equal((await call(0, "GET", "/api/none")).code, 404);
  process.env.DEV_LOGIN = "0";
  assert.equal((await put(0, study)).code, 401);
  process.env.DEV_LOGIN = "1";
});
