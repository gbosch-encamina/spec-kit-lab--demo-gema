# Feature Specification: Dice Rolling Engine

**Feature Branch**: `001-dice-engine`  
**Created**: 2026-02-06  
**Status**: Draft  
**Input**: User description: "Build a dice rolling engine that supports: Standard dice notation (e.g., 2d6, 1d20+5, 3d8-2), parsing expressions like 2d6+1d4+3, return individual rolls and total, support for advantage/disadvantage (roll twice, take higher/lower), cryptographically secure random number generation"

## User Scenarios & Testing _(mandatory)_

### User Story 1 - Simple Dice Roll (Priority: P1)

A game master needs to quickly roll dice during a game session using standard tabletop RPG notation. They enter a simple expression like "2d6" or "1d20+5" and immediately receive the result with individual roll values and the total.

**Why this priority**: This is the foundation of the dice engine. Without the ability to roll basic dice expressions, no other feature can function. This provides immediate value and represents the core use case for 80% of dice rolls in tabletop games.

**Independent Test**: Can be fully tested by calling the engine with various single dice expressions (NdM+X format) and verifying the results are within valid ranges and follow the expected calculation pattern.

**Acceptance Scenarios**:

1. **Given** a dice expression "2d6", **When** the roll is executed, **Then** two random numbers between 1-6 are generated and summed
2. **Given** a dice expression "1d20+5", **When** the roll is executed, **Then** one random number between 1-20 is generated and 5 is added to it
3. **Given** a dice expression "3d8-2", **When** the roll is executed, **Then** three random numbers between 1-8 are generated, summed, and 2 is subtracted
4. **Given** an invalid expression "2d", **When** parsing is attempted, **Then** a clear validation error is returned
5. **Given** an expression "1d1", **When** the roll is executed, **Then** the result is always 1 (boundary case)

---

### User Story 2 - Complex Dice Expressions (Priority: P2)

A player wants to calculate damage for a complex attack that combines multiple dice types and modifiers, like "2d6+1d4+3" (representing weapon damage + magical bonus + strength modifier). They enter the full expression and receive a single consolidated result.

**Why this priority**: Many game systems require combining multiple dice rolls and modifiers into a single calculation. This eliminates manual arithmetic and speeds up gameplay. Builds naturally on P1 foundation.

**Independent Test**: Can be tested independently by parsing and executing complex expressions with multiple dice groups, verifying correct parsing order and arithmetic operations.

**Acceptance Scenarios**:

1. **Given** an expression "2d6+1d4+3", **When** the roll is executed, **Then** all dice are rolled individually and combined with modifiers in the correct order
2. **Given** an expression "1d20+2d6-1d4+5", **When** the roll is executed, **Then** each dice group is rolled separately and arithmetic operations are applied left-to-right
3. **Given** mixed positive and negative modifiers "3d6+5-2", **When** the roll is executed, **Then** the final result correctly applies all additions and subtractions
4. **Given** an expression with no spaces "2d6+1d4+3", **When** parsing occurs, **Then** it is correctly interpreted (whitespace insensitive)

---

### User Story 3 - Individual Roll Visibility (Priority: P3)

A game master needs to verify fairness or explain outcomes to players by seeing not just the total, but every individual die that was rolled. When they roll "4d6", they want to see something like "Rolls: [3, 5, 2, 6] → Total: 16".

**Why this priority**: Transparency builds trust in the randomness system. Players want to see "the dice" not just a number. This is essential for gaming applications but not needed for the core calculation engine to function.

**Independent Test**: Can be tested by executing any dice expression and verifying the returned data structure includes both the array of individual rolls and the calculated total.

**Acceptance Scenarios**:

1. **Given** a roll "4d6", **When** executed, **Then** the result includes both individual rolls [x, y, z, w] and the total sum
2. **Given** a complex expression "2d6+1d4+3", **When** executed, **Then** the result distinguishes between dice rolls and static modifiers
3. **Given** multiple dice groups, **When** executed, **Then** each group's rolls are clearly associated with their dice type

---

### User Story 4 - Advantage/Disadvantage Rolls (Priority: P4)

A player in a D&D-like system needs to roll with advantage (e.g., when they have favorable conditions). They specify "1d20 with advantage" and the engine rolls twice, automatically taking the higher result. Similarly for disadvantage, it takes the lower result.

**Why this priority**: This is a specific rule mechanic from popular RPG systems. While valuable for game fidelity, it's a specialized feature that can be added after the core rolling engine is solid. Affects fewer rolls than basic functionality.

