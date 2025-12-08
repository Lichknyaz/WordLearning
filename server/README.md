# Word Learning Backend API

Express + TypeScript backend with PostgreSQL and Prisma ORM.

## Setup

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/wordlearning?schema=public"
JWT_SECRET="your-super-secret-jwt-key"
PORT=3001
NODE_ENV=development
```

3. Run migrations:
```bash
npm run prisma:migrate
```

4. Generate Prisma Client:
```bash
npm run prisma:generate
```

5. Start development server:
```bash
npm run dev
```

## Production Build

```bash
npm run build
npm start
```

## Database Migrations

- Create migration: `npx prisma migrate dev --name migration_name`
- Deploy to production: `npx prisma migrate deploy`
- Open Prisma Studio: `npm run prisma:studio`

