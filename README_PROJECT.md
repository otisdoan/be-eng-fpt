# 🎤 Speaking Room Backend API

Backend server cho ứng dụng luyện nói tiếng Anh theo phòng (Room-based Speaking App).

## 📋 Tech Stack

- **Framework**: NestJS
- **Database**: PostgreSQL + TypeORM
- **Authentication**: JWT + Passport
- **Realtime**: Socket.IO
- **Voice**: Agora SDK
- **Validation**: class-validator, class-transformer

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Setup Environment

Copy `.env.example` to `.env` and update values:

```bash
cp .env.example .env
```

Required environment variables:

- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: Secret key for JWT tokens
- `AGORA_APP_ID`: Agora App ID
- `AGORA_APP_CERTIFICATE`: Agora App Certificate

### 3. Setup Database

```bash
# Make sure PostgreSQL is running
# Create database
createdb speaking_room_db

# Run migrations (coming soon)
npm run migration:run
```

### 4. Run Development Server

```bash
npm run start:dev
```

Server will start on http://localhost:3000

## 📁 Project Structure

```
src/
├── auth/           # Authentication module (JWT, guards)
├── users/          # User management
├── rooms/          # Room management
├── agora/          # Agora voice service
├── common/         # Shared utilities, guards, decorators
├── config/         # Configuration
└── main.ts         # Application entry point
```

## 🛠 Available Scripts

```bash
# Development
npm run start:dev

# Build
npm run build

# Production
npm run start:prod

# Tests
npm run test
npm run test:e2e
npm run test:cov

# Linting
npm run lint
```

## 📚 API Documentation

API documentation will be available at http://localhost:3000/api (Swagger - coming soon)

## ✅ Completed Tasks

- [x] Task 1.1.1: Setup NestJS project and dependencies
- [x] Install JWT, WebSocket, TypeORM packages
- [x] Configure environment variables
- [x] Enable CORS and validation
- [x] Test build successfully

## 🔜 Next Steps

- [ ] Task 1.1.2: Setup PostgreSQL database
- [ ] Task 2.1: Design and create database schema
- [ ] Task 3.1: Implement authentication module

---

Built with ❤️ using [NestJS](https://nestjs.com)
