# Deployment Guide for AWS

## Prerequisites

- AWS Account
- AWS CLI configured
- Docker installed (for local testing)

## Option 1: Docker Compose on EC2

### 1. Setup EC2 Instance

```bash
# Launch EC2 instance (Ubuntu 22.04 LTS)
# Security Group: Allow ports 22, 80, 3000, 3001
```

### 2. Install Docker on EC2

```bash
sudo apt update
sudo apt install docker.io docker-compose -y
sudo usermod -aG docker ubuntu
```

### 3. Setup RDS PostgreSQL

1. Go to AWS RDS Console
2. Create PostgreSQL instance:
   - Engine: PostgreSQL 16
   - Instance class: db.t3.micro (free tier)
   - Master username: wordlearning
   - Master password: (strong password)
   - Database name: wordlearning
   - VPC: Same as EC2
   - Security Group: Allow inbound from EC2 security group on port 5432

3. Note the endpoint (e.g., `wordlearning.abc123.us-east-1.rds.amazonaws.com`)

### 4. Deploy Application

```bash
# On EC2 instance
git clone <your-repo>
cd WordLearning

# Create .env file
cat > .env << EOF
POSTGRES_USER=wordlearning
POSTGRES_PASSWORD=your-rds-password
POSTGRES_DB=wordlearning
JWT_SECRET=$(openssl rand -hex 32)
VITE_API_URL=http://your-ec2-ip:3001
DATABASE_URL=postgresql://wordlearning:your-rds-password@your-rds-endpoint:5432/wordlearning?schema=public
EOF

# Update docker-compose.yml to use RDS
# Change postgres service to use DATABASE_URL environment variable
# Or remove postgres service if using RDS directly

# Build and start
docker-compose up -d

# View logs
docker-compose logs -f
```

## Option 2: ECS Fargate

### 1. Build and Push Docker Images

```bash
# Login to ECR
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin <account-id>.dkr.ecr.us-east-1.amazonaws.com

# Create ECR repositories
aws ecr create-repository --repository-name wordlearning-backend
aws ecr create-repository --repository-name wordlearning-frontend

# Build and tag
docker build -t wordlearning-backend -f server/Dockerfile ./server
docker build -t wordlearning-frontend -f Dockerfile.frontend .

# Tag and push
docker tag wordlearning-backend:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/wordlearning-backend:latest
docker tag wordlearning-frontend:latest <account-id>.dkr.ecr.us-east-1.amazonaws.com/wordlearning-frontend:latest

docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/wordlearning-backend:latest
docker push <account-id>.dkr.ecr.us-east-1.amazonaws.com/wordlearning-frontend:latest
```

### 2. Setup ECS Cluster and Services

Use AWS Console or CloudFormation/Terraform to:
- Create ECS Cluster
- Create Task Definitions for backend and frontend
- Create Services
- Configure ALB (Application Load Balancer)

### 3. Environment Variables

Set in ECS Task Definition:
- `DATABASE_URL`: RDS endpoint
- `JWT_SECRET`: Secure random string
- `NODE_ENV`: production
- `VITE_API_URL`: ALB backend URL

## Option 3: Elastic Beanstalk

### Backend

```bash
cd server
eb init -p docker wordlearning-backend
eb create wordlearning-backend-env
eb setenv DATABASE_URL=... JWT_SECRET=... NODE_ENV=production
eb deploy
```

### Frontend

Deploy static files to S3 + CloudFront:
```bash
npm run build
aws s3 sync dist/ s3://your-bucket-name
```

## Environment Variables

### Backend (.env)
```env
DATABASE_URL=postgresql://user:pass@host:5432/dbname?schema=public
JWT_SECRET=your-secret-key
PORT=3001
NODE_ENV=production
```

### Frontend (.env)
```env
VITE_API_URL=https://your-backend-api.com
```

## Database Migrations

On first deployment, run migrations:
```bash
cd server
npx prisma migrate deploy
```

Or in Docker:
```bash
docker exec -it wordlearning-backend npx prisma migrate deploy
```

## Monitoring

- CloudWatch Logs for application logs
- RDS Monitoring for database
- Application Load Balancer metrics
- ECS service metrics

## Security Checklist

- [ ] Use HTTPS (SSL certificate via ACM)
- [ ] Strong JWT_SECRET
- [ ] RDS in private subnet
- [ ] Security groups properly configured
- [ ] Environment variables in Secrets Manager or Parameter Store
- [ ] Regular backups of RDS
- [ ] Database connection encrypted (SSL)

