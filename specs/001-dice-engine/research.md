# Research: Dice Rolling Engine

**Feature**: 001-dice-engine  
**Phase**: 0 - Technical Research & Decision Documentation  
**Date**: 2026-02-06

## Purpose

This document resolves all technical unknowns and documents technology choices for the dice rolling engine implementation. Each decision includes rationale and alternatives considered.

---

## 1. Dice Notation Regex Patterns

### Decision: Multi-stage Regex Parsing Strategy

**Chosen Approach**: Three-tier regex pattern hierarchy

1. **Expression Validator**: `^(?:\d+d\d+|[+\-]\d+|\s)+$` - Basic format validation
2. **Component Tokenizer**: `/(\d+d\d+|[+\-]\d+)/g` - Extract dice groups and modifiers
3. **Dice Group Parser**: `/^(\d+)d(\d+)$/` - Parse NdM into count and sides

**Rationale**:

- **Simplicity**: Each regex has single responsibility (validate, tokenize, parse)
- **Error clarity**: Can identify exactly where parsing fails (format vs structure vs values)
- **Maintainability**: Easy to extend (e.g., add multiplication support later)
- **Performance**: All patterns compile to DFA, execute in O(n) time

**Alternatives Considered**:

- ❌ **Single complex regex**: `/^(\d+d\d+(?:[+\-]\d+d\d+)*(?:[+\-]\d+)?)$/` - harder to debug, opaque error messages
- ❌ **Parser combinator library**: Overkill for simple notation, adds dependency
- ❌ **Hand-written lexer/parser**: Over-engineering for this scope (violates Simplicity principle)

**Implementation Pattern**:

```typescript
// Example regex usage (pseudo-code)
const EXPRESSION_FORMAT = /^(?:\d+d\d+|[+\-]\d+|\s)+$/;
const COMPONENT_TOKENS = /(\d+d\d+|[+\-]?\d+)/g;
const DICE_GROUP = /^(\d+)d(\d+)$/;

function parse(expression: string): ParsedExpression {
  if (!EXPRESSION_FORMAT.test(expression)) {
    throw new ValidationError("Invalid format");
  }
  const tokens = expression.match(COMPONENT_TOKENS);
  // ... parse each token
}
```

---

## 2. Cryptographically Secure Random Number Generation

### Decision: Node.js `crypto.randomInt()` as CSRNG

**Chosen Approach**: Wrap `crypto.randomInt(min, max)` in testable abstraction

**Rationale**:

- **Built-in**: No external dependencies (uses OpenSSL/system entropy on Linux)
- **CSRNG guarantee**: Uses system CSPRNG (e.g., `/dev/urandom` on Linux)
- **Performance**: Suitable for gaming use cases (~1μs per call)
- **Uniformity**: Eliminates modulo bias (unlike `Math.random() % N`)
- **Testability**: Wrapper allows mocking in tests

**Alternatives Considered**:

- ❌ **Math.random()**: Not cryptographically secure, fails FR-004 requirement
- ❌ **crypto.getRandomValues()**: Browser API, not available in Node.js
- ❌ **External library (randombytes, sodium)**: Unnecessary dependency, crypto module sufficient

**Implementation Pattern**:

```typescript
// crypto-random.ts - Testable wrapper
import crypto from "crypto";

export interface RandomGenerator {
  randomInt(min: number, max: number): number;
}

export class CryptoRandomGenerator implements RandomGenerator {
  randomInt(min: number, max: number): number {
    return crypto.randomInt(min, max + 1); // max is exclusive in crypto.randomInt
  }
}

// Allows test mocking:
export class MockRandomGenerator implements RandomGenerator {
  constructor(private sequence: number[]) {}
  randomInt(): number {
    return this.sequence.shift()!;
  }
}
```

**Statistical Testing Strategy**:

- Chi-square test for uniform distribution (10,000+ samples)
- Expected distribution: Each value 1/N probability (N = dice sides)
- Acceptance threshold: <5% deviation (per SC-002)

---

