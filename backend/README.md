# Dice Rolling Engine API

REST API for cryptographically secure dice rolling with standard dice notation support.

## Features

- **Simple Dice Rolls**: Standard notation (2d6, 1d20+5, 3d8-2)
- **Complex Expressions**: Multiple dice types (2d6+1d4+3, 1d20+2d6-1d4+5)
- **Individual Roll Visibility**: Detailed breakdown of every die rolled
- **Advantage/Disadvantage**: D&D 5e mechanics support
- **Cryptographically Secure**: Uses Node.js crypto module for CSRNG

## Prerequisites

- Node.js 20.x LTS or higher
- npm 10.x or higher

## Installation

```bash
npm install
```

## Configuration

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

Environment variables:

- `PORT`: Server port (default: 3000)
- `NODE_ENV`: Environment (development/production)
- `LOG_LEVEL`: Logging level (info/debug/warn/error)

## Development

```bash
# Start development server with hot reload
npm run dev

# Run tests
npm test

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm run test:watch

# Lint code
npm run lint

# Format code
npm run format
```

## Production

```bash
# Build TypeScript to JavaScript
npm run build

# Start production server
npm start
```

## API Documentation

See [openapi.yaml](./openapi.yaml) for complete API specification.

### Quick Examples

**Simple Roll:**

```bash
curl -X POST http://localhost:3000/api/rolls \
  -H "Content-Type: application/json" \
  -d '{"expression": "2d6"}'
```

**Complex Expression:**

```bash
curl -X POST http://localhost:3000/api/rolls \
  -H "Content-Type: application/json" \
  -d '{"expression": "2d6+1d4+3"}'
```

**Advantage Roll:**

```bash
curl -X POST http://localhost:3000/api/rolls \
  -H "Content-Type: application/json" \
  -d '{"expression": "1d20+5", "mode": "advantage"}'
```

## Project Structure

```
backend/
├── src/
│   ├── controllers/     # Request handlers (HTTP layer)
│   │   ├── dice.controller.ts      # POST /api/rolls endpoint
│   │   └── health.controller.ts    # GET /api/health endpoint
│   ├── services/        # Business logic (core layer)
│   │   ├── dice.service.ts         # Orchestrator service
│   │   ├── dice-parser.service.ts  # Expression parsing
│   │   └── dice-roller.service.ts  # Dice rolling with CSRNG
│   ├── models/          # Data models and types
│   │   ├── types.ts                # RollMode enum
│   │   ├── errors.ts               # Custom error classes
│   │   ├── dice-expression.ts      # DiceGroup, RollModifier
│   │   └── roll-result.ts          # RollResult, AdvantageDetails
│   ├── middleware/      # Express middleware
│   │   ├── error-handler.ts        # Centralized error handling
│   │   └── validator.ts            # Zod schema validation
│   ├── utils/           # Utility functions
│   │   └── crypto-random.ts        # CSRNG wrapper
│   ├── app.ts           # Express app configuration
│   └── server.ts        # Server entry point
├── tests/
│   ├── unit/            # Unit tests (services, utils)
│   ├── integration/     # Integration tests (API endpoints)
│   │   ├── dice-api.test.ts        # Dice rolling endpoints
│   │   ├── health-api.test.ts      # Health check
│   │   ├── performance.test.ts     # Performance benchmarks
│   │   └── concurrent.test.ts      # Concurrency safety
│   └── fixtures/        # Test data and mocks
├── coverage/            # Test coverage reports
├── dist/                # Compiled JavaScript (production)
├── openapi.yaml         # OpenAPI 3.0 specification
├── Dockerfile           # Multi-stage Docker build
├── docker-compose.yml   # Docker Compose configuration
└── eslint.config.js     # ESLint 9 configuration
```

## Docker Deployment

### Build and Run with Docker Compose

```bash
# Build and start container
docker-compose up -d

# View logs
docker-compose logs -f

# Stop container
docker-compose down
```

### Build and Run with Docker

```bash
# Build image
docker build -t dice-rolling-engine .

# Run container
docker run -p 3000:3000 -e NODE_ENV=production dice-rolling-engine

# Health check
curl http://localhost:3000/api/health
```

## API Reference

### Endpoints

#### POST /api/rolls

Roll dice using standard notation with optional advantage/disadvantage.

**Request Body:**

```json
{
  "expression": "2d6+3",
  "mode": "normal" // Optional: "normal" | "advantage" | "disadvantage"
}
```

**Response (200 OK):**

