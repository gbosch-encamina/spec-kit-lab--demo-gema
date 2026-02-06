/**
 * Base error class for dice engine errors
 */
export class DiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DiceError';
    Object.setPrototypeOf(this, DiceError.prototype);
  }
}

/**
 * Validation error - invalid input data
 */
export class ValidationError extends DiceError {
  constructor(message: string) {
    super(message);
    this.name = 'ValidationError';
    Object.setPrototypeOf(this, ValidationError.prototype);
  }
}

/**
 * Parsing error - unable to parse dice expression
 */
export class ParsingError extends DiceError {
  constructor(message: string) {
    super(message);
    this.name = 'ParsingError';
    Object.setPrototypeOf(this, ParsingError.prototype);
  }
}

/**
 * Rolling error - error during dice roll execution
 */
export class RollingError extends DiceError {
  constructor(message: string) {
    super(message);
    this.name = 'RollingError';
    Object.setPrototypeOf(this, RollingError.prototype);
  }
}
