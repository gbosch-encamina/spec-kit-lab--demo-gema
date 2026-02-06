# Adventure System - Implementation Tasks

**Feature ID**: 002-adventure-system  
**Total Estimated Tasks**: 95  
**Status**: Ready for Implementation  
**Method**: Test-Driven Development (TDD)  
**Created**: 2026-02-06

---

## Task Status Legend

- ⬜ Not Started
- 🔄 In Progress
- ✅ Completed
- ⏸️ Blocked
- ❌ Failed/Reverted

---

## Phase 1: Project Setup & Infrastructure (14 tasks)

### 1.1 TypeScript Configuration

- [ ] **Task 1.1.1**: Create `backend/package.json` with dependencies
  - Express 4.19.2, TypeScript 5.3.3, better-sqlite3 9.3.0
  - Zod 3.22.4, uuid 9.0.1, @types packages
  - Jest 29.7.0, supertest 6.3.4 (devDependencies)

- [ ] **Task 1.1.2**: Create `backend/tsconfig.json` with strict mode
  - Target: ES2022, module: commonjs
  - Strict: true, esModuleInterop: true
  - Output: dist/, include: src/\*_/_

- [ ] **Task 1.1.3**: Create `backend/.eslintrc.json` with TypeScript rules
  - Extend @typescript-eslint/recommended
  - Rules: no-unused-vars, no-explicit-any warnings

### 1.2 Project Structure

- [ ] **Task 1.2.1**: Create directory structure

  ```
  backend/
  ├── src/
  │   ├── controllers/
  │   ├── services/
  │   ├── repositories/
  │   ├── models/
  │   ├── database/
  │   ├── middleware/
  │   └── utils/
  ├── tests/
  │   ├── unit/
  │   ├── integration/
  │   └── helpers/
  └── dist/
  ```

- [ ] **Task 1.2.2**: Create `backend/.env.example` with configuration templates
  - PORT, NODE_ENV, DATABASE_PATH, LOG_LEVEL

- [ ] **Task 1.2.3**: Create `backend/.gitignore`
  - node_modules/, dist/, .env, \*.db, coverage/

### 1.3 Database Setup

- [ ] **Task 1.3.1**: Create `src/database/schema.sql` with adventures table

  ```sql
  CREATE TABLE adventures (
    id TEXT PRIMARY KEY,
    player_name TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    current_scene TEXT NOT NULL,
    game_state TEXT NOT NULL DEFAULT '{}'
  );
  CREATE INDEX idx_adventures_updated_at ON adventures(updated_at DESC);
  ```

- [ ] **Task 1.3.2**: Create `src/database/connection.ts` with SQLite setup
  - Export Database instance
  - Configuration for WAL mode, synchronous NORMAL
  - Pragmas: journal_mode=WAL, foreign_keys=ON

- [ ] **Task 1.3.3**: Create `src/database/migrations.ts` with table setup
  - Function to check if tables exist
  - Function to run migrations from schema.sql
  - Idempotent migration logic

- [ ] **Task 1.3.4**: Write test for database connection (TDD)
  - Test: Database connects successfully
  - Test: Schema is created on first run
  - Test: Migrations are idempotent

### 1.4 Core Configuration

- [ ] **Task 1.4.1**: Create `src/config.ts` with environment variables
  - PORT (default 3000), NODE_ENV, DATABASE_PATH
  - Validation for required variables

- [ ] **Task 1.4.2**: Create `src/types.ts` with global type definitions
  - ErrorResponse, SuccessResponse types

- [ ] **Task 1.4.3**: Create `src/logger.ts` with structured logging
  - Use console for MVP (future: Winston/Pino)
  - Methods: info, warn, error, debug

---

## Phase 2: Models & Types (8 tasks)

### 2.1 Adventure Model

- [ ] **Task 2.1.1**: Create `src/models/adventure.model.ts`
  - Export `Adventure` interface
  - Properties: id, playerName, createdAt, updatedAt, currentScene, gameState

