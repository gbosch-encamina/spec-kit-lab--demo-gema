# Adventure System - Technical Architecture

**Feature ID**: 002-adventure-system  
**Version**: 1.0.0  
**Last Updated**: 2026-02-06

---

## Table of Contents

1. [System Overview](#system-overview)
2. [Architecture Layers](#architecture-layers)
3. [Data Model & Relationships](#data-model--relationships)
4. [API Specifications](#api-specifications)
5. [Technology Stack](#technology-stack)
6. [Data Flow](#data-flow)
7. [Error Handling](#error-handling)
8. [Security](#security)
9. [Performance](#performance)
10. [Scalability](#scalability)

---

## System Overview

### Purpose

The Adventure System provides a RESTful API for managing text-based interactive adventures. It enables:

- **Creating** new adventure instances with unique identifiers
- **Tracking** player progress through scenes
- **Persisting** flexible game state (inventory, quests, flags, etc.)
- **Managing** complete adventure lifecycle (CRUD operations)

### Architecture Pattern

**4-Layer Architecture** (Separation of Concerns)

```
┌───────────────────────────────────────────────────────────┐
│                     HTTP Layer                            │
│  Express.js Controllers - Request/Response Handling       │
└────────────────────┬──────────────────────────────────────┘
                     │
                     ▼
┌───────────────────────────────────────────────────────────┐
│                  Business Logic Layer                     │
│  Services - Validation, Business Rules, Orchestration     │
└────────────────────┬──────────────────────────────────────┘
                     │
                     ▼
┌───────────────────────────────────────────────────────────┐
│                  Data Access Layer                        │
│  Repositories - Database Queries, Data Mapping            │
└────────────────────┬──────────────────────────────────────┘
                     │
                     ▼
┌───────────────────────────────────────────────────────────┐
│                   Persistence Layer                       │
│  SQLite Database - Data Storage                           │
└───────────────────────────────────────────────────────────┘
```

---

## Architecture Layers

### Layer 1: HTTP Layer (Controllers)

**Responsibilities:**

- Parse HTTP requests (body, params, query)
- Call appropriate service methods
- Format HTTP responses (status codes, headers)
- Handle request-level errors

**Files:**

- `src/controllers/adventure.controller.ts`
- `src/controllers/health.controller.ts`

**Key Principles:**

- Thin controllers - no business logic
- Input validation using Zod schemas
- Async/await for all handlers
- Consistent response format

**Example:**

```typescript
export const createAdventure = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    // Validation happens in middleware
    const dto = req.body as CreateAdventureDTO;

    // Delegate to service
    const adventure = await adventureService.createAdventure(dto);

    // Format response
    res.status(201).json(adventure);
  } catch (error) {
    next(error); // Error handler middleware
  }
};
```

---

### Layer 2: Business Logic Layer (Services)

**Responsibilities:**

- Enforce business rules
- Validate domain logic
- Orchestrate repository calls
- Transform data between layers
- Throw domain-specific errors

**Files:**

- `src/services/adventure.service.ts`

**Key Principles:**

- Domain-driven design
- Stateless operations
- Comprehensive error handling
- Unit testable (mock repositories)

**Example:**

```typescript
export class AdventureService {
  constructor(private repository: AdventureRepository) {}

  async createAdventure(dto: CreateAdventureDTO): Promise<Adventure> {
    // Generate unique ID
    const id = uuidv4();

    // Business rule: All adventures start at "start" scene
    const adventure: Adventure = {
      id,
      playerName: dto.playerName,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      currentScene: "start",
      gameState: {},
    };

    // Delegate to repository
    return this.repository.create(adventure);
  }
}
```

---

### Layer 3: Data Access Layer (Repositories)

**Responsibilities:**

- Execute SQL queries
- Map database rows to domain objects
- Handle database-specific errors
- Provide data access abstraction

**Files:**

- `src/repositories/adventure.repository.ts`

**Key Principles:**

- Single Responsibility (one entity per repository)
- SQL injection prevention (parameterized queries)
- Transaction support (future)
- Testable with in-memory database

**Example:**

```typescript
export class AdventureRepository {
  constructor(private db: Database) {}

  create(adventure: Adventure): Adventure {
    const stmt = this.db.prepare(`
      INSERT INTO adventures (id, player_name, created_at, updated_at, current_scene, game_state)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      adventure.id,
      adventure.playerName,
      adventure.createdAt,
      adventure.updatedAt,
      adventure.currentScene,
      JSON.stringify(adventure.gameState),
    );

    return adventure;
  }
}
```

---

### Layer 4: Persistence Layer (Database)

**Technology:** SQLite 3.x (MVP) → PostgreSQL 15.x (Production)

**Files:**

- `src/database/connection.ts` - Database setup
- `src/database/schema.sql` - Table definitions
- `src/database/migrations.ts` - Schema migrations

**Configuration:**

```typescript
// SQLite optimizations
const db = new Database("adventures.db", { verbose: console.log });
db.pragma("journal_mode = WAL"); // Write-Ahead Logging
db.pragma("synchronous = NORMAL"); // Performance vs safety
db.pragma("foreign_keys = ON"); // Referential integrity
```

---

## Data Model & Relationships

### Entity: Adventure

**Purpose:** Represents a single adventure instance with player progress

**Properties:**

| Field          | Type   | Constraints          | Description                  |
| -------------- | ------ | -------------------- | ---------------------------- |
| `id`           | string | PRIMARY KEY, UUID v4 | Unique adventure identifier  |
| `playerName`   | string | NOT NULL, 1-50 chars | Player/character name        |
| `createdAt`    | string | NOT NULL, ISO 8601   | Adventure creation timestamp |
| `updatedAt`    | string | NOT NULL, ISO 8601   | Last update timestamp        |
| `currentScene` | string | NOT NULL             | Current scene identifier     |
| `gameState`    | object | JSON, max 10KB       | Flexible game state data     |

**TypeScript Interface:**

```typescript
interface Adventure {
  id: string; // "550e8400-e29b-41d4-a716-446655440000"
  playerName: string; // "Hero123"
  createdAt: string; // "2026-02-06T10:30:00.000Z"
  updatedAt: string; // "2026-02-06T11:45:30.000Z"
  currentScene: string; // "dungeon_entrance"
  gameState: Record<string, unknown>; // Flexible structure
}
```

**Database Schema:**

```sql
CREATE TABLE adventures (
  id TEXT PRIMARY KEY,                    -- UUID v4
  player_name TEXT NOT NULL,              -- 1-50 chars
  created_at TEXT NOT NULL,               -- ISO 8601
  updated_at TEXT NOT NULL,               -- ISO 8601
  current_scene TEXT NOT NULL,            -- Scene ID
  game_state TEXT NOT NULL DEFAULT '{}'   -- JSON string
);

-- Performance index for listing (sorted by recent)
CREATE INDEX idx_adventures_updated_at ON adventures(updated_at DESC);
```

---

### Game State Structure

**Flexible JSON - No Fixed Schema**

The `gameState` field is intentionally flexible to support various adventure types:

**Example 1: RPG Adventure**

```json
{
  "inventory": ["sword", "shield", "healing_potion"],
  "health": 85,
  "maxHealth": 100,
  "gold": 250,
  "level": 5,
  "experience": 1250,
  "questsCompleted": ["save_village", "defeat_dragon"],
  "flags": {
    "metWizard": true,
    "hasKeyToCastle": false
  }
}
```

**Example 2: Mystery Adventure**

```json
{
  "cluesFound": ["bloody_knife", "torn_letter", "fingerprint"],
  "suspectsInterviewed": ["butler", "gardener"],
  "currentTheory": "butler_did_it",
  "timeRemaining": 3600,
  "evidence": {
    "photos": ["crime_scene_1.jpg"],
    "testimonies": ["witness_1", "witness_2"]
  }
}
```

**Example 3: Story Adventure**

```json
{
  "choicesMade": ["helped_stranger", "went_left", "trusted_merchant"],
  "relationships": {
    "ally_knight": 80,
    "merchant": 50
  },
  "storybookProgress": 0.65,
  "endings_unlocked": ["peaceful_resolution"]
}
```

**Constraints:**

- Max size: 10KB when serialized
- Must be valid JSON
- No schema validation (future enhancement)

---

## API Specifications

### REST Endpoints

#### 1. Create Adventure

```http
POST /api/adventures
Content-Type: application/json

{
  "playerName": "Hero123"
}

Response: 201 Created
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "playerName": "Hero123",
  "createdAt": "2026-02-06T10:00:00.000Z",
  "updatedAt": "2026-02-06T10:00:00.000Z",
  "currentScene": "start",
  "gameState": {}
}
```

**Validation:**

- `playerName`: Required, 1-50 characters

---

#### 2. Get Adventure by ID

```http
GET /api/adventures/:id

Response: 200 OK
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "playerName": "Hero123",
  "createdAt": "2026-02-06T10:00:00.000Z",
  "updatedAt": "2026-02-06T11:30:00.000Z",
  "currentScene": "dungeon",
  "gameState": {
    "inventory": ["sword"],
    "health": 85
  }
}

Response: 404 Not Found
{
  "error": "Adventure not found",
  "code": "ADVENTURE_NOT_FOUND"
}
```

**Validation:**

- `id`: Must be valid UUID v4

---

#### 3. Update Adventure

```http
PATCH /api/adventures/:id
Content-Type: application/json

{
  "currentScene": "castle_entrance",
  "gameState": {
    "inventory": ["sword", "key"],
    "health": 90
  }
}

Response: 200 OK
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "playerName": "Hero123",
  "createdAt": "2026-02-06T10:00:00.000Z",
  "updatedAt": "2026-02-06T12:00:00.000Z",
  "currentScene": "castle_entrance",
  "gameState": {
    "inventory": ["sword", "key"],
    "health": 90
  }
}
```

**Validation:**

- `currentScene`: Optional, string
- `gameState`: Optional, object, max 10KB

**Note:** Partial updates supported (provide only fields to update)

---

#### 4. Delete Adventure

```http
DELETE /api/adventures/:id

Response: 204 No Content
```

---

#### 5. List Adventures

```http
GET /api/adventures?page=1&pageSize=20

Response: 200 OK
{
  "adventures": [
    {
      "id": "550e8400-e29b-41d4-a716-446655440000",
      "playerName": "Hero123",
      "createdAt": "2026-02-06T10:00:00.000Z",
      "updatedAt": "2026-02-06T12:00:00.000Z",
      "currentScene": "castle",
      "gameState": { ... }
    }
  ],
  "pagination": {
    "total": 100,
    "page": 1,
    "pageSize": 20,
    "totalPages": 5
  }
}
```

**Query Parameters:**

- `page`: Optional, default 1, min 1
- `pageSize`: Optional, default 20, min 1, max 100

**Sorting:** Always by `updatedAt` DESC (most recently updated first)

---

#### 6. Health Check

```http
GET /health

Response: 200 OK
{
  "status": "healthy",
  "timestamp": "2026-02-06T12:00:00.000Z",
  "database": "connected"
}
```

---

## Technology Stack

### Runtime & Language

- **Node.js 20 LTS**: JavaScript runtime
- **TypeScript 5.3**: Type-safe development

### Web Framework

- **Express.js 4.19**: Minimalist web framework
- **Middleware**: CORS, body-parser, compression

### Database

- **SQLite 3.x** (MVP): Zero-config, file-based
- **better-sqlite3**: Synchronous Node.js driver
- **Migration Path**: PostgreSQL 15.x for production

### Validation

- **Zod 3.22**: Schema validation with TypeScript inference

### Testing

- **Jest 29.7**: Unit & integration testing
- **Supertest 6.3**: HTTP API testing
- **Coverage Target**: 95%+

### Code Quality

- **ESLint 9.x**: Linting
- **Prettier**: Code formatting
- **TypeScript Strict Mode**: Enabled

### Documentation

- **OpenAPI 3.0**: API specification
- **JSDoc**: Inline code documentation

### Deployment

- **Docker**: Containerization
- **Docker Compose**: Multi-service orchestration

---

## Data Flow

### Example: Create Adventure Flow

```
┌─────────────┐
│   Client    │
└──────┬──────┘
       │ POST /api/adventures
       │ { "playerName": "Hero" }
       ▼
┌──────────────────────────────────────┐
│  Express Middleware                  │
│  1. Parse JSON body                  │
│  2. Validate with Zod schema         │
└──────────────┬───────────────────────┘
               │
               ▼
┌──────────────────────────────────────┐
│  AdventureController.create()        │
│  - Extract DTO from req.body         │
│  - Call service method               │
└──────────────┬───────────────────────┘
               │
               ▼
┌──────────────────────────────────────┐
│  AdventureService.createAdventure()  │
│  1. Generate UUID v4                 │
│  2. Set timestamps (ISO 8601)        │
│  3. Initialize gameState = {}        │
│  4. Set currentScene = "start"       │
└──────────────┬───────────────────────┘
               │
               ▼
┌──────────────────────────────────────┐
│  AdventureRepository.create()        │
│  1. Prepare SQL INSERT statement     │
│  2. Serialize gameState to JSON      │
│  3. Execute query                    │
│  4. Return adventure object          │
└──────────────┬───────────────────────┘
               │
               ▼
┌──────────────────────────────────────┐
│  SQLite Database                     │
│  INSERT INTO adventures VALUES(...)  │
└──────────────┬───────────────────────┘
               │
               ▼ (Return path)
┌──────────────────────────────────────┐
│  Controller → JSON Response          │
│  res.status(201).json(adventure)     │
└──────────────┬───────────────────────┘
               │
               ▼
┌─────────────┐
│   Client    │ { id, playerName, ... }
└─────────────┘
```

---

## Error Handling

### Custom Error Classes

```typescript
// src/models/errors.ts

export class NotFoundError extends Error {
  statusCode = 404;
  constructor(message: string) {
    super(message);
    this.name = "NotFoundError";
  }
}

export class ValidationError extends Error {
  statusCode = 400;
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

export class ConflictError extends Error {
  statusCode = 409;
  constructor(message: string) {
    super(message);
    this.name = "ConflictError";
  }
}
```

### Error Handler Middleware

```typescript
// src/middleware/error-handler.ts

export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  // Custom errors
  if (err instanceof NotFoundError) {
    return res.status(404).json({
      error: err.message,
      code: "NOT_FOUND",
    });
  }

  if (err instanceof ValidationError) {
    return res.status(400).json({
      error: err.message,
      code: "VALIDATION_ERROR",
    });
  }

  // Zod validation errors
  if (err instanceof ZodError) {
    return res.status(400).json({
      error: "Validation failed",
      code: "VALIDATION_ERROR",
      details: err.errors,
    });
  }

  // Generic server error
  console.error("Unexpected error:", err);
  res.status(500).json({
    error: "Internal server error",
    code: "INTERNAL_ERROR",
  });
};
```

### Standard Error Response Format

```json
{
  "error": "Human-readable error message",
  "code": "ERROR_CODE_ENUM",
  "details": {} // Optional, for validation errors
}
```

---

## Security

### Input Validation

- **Zod schemas** for all incoming data
- **UUID validation** for IDs
- **String length limits** (playerName: 1-50 chars)
- **JSON size limit** (gameState: max 10KB)

### SQL Injection Prevention

- **Parameterized queries** (prepared statements)
- **No string concatenation** in SQL

```typescript
// ✅ Safe
const stmt = db.prepare("SELECT * FROM adventures WHERE id = ?");
stmt.get(id);

// ❌ Unsafe (never do this)
const query = `SELECT * FROM adventures WHERE id = '${id}'`;
db.exec(query);
```

### CORS Configuration

```typescript
// src/app.ts
app.use(
  cors({
    origin: process.env.ALLOWED_ORIGINS?.split(",") || "*",
    methods: ["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization"],
  }),
);
```

### Rate Limiting (Production)

```typescript
import rateLimit from "express-rate-limit";

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});

app.use("/api", limiter);
```

### Security Headers (Production)

```typescript
import helmet from "helmet";
app.use(helmet());
```

---

## Performance

### Database Optimization

**Indexes:**

```sql
CREATE INDEX idx_adventures_updated_at ON adventures(updated_at DESC);
```

**Benefits:**

- Fast sorting for `GET /api/adventures` (list)
- O(log n) lookup instead of O(n) table scan

**Query Performance Targets:**

- Single record: <5ms
- List query (20 records): <10ms
- Total API response: <100ms

### Connection Pooling

Not needed for SQLite (file-based, single writer).  
For PostgreSQL migration, use `pg-pool`.

### Response Compression

```typescript
import compression from "compression";
app.use(compression());
```

**Benefits:**

- Reduces JSON payload size by ~70%
- Faster transfers for large game states

---

## Scalability

### Current Limitations (SQLite MVP)

- **Single writer**: No concurrent writes
- **File-based**: No horizontal scaling
- **Max size**: Practical limit ~1-2GB

### Migration Path to PostgreSQL

**Why PostgreSQL:**

- ACID compliance
- JSONB type for efficient game state queries
- Connection pooling
- Horizontal scaling (replicas)

**Migration Steps:**

1. Update repository to use `pg` driver
2. Convert SQLite schema to PostgreSQL
3. Update `game_state` column to JSONB type
4. Add connection pool configuration
5. Test with production data volume

**Minimal Code Changes:**

- Repository methods remain the same (SQL is compatible)
- Service layer unchanged
- Controller layer unchanged

### Horizontal Scaling Strategy (Future)

```
┌──────────────┐     ┌──────────────┐     ┌──────────────┐
│   API Node 1 │     │   API Node 2 │     │   API Node N │
└──────┬───────┘     └──────┬───────┘     └──────┬───────┘
       │                    │                     │
       └────────────────────┴─────────────────────┘
                            │
                ┌───────────▼───────────┐
                │   PostgreSQL Primary  │
                │  (Read/Write)         │
                └───────────┬───────────┘
                            │
            ┌───────────────┼───────────────┐
            ▼               ▼               ▼
     ┌──────────┐    ┌──────────┐    ┌──────────┐
     │ Replica 1│    │ Replica 2│    │ Replica N│
     │ (Read)   │    │ (Read)   │    │ (Read)   │
     └──────────┘    └──────────┘    └──────────┘
```

**Load Balancer:** NGINX or AWS ALB  
**Session**: Stateless (no session storage needed)  
**Caching**: Redis for frequently accessed adventures (future)

---

## Testing Strategy

### Test Pyramid

```
        ┌────────────┐
        │    E2E     │  10%  (Full workflow tests)
        └────────────┘
       ┌──────────────┐
       │  Integration │  30%  (API endpoint tests)
       └──────────────┘
      ┌────────────────┐
      │      Unit      │  60%  (Service + Repository logic)
      └────────────────┘
```

### Test Coverage Targets

- **Overall**: 95%+
- **Services**: 100% (critical business logic)
- **Repositories**: 95%+
- **Controllers**: 90%+

### Test Database

**In-memory SQLite** for all tests:

```typescript
// tests/helpers/test-db.ts
import Database from "better-sqlite3";

export const createTestDatabase = (): Database => {
  const db = new Database(":memory:");
  // Run migrations
  const schema = fs.readFileSync("src/database/schema.sql", "utf-8");
  db.exec(schema);
  return db;
};
```

**Benefits:**

- Fast (no disk I/O)
- Isolated (each test gets fresh DB)
- CI-friendly (no external dependencies)

---

## Monitoring & Observability (Future)

### Metrics to Track

- **Request rate**: Requests per second
- **Response time**: p50, p95, p99 latency
- **Error rate**: 4xx and 5xx responses
- **Database**: Query duration, connection pool usage

### Logging

**Structured JSON logs:**

```json
{
  "level": "info",
  "timestamp": "2026-02-06T12:00:00.000Z",
  "requestId": "req-123",
  "method": "POST",
  "path": "/api/adventures",
  "statusCode": 201,
  "duration": 45
}
```

**Tools:** Winston or Pino  
**Aggregation:** CloudWatch, Datadog, or ELK stack

---

## Deployment Architecture

### Development

```
┌─────────────────────────────────────┐
│  Docker Container                   │
│  ┌─────────────────────────────┐   │
│  │  Node.js Express App        │   │
│  │  Port: 3000                 │   │
│  └─────────────────────────────┘   │
│  ┌─────────────────────────────┐   │
│  │  SQLite Database            │   │
│  │  File: /data/adventures.db  │   │
│  └─────────────────────────────┘   │
└─────────────────────────────────────┘
```

**Command:**

```bash
docker-compose up -d
```

### Production (Future)

```
                  ┌──────────────┐
                  │     NGINX    │
                  │  Load Balancer│
                  └───────┬──────┘
                          │
         ┌────────────────┼────────────────┐
         ▼                ▼                ▼
   ┌──────────┐     ┌──────────┐     ┌──────────┐
   │ API Pod 1│     │ API Pod 2│     │ API Pod N│
   └─────┬────┘     └─────┬────┘     └─────┬────┘
         └──────────────────┴────────────────┘
                          │
                  ┌───────▼────────┐
                  │   PostgreSQL   │
                  │    Cluster     │
                  └────────────────┘
```

**Platform:** Kubernetes or AWS ECS  
**Database:** AWS RDS or managed PostgreSQL

---

## Summary

This architecture provides:

✅ **Clean separation of concerns** (4-layer architecture)  
✅ **Type safety** (TypeScript strict mode)  
✅ **Testability** (95%+ coverage target)  
✅ **Scalability** (clear migration path to PostgreSQL)  
✅ **Maintainability** (well-documented, consistent patterns)  
✅ **Security** (input validation, parameterized queries)  
✅ **Performance** (indexed queries, compression)  
✅ **Observability** (structured logs, health checks)

**Next Steps:** Begin implementation following [tasks.md](tasks.md) in TDD fashion.
