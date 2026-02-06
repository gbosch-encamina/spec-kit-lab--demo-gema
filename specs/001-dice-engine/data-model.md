# Data Model: Dice Rolling Engine

**Feature**: 001-dice-engine  
**Phase**: 1 - Design Documentation  
**Date**: 2026-02-06

## Purpose

This document defines the domain entities, their attributes, relationships, and validation rules for the dice rolling engine. All entities are TypeScript interfaces/classes representing pure domain logic without implementation details.

---

## 1. DiceExpression

**Purpose**: Represents a parsed dice notation string, containing all components needed for execution.

### Attributes

| Attribute    | Type             | Required | Description                                      | Validation Rules               |
| ------------ | ---------------- | -------- | ------------------------------------------------ | ------------------------------ |
| `raw`        | `string`         | Yes      | Original input expression                        | Min length: 1, Max length: 200 |
| `diceGroups` | `DiceGroup[]`    | Yes      | Array of parsed dice components (e.g., "2d6")    | Min length: 0, Max length: 100 |
| `modifiers`  | `RollModifier[]` | Yes      | Array of arithmetic modifiers (e.g., "+5", "-2") | Min length: 0, Max length: 100 |
| `isValid`    | `boolean`        | Yes      | Whether expression passed validation             | Computed from parsing result   |

### Relationships

- **Contains many** `DiceGroup` (1:N composition)
- **Contains many** `RollModifier` (1:N composition)
- **Produces** `RollResult` when executed (1:1 transient)

### Validation Rules

1. **Format validation**: Must match regex `^(?:\d+d\d+|[+\-]\d+|\s)+$`
2. **Component count**: Total dice groups + modifiers ≤ 100
3. **Whitespace handling**: Leading/trailing whitespace trimmed, internal whitespace allowed
4. **Empty components**: No empty dice groups (e.g., "d6" without count is invalid)

### Example

```typescript
// Expression: "2d6+1d4+3"
{
  raw: "2d6+1d4+3",
  diceGroups: [
    { count: 2, sides: 6 },
    { count: 1, sides: 4 }
  ],
  modifiers: [
    { operation: 'add', value: 3 }
  ],
  isValid: true
}
```

---

## 2. DiceGroup

**Purpose**: Represents a single "NdM" component within a dice expression.

### Attributes

| Attribute | Type           | Required | Description                          | Validation Rules     |
| --------- | -------------- | -------- | ------------------------------------ | -------------------- |
| `count`   | `number` (int) | Yes      | Number of dice to roll (N in "NdM")  | `1 <= count <= 1000` |
| `sides`   | `number` (int) | Yes      | Number of sides per die (M in "NdM") | `sides >= 1`         |

### Relationships

- **Belongs to** `DiceExpression` (N:1 composition)
- **Produces many** roll values when executed (1:N transient)

### Validation Rules

1. **Count bounds**: `1 <= count <= 1000` (Constitutional performance constraint)
2. **Sides minimum**: `sides >= 1` (no zero-sided dice)
3. **Integer values**: Both count and sides must be integers (no floats)

### Example

```typescript
// "3d8" component
{
  count: 3,
  sides: 8
}
```

---

## 3. RollModifier

**Purpose**: Represents an arithmetic modifier applied to the final dice total.

### Attributes

| Attribute   | Type                  | Required | Description                  | Validation Rules            |
| ----------- | --------------------- | -------- | ---------------------------- | --------------------------- |
| `operation` | `'add' \| 'subtract'` | Yes      | Type of arithmetic operation | Must be 'add' or 'subtract' |
| `value`     | `number` (int)        | Yes      | Numeric value to apply       | Must be positive integer    |

### Relationships

- **Belongs to** `DiceExpression` (N:1 composition)

### Validation Rules

1. **Value sign**: Value stored as absolute number, operation determines sign
   - "+5" → `{ operation: 'add', value: 5 }`
   - "-3" → `{ operation: 'subtract', value: 3 }`
