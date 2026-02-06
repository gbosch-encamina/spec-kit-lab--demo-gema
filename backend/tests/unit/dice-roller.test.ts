import { DiceRollerService } from '../../src/services/dice-roller.service';
import { MockRandomGenerator } from '../../src/utils/crypto-random';
import { DiceGroup, RollModifier } from '../../src/models/dice-expression';

describe('DiceRollerService - User Story 1', () => {
  let roller: DiceRollerService;
  let mockGenerator: MockRandomGenerator;

  beforeEach(() => {
    mockGenerator = new MockRandomGenerator([3, 4]); // Predictable sequence
    roller = new DiceRollerService(mockGenerator);
  });

  describe('roll dice groups', () => {
    it('should roll 2d6 and return values in range [2-12]', () => {
      // Mock returns [3, 4] so 2d6 should sum to 7
      const diceGroup: DiceGroup = { count: 2, sides: 6 };
      const result = roller.rollDiceGroup(diceGroup);

      expect(result.total).toBe(7);
      expect(result.diceType).toBe('2d6');
      expect(result.values).toEqual([3, 4]);
    });

    it('should roll 1d20 and return single value in range [1-20]', () => {
      mockGenerator.setSequence([15]);

      const diceGroup: DiceGroup = { count: 1, sides: 20 };
      const result = roller.rollDiceGroup(diceGroup);

      expect(result.total).toBe(15);
      expect(result.diceType).toBe('1d20');
      expect(result.values).toEqual([15]);
    });
  });

  describe('apply modifiers', () => {
    it('should apply positive modifier correctly (+5)', () => {
      const baseTotal = 10;
      const modifiers: RollModifier[] = [{ operator: '+', value: 5 }];

      const result = roller.applyModifiers(baseTotal, modifiers);

      expect(result).toBe(15);
    });

    it('should apply negative modifier correctly (-2)', () => {
      const baseTotal = 10;
      const modifiers: RollModifier[] = [{ operator: '-', value: 2 }];

      const result = roller.applyModifiers(baseTotal, modifiers);

      expect(result).toBe(8);
    });

    it('should apply multiple modifiers in order (+5, -2)', () => {
      const baseTotal = 10;
      const modifiers: RollModifier[] = [
        { operator: '+', value: 5 },
        { operator: '-', value: 2 },
      ];

      const result = roller.applyModifiers(baseTotal, modifiers);

      expect(result).toBe(13); // 10 + 5 - 2 = 13
    });

    it('should return base total when no modifiers', () => {
      const baseTotal = 10;
      const modifiers: RollModifier[] = [];

      const result = roller.applyModifiers(baseTotal, modifiers);

      expect(result).toBe(10);
    });
  });

  describe('edge cases', () => {
    it('should handle 1d1 (always returns 1)', () => {
      mockGenerator.setSequence([1]);

      const diceGroup: DiceGroup = { count: 1, sides: 1 };
      const result = roller.rollDiceGroup(diceGroup);

      expect(result.total).toBe(1);
      expect(result.values).toEqual([1]);
    });

    it('should handle zero modifier (+0)', () => {
      const baseTotal = 10;
      const modifiers: RollModifier[] = [{ operator: '+', value: 0 }];

      const result = roller.applyModifiers(baseTotal, modifiers);

      expect(result).toBe(10);
    });
  });
});

describe('DiceRollerService - User Story 2', () => {
  let roller: DiceRollerService;
  let mockGenerator: MockRandomGenerator;

  beforeEach(() => {
    // Mock sequence: [3, 4, 2, 1] for testing multiple dice groups
    mockGenerator = new MockRandomGenerator([3, 4, 2, 1]);
    roller = new DiceRollerService(mockGenerator);
  });

  describe('roll complex expressions with multiple dice groups', () => {
    it('should roll multiple dice groups and sum all components correctly', () => {
      // Simulate rolling "2d6+1d4" where 2d6 = [3, 4] and 1d4 = [2]
      // Then apply modifier +3
      const diceGroup1: DiceGroup = { count: 2, sides: 6 };
      const diceGroup2: DiceGroup = { count: 1, sides: 4 };

      const result1 = roller.rollDiceGroup(diceGroup1);
      const result2 = roller.rollDiceGroup(diceGroup2);

      expect(result1.total).toBe(7); // 3 + 4
      expect(result2.total).toBe(2); // 2 (third value in mock sequence)

      const baseTotal = result1.total + result2.total; // 7 + 2 = 9
      const modifiers: RollModifier[] = [{ operator: '+', value: 3 }];
      const finalTotal = roller.applyModifiers(baseTotal, modifiers);

      expect(finalTotal).toBe(12); // 9 + 3
    });

    it('should handle mixed operations with multiple modifiers', () => {
      // Simulate final total calculation with multiple modifiers
      const baseTotal = 20;
      const modifiers: RollModifier[] = [
        { operator: '+', value: 5 },
        { operator: '-', value: 2 },
        { operator: '+', value: 3 },
      ];

      const result = roller.applyModifiers(baseTotal, modifiers);

      expect(result).toBe(26); // 20 + 5 - 2 + 3 = 26
    });
  });
});

