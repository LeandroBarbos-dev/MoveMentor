# MoveMentor API (Node.js + TypeScript + PostgreSQL)

API REST oficial do **MoveMentor**, construída com **Express**, **TypeScript**, **PostgreSQL (Supabase)**, **JWT** e **Zod**.

## Setup Rápido (Supabase + Local)

1. Crie um projeto gratuito em [supabase.com](https://supabase.com).
2. Abra o **SQL Editor** do Supabase, cole o conteúdo de [`sql/schema.sql`](./sql/schema.sql) e execute.
3. Em **Project Settings → Database**, copie a **Connection String (URI / Session Pooler)**.
4. Crie `backend/.env` a partir de `.env.example` e preencha `DATABASE_URL` e `JWT_SECRET`.
5. Instale e rode:

```bash
cd backend
npm install
npm run dev
```

## Deploy Gratuito (Render / Koyeb)
- **Root Directory:** `backend`
- **Build Command:** `npm install && npm run build`
- **Start Command:** `npm start`
- **Environment Variables:** `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN`, `NODE_ENV=production`