2. **Integer only**: No floating-point modifiers
3. **Reasonable range**: `0 <= value <= 1000000` (prevent overflow)

### Example

```typescript
// Modifier "+5"
{
  operation: 'add',
  value: 5
}
```

---

## 4. RollResult

**Purpose**: The complete output of executing a dice expression, including all individual rolls and the final total.

### Attributes

| Attribute          | Type                       | Required | Description                                    | Validation Rules                               |
| ------------------ | -------------------------- | -------- | ---------------------------------------------- | ---------------------------------------------- |
| `id`               | `string` (UUID)            | Yes      | Unique identifier for this roll result         | Must be valid UUID v4                          |
| `expression`       | `string`                   | Yes      | Original dice expression rolled                | Matches input expression                       |
| `mode`             | `RollMode`                 | Yes      | Roll mode used (normal/advantage/disadvantage) | Must be valid RollMode enum                    |
| `rolls`            | `DiceRollGroup[]`          | Yes      | Individual roll results grouped by dice type   | Min length: 0 (expression with only modifiers) |
| `modifiers`        | `number[]`                 | Yes      | List of modifier values applied                | Empty array if no modifiers                    |
| `total`            | `number` (int)             | Yes      | Final calculated total                         | Sum of all rolls + modifiers                   |
| `timestamp`        | `Date` (ISO 8601)          | Yes      | When the roll was executed                     | UTC timestamp                                  |
| `advantageDetails` | `AdvantageDetails \| null` | No       | Details if advantage/disadvantage applied      | Only present if mode != 'normal'               |

### Relationships

- **Produced by** `DiceExpression` (N:1 transient)
- **Contains many** `DiceRollGroup` (1:N composition)

### Validation Rules

1. **Total calculation**: Must equal sum of all roll values + applied modifiers
2. **Timestamp format**: ISO 8601 UTC (e.g., "2026-02-06T12:34:56.789Z")
3. **Advantage details**: Only present when `mode !== 'normal'`, null otherwise

### Example

```typescript
// Result of rolling "2d6+1d4+3" in normal mode
{
  id: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  expression: "2d6+1d4+3",
  mode: "normal",
  rolls: [
    { diceType: "2d6", values: [4, 5], subtotal: 9 },
    { diceType: "1d4", values: [3], subtotal: 3 }
  ],
  modifiers: [3],
  total: 15,  // 9 + 3 + 3
  timestamp: "2026-02-06T12:34:56.789Z",
  advantageDetails: null
}
```

---

## 5. DiceRollGroup

**Purpose**: Groups individual roll values for a specific dice component within a roll result.

### Attributes

| Attribute  | Type               | Required | Description                                | Validation Rules                               |
| ---------- | ------------------ | -------- | ------------------------------------------ | ---------------------------------------------- |
| `diceType` | `string`           | Yes      | Human-readable dice notation (e.g., "2d6") | Format: `\d+d\d+`                              |
| `values`   | `number[]` (int[]) | Yes      | Individual die roll results                | Length = count, all values in range [1, sides] |
| `subtotal` | `number` (int)     | Yes      | Sum of values for this group               | Must equal `values.reduce((a,b) => a+b, 0)`    |

### Relationships

- **Belongs to** `RollResult` (N:1 composition)

### Validation Rules

1. **Value range**: Each value must be `1 <= value <= sides` (from dice type)
2. **Count match**: `values.length` must equal count (from dice type)
3. **Subtotal accuracy**: Must equal sum of values array

### Example

```typescript
// "2d6" roll group
{
  diceType: "2d6",
  values: [4, 5],
  subtotal: 9
}
```

---

## 6. AdvantageDetails

**Purpose**: Captures both roll attempts when advantage/disadvantage is applied, showing which was selected.

### Attributes