```json
{
  "expression": "2d6+3",
  "total": 12,
  "rolls": [
    {
      "diceType": "2d6",
      "values": [4, 5],
      "total": 9
    }
  ],
  "modifiers": [
    {
      "operator": "+",
      "value": 3
    }
  ]
}
```

**Response with Advantage (200 OK):**

```json
{
  "expression": "1d20+5",
  "total": 23,
  "rolls": [
    {
      "diceType": "1d20",
      "values": [18],
      "total": 18
    }
  ],
  "modifiers": [
    {
      "operator": "+",
      "value": 5
    }
  ],
  "advantageDetails": {
    "firstRoll": 15,
    "secondRoll": 18,
    "selected": "higher",
    "reason": "Selected higher roll (18)"
  }
}
```

**Error Responses:**

- `400 Bad Request`: Invalid expression format or validation error
- `500 Internal Server Error`: Unexpected server error

#### GET /api/health

Health check endpoint for monitoring and load balancers.

**Response (200 OK):**

```json
{
  "status": "ok",
  "timestamp": "2024-02-06T12:00:00.000Z",
  "uptime": 123.456,
  "version": "1.0.0"
}
```

## Testing

Test coverage: **95.79% services, 90.28% overall** (94 tests passing)

### Test Suites

- **Unit Tests**: Services, parsers, rollers, CSRNG
- **Integration Tests**: API endpoints, error handling
- **Performance Tests**: 100d6 < 100ms, 1000 concurrent requests
- **Edge Case Tests**: 0d6, 2d0, 10000d6, overflow protection

```bash
# Run all tests (94 tests)
npm test

# Run specific test suite
npm test dice-parser.test

# Generate HTML coverage report
npm run test:coverage
open coverage/index.html
```

### Test Philosophy

**Test-Driven Development (TDD):**

1. **Red**: Write failing tests first
2. **Green**: Implement minimal code to pass
3. **Refactor**: Optimize with confidence

## Architecture

### 3-Layer Architecture

```
┌─────────────────────────────────────────┐
│        Controllers (HTTP Layer)         │
│   ┌──────────────┐   ┌──────────────┐  │
│   │ DiceController│   │HealthController│ │
│   └──────┬───────┘   └──────────────┘  │
└──────────┼─────────────────────────────┘
           │
           ▼
┌─────────────────────────────────────────┐
│      Services (Business Logic)          │
│   ┌──────────────────────────────────┐  │
│   │       DiceService (Orchestrator) │  │
│   │  ┌─────────────┐ ┌─────────────┐ │  │
│   │  │ ParserService│ │RollerService│ │  │
│   │  └─────────────┘ └──────┬──────┘ │  │
│   └────────────────────────┼────────┘  │
└────────────────────────────┼───────────┘
                             │
                             ▼
                    ┌────────────────┐
                    │ CSRNG (crypto) │
                    └────────────────┘
```

### Key Design Decisions

1. **Cryptographically Secure Random**: Node.js `crypto.randomInt()` instead of `Math.random()`
2. **Immutable Models**: All models are readonly after construction
3. **Dependency Injection**: Services accept `RandomGenerator` interface for testability
4. **Zod Validation**: Runtime type checking at API boundary
5. **Centralized Error Handling**: Single middleware for consistent error responses
6. **Type Safety**: Strict TypeScript with no `any` types in production code

### Performance Characteristics

- **Single Roll (1d20)**: < 2ms average
- **Complex Expression (100d6)**: < 50ms
- **1000 Concurrent Requests**: < 2ms average per request
- **Memory**: Stateless, no memory leaks
- **Throughput**: > 500 req/sec on single core

## Validation Rules

### Expression Format

- **Valid**: `2d6`, `1d20+5`, `3d8-2`, `2d6+1d4+3`
- **Invalid**: `2d`, `d6`, `+2d6`, `2d6++3`, `2d6*3`

### Dice Constraints

- **Count**: 1-1000 dice per group
- **Sides**: 1-∞ (no upper limit on sides)
- **Total**: Maximum 1000 dice across all groups
- **Modifiers**: Unlimited numeric modifiers

### Roll Modes

- `normal`: Standard single roll
- `advantage`: Roll twice, take higher
- `disadvantage`: Roll twice, take lower

## License

MIT

## Contributing

1. Fork the repository
2. Create a feature branch
3. Write tests (TDD approach)
4. Implement feature
5. Ensure 100% test coverage
6. Run linter: `npm run lint`
7. Submit pull request

## Support

- **Issues**: https://github.com/yourusername/dice-rolling-engine/issues
- **Documentation**: See [openapi.yaml](./openapi.yaml)
- **Tests**: Run `npm test` for examples
