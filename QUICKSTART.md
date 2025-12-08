# Quick Start Guide

## Local Development

### 1. Setup Backend

```bash
cd server
npm install
```

Create `server/.env`:
```env
DATABASE_URL="postgresql://wordlearning:wordlearning123@localhost:5432/wordlearning?schema=public"
JWT_SECRET="your-secret-key"
PORT=3001
NODE_ENV=development
```

Initialize database:
```bash
npm run prisma:generate
npm run prisma:migrate
```

Start backend:
```bash
npm run dev
```

### 2. Setup Frontend

In root directory:
```bash
npm install
```

Create `.env`:
```env
VITE_API_URL=http://localhost:3001
```

Start frontend:
```bash
npm run dev
```

### 3. Using Docker Compose

```bash
# Copy environment file
cp .env.example .env

# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

Access:
- Frontend: http://localhost:3000
- Backend API: http://localhost:3001
- PostgreSQL: localhost:5432

## First User

1. Open http://localhost:3000 (or 5173 if running npm run dev)
2. Click "Register"
3. Create account with username and password
4. Start using the app!

## Production Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for AWS deployment instructions.