- [ ] **Task 2.1.2**: Define `gameState` as generic object type
  - Use `Record<string, unknown>` for flexibility
  - Document common patterns (inventory, health, flags)

- [ ] **Task 2.1.3**: Create `CreateAdventureDTO` interface
  - Properties: playerName
  - Used for POST /api/adventures

- [ ] **Task 2.1.4**: Create `UpdateAdventureDTO` interface
  - Properties: currentScene?, gameState?
  - Used for PATCH /api/adventures/:id

### 2.2 Validation Schemas (Zod)

- [ ] **Task 2.2.1**: Create `src/models/adventure.schema.ts` with Zod schemas
  - `createAdventureSchema`: playerName (1-50 chars)
  - `updateAdventureSchema`: currentScene (optional), gameState (optional)

- [ ] **Task 2.2.2**: Add gameState size validation
  - Max 10KB when serialized to JSON
  - Reject if exceeds limit

- [ ] **Task 2.2.3**: Create UUID validation helper
  - Validate UUID v4 format for adventure IDs

- [ ] **Task 2.2.4**: Write tests for validation schemas (TDD)
  - Test: Valid adventure DTO passes
  - Test: Invalid playerName rejected (empty, >50 chars)
  - Test: gameState >10KB rejected

---

## Phase 3: Repository Layer (12 tasks)

### 3.1 Adventure Repository

- [ ] **Task 3.1.1**: Create `src/repositories/adventure.repository.ts`
  - Export `AdventureRepository` class
  - Constructor accepts Database instance

- [ ] **Task 3.1.2**: Implement `create(adventure: Adventure): Adventure`
  - INSERT statement with all fields
  - Return created adventure
  - Handle unique constraint errors

- [ ] **Task 3.1.3**: Implement `findById(id: string): Adventure | null`
  - SELECT by id
  - Parse JSON gameState
  - Return null if not found

- [ ] **Task 3.1.4**: Implement `update(id: string, updates: Partial<Adventure>): Adventure | null`
  - UPDATE statement with SET clause for provided fields
  - Always update updatedAt timestamp
  - Return updated adventure or null

- [ ] **Task 3.1.5**: Implement `delete(id: string): boolean`
  - DELETE by id
  - Return true if deleted, false if not found

- [ ] **Task 3.1.6**: Implement `findAll(options?: { limit?: number, offset?: number }): Adventure[]`
  - SELECT all ordered by updatedAt DESC
  - Support pagination with limit/offset
  - Default limit: 100

- [ ] **Task 3.1.7**: Implement `count(): number`
  - COUNT(\*) for total adventures
  - Used for pagination metadata

### 3.2 Repository Tests (TDD)

- [ ] **Task 3.2.1**: Write unit tests for `create()`
  - Test: Creates adventure with all fields
  - Test: Generated UUID is valid v4
  - Test: Timestamps are ISO 8601
  - Test: gameState is stored as JSON string

- [ ] **Task 3.2.2**: Write unit tests for `findById()`
  - Test: Returns adventure when exists
  - Test: Returns null when not found
  - Test: gameState is parsed from JSON

- [ ] **Task 3.2.3**: Write unit tests for `update()`
  - Test: Updates currentScene only
  - Test: Updates gameState only
  - Test: Updates both fields
  - Test: updatedAt is refreshed
  - Test: Returns null for non-existent ID

- [ ] **Task 3.2.4**: Write unit tests for `delete()`
  - Test: Deletes existing adventure
  - Test: Returns false for non-existent ID

- [ ] **Task 3.2.5**: Write unit tests for `findAll()`
  - Test: Returns all adventures sorted by updatedAt DESC
  - Test: Pagination works (limit + offset)
  - Test: Returns empty array when no adventures

---

## Phase 4: Service Layer (14 tasks)

### 4.1 Adventure Service

