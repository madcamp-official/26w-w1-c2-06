import { defineConfig } from 'prisma/config'

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations', seed: 'node prisma/seed.ts' },
  // prisma generate는 DB 없이도 돌아야 해서 비어 있어도 괜찮게 둬요
  datasource: { url: process.env.DATABASE_URL ?? '' },
})
