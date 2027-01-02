import { PrismaMariaDb } from '@prisma/adapter-mariadb'
import { PrismaClient } from '../generated/prisma/client.ts'

const url = process.env.DATABASE_URL
if (!url) throw new Error('DATABASE_URL이 없어요. .env.example을 .env로 복사해 주세요.')

// DB에 물어볼 때마다 "연결이 살아 있나요?"를 먼저 묻느라 두 번씩 오가요.
// 1분 안에 쓴 연결은 살아 있다고 보고 바로 물어봐요
const fastUrl = new URL(url)
fastUrl.searchParams.set('minDelayValidation', '60000')

export const prisma = new PrismaClient({ adapter: new PrismaMariaDb(fastUrl.href) })
