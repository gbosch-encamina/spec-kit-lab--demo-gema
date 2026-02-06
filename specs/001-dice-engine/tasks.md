---
description: "Task list for Dice Rolling Engine implementation"
---

# Tasks: Dice Rolling Engine

**Input**: Design documents from `/specs/001-dice-engine/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/dice-api.yaml, quickstart.md

**Tests**: Test tasks are REQUIRED per Constitution Check (Principle III: Testability ✅). Test-first development (TDD) is mandatory with 100% coverage on dice engine logic.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story (P1-P4).

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3, US4)
- Include exact file paths in descriptions

## Path Conventions

- **Web backend**: `backend/src/`, `backend/tests/` at repository root
- All paths are relative to repository root

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Project initialization and basic structure

- [x] T001 Create backend/ directory structure per plan.md (src/, tests/, config files)
- [x] T002 Initialize Node.js project with package.json in backend/
- [x] T003 [P] Install TypeScript 5.x and configure tsconfig.json with ES2022 target
- [x] T004 [P] Install Express.js 4.x and @types/express in backend/
- [x] T005 [P] Install Jest 29.x with ts-jest and @types/jest for testing
- [x] T006 [P] Install Supertest for API integration testing
- [x] T007 Configure jest.config.js with 100% coverage thresholds per research.md
- [x] T008 [P] Create .env.example file with PORT and NODE_ENV variables
- [x] T009 [P] Copy OpenAPI spec from specs/001-dice-engine/contracts/dice-api.yaml to backend/openapi.yaml
- [x] T010 [P] Create backend/README.md with setup and development instructions

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core infrastructure that MUST be complete before ANY user story can be implemented

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T011 Create RollMode enum type in backend/src/models/types.ts
- [x] T012 [P] Create error classes (DiceError, ValidationError, ParsingError, RollingError) in backend/src/models/errors.ts
- [x] T013 [P] Create RandomGenerator interface in backend/src/utils/crypto-random.ts
- [x] T014 [P] Implement CryptoRandomGenerator class using crypto.randomInt() in backend/src/utils/crypto-random.ts
- [x] T015 [P] Implement MockRandomGenerator class for testing in backend/src/utils/crypto-random.ts
- [x] T016 Write unit tests for CryptoRandomGenerator in backend/tests/unit/crypto-random.test.ts
- [x] T017 [P] Create centralized error handler middleware in backend/src/middleware/error-handler.ts
- [x] T018 [P] Create Express app configuration in backend/src/app.ts (middleware setup, CORS, JSON parsing)
- [x] T019 Create server entry point in backend/src/server.ts
- [x] T020 [P] Create test fixtures for common dice expressions in backend/tests/fixtures/test-expressions.ts

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Simple Dice Roll (Priority: P1) 🎯 MVP

**Goal**: Enable basic dice rolls using standard notation (2d6, 1d20+5, 3d8-2)

**Independent Test**: Can roll simple dice expressions and receive results within valid ranges

### Tests for User Story 1 (TDD - Write First) ⚠️

> **CRITICAL: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T021 [P] [US1] Write test: Parse "2d6" into DiceExpression with correct diceGroups in backend/tests/unit/dice-parser.test.ts
- [x] T022 [P] [US1] Write test: Parse "1d20+5" with positive modifier in backend/tests/unit/dice-parser.test.ts
- [x] T023 [P] [US1] Write test: Parse "3d8-2" with negative modifier in backend/tests/unit/dice-parser.test.ts
- [x] T024 [P] [US1] Write test: Reject invalid expression "2d" with ValidationError in backend/tests/unit/dice-parser.test.ts
- [x] T025 [P] [US1] Write test: Parse "1d1" boundary case in backend/tests/unit/dice-parser.test.ts
- [x] T026 [P] [US1] Write test: Roll 2d6 returns values in range [2-12] in backend/tests/unit/dice-roller.test.ts
- [x] T027 [P] [US1] Write test: Roll 1d20 returns single value in range [1-20] in backend/tests/unit/dice-roller.test.ts
- [x] T028 [P] [US1] Write test: Apply positive modifier correctly (+5) in backend/tests/unit/dice-roller.test.ts
- [x] T029 [P] [US1] Write test: Apply negative modifier correctly (-2) in backend/tests/unit/dice-roller.test.ts

### Implementation for User Story 1

- [x] T030 [P] [US1] Create DiceGroup interface in backend/src/models/dice-expression.ts
- [x] T031 [P] [US1] Create RollModifier interface in backend/src/models/dice-expression.ts
- [x] T032 [US1] Create DiceExpression class with validation in backend/src/models/dice-expression.ts
- [x] T033 [P] [US1] Implement expression format regex validator in backend/src/services/dice-parser.service.ts
- [x] T034 [P] [US1] Implement component tokenizer regex in backend/src/services/dice-parser.service.ts
- [x] T035 [P] [US1] Implement dice group parser regex in backend/src/services/dice-parser.service.ts
- [x] T036 [US1] Create DiceParserService class with parse() method in backend/src/services/dice-parser.service.ts
- [x] T037 [US1] Implement validation rules (count bounds, sides >= 1, max 1000 dice) in backend/src/services/dice-parser.service.ts
- [x] T038 [P] [US1] Create DiceRollerService class skeleton in backend/src/services/dice-roller.service.ts
- [x] T039 [US1] Implement rollDiceGroup() method using CryptoRandomGenerator in backend/src/services/dice-roller.service.ts
- [x] T040 [US1] Implement applyModifiers() method in backend/src/services/dice-roller.service.ts
- [x] T041 [P] [US1] Create RollResult interface in backend/src/models/roll-result.ts
- [x] T042 [P] [US1] Create DiceRollGroup interface in backend/src/models/roll-result.ts
- [x] T043 [US1] Create DiceService orchestrator class in backend/src/services/dice.service.ts
- [x] T044 [US1] Implement executeRoll() method orchestrating parser and roller in backend/src/services/dice.service.ts
- [x] T045 [P] [US1] Create DiceController with POST /api/rolls endpoint handler in backend/src/controllers/dice.controller.ts
- [x] T046 [US1] Implement request validation using Zod schema in backend/src/middleware/validator.ts
- [x] T047 [US1] Wire up controller routes in backend/src/app.ts
- [x] T048 [P] [US1] Write integration test: POST /api/rolls with "2d6" in backend/tests/integration/dice-api.test.ts
- [x] T049 [P] [US1] Write integration test: POST /api/rolls with "1d20+5" in backend/tests/integration/dice-api.test.ts
- [x] T050 [P] [US1] Write integration test: POST /api/rolls rejects "2d" with 400 in backend/tests/integration/dice-api.test.ts

**Checkpoint**: US1 complete - can roll simple dice expressions via REST API ✅

---

## Phase 4: User Story 2 - Complex Dice Expressions (Priority: P2)

**Goal**: Support multi-dice expressions like "2d6+1d4+3" with multiple dice groups

**Independent Test**: Can parse and execute expressions with multiple dice types and modifiers

### Tests for User Story 2 (TDD - Write First) ⚠️

- [x] T051 [P] [US2] Write test: Parse "2d6+1d4+3" into multiple diceGroups and modifiers in backend/tests/unit/dice-parser.test.ts
- [x] T052 [P] [US2] Write test: Parse "1d20+2d6-1d4+5" with mixed operations in backend/tests/unit/dice-parser.test.ts
- [x] T053 [P] [US2] Write test: Parse "3d6+5-2" with multiple modifiers in backend/tests/unit/dice-parser.test.ts
- [x] T054 [P] [US2] Write test: Whitespace-insensitive parsing "2d6 + 1d4 + 3" in backend/tests/unit/dice-parser.test.ts
- [x] T055 [P] [US2] Write test: Roll complex expression and sum all components in backend/tests/unit/dice-roller.test.ts

### Implementation for User Story 2

- [x] T056 [US2] Extend DiceParserService.parse() to handle multiple dice groups in backend/src/services/dice-parser.service.ts
- [x] T057 [US2] Implement tokenization loop to extract all components in backend/src/services/dice-parser.service.ts
- [x] T058 [US2] Extend DiceRollerService to roll multiple dice groups in backend/src/services/dice-roller.service.ts
- [x] T059 [US2] Implement arithmetic order (left-to-right) in applyModifiers() in backend/src/services/dice-roller.service.ts
- [x] T060 [P] [US2] Write integration test: POST /api/rolls with "2d6+1d4+3" in backend/tests/integration/dice-api.test.ts
- [x] T061 [P] [US2] Write integration test: POST /api/rolls with "1d20+2d6-1d4+5" in backend/tests/integration/dice-api.test.ts

**Checkpoint**: US2 complete - can roll complex multi-dice expressions ✅

---

## Phase 5: User Story 3 - Individual Roll Visibility (Priority: P3)

**Goal**: Return detailed breakdown showing every individual die rolled, not just totals

**Independent Test**: API response includes arrays of individual roll values grouped by dice type

### Tests for User Story 3 (TDD - Write First) ⚠️

- [x] T062 [P] [US3] Write test: RollResult includes individual values array for "4d6" in backend/tests/unit/dice-roller.test.ts
- [x] T063 [P] [US3] Write test: Complex expression "2d6+1d4+3" distinguishes dice vs modifiers in backend/tests/unit/dice-roller.test.ts
- [x] T064 [P] [US3] Write test: Each DiceRollGroup associates values with correct diceType in backend/tests/unit/dice-roller.test.ts

### Implementation for User Story 3

- [x] T065 [US3] Update DiceRollerService.rollDiceGroup() to return individual values array in backend/src/services/dice-roller.service.ts
- [x] T066 [US3] Create DiceRollGroup objects with diceType, values, subtotal in backend/src/services/dice-roller.service.ts
- [x] T067 [US3] Update RollResult to include rolls array of DiceRollGroup in backend/src/models/roll-result.ts
- [x] T068 [US3] Update DiceService.executeRoll() to populate detailed RollResult in backend/src/services/dice.service.ts
- [x] T069 [P] [US3] Write integration test: Verify RollResult.rolls structure in API response in backend/tests/integration/dice-api.test.ts
- [x] T070 [P] [US3] Write integration test: Verify modifiers array vs rolls array distinction in backend/tests/integration/dice-api.test.ts

**Checkpoint**: US3 complete - API returns transparent roll breakdowns ✅

---

## Phase 6: User Story 4 - Advantage/Disadvantage Rolls (Priority: P4)

**Goal**: Support D&D 5e advantage/disadvantage mechanics (roll twice, take higher/lower)

**Independent Test**: Mode parameter triggers double rolls with correct selection logic

### Tests for User Story 4 (TDD - Write First) ⚠️

- [x] T071 [P] [US4] Write test: Roll "1d20" with advantage selects higher of two rolls in backend/tests/unit/dice-roller.test.ts
- [x] T072 [P] [US4] Write test: Roll "1d20" with disadvantage selects lower of two rolls in backend/tests/unit/dice-roller.test.ts
- [x] T073 [P] [US4] Write test: Complex expression "1d20+5" with advantage applies modifier once in backend/tests/unit/dice-roller.test.ts
- [x] T074 [P] [US4] Write test: Equal rolls (two 15s) with advantage returns either value in backend/tests/unit/dice-roller.test.ts
- [x] T075 [P] [US4] Write test: AdvantageDetails populated with both roll totals in backend/tests/unit/dice-roller.test.ts

### Implementation for User Story 4

- [x] T076 [P] [US4] Create AdvantageDetails interface in backend/src/models/roll-result.ts
- [x] T077 [US4] Update RollResult to include optional advantageDetails field in backend/src/models/roll-result.ts
- [x] T078 [US4] Implement rollWithMode() method in DiceRollerService in backend/src/services/dice-roller.service.ts
- [x] T079 [US4] Implement advantage logic (roll twice, return max total) in backend/src/services/dice-roller.service.ts
- [x] T080 [US4] Implement disadvantage logic (roll twice, return min total) in backend/src/services/dice-roller.service.ts
- [x] T081 [US4] Populate AdvantageDetails with both attempts and selection reason in backend/src/services/dice-roller.service.ts
- [x] T082 [US4] Update DiceService.executeRoll() to accept mode parameter in backend/src/services/dice.service.ts
- [x] T083 [US4] Update DiceController to accept optional mode in request body in backend/src/controllers/dice.controller.ts
- [x] T084 [P] [US4] Write integration test: POST /api/rolls with mode="advantage" in backend/tests/integration/dice-api.test.ts
- [x] T085 [P] [US4] Write integration test: POST /api/rolls with mode="disadvantage" in backend/tests/integration/dice-api.test.ts
- [x] T086 [P] [US4] Write integration test: Verify advantageDetails in API response in backend/tests/integration/dice-api.test.ts

**Checkpoint**: US4 complete - full D&D 5e advantage/disadvantage support ✅

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final integration, documentation, performance validation, and production readiness

- [x] T087 [P] Add GET /api/health endpoint in backend/src/controllers/health.controller.ts
- [x] T088 [P] Write integration test for health endpoint in backend/tests/integration/health-api.test.ts
- [x] T089 [P] Write performance test: verify <10ms for 100d6 roll in backend/tests/integration/performance.test.ts
- [x] T090 [P] Write concurrent request safety test in backend/tests/integration/concurrent.test.ts
- [x] T091 Run full test suite and verify 100% coverage on services/
- [x] T092 [P] Add validation for edge cases: 0d6, 2d0, 10000d6, overflow protection in backend/src/services/dice-parser.service.ts
- [x] T093 [P] Write tests for all edge cases in backend/tests/unit/dice-parser.test.ts
- [x] T094 [P] Implement comprehensive error messages per error handling standards in backend/src/middleware/error-handler.ts
- [x] T095 [P] Add request logging middleware in backend/src/middleware/logger.ts
- [x] T096 [P] Add statistical distribution test (chi-square) for CSRNG in backend/tests/unit/crypto-random.test.ts
- [x] T097 Update backend/README.md with final architecture and API usage
- [x] T098 [P] Create Docker configuration (Dockerfile, docker-compose.yml) in backend/
- [x] T099 Run linter (ESLint) and fix all issues
- [x] T100 Final integration test: Full API workflow with all features

---

## Dependencies & Execution Strategy

### User Story Dependency Graph

```
Setup (T001-T010)
   ↓
