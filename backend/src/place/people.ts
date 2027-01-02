import { prisma } from "../global/db.ts";
import { idleIfEnded } from "../status/myStatus.ts";

// 지금 지도에 보일 사람들. 나는 화면에서 따로 그리니까 빼요.
// 분반과 닉네임만 보내고, 실명과 사용자 번호는 보내지 않아요.
export async function getPeopleOnMap(myUserId: number | null) {
  // 사람마다 마지막 기록이 끝나는 시각. 사이트를 닫은 사람도 마지막 건물에 보이게 지난 기록도 찾아요
  const lasts = await prisma.statusLog.groupBy({
    by: ["userId"],
    where: myUserId === null ? {} : { userId: { not: myUserId } },
    _max: { endedAt: true },
  });

  const logs = await prisma.statusLog.findMany({
    where: {
      OR: lasts.map(({ userId, _max }) => ({ userId, endedAt: _max.endedAt! })),
      placeId: { not: null }, // 마지막에 캠퍼스 밖이었던 사람은 안 보여요
    },
    select: {
      placeId: true,
      status: true,
      mood: true,
      endedAt: true,
      user: { select: { classNo: true, nickname: true } },
    },
    orderBy: { userId: "asc" }, // 새로고침해도 사람들이 선 자리가 섞이지 않게
  });

  return logs.map((log) => {
    const { placeId, status, mood } = idleIfEnded(log);
    return { ...log.user, placeId, status, mood };
  });
}
