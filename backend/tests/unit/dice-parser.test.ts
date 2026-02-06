import { DiceParserService } from '../../src/services/dice-parser.service';
import { ValidationError } from '../../src/models/errors';

describe('DiceParserService - User Story 1', () => {
  let parser: DiceParserService;

  beforeEach(() => {
    parser = new DiceParserService();
  });

  describe('parse simple dice expressions', () => {
    it('should parse "2d6" into DiceExpression with correct diceGroups', () => {
      const result = parser.parse('2d6');

      expect(result.expression).toBe('2d6');
      expect(result.diceGroups).toHaveLength(1);
      expect(result.diceGroups[0].count).toBe(2);
      expect(result.diceGroups[0].sides).toBe(6);
      expect(result.modifiers).toHaveLength(0);
    });

    it('should parse "1d20+5" with positive modifier', () => {
      const result = parser.parse('1d20+5');

      expect(result.expression).toBe('1d20+5');
      expect(result.diceGroups).toHaveLength(1);
      expect(result.diceGroups[0].count).toBe(1);
      expect(result.diceGroups[0].sides).toBe(20);
      expect(result.modifiers).toHaveLength(1);
      expect(result.modifiers[0].value).toBe(5);
      expect(result.modifiers[0].operator).toBe('+');
    });

    it('should parse "3d8-2" with negative modifier', () => {
      const result = parser.parse('3d8-2');

      expect(result.expression).toBe('3d8-2');
      expect(result.diceGroups).toHaveLength(1);
      expect(result.diceGroups[0].count).toBe(3);
      expect(result.diceGroups[0].sides).toBe(8);
      expect(result.modifiers).toHaveLength(1);
      expect(result.modifiers[0].value).toBe(2);
      expect(result.modifiers[0].operator).toBe('-');
    });

    it('should reject invalid expression "2d" with ValidationError', () => {
      expect(() => parser.parse('2d')).toThrow(ValidationError);
      expect(() => parser.parse('2d')).toThrow('Invalid dice expression format');
    });

    it('should parse "1d1" boundary case', () => {
      const result = parser.parse('1d1');

      expect(result.expression).toBe('1d1');
      expect(result.diceGroups).toHaveLength(1);
      expect(result.diceGroups[0].count).toBe(1);
      expect(result.diceGroups[0].sides).toBe(1);
      expect(result.modifiers).toHaveLength(0);
    });
  });

  describe('validation rules', () => {
    it('should reject empty expression', () => {
      expect(() => parser.parse('')).toThrow(ValidationError);
    });

    it('should reject expression with 0 dice count', () => {
      expect(() => parser.parse('0d6')).toThrow(ValidationError);
    });

    it('should reject expression with 0 sides', () => {
      expect(() => parser.parse('2d0')).toThrow(ValidationError);
    });

    it('should reject expression exceeding 1000 dice', () => {
      expect(() => parser.parse('1001d6')).toThrow(ValidationError);
      expect(() => parser.parse('1001d6')).toThrow('Cannot roll more than 1000 dice');
    });

    it('should allow exactly 1000 dice', () => {
      const result = parser.parse('1000d6');
      expect(result.diceGroups[0].count).toBe(1000);
    });
  });
});

describe('DiceParserService - User Story 2', () => {
  let parser: DiceParserService;

  beforeEach(() => {
    parser = new DiceParserService();
  });

  describe('parse complex dice expressions', () => {
    it('should parse "2d6+1d4+3" into multiple diceGroups and modifiers', () => {
      const result = parser.parse('2d6+1d4+3');

      expect(result.expression).toBe('2d6+1d4+3');

      // Should have 2 dice groups
      expect(result.diceGroups).toHaveLength(2);
      expect(result.diceGroups[0]).toEqual({ count: 2, sides: 6 });
      expect(result.diceGroups[1]).toEqual({ count: 1, sides: 4 });

      // Should have 1 numeric modifier
      expect(result.modifiers).toHaveLength(1);
      expect(result.modifiers[0]).toEqual({ operator: '+', value: 3 });
    });

    it('should parse "1d20+2d6-1d4+5" with mixed operations', () => {
      const result = parser.parse('1d20+2d6-1d4+5');

      expect(result.expression).toBe('1d20+2d6-1d4+5');

      // Should have 3 dice groups
      expect(result.diceGroups).toHaveLength(3);
      expect(result.diceGroups[0]).toEqual({ count: 1, sides: 20 });
      expect(result.diceGroups[1]).toEqual({ count: 2, sides: 6 });
      expect(result.diceGroups[2]).toEqual({ count: 1, sides: 4 });

      // Should have 1 numeric modifier (the +5 at the end)
      expect(result.modifiers).toHaveLength(1);
      expect(result.modifiers[0]).toEqual({ operator: '+', value: 5 });
    });

    it('should parse "3d6+5-2" with multiple modifiers', () => {
      const result = parser.parse('3d6+5-2');

      expect(result.expression).toBe('3d6+5-2');

      // Should have 1 dice group
      expect(result.diceGroups).toHaveLength(1);
      expect(result.diceGroups[0]).toEqual({ count: 3, sides: 6 });

      // Should have 2 numeric modifiers
      expect(result.modifiers).toHaveLength(2);
      expect(result.modifiers[0]).toEqual({ operator: '+', value: 5 });
      expect(result.modifiers[1]).toEqual({ operator: '-', value: 2 });
    });

    it('should handle whitespace-insensitive parsing "2d6 + 1d4 + 3"', () => {
      const result = parser.parse('2d6 + 1d4 + 3');

      // Normalized expression should have no spaces
      expect(result.expression).toBe('2d6+1d4+3');

      // Should parse correctly despite whitespace
      expect(result.diceGroups).toHaveLength(2);
      expect(result.diceGroups[0]).toEqual({ count: 2, sides: 6 });
      expect(result.diceGroups[1]).toEqual({ count: 1, sides: 4 });
      expect(result.modifiers).toHaveLength(1);
      expect(result.modifiers[0]).toEqual({ operator: '+', value: 3 });
    });
  });

  describe('complex expression validation', () => {
    it('should validate total dice count across multiple groups', () => {
      // 500d6 + 501d8 = 1001 total dice (should fail)
      expect(() => parser.parse('500d6+501d8')).toThrow(ValidationError);
      expect(() => parser.parse('500d6+501d8')).toThrow('Cannot roll more than 1000 dice in total');
    });

    it('should allow exactly 1000 dice across multiple groups', () => {
      // 500d6 + 500d8 = 1000 total dice (should pass)
      const result = parser.parse('500d6+500d8');
      expect(result.diceGroups).toHaveLength(2);
      expect(result.diceGroups[0].count).toBe(500);
      expect(result.diceGroups[1].count).toBe(500);
    });
  });
});

