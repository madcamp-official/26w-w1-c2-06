import { prisma } from "../global/db.ts";
import { HttpError } from "../global/http.ts";

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

// 한 시간 동안 한 건물에서 같은 상태였던 사람 수. 누구인지는 보내지 않아요
export type Count = { placeId: string; status: string; count: number };

type Log = {
  userId: number;
  placeId: string | null;
  status: string;
  startedAt: Date;
  endedAt: Date;
};

// 한국 날짜. 예: 2027-01-02. 9시간을 더한 뒤 UTC로 읽으면 한국 시간이 돼요
function toKoreaDay(time: Date) {
  return new Date(time.getTime() + 9 * HOUR).toISOString().slice(0, 10);
}

// 그날 0시(한국 시간). 2027-02-30처럼 없는 날짜면 400이에요
function startOfDay(day: string) {
  const start = new Date(`${day}T00:00:00+09:00`);
  if (Number.isNaN(start.getTime()) || toKoreaDay(start) !== day) {
    throw new HttpError(400, "날짜는 2027-01-02처럼 적어 주세요.");
  }
  return start;
}

// 기록이 시작된 날. 아직 아무 기록도 없으면 null이에요
export async function getFirstDay() {
  const first = await prisma.statusLog.findFirst({
    orderBy: { startedAt: "asc" },
    select: { startedAt: true },
  });
  return first && toKoreaDay(first.startedAt);
}

// 그 한 시간 동안 한 사람이 가장 오래 한 것. logs는 시작한 순서대로예요
function findMainLog(logs: Log[], from: number, to: number) {
  let main: { placeId: string | null; status: string } | null = null;
  let longest = 0;
  for (const { placeId, status, startedAt, endedAt } of logs) {
    if (startedAt.getTime() >= to) break;

    const start = Math.max(startedAt.getTime(), from);
    const length = Math.min(endedAt.getTime(), to) - start;
    if (length > longest) {
      main = { placeId, status };
      longest = length;
    }
    // 이미 끝난 기록뿐이면 지도처럼 마지막 건물에 기본 캐릭터로 서 있어요
    if (longest === 0) main = { placeId, status: "idle" };
  }
  return main;
}

// 하루를 한 시간씩 24칸으로 나눠서, 칸마다 건물과 상태별 사람 수를 세요
export async function getRecord(day: string): Promise<Count[][]> {
  const start = startOfDay(day);
  const end = new Date(start.getTime() + DAY);
  if (end.getTime() > Date.now()) {
    throw new HttpError(400, "하루가 끝난 날짜만 볼 수 있습니다.");
  }

  // 그날 전의 마지막 기록도 필요해요. 그날 아무것도 안 누른 사람이 서 있는 곳이에요
  const lasts = await prisma.statusLog.groupBy({
    by: ["userId"],
    where: { startedAt: { lt: start } },
    _max: { startedAt: true },
  });
  const logs: Log[] = await prisma.statusLog.findMany({
    where: {
      startedAt: { lt: end },
      OR: [
        { endedAt: { gt: start } },
        ...lasts.map(({ userId, _max }) => ({
          userId,
          startedAt: _max.startedAt!,
        })),
      ],
    },
    select: {
      userId: true,
      placeId: true,
      status: true,
      startedAt: true,
      endedAt: true,
    },
    orderBy: [{ startedAt: "asc" }, { id: "asc" }],
  });
  const logsByUser = new Map<number, Log[]>();
  for (const log of logs) {
    const userLogs = logsByUser.get(log.userId);
    if (userLogs) userLogs.push(log);
    else logsByUser.set(log.userId, [log]);
  }

  return Array.from({ length: 24 }, (_, hour) => {
    const from = start.getTime() + hour * HOUR;
    const counts = new Map<string, Count>();
    for (const userLogs of logsByUser.values()) {
      const main = findMainLog(userLogs, from, from + HOUR);
      if (!main?.placeId) continue; // 아직 가입 전이거나 캠퍼스 밖이에요

      const { placeId, status } = main;
      const key = `${placeId} ${status}`;
      const count = counts.get(key)?.count ?? 0;
      counts.set(key, { placeId, status, count: count + 1 });
    }
    return [...counts.values()];
  });
}
