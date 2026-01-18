# 🗄️ Database Setup Guide

## Option 1: Docker Compose (Recommended)

### Prerequisites

- Docker Desktop installed and running

### Steps

1. Start PostgreSQL container:

```bash
docker compose up -d
```

2. Verify container is running:

```bash
docker compose ps
```

3. Connect to database:

```bash
docker compose exec postgres psql -U postgres -d speaking_room_db
```

4. Stop container:

```bash
docker compose down
```

---

## Option 2: Local PostgreSQL

### Prerequisites

- PostgreSQL installed (via Homebrew on macOS: `brew install postgresql`)

### Steps

1. Start PostgreSQL service:

```bash
# macOS (Homebrew)
brew services start postgresql@16

# Linux
sudo systemctl start postgresql
```

2. Create database:

```bash
createdb speaking_room_db
```

3. Update `.env` file with your credentials:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=your_username
DB_PASSWORD=your_password
DB_DATABASE=speaking_room_db
```

4. Test connection:

```bash
psql -d speaking_room_db
```

---

## Migrations

### Run migrations:

```bash
npm run migration:run
```

### Generate new migration:

```bash
npm run migration:generate -- src/database/migrations/MigrationName
```

### Revert last migration:

```bash
npm run migration:revert
```

---

## Troubleshooting

### Error: "password authentication failed"

1. Check your PostgreSQL configuration
2. Update `.env` with correct credentials
3. For local PostgreSQL, you may need to configure `pg_hba.conf`

### Error: "database does not exist"

```bash
createdb speaking_room_db
```

### Error: "connection refused"

Check if PostgreSQL is running:

```bash
pg_isready
```

---

## Database Schema

Will be created via migrations in Phase 2.

Tables:

- `users`
- `rooms`
- `room_members`
- `room_topics`
