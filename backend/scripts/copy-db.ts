// DB를 다른 곳으로 옮길 때 한 번만 써요. 옛 DB의 내용을 새 DB에 그대로 복사하고, 옛 DB는 읽기만 해요.
// .env에 OLD_DATABASE_URL(지금 DB)과 NEW_DATABASE_URL(새 DB)을 적고, backend 폴더에서:
// node --env-file=.env scripts/copy-db.ts
import { execFileSync } from "node:child_process";
import { PrismaMariaDb } from "@prisma/adapter-mariadb";
import { PrismaClient } from "../src/generated/prisma/client.ts";

const oldUrl = process.env.OLD_DATABASE_URL;
const newUrl = process.env.NEW_DATABASE_URL;
if (!oldUrl || !newUrl) {
  throw new Error(".env에 OLD_DATABASE_URL과 NEW_DATABASE_URL을 적어 주세요.");
}
if (new URL(oldUrl).host === new URL(newUrl).host) {
  throw new Error("두 주소가 같은 DB예요. NEW_DATABASE_URL을 확인해 주세요.");
}

// 새 DB에 빈 표를 만들어요
execFileSync(
  process.execPath,
  ["node_modules/prisma/build/index.js", "migrate", "deploy"],
  { stdio: "inherit", env: { ...process.env, DATABASE_URL: newUrl } },
);

const from = new PrismaClient({ adapter: new PrismaMariaDb(oldUrl) });
const to = new PrismaClient({ adapter: new PrismaMariaDb(newUrl) });

// 한 표를 500줄씩 나눠서 복사하고, 줄 수가 같은지 확인해요
async function copy<T>(
  name: string,
  rows: T[],
  save: (part: T[]) => Promise<unknown>,
  count: () => Promise<number>,
) {
  for (let i = 0; i < rows.length; i += 500) await save(rows.slice(i, i + 500));
  const copied = await count();
  console.log(`${name}: ${rows.length}줄 중 ${copied}줄 복사`);
  if (copied !== rows.length) throw new Error(`${name}의 줄 수가 달라요.`);
}

try {
  // 이미 쓰고 있는 DB에 섞이지 않게 막아요
  if ((await to.user.count()) > 0) {
    throw new Error("새 DB에 이미 사람이 있어요. 비어 있는 DB에만 복사할 수 있어요.");
  }

  // 다른 표가 User와 Meeting을 가리키니까 이 순서대로 넣어요
  await copy("User", await from.user.findMany(), (data) => to.user.createMany({ data }), () => to.user.count());
  await copy("Session", await from.session.findMany(), (data) => to.session.createMany({ data }), () => to.session.count());
  await copy("Meeting", await from.meeting.findMany(), (data) => to.meeting.createMany({ data }), () => to.meeting.count());
  await copy("MeetingMember", await from.meetingMember.findMany(), (data) => to.meetingMember.createMany({ data }), () => to.meetingMember.count());
  await copy("StatusLog", await from.statusLog.findMany(), (data) => to.statusLog.createMany({ data }), () => to.statusLog.count());
  console.log("다 복사했어요.");
} finally {
  await from.$disconnect();
  await to.$disconnect();
}