- [ ] **Task 4.1.1**: Create `src/services/adventure.service.ts`
  - Export `AdventureService` class
  - Constructor accepts `AdventureRepository`

- [ ] **Task 4.1.2**: Implement `createAdventure(dto: CreateAdventureDTO): Adventure`
  - Generate UUID v4 for id
  - Generate ISO 8601 timestamps (createdAt, updatedAt)
  - Set initial scene (e.g., "start")
  - Initialize empty gameState
  - Call repository.create()

- [ ] **Task 4.1.3**: Implement `getAdventureById(id: string): Adventure`
  - Validate UUID format
  - Call repository.findById()
  - Throw NotFoundError if not found

- [ ] **Task 4.1.4**: Implement `updateAdventure(id: string, dto: UpdateAdventureDTO): Adventure`
  - Validate UUID format
  - Validate DTO with Zod schema
  - Validate gameState size (≤10KB)
  - Update updatedAt timestamp
  - Call repository.update()
  - Throw NotFoundError if not found

- [ ] **Task 4.1.5**: Implement `deleteAdventure(id: string): void`
  - Validate UUID format
  - Call repository.delete()
  - Throw NotFoundError if not found

- [ ] **Task 4.1.6**: Implement `listAdventures(page: number, pageSize: number): { adventures: Adventure[], total: number }`
  - Validate page ≥ 1, pageSize 1-100
  - Calculate offset: (page - 1) \* pageSize
  - Call repository.findAll() with pagination
  - Call repository.count() for total
  - Return paginated result

- [ ] **Task 4.1.7**: Implement `updateGameState(id: string, gameState: object): Adventure`
  - Helper method for updating only gameState
  - Validate gameState size
  - Call updateAdventure() internally

### 4.2 Error Handling

- [ ] **Task 4.2.1**: Create `src/models/errors.ts` with custom errors
  - `NotFoundError` (404)
  - `ValidationError` (400)
  - `ConflictError` (409)

- [ ] **Task 4.2.2**: Create `src/middleware/error-handler.ts`
  - Catch custom errors and map to HTTP status codes
  - Return standardized error response format
  - Log errors with stack traces

### 4.3 Service Tests (TDD)

- [ ] **Task 4.3.1**: Write unit tests for `createAdventure()`
  - Test: Generates valid UUID v4
  - Test: Sets ISO 8601 timestamps
  - Test: Initializes empty gameState
  - Test: Calls repository with correct data
  - Mock repository.create()

- [ ] **Task 4.3.2**: Write unit tests for `getAdventureById()`
  - Test: Returns adventure when found
  - Test: Throws NotFoundError when not found
  - Test: Throws ValidationError for invalid UUID
  - Mock repository.findById()

- [ ] **Task 4.3.3**: Write unit tests for `updateAdventure()`
  - Test: Updates currentScene successfully
  - Test: Updates gameState successfully
  - Test: Validates gameState size (reject >10KB)
  - Test: Throws NotFoundError for non-existent ID
  - Test: Throws ValidationError for invalid DTO
  - Mock repository.update()

- [ ] **Task 4.3.4**: Write unit tests for `deleteAdventure()`
  - Test: Deletes successfully
  - Test: Throws NotFoundError when not found
  - Mock repository.delete()

- [ ] **Task 4.3.5**: Write unit tests for `listAdventures()`
  - Test: Returns paginated results
  - Test: Validates page/pageSize parameters
  - Test: Returns empty list when no adventures
  - Mock repository.findAll() and count()

---

## Phase 5: Controller Layer (10 tasks)

### 5.1 Adventure Controller

- [ ] **Task 5.1.1**: Create `src/controllers/adventure.controller.ts`
  - Export route handler functions
  - Use Express Request/Response types

- [ ] **Task 5.1.2**: Implement `POST /api/adventures` handler
  - Validate request body with Zod schema
  - Call service.createAdventure()
  - Return 201 Created with adventure object
  - Handle validation errors (400)