## 3. Express.js REST API Architecture

### Decision: Three-layer Controllers/Services/Models Pattern

**Chosen Approach**: Clear separation of concerns

- **Controllers**: HTTP request/response handling, input validation
- **Services**: Business logic (parsing, rolling, calculations)
- **Models**: Domain entities (DiceExpression, RollResult)

**Rationale**:

- **Testability**: Services testable without HTTP layer
- **Simplicity**: No repository layer (no database in P1-P4)
- **Clarity**: Each layer has single responsibility
- **RESTful**: Controller naturally maps to REST resources

**Alternatives Considered**:

- ❌ **Monolithic handlers**: Logic mixed with HTTP, hard to test
- ❌ **4-layer with Repository**: Unnecessary (no persistence layer)
- ❌ **CQRS/MediatR pattern**: Over-engineering for stateless calculations

**Directory Structure Justification**:

```
backend/src/
├── controllers/    # HTTP boundary (request → service → response)
├── services/       # Core logic (parser, roller, orchestration)
├── models/         # Domain entities (pure TypeScript types/classes)
├── middleware/     # Cross-cutting (error handling, validation)
└── utils/          # Shared helpers (crypto wrapper)
```

---

## 4. Jest Testing Strategy

### Decision: Unit + Integration + Performance Test Pyramid

**Chosen Approach**: Three test categories with clear boundaries

1. **Unit Tests** (`tests/unit/`): Isolate services with mocked dependencies
2. **Integration Tests** (`tests/integration/`): Full API request/response via Supertest
3. **Performance Tests**: Jest tests with timing assertions (`expect(duration).toBeLessThan(10)`)

**Coverage Targets** (per Constitution Principle III):

- Dice parser: 100% (all regex branches)
- Dice roller: 100% (all rolling modes)
- Controller: ≥90% (focus on business logic)
- Overall: ≥90%

**Rationale**:

- **Test pyramid**: More unit tests (fast), fewer integration tests (slower)
- **TDD workflow**: Write test → watch fail → implement → watch pass
- **Mocking strategy**: Mock crypto in unit tests for determinism, use real crypto in integration
- **Fixtures**: Shared test data in `tests/fixtures/test-expressions.ts`

**Jest Configuration**:

```javascript
// jest.config.js
module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  collectCoverageFrom: [
    "src/services/**/*.ts",
    "src/models/**/*.ts",
    "src/controllers/**/*.ts",
  ],
  coverageThreshold: {
    global: {
      branches: 100,
      functions: 100,
      lines: 100,
      statements: 100,
    },
  },
};
```

**Test Naming Convention**:

```typescript
describe('DiceParser', () => {
  describe('parse()', () => {
    it('should parse simple dice notation "2d6"', () => { ... });
    it('should parse dice with positive modifier "1d20+5"', () => { ... });
    it('should throw ValidationError for "2d" (missing sides)', () => { ... });
  });
});
```

---

## 5. Advantage/Disadvantage Implementation

### Decision: Mode Parameter with Conditional Roll Logic

**Chosen Approach**: Add `mode` parameter to roll function

- `mode: 'normal'` → Roll once
- `mode: 'advantage'` → Roll twice, return max
- `mode: 'disadvantage'` → Roll twice, return min

**Rationale**:

- **Simplicity**: Single code path with conditional, not separate functions
- **Reusability**: Same rollDice() function handles all modes
- **Clarity**: Mode explicit in API request: `{ expression: "1d20", mode: "advantage" }`
- **Testing**: Easy to test all modes with same test harness

**Edge Case Decision** (from spec):

- **"3d6" with advantage**: Roll ALL dice twice (3d6 twice), apply advantage to TOTAL
  - Alternative rejected: Apply advantage per-die (ambiguous semantics)
  - Rationale: D&D 5e rules apply advantage to entire roll, not individual dice

**Implementation Sketch**:

```typescript
function rollWithMode(expression: DiceExpression, mode: RollMode): RollResult {
  const roll1 = executeRoll(expression);

  if (mode === "normal") return roll1;

  const roll2 = executeRoll(expression);
  return mode === "advantage"
    ? roll1.total > roll2.total
      ? roll1
      : roll2
    : roll1.total < roll2.total
      ? roll1
      : roll2;
}
```

---

## 6. Input Validation & Error Handling

### Decision: Zod Schema Validation + Custom Error Classes

**Chosen Approach**: Two-layer validation

1. **Schema validation** (Zod): Validate HTTP request structure
2. **Business validation** (Service): Validate dice rules (max count, positive sides)

**Rationale**:

- **Type safety**: Zod generates TypeScript types from schemas
- **Clear errors**: Zod provides detailed validation messages
- **Layered**: Reject malformed JSON early, reject business rules in service
- **RESTful errors**: Map to HTTP status codes (400 for both, different error messages)

**Error Class Hierarchy**:

```typescript
class DiceError extends Error {
  name = "DiceError";
}
class ValidationError extends DiceError {
  statusCode = 400;
}
class ParsingError extends DiceError {
  statusCode = 400;
}
class RollingError extends DiceError {
  statusCode = 500;
}
```

**Validation Rules** (from spec edge cases):

- Count: `1 <= count <= 1000` (FR-011)
- Sides: `sides >= 1` (FR-009), must be integer
- Expression: Must match format regex
- Modifiers: Must be integers (no floats)

**Error Response Format** (per Constitution):

```json
{
  "error": {
    "code": "INVALID_DICE_EXPRESSION",
    "message": "Invalid dice expression format",
    "details": {
      "expression": "2dd6",
      "position": 1,
      "expected": "Valid dice notation (e.g., 2d6)"
    }
  }
}
```

---

## 7. Performance Optimization Strategy

### Decision: No Premature Optimization, Profile if Needed

**Chosen Approach**: Implement for correctness first, optimize only if profiling shows issues

**Baseline Expectations** (back-of-envelope calculations):

- Regex parsing: <1ms (DFA execution)
- crypto.randomInt(): ~1μs per call × 100 dice = ~0.1ms
- Array operations: <1ms (small arrays, modern JS engines)
- **Total expected**: <5ms for typical rolls, well under 10ms target

**Optimization Opportunities** (if needed):

1. **Regex compilation**: Pre-compile regexes as module-level constants
2. **Object pooling**: Reuse RollResult objects (unlikely needed)
3. **Batch crypto calls**: Call crypto once for multiple values (minor gain)
4. **Caching**: Cache parsed expressions (only if repeated expressions common)

**Performance Testing**:

```typescript
describe("Performance", () => {
  it("should roll 100d6 in under 10ms", () => {
    const start = performance.now();
    rollDice("100d6");
    const duration = performance.now() - start;
    expect(duration).toBeLessThan(10);
  });
});
```

**Decision**: Start with straightforward implementation, add optimizations only if performance tests fail.

---

## Research Summary

| Topic            | Decision                                        | Key Rationale                                     |
| ---------------- | ----------------------------------------------- | ------------------------------------------------- |
| **Parsing**      | Multi-stage regex (validate → tokenize → parse) | Simplicity, clear errors, maintainable            |
| **CSRNG**        | `crypto.randomInt()` with testable wrapper      | Built-in, secure, uniform, mockable               |
| **Architecture** | Controllers/Services/Models (3-layer)           | Testable, simple, no unnecessary DB layer         |
| **Testing**      | Jest with unit/integration/performance tiers    | TDD-friendly, 100% coverage on core logic         |
| **Advantage**    | Mode parameter with conditional logic           | Single code path, D&D 5e semantics                |
| **Validation**   | Zod + custom business rules                     | Type-safe, layered, clear error messages          |
| **Performance**  | Correctness first, profile before optimizing    | Expected <5ms baseline, no premature optimization |

**All NEEDS CLARIFICATION resolved** ✅ - Ready to proceed to Phase 1 design.

---

**Next Steps**: Phase 1 design documentation (data-model.md, contracts/, quickstart.md)