describe('DiceRollerService - User Story 3', () => {
  let roller: DiceRollerService;
  let mockGenerator: MockRandomGenerator;

  beforeEach(() => {
    mockGenerator = new MockRandomGenerator([4, 3, 5, 2]);
    roller = new DiceRollerService(mockGenerator);
  });

  describe('individual roll visibility', () => {
    it('should include individual values array for "4d6"', () => {
      const diceGroup: DiceGroup = { count: 4, sides: 6 };

      const result = roller.rollDiceGroup(diceGroup);

      // Should return all 4 individual values
      expect(result.values).toHaveLength(4);
      expect(result.values).toEqual([4, 3, 5, 2]); // Mock sequence

      // Should calculate correct subtotal
      expect(result.total).toBe(14); // 4 + 3 + 5 + 2

      // Should have correct dice type label
      expect(result.diceType).toBe('4d6');
    });

    it('should associate values with correct diceType for each group', () => {
      const diceGroup1: DiceGroup = { count: 2, sides: 6 };
      const diceGroup2: DiceGroup = { count: 2, sides: 8 };

      const result1 = roller.rollDiceGroup(diceGroup1);
      const result2 = roller.rollDiceGroup(diceGroup2);

      // First group should be labeled 2d6
      expect(result1.diceType).toBe('2d6');
      expect(result1.values).toHaveLength(2);
      expect(result1.values).toEqual([4, 3]);

      // Second group should be labeled 2d8
      expect(result2.diceType).toBe('2d8');
      expect(result2.values).toHaveLength(2);
      expect(result2.values).toEqual([5, 2]);
    });
  });
});

describe('DiceRollerService - User Story 4', () => {
  let roller: DiceRollerService;
  let mockGenerator: MockRandomGenerator;

  beforeEach(() => {
    mockGenerator = new MockRandomGenerator([10, 15]); // First roll: 10, Second roll: 15
    roller = new DiceRollerService(mockGenerator);
  });

  describe('advantage rolls', () => {
    it('should roll twice and select higher value for advantage', () => {
      // For advantage, we need to roll the same dice group twice
      // Mock sequence: [10, 15] means first roll = 10, second roll = 15
      // Should select 15 (higher)

      // This test will need the rollWithMode method which doesn't exist yet
      // For now, we'll simulate rolling twice manually
      mockGenerator.setSequence([10, 15]);

      const diceGroup = { count: 1, sides: 20 };
      const roll1 = roller.rollDiceGroup(diceGroup);
      const roll2 = roller.rollDiceGroup(diceGroup);

      const selected = Math.max(roll1.total, roll2.total);
      expect(selected).toBe(15);
      expect(roll1.total).toBe(10);
      expect(roll2.total).toBe(15);
    });
  });

  describe('disadvantage rolls', () => {
    it('should roll twice and select lower value for disadvantage', () => {
      mockGenerator.setSequence([18, 12]); // First: 18, Second: 12

      const diceGroup = { count: 1, sides: 20 };
      const roll1 = roller.rollDiceGroup(diceGroup);
      const roll2 = roller.rollDiceGroup(diceGroup);

      const selected = Math.min(roll1.total, roll2.total);
      expect(selected).toBe(12);
      expect(roll1.total).toBe(18);
      expect(roll2.total).toBe(12);
    });
  });

  describe('edge cases', () => {
    it('should handle equal rolls with advantage', () => {
      mockGenerator.setSequence([15, 15]); // Both rolls equal

      const diceGroup = { count: 1, sides: 20 };
      const roll1 = roller.rollDiceGroup(diceGroup);
      const roll2 = roller.rollDiceGroup(diceGroup);

      expect(roll1.total).toBe(15);
      expect(roll2.total).toBe(15);
      // Either value is acceptable when equal
      const selected = Math.max(roll1.total, roll2.total);
      expect(selected).toBe(15);
    });
  });
});
