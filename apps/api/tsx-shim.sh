#!/bin/bash
export DATABASE_URL=postgresql://postgres:postgres@localhost:5432/wishubest
export REDIS_URL=redis://localhost:6379
export NODE_ENV=development
export PORT=3001
export SESSION_SECRET=dev-session-secret-change-in-production
exec npx tsx src/index.ts
