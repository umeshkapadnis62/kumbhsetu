#!/bin/sh
set -e

# Auto-detect PostgreSQL or MySQL in DATABASE_URL and swap schema if needed
if [ -n "$DATABASE_URL" ] && echo "$DATABASE_URL" | grep -qE "postgres|postgresql"; then
  echo "=> KumbhSetu Docker: PostgreSQL database URL detected. Activating PostgreSQL Prisma schema..."
  if [ -f "prisma/schema.postgresql.prisma" ]; then
    cp prisma/schema.postgresql.prisma prisma/schema.prisma
  fi
  npx prisma generate
fi

echo "=> KumbhSetu Docker: Synchronizing database schema via prisma db push..."
npx prisma db push --skip-generate || true

echo "=> KumbhSetu Docker: Seeding baseline administrative data if needed..."
node -e "
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
async function check() {
  try {
    const userCount = await prisma.user.count();
    if (userCount === 0) {
      console.log('=> Empty database detected. Running baseline seed...');
      require('./dist/prisma/seed.js');
    } else {
      console.log('=> Database already has existing users. Skipping auto-seed.');
    }
  } catch (err) {
    console.warn('=> Seed check skipped:', err.message);
  } finally {
    await prisma.\$disconnect();
  }
}
check();
" || true

echo "=> KumbhSetu Docker: Starting KumbhSetu API Server..."
exec node dist/server.js
