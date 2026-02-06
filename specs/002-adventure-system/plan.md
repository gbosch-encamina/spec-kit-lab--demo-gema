# Adventure System - Technical Plan

**Feature ID**: 002-adventure-system  
**Version**: 1.0.0  
**Status**: Draft  
**Created**: 2026-02-06

---

## Architecture Overview

### System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    Client Layer                         │
│          (HTTP Clients, Postman, Frontend)             │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│                   API Gateway                           │
│        Express.js REST API (Port 3000)                  │
│    ┌──────────────────────────────────────────┐        │
│    │  Middleware: CORS, JSON, Validation      │        │
│    └──────────────────────────────────────────┘        │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│              Controller Layer                           │
│  ┌────────────────┐        ┌──────────────────┐        │
│  │ Adventure      │        │ Health           │        │
│  │ Controller     │        │ Controller       │        │
│  └────────┬───────┘        └──────────────────┘        │
└───────────┼─────────────────────────────────────────────┘
            │
            ▼
┌─────────────────────────────────────────────────────────┐
│               Service Layer                             │
│  ┌────────────────────────────────────────────┐        │
│  │      AdventureService                      │        │
│  │  - Business logic                          │        │
│  │  - Data validation                         │        │
│  │  - State management                        │        │
│  └────────────────┬───────────────────────────┘        │
└───────────────────┼─────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────┐
│           Repository Layer                              │
│  ┌────────────────────────────────────────────┐        │
│  │     AdventureRepository                    │        │
│  │  - CRUD operations                         │        │
│  │  - Query optimization                      │        │
│  │  - Data access abstraction                 │        │
│  └────────────────┬───────────────────────────┘        │
└───────────────────┼─────────────────────────────────────┘
                    │
                    ▼
┌─────────────────────────────────────────────────────────┐
│              Data Layer                                 │
│  ┌────────────────────────────────────────────┐        │
│  │   SQLite (MVP) / PostgreSQL (Production)   │        │
│  │   - adventures table                       │        │
│  │   - Indexes on id, updatedAt               │        │
│  └────────────────────────────────────────────┘        │
└─────────────────────────────────────────────────────────┘
```

---

## Technology Stack

### Backend Framework

**Express.js 4.x**

- **Why**: Lightweight, mature, excellent TypeScript support
- **Alternatives Considered**: Fastify (faster but less ecosystem), NestJS (too heavy for MVP)

### Language

**TypeScript 5.x**

- **Why**: Type safety, excellent IDE support, prevents runtime errors
- **Configuration**: Strict mode enabled

### Database

**SQLite 3.x (MVP) → PostgreSQL 15.x (Production)**

**SQLite for MVP:**

- **Pros**: Zero configuration, file-based, perfect for prototyping
- **Cons**: No concurrent writes, limited scalability
- **Library**: `better-sqlite3` (synchronous, faster than async alternatives)

**PostgreSQL for Production:**

- **Pros**: ACID compliance, JSON support, excellent scalability
- **Migration Path**: Schema compatible, easy transition

### Validation

**Zod 3.x**

- **Why**: Type-safe schema validation, auto-generates TypeScript types
- **Use Cases**: Request validation, data sanitization

### Database ORM/Query Builder

**None for MVP - Direct SQL**

- **Why**: SQLite is simple enough, avoid ORM overhead
- **Future**: Consider Prisma or TypeORM for PostgreSQL migration

### Testing

**Jest 29.x + Supertest**

- **Unit Tests**: Service layer business logic
- **Integration Tests**: API endpoints with in-memory SQLite
- **Coverage Target**: 95%+ overall, 100% on services

### Code Quality

- **ESLint 9.x**: Linting with TypeScript rules
- **Prettier**: Code formatting
- **Husky**: Pre-commit hooks (future)

### Documentation

- **OpenAPI 3.0**: API specification (`openapi.yaml`)
- **JSDoc**: Inline code documentation
- **README.md**: Setup and usage guide

---

## Data Model - Database Schema

### adventures Table

```sql
CREATE TABLE adventures (
  id TEXT PRIMARY KEY,                    -- UUID v4
  player_name TEXT NOT NULL,              -- Player identifier
  created_at TEXT NOT NULL,               -- ISO 8601 timestamp
  updated_at TEXT NOT NULL,               -- ISO 8601 timestamp
  current_scene TEXT NOT NULL,            -- Scene identifier
  game_state TEXT NOT NULL,               -- JSON string
  CHECK (length(player_name) >= 1 AND length(player_name) <= 50),
  CHECK (length(current_scene) >= 1 AND length(current_scene) <= 100),
  CHECK (length(game_state) <= 10240)    -- 10KB limit
);

