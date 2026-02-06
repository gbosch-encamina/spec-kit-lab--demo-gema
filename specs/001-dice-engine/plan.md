# Implementation Plan: Dice Rolling Engine

**Branch**: `001-dice-engine` | **Date**: 2026-02-06 | **Spec**: [spec.md](spec.md)
**Input**: Feature specification from `/specs/001-dice-engine/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/commands/plan.md` for the execution workflow.

## Summary

Build a cryptographically secure dice rolling engine supporting standard tabletop RPG notation (NdM+X format), complex multi-dice expressions, advantage/disadvantage mechanics, and transparent individual roll visibility. The engine will expose REST API endpoints for game integration, following test-first development with 100% coverage on core logic.

**Technical Approach**: TypeScript with Express.js REST API, regex-based expression parser in DiceService layer, Node.js crypto module for CSRNG, Prisma ORM with PostgreSQL for optional roll history persistence, Jest for comprehensive unit and integration testing following controllers/services/repositories pattern.

## Technical Context

**Language/Version**: TypeScript 5.x (ES2022 target) with Node.js 20.x LTS  
**Primary Dependencies**: Express.js 4.x (REST API), Prisma 5.x (ORM), Node.js crypto module (CSRNG)  
**Storage**: PostgreSQL 15+ (via Prisma ORM) for optional roll history/audit trail  
**Testing**: Jest 29.x with ts-jest, Supertest for API integration tests  
**Target Platform**: Linux server (Docker containerizable), REST API service  
**Project Type**: Web backend (single API service)  
**Performance Goals**: <10ms per roll for ≤100 dice, 1000+ req/s throughput for simple rolls  
**Constraints**: <200ms p95 response time (constitutional requirement), 1000 dice max per expression, CSRNG mandatory  
**Scale/Scope**: Stateless microservice, horizontally scalable, ~1000-2000 LOC, 4 user stories (P1-P4)

## Constitution Check

_GATE: Must pass before Phase 0 research. Re-check after Phase 1 design._

### I. RESTful Design ✅ PASS

**Compliance**: Feature implements REST endpoints following conventions:

- `POST /api/rolls` - Create new dice roll (noun-based resource)
- `GET /api/rolls/:id` - Retrieve roll result by ID (optional, for history)
- Proper HTTP verbs: POST for roll execution (stateful action that creates result)
- Status codes: 200 (success), 400 (validation error), 500 (server error)
- Stateless: Each roll request is independent, no server-side session state

**Rationale**: Dice rolls are resources that can be created and optionally retrieved. RESTful design enables standard HTTP client integration.

### II. Documentation Clarity ✅ PASS

**Compliance**: OpenAPI 3.0.1 spec required for all endpoints:

- `/openapi.yaml` will document POST /api/rolls with full request/response schemas
- Request schema: `{ expression: string, mode?: 'normal'|'advantage'|'disadvantage' }`
- Response schema: `{ id, expression, rolls: Array<{group, values}>, modifiers, total, mode, timestamp }`
- Error schema: `{ error: { code, message, details } }`
- All parameters, types, constraints, and examples documented

**Rationale**: API contract enables client code generation and prevents integration ambiguity.

### III. Testability ✅ PASS

**Compliance**: Test-first development with Jest:

- **Dice engine logic: 100% coverage** (parsing, validation, rolling, calculations)
- Unit tests for: DiceParser, DiceRoller, expression validation, CSRNG wrapper
- Integration tests for: All API endpoints, concurrent requests, error scenarios
- Tests written before implementation (TDD red-green-refactor)
- Deterministic test fixtures with mocked crypto for predictability

**Rationale**: Dice engine has complex parsing and calculation logic requiring comprehensive testing to prevent regressions.

### IV. Simplicity ✅ PASS

**Compliance**: Straightforward architecture without over-engineering:

- **No unnecessary abstractions**: Direct service layer pattern (Controller → Service → Repository)
- **No premature optimization**: Focus on correctness first, profile before optimizing
- **YAGNI applied**: Database storage optional (not in P1 MVP), added only if needed
- **Readable code**: Clear regex patterns with comments, explicit validation logic
- **Lean dependencies**: Only Express, Prisma, Jest, crypto (all justified)

**Rationale**: Dice engine is domain logic with well-defined inputs/outputs. Simple, testable functions suffice.

### IV. Simplicity - Potential Concern ⚠️ REVIEW NEEDED

**Question**: Does this feature require PostgreSQL + Prisma ORM?

**Analysis**:

- **P1-P4 user stories do NOT require persistence** - dice rolls are stateless calculations
- Database adds complexity: schema migrations, connection pooling, error handling
- Constitution principle: "Do not introduce abstraction layers without clear, immediate need"

**Decision**: Database is **OPTIONAL** and not part of P1-P4 scope:

