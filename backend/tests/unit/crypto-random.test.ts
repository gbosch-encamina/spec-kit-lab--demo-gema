import {
  CryptoRandomGenerator,
  MockRandomGenerator,
  RandomGenerator,
} from '../../src/utils/crypto-random';

describe('CryptoRandomGenerator', () => {
  let generator: RandomGenerator;

  beforeEach(() => {
    generator = new CryptoRandomGenerator();
  });

  describe('generateInt', () => {
    it('should generate values within specified range [1, 6]', () => {
      const min = 1;
      const max = 6;
      const iterations = 1000;

      for (let i = 0; i < iterations; i++) {
        const value = generator.generateInt(min, max);
        expect(value).toBeGreaterThanOrEqual(min);
        expect(value).toBeLessThanOrEqual(max);
      }
    });

    it('should generate values within range [1, 20]', () => {
      const min = 1;
      const max = 20;
      const iterations = 1000;

      for (let i = 0; i < iterations; i++) {
        const value = generator.generateInt(min, max);
        expect(value).toBeGreaterThanOrEqual(min);
        expect(value).toBeLessThanOrEqual(max);
      }
    });

    it('should handle single value range [5, 5]', () => {
      const value = generator.generateInt(5, 5);
      expect(value).toBe(5);
    });

    it('should throw error if min > max', () => {
      expect(() => generator.generateInt(10, 5)).toThrow('min must be less than or equal to max');
    });

    it('should generate different values over time (not deterministic)', () => {
      const values = new Set<number>();
      const iterations = 100;
      const min = 1;
      const max = 20;

      for (let i = 0; i < iterations; i++) {
        values.add(generator.generateInt(min, max));
      }

      // With 100 iterations on d20, we should see at least 10 different values
      // This is a probabilistic test, but should pass consistently
      expect(values.size).toBeGreaterThanOrEqual(10);
    });
  });
});

describe('MockRandomGenerator', () => {
  describe('constructor', () => {
    it('should create generator with valid sequence', () => {
      const generator = new MockRandomGenerator([1, 2, 3]);
      expect(generator.generateInt(1, 6)).toBe(1);
    });

    it('should throw error with empty sequence', () => {
      expect(() => new MockRandomGenerator([])).toThrow('Sequence cannot be empty');
    });
  });

  describe('generateInt', () => {
    it('should return values from sequence in order', () => {
      const generator = new MockRandomGenerator([3, 5, 1, 6]);

      expect(generator.generateInt(1, 6)).toBe(3);
      expect(generator.generateInt(1, 6)).toBe(5);
      expect(generator.generateInt(1, 6)).toBe(1);
      expect(generator.generateInt(1, 6)).toBe(6);
    });

    it('should wrap around to start after sequence exhausted', () => {
      const generator = new MockRandomGenerator([4, 2]);

      expect(generator.generateInt(1, 6)).toBe(4);
      expect(generator.generateInt(1, 6)).toBe(2);
      expect(generator.generateInt(1, 6)).toBe(4); // wraps around
      expect(generator.generateInt(1, 6)).toBe(2);
    });

    it('should ignore min/max parameters', () => {
      const generator = new MockRandomGenerator([10, 20, 30]);

      expect(generator.generateInt(1, 6)).toBe(10);
      expect(generator.generateInt(1, 20)).toBe(20);
      expect(generator.generateInt(5, 10)).toBe(30);
    });
  });

  describe('reset', () => {
    it('should reset sequence to start', () => {
      const generator = new MockRandomGenerator([7, 8, 9]);

      expect(generator.generateInt(1, 6)).toBe(7);
      expect(generator.generateInt(1, 6)).toBe(8);

      generator.reset();

      expect(generator.generateInt(1, 6)).toBe(7);
      expect(generator.generateInt(1, 6)).toBe(8);
    });
  });

  describe('setSequence', () => {
    it('should update sequence and reset index', () => {
      const generator = new MockRandomGenerator([1, 2, 3]);

      expect(generator.generateInt(1, 6)).toBe(1);

      generator.setSequence([10, 20]);

      expect(generator.generateInt(1, 6)).toBe(10);
      expect(generator.generateInt(1, 6)).toBe(20);
    });

    it('should throw error with empty sequence', () => {
      const generator = new MockRandomGenerator([1, 2, 3]);

      expect(() => generator.setSequence([])).toThrow('Sequence cannot be empty');
    });
  });
});
