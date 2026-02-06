import { randomInt } from 'crypto';

/**
 * Interface for random number generators
 */
export interface RandomGenerator {
  /**
   * Generate a random integer in the range [min, max] inclusive
   * @param min - Minimum value (inclusive)
   * @param max - Maximum value (inclusive)
   * @returns Random integer in [min, max]
   */
  generateInt(min: number, max: number): number;
}

/**
 * Cryptographically secure random number generator using Node.js crypto module
 */
export class CryptoRandomGenerator implements RandomGenerator {
  /**
   * Generate a cryptographically secure random integer in the range [min, max] inclusive
   * @param min - Minimum value (inclusive)
   * @param max - Maximum value (inclusive)
   * @returns Random integer in [min, max]
   */
  generateInt(min: number, max: number): number {
    if (min > max) {
      throw new Error('min must be less than or equal to max');
    }
    // crypto.randomInt(min, max) returns [min, max) so we add 1 to max
    return randomInt(min, max + 1);
  }
}

/**
 * Mock random number generator for testing
 * Returns values from a predefined sequence
 */
export class MockRandomGenerator implements RandomGenerator {
  private sequence: number[];
  private index: number;

  /**
   * Create a mock generator with a predefined sequence
   * @param sequence - Array of values to return in order
   */
  constructor(sequence: number[]) {
    if (sequence.length === 0) {
      throw new Error('Sequence cannot be empty');
    }
    this.sequence = sequence;
    this.index = 0;
  }

  /**
   * Generate next value from the sequence (ignores min/max)
   * Wraps around to start when sequence is exhausted
   * @param _min - Ignored (for interface compatibility)
   * @param _max - Ignored (for interface compatibility)
   * @returns Next value from sequence
   */
  generateInt(_min: number, _max: number): number {
    const value = this.sequence[this.index];
    this.index = (this.index + 1) % this.sequence.length;
    return value;
  }

  /**
   * Reset the sequence to start
   */
  reset(): void {
    this.index = 0;
  }

  /**
   * Update the sequence
   * @param sequence - New sequence of values
   */
  setSequence(sequence: number[]): void {
    if (sequence.length === 0) {
      throw new Error('Sequence cannot be empty');
    }
    this.sequence = sequence;
    this.index = 0;
  }
}