| Attribute       | Type                            | Required | Description                    | Validation Rules                        |
| --------------- | ------------------------------- | -------- | ------------------------------ | --------------------------------------- |
| `roll1Total`    | `number` (int)                  | Yes      | Total from first roll attempt  | Must be valid dice total                |
| `roll2Total`    | `number` (int)                  | Yes      | Total from second roll attempt | Must be valid dice total                |
| `selectedTotal` | `number` (int)                  | Yes      | Which total was selected       | Must equal `roll1Total` or `roll2Total` |
| `reason`        | `'advantage' \| 'disadvantage'` | Yes      | Why this total was selected    | Must match RollResult.mode              |

### Relationships

- **Belongs to** `RollResult` (1:1 optional composition)

### Validation Rules

1. **Selection logic**:
   - If `reason === 'advantage'`: `selectedTotal === max(roll1Total, roll2Total)`
   - If `reason === 'disadvantage'`: `selectedTotal === min(roll1Total, roll2Total)`
2. **Consistency**: `selectedTotal` must appear in RollResult.total

### Example

```typescript
// Advantage roll where second attempt was higher
{
  roll1Total: 12,
  roll2Total: 18,
  selectedTotal: 18,
  reason: "advantage"
}
```

---

## 7. RollMode (Enum)

**Purpose**: Enumerates the three roll modes supported by the engine.

### Values

| Value          | Description                   | Use Case                      |
| -------------- | ----------------------------- | ----------------------------- |
| `normal`       | Standard single roll          | Default mode for most rolls   |
| `advantage`    | Roll twice, take higher total | D&D 5e favorable conditions   |
| `disadvantage` | Roll twice, take lower total  | D&D 5e unfavorable conditions |

### Example

```typescript
type RollMode = "normal" | "advantage" | "disadvantage";
```

---

## Entity Relationship Diagram

```mermaid
graph TD
    DE[DiceExpression] -->|contains many| DG[DiceGroup]
    DE -->|contains many| RM[RollModifier]
    DE -->|produces| RR[RollResult]
    RR -->|contains many| DRG[DiceRollGroup]
    RR -->|optionally contains| AD[AdvantageDetails]
    RR -->|uses| MODE[RollMode enum]
```

---

## State Transitions

### DiceExpression Lifecycle

1. **Raw input** → User provides string (e.g., "2d6+3")
2. **Parsing** → String tokenized and validated → DiceExpression created
3. **Validation** → DiceGroups and Modifiers validated against rules
4. **Execution** → DiceExpression rolled → RollResult produced
5. **Result** → RollResult returned to caller (transient, not persisted)

### Validation States

```
Input String
    ↓
[Parse] → Invalid Format → ValidationError
    ↓
DiceExpression (raw parse)
    ↓
[Validate] → Rule Violation → ValidationError
    ↓
DiceExpression (validated, isValid=true)
    ↓
[Execute] → RollResult
```

---

## Data Model Summary

| Entity             | Purpose                     | Key Attributes                          | Persistent?          |
| ------------------ | --------------------------- | --------------------------------------- | -------------------- |
| `DiceExpression`   | Parsed input                | diceGroups, modifiers                   | No (transient)       |
| `DiceGroup`        | Single NdM component        | count, sides                            | No (transient)       |
| `RollModifier`     | Arithmetic modifier         | operation, value                        | No (transient)       |
| `RollResult`       | Execution output            | rolls, total, timestamp                 | No (optional future) |
| `DiceRollGroup`    | Grouped roll values         | diceType, values, subtotal              | No (transient)       |
| `AdvantageDetails` | Advantage/disadvantage data | roll1Total, roll2Total, selected        | No (transient)       |
| `RollMode`         | Roll mode enum              | 'normal' / 'advantage' / 'disadvantage' | N/A (enum)           |

**Note**: All entities are currently transient (not persisted to database). If roll history feature is added in future, `RollResult` would become persistent with database schema.

---

**Next Steps**: Define OpenAPI contracts (contracts/dice-api.yaml) mapping these entities to REST API schemas.
