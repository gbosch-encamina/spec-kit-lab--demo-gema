# Quickstart Guide: Dice Rolling Engine API

**Feature**: 001-dice-engine  
**API Version**: 1.0.0  
**Base URL**: `http://localhost:3000` (development)

## Overview

The Dice Rolling Engine API provides REST endpoints for executing dice rolls using standard tabletop RPG notation. All endpoints return JSON responses and support CORS for browser-based clients.

**Key Features:**

- ✅ Standard dice notation (2d6, 1d20+5, etc.)
- ✅ Complex multi-dice expressions (2d6+1d4+3)
- ✅ Advantage/disadvantage mechanics (D&D 5e)
- ✅ Cryptographically secure random generation
- ✅ Sub-10ms response times

---

## Prerequisites

- **Node.js** 20.x or later
- **npm** or **yarn** package manager
- **curl** or **Postman** for testing (optional)

---

## Installation & Setup

### 1. Clone and Install

```bash
# Clone repository
git clone https://github.com/ENESFERA/spec-kit-lab.git
cd spec-kit-lab

# Install dependencies
cd backend
npm install

# Set up environment
cp .env.example .env
```

### 2. Start Development Server

```bash
# Run in development mode (with hot reload)
npm run dev

# Server starts on http://localhost:3000
# API available at http://localhost:3000/api
```

### 3. Verify Server is Running

```bash
# Health check
curl http://localhost:3000/api/health

# Expected response:
# {"status":"ok","timestamp":"2026-02-06T12:00:00.000Z"}
```

---

## API Usage Examples

### Example 1: Simple Dice Roll (2d6)

**Request:**

```bash
curl -X POST http://localhost:3000/api/rolls \
  -H "Content-Type: application/json" \
  -d '{"expression": "2d6"}'
```

**Response:**

```json
{
  "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  "expression": "2d6",
  "mode": "normal",
  "rolls": [
    {
      "diceType": "2d6",
      "values": [4, 5],
      "subtotal": 9
    }
  ],
  "modifiers": [],
  "total": 9,
  "timestamp": "2026-02-06T12:34:56.789Z",
  "advantageDetails": null
}
```

**Explanation:**

- Rolled 2 six-sided dice
- Individual results: 4 and 5
- Total: 9

---

### Example 2: Dice with Modifier (1d20+5)

**Request:**

```bash
curl -X POST http://localhost:3000/api/rolls \
  -H "Content-Type: application/json" \
  -d '{"expression": "1d20+5"}'
```

**Response:**

```json
{
  "id": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
  "expression": "1d20+5",
  "mode": "normal",
  "rolls": [
    {
      "diceType": "1d20",
      "values": [15],
      "subtotal": 15
    }
  ],
  "modifiers": [5],
  "total": 20,
  "timestamp": "2026-02-06T12:35:01.234Z",
  "advantageDetails": null
}
```

**Explanation:**

- Rolled 1 twenty-sided die: 15
- Added modifier: +5
- Total: 20 (15 + 5)

---

### Example 3: Complex Expression (2d6+1d4+3)

**Request:**

```bash
curl -X POST http://localhost:3000/api/rolls \
  -H "Content-Type: application/json" \
  -d '{"expression": "2d6+1d4+3"}'
```

**Response:**

```json
{
  "id": "c3d4e5f6-a7b8-9012-cdef-123456789012",
  "expression": "2d6+1d4+3",
  "mode": "normal",
  "rolls": [
    {
      "diceType": "2d6",
      "values": [3, 6],
      "subtotal": 9
    },
    {
      "diceType": "1d4",
      "values": [2],
      "subtotal": 2
    }
  ],
  "modifiers": [3],
  "total": 14,
  "timestamp": "2026-02-06T12:35:15.567Z",
  "advantageDetails": null
}
```

**Explanation:**

- Rolled 2d6: [3, 6] = 9
- Rolled 1d4: [2] = 2
- Added modifier: +3
- Total: 14 (9 + 2 + 3)

---

### Example 4: Advantage Roll (1d20 with Advantage)

**Request:**

```bash
curl -X POST http://localhost:3000/api/rolls \
  -H "Content-Type: application/json" \
  -d '{"expression": "1d20", "mode": "advantage"}'
```

**Response:**

```json
{
  "id": "d4e5f6a7-b8c9-0123-def1-234567890123",
  "expression": "1d20",
  "mode": "advantage",
  "rolls": [
    {
      "diceType": "1d20",
      "values": [18],
      "subtotal": 18
    }
  ],
  "modifiers": [],
  "total": 18,
  "timestamp": "2026-02-06T12:35:30.890Z",
  "advantageDetails": {
    "roll1Total": 12,
    "roll2Total": 18,
    "selectedTotal": 18,
    "reason": "advantage"
  }
}
```

**Explanation:**

- Rolled 1d20 twice: first roll = 12, second roll = 18
- Advantage: selected higher value (18)
- Total: 18

---

### Example 5: Disadvantage Roll (3d6 with Disadvantage)

**Request:**

```bash
curl -X POST http://localhost:3000/api/rolls \
  -H "Content-Type: application/json" \
  -d '{"expression": "3d6", "mode": "disadvantage"}'
```

**Response:**