- [ ] **Task 5.1.3**: Implement `GET /api/adventures/:id` handler
  - Extract id from params
  - Call service.getAdventureById()
  - Return 200 OK with adventure object
  - Handle NotFoundError (404)

- [ ] **Task 5.1.4**: Implement `PATCH /api/adventures/:id` handler
  - Extract id from params
  - Validate request body with Zod schema
  - Call service.updateAdventure()
  - Return 200 OK with updated adventure
  - Handle NotFoundError (404), ValidationError (400)

- [ ] **Task 5.1.5**: Implement `DELETE /api/adventures/:id` handler
  - Extract id from params
  - Call service.deleteAdventure()
  - Return 204 No Content
  - Handle NotFoundError (404)

- [ ] **Task 5.1.6**: Implement `GET /api/adventures` handler
  - Extract query params: page (default 1), pageSize (default 20)
  - Call service.listAdventures()
  - Return 200 OK with adventures array + pagination metadata
  - Include total count, page, pageSize in response

### 5.2 Health Controller

- [ ] **Task 5.2.1**: Create `src/controllers/health.controller.ts`
  - Implement `GET /health` handler
  - Return 200 OK with status: "healthy"
  - Check database connection

### 5.3 Middleware

- [ ] **Task 5.3.1**: Create `src/middleware/validator.ts`
  - Express middleware for Zod schema validation
  - Validate req.body against provided schema
  - Return 400 with error details if validation fails

- [ ] **Task 5.3.2**: Create `src/middleware/async-handler.ts`
  - Wrapper for async route handlers
  - Catch errors and pass to error-handler middleware

### 5.4 Routes

- [ ] **Task 5.4.1**: Create `src/routes/adventure.routes.ts`
  - Define Express Router
  - Map HTTP methods to controller handlers
  - Apply validation middleware
  - Export router

---

## Phase 6: Application Setup (6 tasks)

### 6.1 Express App

- [ ] **Task 6.1.1**: Create `src/app.ts` with Express app setup
  - Import express, cors, middleware
  - Configure JSON body parser
  - Mount routes: /api/adventures, /health
  - Add error-handler middleware (last)

- [ ] **Task 6.1.2**: Setup CORS middleware
  - Allow all origins for MVP
  - Configure headers: Content-Type, Authorization

- [ ] **Task 6.1.3**: Add request logging middleware
  - Log incoming requests: method, path, timestamp
  - Log response status and duration

### 6.2 Server Entry Point

- [ ] **Task 6.2.1**: Create `src/server.ts` as entry point
  - Import app from app.ts
  - Initialize database connection
  - Run migrations
  - Start Express server on configured PORT
  - Log server start message

- [ ] **Task 6.2.2**: Add graceful shutdown handler
  - Listen for SIGTERM/SIGINT
  - Close database connections
  - Stop Express server gracefully

- [ ] **Task 6.2.3**: Create `package.json` scripts
  - `dev`: ts-node-dev src/server.ts
  - `build`: tsc
  - `start`: node dist/server.js
  - `test`: jest
  - `test:watch`: jest --watch
  - `test:coverage`: jest --coverage

---

## Phase 7: Integration Tests (12 tasks)

### 7.1 Test Setup

- [ ] **Task 7.1.1**: Create `tests/helpers/test-db.ts`
  - Setup in-memory SQLite database for tests
  - Run migrations before each test
  - Clear database after each test

- [ ] **Task 7.1.2**: Create `tests/helpers/test-server.ts`
  - Create Express app instance for testing
  - Use test database
  - Export supertest agent

- [ ] **Task 7.1.3**: Configure Jest
  - Create `jest.config.js`
  - Setup test environment: node
  - Coverage thresholds: 95%+
  - Setup/teardown files

### 7.2 Adventure API Tests

