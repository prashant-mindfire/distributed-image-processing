import 'dotenv/config';
import { defineConfig, env } from 'prisma/config';

export default defineConfig({
  schema: 'infrastructure/postgres/prisma/schema.prisma',

  migrations: {
    path: 'infrastructure/postgres/prisma/migrations',
    seed: 'tsx infrastructure/postgres/prisma/seed.ts',
  },

  datasource: {
    url: env('DATABASE_URL'),
  },
});