```json
{
  "id": "e5f6a7b8-c9d0-1234-ef12-345678901234",
  "expression": "3d6",
  "mode": "disadvantage",
  "rolls": [
    {
      "diceType": "3d6",
      "values": [2, 4, 3],
      "subtotal": 9
    }
  ],
  "modifiers": [],
  "total": 9,
  "timestamp": "2026-02-06T12:35:45.123Z",
  "advantageDetails": {
    "roll1Total": 14,
    "roll2Total": 9,
    "selectedTotal": 9,
    "reason": "disadvantage"
  }
}
```

**Explanation:**

- Rolled 3d6 twice: first attempt = 14, second attempt = 9
- Disadvantage: selected lower value (9)
- Total: 9

---

## Error Handling

### Invalid Expression Format

**Request:**

```bash
curl -X POST http://localhost:3000/api/rolls \
  -H "Content-Type: application/json" \
  -d '{"expression": "2dd6"}'
```

**Response (400):**

```json
{
  "error": {
    "code": "INVALID_DICE_EXPRESSION",
    "message": "Invalid dice expression format",
    "details": {
      "expression": "2dd6",
      "reason": "Malformed dice notation"
    }
  }
}
```

---

### Dice Count Exceeded

**Request:**

```bash
curl -X POST http://localhost:3000/api/rolls \
  -H "Content-Type: application/json" \
  -d '{"expression": "10000d6"}'
```

**Response (400):**

```json
{
  "error": {
    "code": "DICE_COUNT_EXCEEDED",
    "message": "Dice count exceeds maximum allowed (1000)",
    "details": {
      "expression": "10000d6",
      "count": 10000,
      "maxAllowed": 1000
    }
  }
}
```

---

### Invalid Dice Sides

**Request:**

```bash
curl -X POST http://localhost:3000/api/rolls \
  -H "Content-Type: application/json" \
  -d '{"expression": "2d0"}'
```

**Response (400):**

```json
{
  "error": {
    "code": "INVALID_DICE_SIDES",
    "message": "Dice sides must be a positive integer",
    "details": {
      "expression": "2d0",
      "sides": 0
    }
  }
}
```

---

## Common Patterns

### Roll for Attack (1d20 + Attack Bonus)

```bash
# Attack roll with +7 bonus
curl -X POST http://localhost:3000/api/rolls \
  -H "Content-Type: application/json" \
  -d '{"expression": "1d20+7"}'
```

### Roll for Damage (Weapon + Ability Modifier)

```bash
# Longsword damage: 1d8 + 3 STR modifier
curl -X POST http://localhost:3000/api/rolls \
  -H "Content-Type: application/json" \
  -d '{"expression": "1d8+3"}'
```

### Roll Ability Scores (4d6, Drop Lowest)

```bash
# Roll 4d6 six times for ability scores
# Note: "drop lowest" not yet implemented, manual in P1-P4
for i in {1..6}; do
  curl -X POST http://localhost:3000/api/rolls \
    -H "Content-Type: application/json" \
    -d '{"expression": "4d6"}'
done
```

### Skill Check with Advantage

```bash
# Stealth check with advantage (proficiency +5)
curl -X POST http://localhost:3000/api/rolls \
  -H "Content-Type: application/json" \
  -d '{"expression": "1d20+5", "mode": "advantage"}'
```

---

## Performance Expectations

| Expression         | Expected Response Time | Notes                            |
| ------------------ | ---------------------- | -------------------------------- |
| `2d6`              | <5ms                   | Simple roll, minimal computation |
| `1d20+5`           | <5ms                   | Single die with modifier         |
| `2d6+1d4+3`        | <5ms                   | Complex multi-dice expression    |
| `100d6`            | <10ms                  | Maximum practical dice count     |
| `1d20` (advantage) | <10ms                  | Two rolls + comparison           |

**Note**: Response times measured on modern hardware. Constitutional requirement: <200ms p95.

---

## Testing with JavaScript/TypeScript

### Browser (Fetch API)

```typescript
async function rollDice(expression: string, mode: string = "normal") {
  const response = await fetch("http://localhost:3000/api/rolls", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ expression, mode }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error.message);
  }

  return response.json();
}

// Usage
const result = await rollDice("2d6+3");
console.log(`Rolled ${result.expression}: ${result.total}`);
```

### Node.js (axios)

```typescript
import axios from "axios";

async function rollDice(expression: string, mode: string = "normal") {
  try {
    const response = await axios.post("http://localhost:3000/api/rolls", {
      expression,
      mode,
    });
    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      throw new Error(error.response.data.error.message);
    }
    throw error;
  }
}

// Usage
const result = await rollDice("1d20+5", "advantage");
console.log(`Total: ${result.total}`);
if (result.advantageDetails) {
  console.log(
    `Rolls: ${result.advantageDetails.roll1Total} and ${result.advantageDetails.roll2Total}`,
  );
}
```

---

## Next Steps

- **Full API Documentation**: See [OpenAPI spec](contracts/dice-api.yaml)
- **Data Model**: See [data-model.md](data-model.md) for entity schemas
- **Implementation Tasks**: See `/speckit.tasks` output (generated separately)

---

## Support

For issues or questions:

- **GitHub Issues**: https://github.com/ENESFERA/spec-kit-lab/issues
- **Specification**: See [spec.md](spec.md) for feature requirements

---

**Last Updated**: 2026-02-06  
**API Version**: 1.0.0  
**Feature Branch**: 001-dice-engine