- [ ] **Task 7.2.1**: Write integration test for `POST /api/adventures`
  - Test: Creates adventure successfully (201)
  - Test: Returns adventure with all fields
  - Test: Rejects invalid playerName (400)
  - Test: Rejects missing playerName (400)

- [ ] **Task 7.2.2**: Write integration test for `GET /api/adventures/:id`
  - Test: Returns adventure when exists (200)
  - Test: Returns 404 when not found
  - Test: Returns 400 for invalid UUID

- [ ] **Task 7.2.3**: Write integration test for `PATCH /api/adventures/:id`
  - Test: Updates currentScene successfully (200)
  - Test: Updates gameState successfully (200)
  - Test: Updates both fields successfully
  - Test: Returns 404 for non-existent ID
  - Test: Returns 400 for invalid data
  - Test: Returns 413 for gameState >10KB

- [ ] **Task 7.2.4**: Write integration test for `DELETE /api/adventures/:id`
  - Test: Deletes adventure successfully (204)
  - Test: Returns 404 for non-existent ID

- [ ] **Task 7.2.5**: Write integration test for `GET /api/adventures`
  - Test: Returns all adventures (200)
  - Test: Returns empty array when no adventures
  - Test: Pagination works correctly
  - Test: Sorted by updatedAt DESC

- [ ] **Task 7.2.6**: Write integration test for `GET /health`
  - Test: Returns 200 with healthy status

### 7.3 End-to-End Workflow Tests

- [ ] **Task 7.3.1**: Write E2E test: Complete adventure lifecycle
  - Create adventure → Update scene → Update state → Delete

- [ ] **Task 7.3.2**: Write E2E test: Multiple adventures
  - Create 3 adventures → List all → Verify sorting

- [ ] **Task 7.3.3**: Write E2E test: Complex game state
  - Create adventure with nested gameState (inventory, quests, etc.)
  - Update gameState incrementally
  - Verify state persistence

---

## Phase 8: Documentation (8 tasks)

### 8.1 OpenAPI Specification

- [ ] **Task 8.1.1**: Create `backend/openapi.yaml` structure
  - OpenAPI 3.0.3
  - Info: title, version, description
  - Servers: localhost:3000

- [ ] **Task 8.1.2**: Define schemas in OpenAPI
  - `Adventure` schema (all fields)
  - `CreateAdventureRequest` schema
  - `UpdateAdventureRequest` schema
  - `ErrorResponse` schema

- [ ] **Task 8.1.3**: Document `POST /api/adventures` endpoint
  - Request body: CreateAdventureRequest
  - Responses: 201 (Adventure), 400 (ErrorResponse)
  - Examples for request/response

- [ ] **Task 8.1.4**: Document `GET /api/adventures/:id` endpoint
  - Path parameter: id (UUID)
  - Responses: 200 (Adventure), 404 (ErrorResponse)

- [ ] **Task 8.1.5**: Document `PATCH /api/adventures/:id` endpoint
  - Path parameter: id (UUID)
  - Request body: UpdateAdventureRequest
  - Responses: 200 (Adventure), 400, 404

- [ ] **Task 8.1.6**: Document `DELETE /api/adventures/:id` endpoint
  - Path parameter: id (UUID)
  - Responses: 204, 404

- [ ] **Task 8.1.7**: Document `GET /api/adventures` endpoint
  - Query parameters: page, pageSize
  - Response: Array of Adventures + pagination metadata

- [ ] **Task 8.1.8**: Add example values for all schemas
  - Sample Adventure with game state (RPG example)
  - Sample error responses

### 8.2 Code Documentation

- [ ] **Task 8.2.1**: Add JSDoc comments to all public methods
  - Repository methods
  - Service methods
  - Controller handlers

### 8.3 README & Guides

- [ ] **Task 8.3.1**: Create `backend/README.md`
  - Project overview
  - Installation instructions
  - Running the server
  - Running tests
  - Environment variables

- [ ] **Task 8.3.2**: Create API usage examples
  - cURL examples for each endpoint
  - Sample request/response bodies

