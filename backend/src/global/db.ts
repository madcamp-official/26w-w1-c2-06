import { PrismaMariaDb } from '@prisma/adapter-mariadb'
import { PrismaClient } from '../generated/prisma/client.ts'

const url = process.env.DATABASE_URL
if (!url) throw new Error('DATABASE_URL이 없어요. .env.example을 .env로 복사해 주세요.')

export const prisma = new PrismaClient({ adapter: new PrismaMariaDb(url) })
