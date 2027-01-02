// 개발용 가짜 모임 5개. 돌릴 때마다 모임을 모두 지우고, 지금 시각에 맞춰 새로 만들어요.
import { prisma } from "../src/global/db.ts";

// 팀원과 같이 쓰는 DB의 모임을 지우지 않게, 내 컴퓨터의 DB일 때만 돌려요
const { hostname } = new URL(process.env.DATABASE_URL ?? "");
if (!["127.0.0.1", "localhost"].includes(hostname)) {
  throw new Error(
    "내 컴퓨터의 DB에서만 쓸 수 있어요. .env의 DATABASE_URL을 확인해 주세요.",
  );
}

const MINUTE = 60 * 1000;
const now = Date.now();
const minutesLater = (minutes: number) => new Date(now + minutes * MINUTE);

// confirm, start: 지금부터 몇 분 뒤인지. 빼기는 이미 지난 시각이에요
// userIds: 모인 사람의 번호. 첫 번째가 방장이에요
const meetings = [
  {
    title: "야식 같이 시켜 먹을 사람!",
    content:
      "치킨 먹고 싶은데 혼자 시키기엔 많아서 올려요. 메뉴는 만나서 같이 정해요!",
    location: "N1 1층 로비",
    confirm: 90,
    start: 120,
    minPeople: 3,
    maxPeople: 5,
    userIds: [2, 5, 1], // 모집 중. 최소 인원을 채웠어요
  },
  {
    title: "오리연못 한 바퀴 산책해요",
    content: "저녁 먹고 한 바퀴 천천히 걸어요. 오리도 보고 바람도 쐬어요.",
    location: "오리연못 앞",
    confirm: 180,
    start: 240,
    minPeople: 3,
    maxPeople: 4,
    userIds: [3, 6], // 모집 중. 한 명이 더 필요해요
  },
  {
    title: "카이마루 저녁 같이 가요",
    content: "카이마루에서 저녁 먹어요. 메뉴는 가서 각자 골라요.",
    location: "카이마루 앞",
    confirm: -10,
    start: 60,
    minPeople: 2,
    maxPeople: 4,
    userIds: [1, 4, 5], // 확정. 아직 시작 전이에요
  },
  {
    title: "어은동 떡볶이 먹으러 가요",
    content: "어은동까지 걸어가서 떡볶이 먹고 와요.",
    location: "E1 정문",
    confirm: -20,
    start: 30,
    minPeople: 3,
    maxPeople: 5,
    userIds: [1, 2], // 무산. 3명이 필요한데 2명만 모였어요
  },
  {
    title: "점심 먹고 오리연못 산책",
    content: "점심 먹고 소화시킬 겸 한 바퀴 돌아요.",
    location: "오리연못 앞",
    confirm: -1470,
    start: -1440,
    minPeople: 2,
    maxPeople: 4,
    userIds: [4, 1, 6], // 어제 끝난 모임
  },
];

await prisma.meeting.deleteMany(); // 참여자 줄도 함께 지워져요

for (const [i, { confirm, start, userIds, ...meeting }] of meetings.entries()) {
  // 모집 중이면 2시간 전에, 확정 시간이 지났으면 그보다 2시간 전에 만든 모임이에요
  const createdAt = Math.min(confirm, 0) - 120;
  await prisma.meeting.create({
    data: {
      ...meeting,
      id: i + 1,
      hostId: userIds[0],
      confirmAt: minutesLater(confirm),
      startAt: minutesLater(start),
      createdAt: minutesLater(createdAt),
      members: {
        create: userIds.map((userId, order) => ({
          userId,
          joinedAt: minutesLater(createdAt + order * 10),
        })),
      },
    },
  });
}

console.log(`가짜 모임 ${meetings.length}개를 만들었어요.`);
await prisma.$disconnect();