describe('DiceParserService - Edge Cases', () => {
  let parser: DiceParserService;

  beforeEach(() => {
    parser = new DiceParserService();
  });

  describe('zero dice validation', () => {
    it('should reject "0d6" with ValidationError (zero dice count)', () => {
      expect(() => parser.parse('0d6')).toThrow(ValidationError);
      expect(() => parser.parse('0d6')).toThrow('Dice count must be greater than 0');
    });

    it('should reject "2d0" with ValidationError (zero dice sides)', () => {
      expect(() => parser.parse('2d0')).toThrow(ValidationError);
      expect(() => parser.parse('2d0')).toThrow('Dice sides must be greater than 0');
    });

    it('should reject "0d0" with ValidationError (both zero)', () => {
      expect(() => parser.parse('0d0')).toThrow(ValidationError);
      expect(() => parser.parse('0d0')).toThrow('Dice count must be greater than 0');
    });
  });

  describe('overflow protection', () => {
    it('should reject "10000d6" (exceeds maximum dice count)', () => {
      expect(() => parser.parse('10000d6')).toThrow(ValidationError);
      expect(() => parser.parse('10000d6')).toThrow('Cannot roll more than 1000 dice');
    });

    it('should reject "2000d20" (exceeds maximum dice count)', () => {
      expect(() => parser.parse('2000d20')).toThrow(ValidationError);
      expect(() => parser.parse('2000d20')).toThrow('Cannot roll more than 1000 dice');
    });

    it('should reject "999d6+2d8" (total exceeds limit)', () => {
      // 999 + 2 = 1001 total dice
      expect(() => parser.parse('999d6+2d8')).toThrow(ValidationError);
      expect(() => parser.parse('999d6+2d8')).toThrow('Cannot roll more than 1000 dice in total');
    });
  });

  describe('boundary cases', () => {
    it('should accept "1d1" (minimum valid roll)', () => {
      const result = parser.parse('1d1');
      expect(result.diceGroups).toHaveLength(1);
      expect(result.diceGroups[0].count).toBe(1);
      expect(result.diceGroups[0].sides).toBe(1);
    });

    it('should accept "1000d6" (maximum dice count)', () => {
      const result = parser.parse('1000d6');
      expect(result.diceGroups).toHaveLength(1);
      expect(result.diceGroups[0].count).toBe(1000);
      expect(result.diceGroups[0].sides).toBe(6);
    });

    it('should accept "1d1000000" (large dice sides)', () => {
      const result = parser.parse('1d1000000');
      expect(result.diceGroups).toHaveLength(1);
      expect(result.diceGroups[0].count).toBe(1);
      expect(result.diceGroups[0].sides).toBe(1000000);
    });
  });

  describe('invalid format cases', () => {
    it('should reject empty expression', () => {
      expect(() => parser.parse('')).toThrow(ValidationError);
      expect(() => parser.parse('')).toThrow('Expression cannot be empty');
    });

    it('should reject expression with only whitespace', () => {
      expect(() => parser.parse('   ')).toThrow(ValidationError);
      expect(() => parser.parse('   ')).toThrow('Expression cannot be empty');
    });

    it('should reject expressions starting with operator', () => {
      expect(() => parser.parse('+2d6')).toThrow(ValidationError);
      expect(() => parser.parse('+2d6')).toThrow('Invalid dice expression format');
    });

    it('should reject expressions with consecutive operators', () => {
      expect(() => parser.parse('2d6++3')).toThrow(ValidationError);
      expect(() => parser.parse('2d6++3')).toThrow('Invalid dice expression format');
    });

    it('should reject expressions ending with operator', () => {
      expect(() => parser.parse('2d6+')).toThrow(ValidationError);
      expect(() => parser.parse('2d6+')).toThrow('Invalid dice expression format');
    });

    it('should reject expressions with invalid characters', () => {
      expect(() => parser.parse('2d6*3')).toThrow(ValidationError);
      expect(() => parser.parse('2d6*3')).toThrow('Invalid dice expression format');
    });
  });
});
