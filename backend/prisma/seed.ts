// 개발용 가짜 사용자 6명 (분반마다 2명). 여러 번 돌려도 늘어나지 않아요.
import { prisma } from '../src/global/db.ts'

for (let id = 1; id <= 6; id++) {
  const user = { name: `테스트${id}`, classNo: ((id - 1) % 3) + 1 }
  await prisma.user.upsert({ where: { id }, update: user, create: { id, ...user } })
}
await prisma.$disconnect()