Foundational (T011-T020) ← BLOCKING: Must complete before any US work
   ↓
   ├─→ US1 (T021-T050) ← MVP - Can start immediately after Foundational
   │      ↓
   ├─→ US2 (T051-T061) ← Depends on US1 parser/roller foundation
   │      ↓
   ├─→ US3 (T062-T070) ← Depends on US2 multi-dice support
   │      ↓
   └─→ US4 (T071-T086) ← Depends on US3 detailed results
          ↓
Polish (T087-T100) ← Requires all US complete
```

### Parallel Execution Opportunities

**Within Setup Phase** (after directory structure T001):

- T003, T004, T005, T006, T008, T009, T010 can all run in parallel

**Within Foundational Phase**:

- T012, T013, T014, T015, T017, T018, T020 can run in parallel after T011

**Within US1 Tests**:

- T021-T029 can all be written in parallel (different test files/suites)

**Within US1 Implementation**:

- T030, T031, T041, T042, T045 (interface/class creation) can run in parallel
- After T036 (parser) and T039 (roller) complete: T048, T049, T050 can run in parallel

**Within Each User Story**:

- Test writing tasks ([P] marked) can run in parallel
- Integration tests within same story can run in parallel after implementation

### Recommended MVP Scope

**MVP = User Story 1 Only (T001-T050)**

- Functional dice rolling API for 80% of use cases
- Deployable, testable, production-ready
- ~40-50% of total implementation effort
- Delivers immediate value for basic gameplay

**Incremental Delivery Plan**:

1. **Week 1**: Setup + Foundational + US1 → Deploy MVP
2. **Week 2**: US2 → Deploy complex expressions
3. **Week 3**: US3 → Deploy transparency features
4. **Week 4**: US4 + Polish → Full feature complete

---

## Implementation Strategy

### Test-First Development (Constitutional Requirement)

**Workflow for each User Story**:

1. Write ALL test tasks for the story FIRST
2. Run tests → verify they FAIL (red)
3. Implement corresponding functionality
4. Run tests → verify they PASS (green)
5. Refactor if needed while keeping tests green

**Coverage Enforcement**:

- jest.config.js configured with 100% threshold for services/
- CI/CD must block merge if coverage drops below threshold
- Manual review required for any uncovered code

### Validation Checklist (Before Story Completion)

Each user story is complete when:

- ☑ All story tests written and passing
- ☑ Integration tests for story endpoints passing
- ☑ Coverage ≥100% on new service code
- ☑ Manual API testing confirms user story acceptance scenarios
- ☑ No regressions in previous stories (full test suite green)
- ☑ Code reviewed against Simplicity principle

---

## Task Statistics

**Total Tasks**: 100
**Setup Phase**: 10 tasks
**Foundational Phase**: 10 tasks (BLOCKING)
**User Story 1 (P1 MVP)**: 30 tasks (9 tests + 21 implementation)
**User Story 2 (P2)**: 11 tasks (5 tests + 6 implementation)
**User Story 3 (P3)**: 9 tasks (3 tests + 6 implementation)
**User Story 4 (P4)**: 16 tasks (5 tests + 11 implementation)
**Polish Phase**: 14 tasks

**Parallelizable Tasks**: 52 tasks marked with [P]
**Test Tasks**: 42 tasks (42% of total - reflects constitutional commitment to testing)
**Implementation Tasks**: 58 tasks

**Estimated Effort**:

- MVP (US1): ~20-30 hours
- Full Feature (US1-US4): ~50-70 hours
- With Polish: ~60-80 hours

---

**Generated**: 2026-02-06  
**Feature**: 001-dice-engine  
**Format Version**: 1.0 (Constitutional checklist format)