**Independent Test**: Can be tested by enabling advantage/disadvantage mode on any roll and verifying two rolls occur and the correct one (higher/lower) is selected.

**Acceptance Scenarios**:

1. **Given** a roll "1d20" with advantage enabled, **When** executed, **Then** two d20 rolls occur and the higher value is returned as the result
2. **Given** a roll "1d20" with disadvantage enabled, **When** executed, **Then** two d20 rolls occur and the lower value is returned as the result
3. **Given** a complex expression "1d20+5" with advantage, **When** executed, **Then** only the d20 portion is rolled twice, modifier applied once
4. **Given** a roll with advantage, **When** both rolls are the same (e.g., two 15s), **Then** either value is acceptable since they're equal
5. **Given** a roll with advantage, **When** the result is returned, **Then** both roll values are visible showing which was selected

---

### Edge Cases

- What happens when dice count is 0 (e.g., "0d6")? → Return 0 or validation error
- What happens when dice sides is 0 or negative (e.g., "2d0", "2d-6")? → Validation error
- What happens with extremely large dice counts (e.g., "10000d6")? → Set reasonable limits (max 1000 dice) or process time limits
- What happens with very large modifiers (e.g., "1d6+999999")? → Allow but consider integer overflow protection
- What happens with malformed expressions (e.g., "2dd6", "d20d6", "abc")? → Clear validation errors with helpful messages
- What happens when RNG fails or is unavailable? → Graceful error handling with informative message
- What happens with floating point dice sides (e.g., "2d6.5")? → Validation error, dice sides must be integers
- What happens with expressions that are just modifiers (e.g., "+5", "-3")? → Either support as valid (0d0+5) or validation error
- What happens with advantage/disadvantage on multi-dice expressions (e.g., "3d6" with advantage)? → Clarify behavior: roll all dice twice or error

## Requirements _(mandatory)_

### Functional Requirements

- **FR-001**: System MUST parse standard dice notation in the format "NdM" where N is the number of dice and M is the number of sides
- **FR-002**: System MUST support arithmetic modifiers (addition and subtraction) in the format "NdM+X" or "NdM-X"
- **FR-003**: System MUST parse complex expressions combining multiple dice groups and modifiers (e.g., "2d6+1d4+3")
- **FR-004**: System MUST generate random numbers using cryptographically secure random number generation (CSRNG)
- **FR-005**: System MUST return both individual roll results and the calculated total for any dice expression
- **FR-006**: System MUST support advantage mode where two rolls are made and the higher value is selected
- **FR-007**: System MUST support disadvantage mode where two rolls are made and the lower value is selected
- **FR-008**: System MUST validate dice expressions before execution and return clear error messages for invalid input
- **FR-009**: System MUST support dice with any positive integer number of sides (minimum 1)
- **FR-010**: System MUST handle expressions with or without whitespace (e.g., "2d6 + 3" and "2d6+3" are equivalent)
- **FR-011**: System MUST enforce reasonable limits on dice count to prevent resource exhaustion (suggested max: 1000 dice per expression)
- **FR-012**: System MUST distinguish between dice rolls and static modifiers in the result structure

### Key Entities

- **DiceExpression**: Represents a parsed dice notation string; contains one or more DiceGroup objects and optional modifiers; validates syntax correctness
- **DiceGroup**: Represents a single "NdM" component (e.g., "2d6"); includes count (N), sides (M); responsible for rolling itself
- **RollResult**: The output of executing a dice expression; contains individual rolls array, total sum, original expression, and metadata (advantage/disadvantage applied)
- **RollModifier**: Represents arithmetic operations (+X or -X) that adjust the final total
- **RollMode**: Enumeration indicating normal roll, advantage, or disadvantage

## Success Criteria _(mandatory)_

### Measurable Outcomes

- **SC-001**: The engine correctly parses and executes 100% of valid standard dice notation expressions (verified through test suite covering all formats)
- **SC-002**: Random number generation produces uniform distribution within expected ranges (verified through statistical testing over 10,000+ rolls showing <5% deviation from expected distribution)
- **SC-003**: Each dice roll completes in under 10 milliseconds for expressions with ≤100 dice (performance requirement)
- **SC-004**: Advantage/disadvantage rolls correctly select the higher/lower value in 100% of test cases (verified through automated tests)
- **SC-005**: Invalid expressions are rejected with actionable error messages that guide users to correct syntax (measured by error message completeness review)
- **SC-006**: The engine handles concurrent roll requests without race conditions or corrupted results (verified through concurrent load testing)
