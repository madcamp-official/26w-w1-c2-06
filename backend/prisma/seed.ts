// 개발용 가짜 사용자 6명 (분반마다 2명). 여러 번 돌려도 늘어나지 않아요.
import { prisma } from '../src/global/db.ts'

const nicknames = ['밤샘요정', '라면러버', '졸린판다', '버그사냥꾼', '민트초코', '오리집사']

for (let id = 1; id <= 6; id++) {
  const user = { nickname: nicknames[id - 1], name: `테스트${id}`, classNo: ((id - 1) % 3) + 1 }
  await prisma.user.upsert({ where: { id }, update: user, create: { id, ...user } })
}
await prisma.$disconnect()