---

## Phase 9: Docker & Deployment (7 tasks)

### 9.1 Docker Configuration

- [ ] **Task 9.1.1**: Create `backend/Dockerfile`
  - Multi-stage build (build + production)
  - Stage 1: Build TypeScript (npm run build)
  - Stage 2: Production image (node:20-alpine)
  - Copy dist/, node_modules (production only)

- [ ] **Task 9.1.2**: Create `backend/.dockerignore`
  - Exclude: node_modules, dist, .env, \*.db, coverage

- [ ] **Task 9.1.3**: Create `docker-compose.yml` at root
  - Service: adventure-api
  - Build: ./backend
  - Ports: 3000:3000
  - Volumes: ./backend/data for SQLite persistence
  - Environment variables from .env

- [ ] **Task 9.1.4**: Test Docker build locally
  - `docker build -t adventure-api ./backend`
  - Verify image size (<200MB)

- [ ] **Task 9.1.5**: Test Docker Compose
  - `docker-compose up -d`
  - Verify API is accessible at localhost:3000
  - Test health endpoint

### 9.2 Production Considerations

- [ ] **Task 9.2.1**: Add volume mount for SQLite database
  - Persist data outside container
  - Document backup strategy

- [ ] **Task 9.2.2**: Create production environment file template
  - `.env.production` with production defaults
  - Document required environment variables

---

## Phase 10: Polish & Performance (4 tasks)

### 10.1 Performance Optimization

- [ ] **Task 10.1.1**: Add database indexes
  - Index on updated_at (already in schema)
  - Verify query performance with EXPLAIN

- [ ] **Task 10.1.2**: Implement response compression
  - Add compression middleware to Express
  - Test with large game states

### 10.2 Security Hardening

- [ ] **Task 10.2.1**: Add rate limiting middleware
  - Use express-rate-limit
  - Limit: 100 requests per 15 minutes per IP

- [ ] **Task 10.2.2**: Add helmet.js for security headers
  - Configure Content-Security-Policy
  - Enable other security headers

### 10.3 Monitoring & Logging

- [ ] **Task 10.3.1**: Add structured logging
  - Replace console with proper logger (Winston/Pino)
  - Log levels: error, warn, info, debug
  - Include request IDs

---

## Summary

**Total Tasks**: 95

**Breakdown by Phase**:

1. Setup & Infrastructure: 14 tasks
2. Models & Types: 8 tasks
3. Repository Layer: 12 tasks
4. Service Layer: 14 tasks
5. Controller Layer: 10 tasks
6. Application Setup: 6 tasks
7. Integration Tests: 12 tasks
8. Documentation: 11 tasks
9. Docker & Deployment: 7 tasks
10. Polish & Performance: 4 tasks

**Estimated Timeline**: 10-12 hours  
**Method**: Test-Driven Development (TDD)  
**Coverage Target**: 95%+ overall

---

## Implementation Order

Follow this order for optimal dependency management:

1. ✅ **Setup first** (Phase 1) - Foundation
2. ✅ **Models** (Phase 2) - Contracts
3. ✅ **Repository** (Phase 3) - Data access + tests
4. ✅ **Service** (Phase 4) - Business logic + tests
5. ✅ **Controller** (Phase 5) - HTTP layer
6. ✅ **App Setup** (Phase 6) - Wire everything
7. ✅ **Integration Tests** (Phase 7) - E2E validation
8. ✅ **Documentation** (Phase 8) - OpenAPI + README
9. ✅ **Docker** (Phase 9) - Deployment
10. ✅ **Polish** (Phase 10) - Production-ready

---

## Notes

- **TDD is mandatory**: Write tests before implementation
- **Each task should take 5-15 minutes**: If longer, break it down
- **Commit after each phase**: Atomic commits for rollback safety
- **Run tests after each task**: Ensure nothing breaks
- **Update this file**: Mark tasks as complete with ✅
