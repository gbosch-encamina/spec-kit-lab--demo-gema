import { DiceService } from '../../src/services/dice.service';
import { MockRandomGenerator } from '../../src/utils/crypto-random';
import { RollMode } from '../../src/models/types';

describe('DiceService - End-to-End', () => {
  let diceService: DiceService;
  let mockGenerator: MockRandomGenerator;

  beforeEach(() => {
    mockGenerator = new MockRandomGenerator([3, 4, 2]);
    diceService = new DiceService(mockGenerator);
  });

  describe('User Story 3 - Individual Roll Visibility', () => {
    it('should distinguish dice rolls from modifiers in result', () => {
      // Test expression: "2d6+1d4+3"
      // Mock will return: 2d6 = [3, 4], 1d4 = [2]
      const result = diceService.executeRoll('2d6+1d4+3');

      // Verify expression
      expect(result.expression).toBe('2d6+1d4+3');

      // Verify dice rolls are in 'rolls' array
      expect(result.rolls).toHaveLength(2);

      expect(result.rolls[0]).toEqual({
        diceType: '2d6',
        values: [3, 4],
        total: 7,
      });

      expect(result.rolls[1]).toEqual({
        diceType: '1d4',
        values: [2],
        total: 2,
      });

      // Verify numeric modifiers are in 'modifiers' array
      expect(result.modifiers).toHaveLength(1);
      expect(result.modifiers[0]).toEqual({
        operator: '+',
        value: 3,
      });

      // Verify final total: (3+4) + (2) + 3 = 12
      expect(result.total).toBe(12);
    });

    it('should provide detailed breakdown for complex expression', () => {
      // Test expression: "1d20+2d6"
      mockGenerator.setSequence([15, 4, 3]); // 1d20 = [15], 2d6 = [4, 3]

      const result = diceService.executeRoll('1d20+2d6');

      // Should have clear separation of each dice group
      expect(result.rolls).toHaveLength(2);

      // First roll: 1d20
      expect(result.rolls[0].diceType).toBe('1d20');
      expect(result.rolls[0].values).toEqual([15]);
      expect(result.rolls[0].total).toBe(15);

      // Second roll: 2d6
      expect(result.rolls[1].diceType).toBe('2d6');
      expect(result.rolls[1].values).toEqual([4, 3]);
      expect(result.rolls[1].total).toBe(7);

      // Total should sum all dice rolls
      expect(result.total).toBe(22); // 15 + 7
    });
  });
});

describe('DiceService - User Story 4', () => {
  let diceService: DiceService;
  let mockGenerator: MockRandomGenerator;

  beforeEach(() => {
    mockGenerator = new MockRandomGenerator([10, 15, 3, 4]);
    // First d20 roll: 10, Second d20 roll: 15, then other dice: 3, 4
    diceService = new DiceService(mockGenerator);
  });

  describe('advantage/disadvantage mechanics', () => {
    it('should apply advantage: roll "1d20" twice and take higher', () => {
      mockGenerator.setSequence([10, 15]); // First: 10, Second: 15

      const result = diceService.executeRoll('1d20', RollMode.ADVANTAGE);

      // Should have advantage details
      expect(result).toHaveProperty('advantageDetails');
      expect(result.advantageDetails).toBeDefined();
      expect(result.advantageDetails!.firstRoll).toBe(10);
      expect(result.advantageDetails!.secondRoll).toBe(15);
      expect(result.advantageDetails!.selected).toBe('higher');

      // Should select higher roll (15)
      expect(result.total).toBe(15);

      // Rolls array should contain the selected roll's dice
      expect(result.rolls).toHaveLength(1);
      expect(result.rolls[0].total).toBe(15);
    });

    it('should apply disadvantage: roll "1d20" twice and take lower', () => {
      mockGenerator.setSequence([18, 12]); // First: 18, Second: 12

      const result = diceService.executeRoll('1d20', RollMode.DISADVANTAGE);

      // Should have advantage details (even for disadvantage)
      expect(result).toHaveProperty('advantageDetails');
      expect(result.advantageDetails).toBeDefined();
      expect(result.advantageDetails!.firstRoll).toBe(18);
      expect(result.advantageDetails!.secondRoll).toBe(12);
      expect(result.advantageDetails!.selected).toBe('lower');

      // Should select lower roll (12)
      expect(result.total).toBe(12);

      // Rolls array should contain the selected roll's dice
      expect(result.rolls).toHaveLength(1);
      expect(result.rolls[0].total).toBe(12);
    });

    it('should apply modifier only once with advantage "1d20+5"', () => {
      mockGenerator.setSequence([10, 18]);
      // Mock: first roll = 10, second roll = 18
      // With advantage: select 18, then add +5 = 23

      const result = diceService.executeRoll('1d20+5', RollMode.ADVANTAGE);

      expect(result.advantageDetails).toBeDefined();
      expect(result.advantageDetails!.firstRoll).toBe(10);
      expect(result.advantageDetails!.secondRoll).toBe(18);

      // Final total should be 18 + 5 = 23 (modifier applied once to selected roll)
      expect(result.total).toBe(23);

      // Modifiers should be recorded
      expect(result.modifiers).toHaveLength(1);
      expect(result.modifiers[0]).toEqual({ operator: '+', value: 5 });
    });

    it('should populate advantageDetails with both roll totals', () => {
      mockGenerator.setSequence([10, 15]);

      const result = diceService.executeRoll('1d20', RollMode.ADVANTAGE);

      expect(result.advantageDetails).toEqual({
        firstRoll: 10,
        secondRoll: 15,
        selected: 'higher',
        reason: 'Selected higher roll (15)',
      });
    });

    it('should handle equal rolls with advantage', () => {
      mockGenerator.setSequence([15, 15]); // Both equal

      const result = diceService.executeRoll('1d20', RollMode.ADVANTAGE);

      expect(result.advantageDetails).toBeDefined();
      expect(result.advantageDetails!.firstRoll).toBe(15);
      expect(result.advantageDetails!.secondRoll).toBe(15);
      expect(result.advantageDetails!.reason).toContain('Both rolls were equal');
      expect(result.total).toBe(15);
    });

    it('should work with normal mode (no advantage details)', () => {
      mockGenerator.setSequence([10]);

      const result = diceService.executeRoll('1d20', RollMode.NORMAL);

      // Should NOT have advantage details
      expect(result.advantageDetails).toBeUndefined();
      expect(result.total).toBe(10);
    });
  });
});
