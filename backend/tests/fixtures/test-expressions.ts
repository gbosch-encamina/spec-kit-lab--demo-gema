/**
 * Test fixtures for common dice expressions
 * Used across unit and integration tests
 */

/**
 * Valid simple dice expressions
 */
export const VALID_SIMPLE_EXPRESSIONS = [
  { expression: '1d6', description: 'Single d6' },
  { expression: '2d6', description: 'Two d6' },
  { expression: '1d20', description: 'Single d20' },
  { expression: '3d8', description: 'Three d8' },
  { expression: '4d6', description: 'Four d6' },
  { expression: '1d100', description: 'Percentile die' },
  { expression: '10d10', description: 'Ten d10' },
];

/**
 * Valid expressions with modifiers
 */
export const VALID_MODIFIER_EXPRESSIONS = [
  { expression: '1d20+5', description: 'd20 with positive modifier' },
  { expression: '2d6+3', description: '2d6 with positive modifier' },
  { expression: '3d8-2', description: '3d8 with negative modifier' },
  { expression: '1d6-1', description: 'd6 with negative modifier' },
  { expression: '1d20+0', description: 'd20 with zero modifier' },
];

/**
 * Valid complex expressions (multiple dice groups)
 */
export const VALID_COMPLEX_EXPRESSIONS = [
  { expression: '2d6+1d4+3', description: 'Two dice groups with modifier' },
  { expression: '1d20+2d6-1d4+5', description: 'Mixed operations' },
  { expression: '3d6+5-2', description: 'Multiple modifiers' },
  { expression: '1d8+1d6+1d4', description: 'Three dice groups' },
  { expression: '2d6 + 1d4 + 3', description: 'Whitespace variations' },
];

/**
 * Invalid expressions that should fail parsing
 */
export const INVALID_EXPRESSIONS = [
  { expression: '2d', error: 'Missing dice sides', expectedError: 'ValidationError' },
  { expression: 'd6', error: 'Missing dice count', expectedError: 'ValidationError' },
  { expression: '0d6', error: 'Zero dice count', expectedError: 'ValidationError' },
  { expression: '2d0', error: 'Zero sides', expectedError: 'ValidationError' },
  { expression: '2d6+', error: 'Trailing operator', expectedError: 'ParsingError' },
  { expression: '+2d6', error: 'Leading operator', expectedError: 'ParsingError' },
  { expression: '2d6++3', error: 'Double operator', expectedError: 'ParsingError' },
  { expression: 'abc', error: 'Non-numeric', expectedError: 'ParsingError' },
  { expression: '', error: 'Empty expression', expectedError: 'ValidationError' },
  { expression: '10001d6', error: 'Too many dice', expectedError: 'ValidationError' },
];

/**
 * Boundary cases
 */
export const BOUNDARY_CASES = [
  { expression: '1d1', description: 'Minimum valid die (always 1)' },
  { expression: '1d2', description: 'Binary die (coin flip)' },
  { expression: '1000d6', description: 'Maximum dice count' },
  { expression: '1d1000', description: 'Large number of sides' },
];

/**
 * Expected roll ranges for validation
 */
export const EXPECTED_RANGES = {
  '1d6': { min: 1, max: 6 },
  '2d6': { min: 2, max: 12 },
  '1d20': { min: 1, max: 20 },
  '3d8': { min: 3, max: 24 },
  '4d6': { min: 4, max: 24 },
  '1d20+5': { min: 6, max: 25 },
  '2d6+3': { min: 5, max: 15 },
  '3d8-2': { min: 1, max: 22 },
  '1d1': { min: 1, max: 1 },
};

/**
 * Mock roll sequences for predictable testing
 */
export const MOCK_SEQUENCES = {
  d6_sequence: [1, 2, 3, 4, 5, 6],
  d20_sequence: [1, 10, 20, 15, 5],
  advantage_test: [15, 18], // First roll 15, second roll 18 (take 18)
  disadvantage_test: [18, 12], // First roll 18, second roll 12 (take 12)
  equal_rolls: [15, 15], // Equal rolls edge case
};
