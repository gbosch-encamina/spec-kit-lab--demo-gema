# Adventure System - Quick Start Guide

**Feature**: Text Adventure Initialization & Management System  
**Status**: Specification Phase ✅  
**Branch**: `002-adventure-system`

---

## What We're Building

A **REST API** for managing text-based adventure games where:

- Players can **create** new adventures with unique IDs
- Adventures track **current scene** and flexible **game state**
- Full **CRUD operations** (Create, Read, Update, Delete)
- State persists in **SQLite database** (MVP)

---

## User Stories (5 Total)

1. ✅ **Create Adventure** - Start a new game with unique ID
2. ✅ **Retrieve Adventure** - Get adventure by ID
3. ✅ **Update Adventure** - Save progress (scene + state)
4. ✅ **Delete Adventure** - Remove adventure
5. ✅ **List Adventures** - Get all adventures sorted by recent

---

## API Endpoints

```bash
# Create new adventure
POST /api/adventures
{
  "playerName": "Hero123"
}
→ 201 Created

# Get adventure by ID
GET /api/adventures/{id}
→ 200 OK

# Update adventure progress
PATCH /api/adventures/{id}
{
  "currentScene": "dungeon",
  "gameState": { "inventory": ["sword"], "health": 85 }
}
→ 200 OK

# List all adventures
GET /api/adventures
→ 200 OK

# Delete adventure
DELETE /api/adventures/{id}
→ 204 No Content
```

---

## Data Model

```typescript
interface Adventure {
  id: string; // UUID v4
  playerName: string; // 1-50 chars
  createdAt: string; // ISO 8601
  updatedAt: string; // ISO 8601
  currentScene: string; // Scene name (e.g., "entrance")
  gameState: object; // Flexible JSON (max 10KB)
}
```

**Example Game State:**

```json
{
  "inventory": ["sword", "torch", "key"],
  "health": 100,
  "gold": 250,
  "questsCompleted": ["rescue_princess"],
  "flags": { "metWizard": true }
}
```

---

## Tech Stack

| Layer          | Technology                | Why                      |
| -------------- | ------------------------- | ------------------------ |
| **Runtime**    | Node.js 20 + TypeScript 5 | Type safety, modern JS   |
| **Framework**  | Express.js 4.x            | Lightweight, mature      |
| **Database**   | SQLite 3 (MVP)            | Zero config, file-based  |
| **Validation** | Zod                       | Type-safe schemas        |
| **Testing**    | Jest + Supertest          | Unit + integration tests |
| **Docs**       | OpenAPI 3.0               | API specification        |

---

## Architecture (3-Layer)

```
┌─────────────────────────────────────┐
│  Controllers (HTTP Layer)           │
│  - adventure.controller.ts          │
│  - health.controller.ts             │
└──────────────┬──────────────────────┘
               ▼
┌─────────────────────────────────────┐
│  Services (Business Logic)          │
│  - adventure.service.ts             │
└──────────────┬──────────────────────┘
               ▼
┌─────────────────────────────────────┐
│  Repository (Data Access)           │
│  - adventure.repository.ts          │
└──────────────┬──────────────────────┘
               ▼
┌─────────────────────────────────────┐
│  Database (SQLite)                  │
│  - adventures table                 │
└─────────────────────────────────────┘
```

---

## Development Workflow

### Phase 1: Specification ✅ (CURRENT)

- [x] Write user stories
- [x] Define data model
- [x] Design API endpoints
- [x] Plan tech stack

### Phase 2: Setup ⬜ (NEXT)

- [ ] Initialize TypeScript project
- [ ] Setup database schema
- [ ] Configure Jest + ESLint
- [ ] Create project structure

### Phase 3: Implementation ⬜

- [ ] Implement Repository (TDD)
- [ ] Implement Service (TDD)
- [ ] Implement Controller (TDD)
- [ ] Integration tests

### Phase 4: Polish ⬜

- [ ] OpenAPI documentation
- [ ] Error handling
- [ ] Performance testing
- [ ] Docker deployment

---

## Key Files

```
specs/002-adventure-system/
├── spec.md              ← User stories, requirements
├── plan.md              ← Architecture, tech stack
├── quickstart.md        ← This file
└── tasks.md             ← Detailed implementation tasks (TODO)

backend/                 ← Implementation (TODO)
├── src/
│   ├── controllers/     → HTTP handlers
│   ├── services/        → Business logic
│   ├── repositories/    → Database access
│   ├── models/          → TypeScript interfaces
│   └── database/        → SQLite setup
├── tests/               → Unit + integration tests
└── openapi.yaml         → API specification
```

---

## Success Metrics

- ✅ All 5 user stories implemented
- ✅ 95%+ test coverage
- ✅ API response time < 100ms
- ✅ Zero linting errors
- ✅ OpenAPI spec complete

---

## Next Steps

1. **Review Spec** - Approve user stories and data model
2. **Create Tasks** - Break down into 100 implementation tasks
3. **Setup Project** - Initialize backend structure
4. **TDD Implementation** - Write tests first, then code
5. **Documentation** - OpenAPI + README
6. **Deploy** - Docker container

---

## Estimated Timeline

**Total**: 8-10 hours

- Setup: 2 hours
- Repository: 2 hours
- Service: 2 hours
- Controller: 2 hours
- Testing/Docs: 2 hours

---

## Questions?

- **What database?** SQLite for MVP (easy), PostgreSQL for production
- **Authentication?** Not in MVP - future enhancement
- **Multiplayer?** Not in MVP - single-player only
- **Scene validation?** Basic string validation, no graph validation yet

---

**Status**: Specification Complete ✅  
**Next**: Create detailed task breakdown  
**Branch**: `002-adventure-system`  
**Created**: 2026-02-06