CREATE INDEX idx_adventures_updated_at ON adventures(updated_at DESC);
```

### TypeScript Interfaces

```typescript
// Domain Model (TypeScript)
interface Adventure {
  id: string;
  playerName: string;
  createdAt: string;
  updatedAt: string;
  currentScene: string;
  gameState: Record<string, any>;
}

// Database Model (raw SQL row)
interface AdventureRow {
  id: string;
  player_name: string;
  created_at: string;
  updated_at: string;
  current_scene: string;
  game_state: string; // JSON string
}

// CreateAdventureDTO (API input)
interface CreateAdventureDTO {
  playerName: string;
  currentScene?: string; // Optional, defaults to "entrance"
  gameState?: Record<string, any>; // Optional, defaults to {}
}

// UpdateAdventureDTO (API input)
interface UpdateAdventureDTO {
  currentScene?: string;
  gameState?: Record<string, any>;
}
```

---

## Project Structure

```
backend/
├── src/
│   ├── controllers/
│   │   ├── adventure.controller.ts      # HTTP request handlers
│   │   └── health.controller.ts          # Health check
│   ├── services/
│   │   └── adventure.service.ts          # Business logic
│   ├── repositories/
│   │   └── adventure.repository.ts       # Data access
│   ├── models/
│   │   ├── adventure.ts                  # Domain models
│   │   ├── dtos.ts                       # Data transfer objects
│   │   └── errors.ts                     # Custom errors
│   ├── middleware/
│   │   ├── error-handler.ts              # Centralized error handling
│   │   └── validator.ts                  # Zod validation wrapper
│   ├── database/
│   │   ├── connection.ts                 # Database setup
│   │   └── migrations/
│   │       └── 001_create_adventures.sql # Schema migration
│   ├── app.ts                            # Express app setup
│   └── server.ts                         # Server entry point
├── tests/
│   ├── unit/
│   │   ├── adventure.service.test.ts
│   │   └── adventure.repository.test.ts
│   ├── integration/
│   │   ├── adventure-api.test.ts
│   │   └── health-api.test.ts
│   └── fixtures/
│       └── test-data.ts                  # Test fixtures
├── data/
│   └── adventures.db                     # SQLite database (ignored by git)
├── openapi.yaml                          # API specification
├── package.json
├── tsconfig.json
├── jest.config.js
├── .eslintrc.js
├── .prettierrc.json
└── README.md
```

---

## API Design Patterns

### RESTful Conventions

- **Resources**: `/adventures` (plural noun)
- **IDs**: UUID v4 in URL path
- **Methods**: Standard HTTP verbs (GET, POST, PATCH, DELETE)
- **Status Codes**:
  - 200 OK (GET, PATCH)
  - 201 Created (POST)
  - 204 No Content (DELETE)
  - 400 Bad Request (validation errors)
  - 404 Not Found (resource not exists)
  - 500 Internal Server Error (unexpected errors)

### Request/Response Format

**All requests/responses use `application/json`**

**Error Response Format:**

```json
{
  "error": "ValidationError",
  "message": "Player name is required",
  "statusCode": 400
}
```

---

## Development Workflow

### Test-Driven Development (TDD)

1. **Red**: Write failing test for new feature
2. **Green**: Implement minimum code to pass
3. **Refactor**: Optimize and clean up

### Git Workflow

1. **Feature Branch**: `002-adventure-system`
2. **Commits**: Atomic, conventional commits (`feat:`, `fix:`, `test:`)
3. **Pull Request**: Required before merge
4. **CI**: Automated testing on PR

### Testing Strategy

**Unit Tests (70% coverage):**

- Service layer methods
- Repository CRUD operations
- Validation logic

**Integration Tests (30% coverage):**

- API endpoints end-to-end
- Database integration
- Error handling

**Test Database:**

- In-memory SQLite for tests
- Reset before each test suite
- Fixtures for common scenarios

---

## Performance Considerations

### Database Optimization

- **Indexing**: Index on `updated_at` for list queries
- **Prepared Statements**: Use parameterized queries (prevent SQL injection)
- **Connection Pooling**: Single connection for SQLite, pool for PostgreSQL

### Caching Strategy (Future)

- **In-Memory Cache**: Redis for frequently accessed adventures
- **TTL**: 5 minutes for GET requests
- **Invalidation**: On UPDATE/DELETE

### Response Time Targets

| Endpoint               | Target | Max Acceptable |
| ---------------------- | ------ | -------------- |
| GET /adventures/:id    | 50ms   | 100ms          |
| GET /adventures        | 100ms  | 200ms          |
| POST /adventures       | 100ms  | 200ms          |
| PATCH /adventures/:id  | 100ms  | 200ms          |
| DELETE /adventures/:id | 50ms   | 100ms          |

---

## Security Considerations

### Input Validation

- **Zod Schemas**: Validate all request bodies
- **Max Sizes**: gameState limited to 10KB
- **Sanitization**: Strip potentially dangerous HTML/JS

### SQL Injection Prevention

- **Parameterized Queries**: Always use `?` placeholders
- **No String Concatenation**: Never build SQL with string concat

### Rate Limiting (Future)

- **Express Rate Limit**: 100 requests/minute per IP
- **Per-User Limits**: 1000 requests/day (authenticated users)

### CORS Configuration

- **Development**: Allow all origins
- **Production**: Whitelist specific domains

---

## Deployment Strategy

### MVP Deployment (Docker)

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist ./dist
COPY data ./data
EXPOSE 3000
CMD ["node", "dist/server.js"]
```