- Core dice engine is pure in-memory calculation service (satisfies all 4 user stories)
- If roll history/audit trail needed later → Phase 2 feature with justified complexity
- Initial implementation: Controllers → DiceService (no repository layer needed)

**Revised Architecture**: Removed PostgreSQL/Prisma from P1-P4, focus on core engine simplicity.

### V. Performance ✅ PASS

**Compliance**: Performance targets exceed constitutional requirement:

- Target: <10ms per roll for ≤100 dice (20x faster than 200ms requirement)
- Dice rolling is CPU-bound integer arithmetic (no I/O latency)
- Regex parsing + crypto.randomInt + array operations = sub-millisecond for typical rolls
- Performance tests included in Jest suite to verify <10ms target
- No database lookups in critical path (stateless calculation)

**Rationale**: Dice engine is lightweight computation. Performance easily achievable without optimization.

### Constitution Compliance Summary

| Principle         | Status  | Notes                                                   |
| ----------------- | ------- | ------------------------------------------------------- |
| I. RESTful Design | ✅ PASS | POST /api/rolls follows REST conventions                |
| II. Documentation | ✅ PASS | OpenAPI 3.0.1 spec required for all endpoints           |
| III. Testability  | ✅ PASS | 100% coverage on dice engine logic, TDD approach        |
| IV. Simplicity    | ✅ PASS | Removed unnecessary DB layer, lean service architecture |
| V. Performance    | ✅ PASS | <10ms target (20x margin vs constitutional 200ms)       |

**Gate Decision**: ✅ **PROCEED TO PHASE 0** - All constitutional requirements satisfied, no violations requiring justification.

## Project Structure

### Documentation (this feature)

```text
specs/001-dice-engine/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (regex patterns, CSRNG best practices, testing strategies)
├── data-model.md        # Phase 1 output (DiceExpression, RollResult entity schemas)
├── quickstart.md        # Phase 1 output (API usage examples, curl commands)
├── contracts/           # Phase 1 output (OpenAPI 3.0.1 specification)
│   └── dice-api.yaml
└── checklists/
    └── requirements.md  # Quality validation checklist (already exists)
```

### Source Code (repository root)

```text
# Web backend structure (Express.js API service)

backend/
├── src/
│   ├── controllers/
│   │   └── dice.controller.ts      # POST /api/rolls endpoint handler
│   ├── services/
│   │   ├── dice.service.ts         # Core orchestration (parser + roller)
│   │   ├── dice-parser.service.ts  # Regex-based expression parsing
│   │   └── dice-roller.service.ts  # CSRNG-based dice rolling logic
│   ├── models/
│   │   ├── dice-expression.ts      # DiceExpression domain model
│   │   ├── roll-result.ts          # RollResult domain model
│   │   └── types.ts                # RollMode enum, shared types
│   ├── middleware/
│   │   ├── error-handler.ts        # Centralized error handling
│   │   └── validator.ts            # Request validation middleware
│   ├── utils/
│   │   └── crypto-random.ts        # CSRNG wrapper (testable abstraction)
│   ├── app.ts                      # Express app configuration
│   └── server.ts                   # Entry point (starts HTTP server)
│
├── tests/
│   ├── unit/
│   │   ├── dice-parser.test.ts     # Parser logic tests (100% coverage target)
│   │   ├── dice-roller.test.ts     # Roller logic tests (100% coverage target)
│   │   └── crypto-random.test.ts   # CSRNG wrapper tests
│   ├── integration/
│   │   ├── dice-api.test.ts        # POST /api/rolls endpoint tests
│   │   └── concurrent.test.ts      # Concurrent request safety tests
│   └── fixtures/
│       └── test-expressions.ts     # Reusable test data
│
├── openapi.yaml                    # OpenAPI 3.0.1 specification
├── package.json                    # Dependencies (express, jest, etc.)
├── tsconfig.json                   # TypeScript configuration
├── jest.config.js                  # Jest test configuration
├── .env.example                    # Environment variables template
└── README.md                       # Setup and development instructions
```

**Structure Decision**: **Web backend structure selected** - This is a REST API service (Express.js), not a standalone CLI tool. The backend/ directory follows the constitutional requirement for web applications and accommodates future frontend integration (Lab 2). Database layer (Prisma/PostgreSQL) removed per Simplicity principle review - not needed for P1-P4 stateless dice rolls.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

| Violation | Why Needed                    | Simpler Alternative Rejected Because |
| --------- | ----------------------------- | ------------------------------------ |
| _(none)_  | _(Constitution Check passed)_ | _(no violations to justify)_         |

**Note**: Initial plan included PostgreSQL + Prisma ORM, but this was identified as unnecessary complexity during Constitution Check (Principle IV). Database layer removed in favor of stateless in-memory service. If roll history/persistence becomes required, it will be added as a justified Phase 2 feature with documented rationale.
