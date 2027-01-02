// 개발용 가짜 기록. 어제까지 3일 동안 6명이 지낸 것처럼 넣어서 기록 탭을 확인할 때 써요.
// 여러 번 돌려도 늘어나지 않고, 진짜 기록이 있는 날은 건드리지 않아요.
// 돌리는 법(backend 폴더에서): node --env-file=.env prisma/seed-records.ts
import { prisma } from "../src/global/db.ts";

// 팀원과 같이 쓰는 DB에 가짜가 섞이지 않게, 내 컴퓨터의 DB일 때만 돌려요
const { hostname } = new URL(process.env.DATABASE_URL ?? "");
if (!["127.0.0.1", "localhost"].includes(hostname)) {
  throw new Error(
    "내 컴퓨터의 DB에서만 쓸 수 있어요. .env의 DATABASE_URL을 확인해 주세요.",
  );
}

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;
const koreaNow = Date.now() + 9 * HOUR;
const today = koreaNow - (koreaNow % DAY) - 9 * HOUR; // 오늘 0시(한국 시간)

const studyPlaces = ["n1", "library", "e3"];

// [몇 시부터, 어디서, 무엇을]. 다음 줄이 시작할 때 끝나요
function makeDay(userId: number, dayIndex: number): [number, string, string][] {
  const study = studyPlaces[userId % 3];
  const dorm = userId % 2 ? "dorm-north" : "dorm-west";
  const late = (userId + dayIndex) % 4; // 사람마다, 날마다 자는 시각이 달라요
  return [
    [0, study, "study"],
    [1 + late, dorm, "sleep"],
    [9, "kaimaru", "eat"],
    [10, study, "study"],
    [12 + (userId % 2), "kaimaru", "eat"],
    [14, study, "study"],
    [16, userId % 2 ? "pond" : "gym", "rest"],
    [17, userId === 6 ? "field" : study, userId === 6 ? "off" : "study"],
    [18 + (userId % 2), "kaimaru", "eat"],
    [20, study, "study"],
  ];
}

for (let id = 1; id <= 6; id++) {
  for (let dayIndex = 1; dayIndex <= 3; dayIndex++) {
    const start = new Date(today - dayIndex * DAY);
    const end = new Date(start.getTime() + DAY);
    const isUsed = await prisma.statusLog.findFirst({
      where: { userId: id, startedAt: { lt: end }, endedAt: { gt: start } },
    });
    if (isUsed) continue;

    const rows = makeDay(id, dayIndex);
    await prisma.statusLog.createMany({
      data: rows.map(([hour, placeId, status], i) => ({
        userId: id,
        placeId,
        status,
        startedAt: new Date(start.getTime() + hour * HOUR),
        endedAt: new Date(start.getTime() + (rows[i + 1]?.[0] ?? 24) * HOUR),
      })),
    });
  }
}
await prisma.$disconnect();
console.log("어제까지 3일의 가짜 기록을 넣었어요.");