### Environment Variables

```bash
# .env
NODE_ENV=production
PORT=3000
DATABASE_PATH=./data/adventures.db
LOG_LEVEL=info
```

### Production Deployment (Future)

- **Platform**: Railway, Render, or Fly.io
- **Database**: Managed PostgreSQL
- **Monitoring**: Application logs, error tracking
- **Backups**: Daily database snapshots

---

## Migration Path: SQLite → PostgreSQL

### Schema Translation

```sql
-- PostgreSQL equivalent
CREATE TABLE adventures (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  player_name VARCHAR(50) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  current_scene VARCHAR(100) NOT NULL,
  game_state JSONB NOT NULL,
  CONSTRAINT chk_player_name_length CHECK (length(player_name) >= 1),
  CONSTRAINT chk_game_state_size CHECK (octet_length(game_state::text) <= 10240)
);

CREATE INDEX idx_adventures_updated_at ON adventures(updated_at DESC);
```

### Code Changes Required

- Replace `better-sqlite3` with `pg` (PostgreSQL client)
- Update repository layer to use async/await
- Change JSON serialization (PostgreSQL handles JSONB natively)
- Update timestamp handling (PostgreSQL TIMESTAMPTZ)

---

## Risks and Mitigations

### Technical Risks

| Risk                           | Mitigation                                       |
| ------------------------------ | ------------------------------------------------ |
| SQLite concurrent write limits | Use write queue, migrate to PostgreSQL if needed |
| gameState JSON exceeds 10KB    | Enforce validation, return 400 error             |
| Database file corruption       | Regular backups, transaction safety              |

### Performance Risks

| Risk                           | Mitigation                                        |
| ------------------------------ | ------------------------------------------------- |
| Slow queries on large datasets | Proper indexing, query optimization               |
| High memory usage              | Limit gameState size, pagination for list queries |

---

## Success Criteria

### Technical Metrics

- ✅ All tests passing (95%+ coverage)
- ✅ No linting errors
- ✅ API response times < 100ms
- ✅ Zero SQL injection vulnerabilities

### Functional Metrics

- ✅ All 5 user stories implemented
- ✅ OpenAPI spec complete
- ✅ README with setup instructions
- ✅ Docker deployment working

---

## Timeline Estimate

**Total Effort**: ~8-10 hours

| Phase         | Tasks                           | Estimated Time |
| ------------- | ------------------------------- | -------------- |
| Setup         | Project structure, dependencies | 1 hour         |
| Database      | Schema, migrations, connection  | 1 hour         |
| Repository    | CRUD operations, tests          | 2 hours        |
| Service       | Business logic, tests           | 2 hours        |
| Controller    | API endpoints, tests            | 2 hours        |
| Integration   | End-to-end tests                | 1 hour         |
| Documentation | OpenAPI, README                 | 1 hour         |

---

## Next Steps

1. ✅ **Specification Approved** (this document)
2. ⬜ **Create Task Breakdown** (`tasks.md`)
3. ⬜ **Initialize Project Structure**
4. ⬜ **Setup Database Schema**
5. ⬜ **Implement Repository Layer** (TDD)
6. ⬜ **Implement Service Layer** (TDD)
7. ⬜ **Implement Controller Layer** (TDD)
8. ⬜ **Integration Testing**
9. ⬜ **Documentation**
10. ⬜ **Deployment**

---

**Plan Status**: Ready for Implementation  
**Reviewed By**: Development Team  
**Approved Date**: 2026-02-06
