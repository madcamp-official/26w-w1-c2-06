import { prisma } from '../global/db.ts'

// 지금 지도에 보일 사람들. 나는 화면에서 따로 그리니까 빼요.
// 분반과 닉네임만 보내고, 실명과 사용자 번호는 보내지 않아요.
export async function getPeopleOnMap(myUserId: number | null) {
  const logs = await prisma.statusLog.findMany({
    where: {
      endedAt: { gt: new Date() },
      placeId: { not: null },
      ...(myUserId !== null && { userId: { not: myUserId } }),
    },
    select: {
      placeId: true,
      status: true,
      mood: true,
      user: { select: { classNo: true, nickname: true } },
    },
    orderBy: { userId: 'asc' }, // 새로고침해도 사람들이 선 자리가 섞이지 않게
  })

  return logs.map(({ user, ...log }) => ({ ...user, ...log }))
}
