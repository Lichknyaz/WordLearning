# Word Learning - Vocabulary Flashcards App

A vocabulary learning web application built with Vite, React, TypeScript, and PostgreSQL.

## Features

- **User Authentication**: Register and login with username/password
- **Group Management**: Create and manage groups of vocabulary cards
- **Card Management**: Add cards in bulk using a simple format
- **Favorites System**: Add cards to favorites for quick access
- **Flashcards Training**: Study cards with a flashcard interface
- **Typing Practice**: Practice typing translations with instant feedback
- **Multi-user Support**: Each user has their own data stored separately

## Tech Stack

### Frontend
- Vite
- React 18
- TypeScript
- React Router

### Backend
- Node.js + Express
- TypeScript
- Prisma ORM
- PostgreSQL
- JWT Authentication

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- PostgreSQL 14+ (or use Docker)
- Docker and Docker Compose (optional, for containerized setup)

### Development Setup

1. **Clone the repository**
```bash
git clone <repository-url>
cd WordLearning
```

2. **Backend Setup**

```bash
cd server
npm install
```

3. **Configure Environment Variables**

Create `server/.env` file:
```env
DATABASE_URL="postgresql://username:password@localhost:5432/wordlearning?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
PORT=3001
NODE_ENV=development
```

4. **Setup Database**

```bash
# Generate Prisma Client
npm run prisma:generate

# Run migrations
npm run prisma:migrate
```

5. **Start Backend Server**

```bash
npm run dev
```

6. **Frontend Setup**

In the root directory:
```bash
npm install
```

Create `.env` file:
```env
VITE_API_URL=http://localhost:3001
```

7. **Start Frontend**

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### Docker Setup

1. **Configure Environment Variables**

Create `.env` file in root:
```env
POSTGRES_USER=wordlearning
POSTGRES_PASSWORD=wordlearning123
POSTGRES_DB=wordlearning
JWT_SECRET=your-super-secret-jwt-key-change-in-production
VITE_API_URL=http://localhost:3001
```

2. **Build and Run**

```bash
docker-compose up -d
```

This will start:
- PostgreSQL on port 5432
- Backend API on port 3001
- Frontend on port 3000

### AWS Deployment

For AWS deployment, you'll need:

1. **RDS PostgreSQL Instance**
   - Create RDS PostgreSQL instance
   - Note the endpoint, port, username, and password

2. **EC2 or ECS for Backend**
   - Deploy backend container
   - Set `DATABASE_URL` to RDS endpoint
   - Set `JWT_SECRET` to a secure random string

3. **S3 + CloudFront for Frontend**
   - Build frontend: `npm run build`
   - Upload `dist/` to S3
   - Configure CloudFront
   - Set `VITE_API_URL` to backend API URL

Or use Docker Compose on EC2:
```bash
# Update DATABASE_URL in .env to point to RDS
docker-compose up -d
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/verify` - Verify token

### Groups
- `GET /api/groups` - Get all groups
- `GET /api/groups/:id` - Get group by ID
- `POST /api/groups` - Create group
- `PUT /api/groups/:id` - Update group
- `DELETE /api/groups/:id` - Delete group

### Cards
- `GET /api/cards/group/:groupId` - Get cards in group
- `POST /api/cards` - Create card
- `POST /api/cards/bulk` - Create cards in bulk
- `PUT /api/cards/:id` - Update card
- `DELETE /api/cards/:id` - Delete card

All endpoints (except auth) require Bearer token in Authorization header.

## Database Schema

- **users**: User accounts
- **groups**: Vocabulary groups (belongs to user)
- **cards**: Vocabulary cards (belongs to group)

## Android Build

See [ANDROID_SETUP.md](./ANDROID_SETUP.md) for Android build instructions.

## License

MIT
