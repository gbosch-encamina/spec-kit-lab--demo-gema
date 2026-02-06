import { RandomGenerator, CryptoRandomGenerator } from '../utils/crypto-random';
import { DiceGroup, RollModifier } from '../models/dice-expression';
import { DiceRollGroup, AdvantageDetails } from '../models/roll-result';
import { RollingError } from '../models/errors';
import { RollMode } from '../models/types';

/**
 * Service for executing dice rolls
 * Uses cryptographically secure random number generation
 */
export class DiceRollerService {
  private readonly randomGenerator: RandomGenerator;

  constructor(randomGenerator?: RandomGenerator) {
    this.randomGenerator = randomGenerator || new CryptoRandomGenerator();
  }

  /**
   * Roll a group of dice and return detailed results
   * @param diceGroup - Group of dice to roll
   * @returns Dice roll group with individual values and total
   */
  rollDiceGroup(diceGroup: DiceGroup): DiceRollGroup {
    const { count, sides } = diceGroup;

    if (count <= 0 || sides <= 0) {
      throw new RollingError('Invalid dice group: count and sides must be positive');
    }

    const values: number[] = [];

    for (let i = 0; i < count; i++) {
      const roll = this.randomGenerator.generateInt(1, sides);
      values.push(roll);
    }

    const total = values.reduce((sum, value) => sum + value, 0);
    const diceType = `${count}d${sides}`;

    return {
      diceType,
      values,
      total,
    };
  }

  /**
   * Apply modifiers to a base total
   * @param baseTotal - Starting total
   * @param modifiers - Array of modifiers to apply
   * @returns Final total after applying all modifiers
   */
  applyModifiers(baseTotal: number, modifiers: RollModifier[]): number {
    let total = baseTotal;

    for (const modifier of modifiers) {
      if (modifier.operator === '+') {
        total += modifier.value;
      } else if (modifier.operator === '-') {
        total -= modifier.value;
      }
    }

    return total;
  }

  /**
   * Roll dice with advantage/disadvantage/normal mode
   * @param diceGroups - Array of dice groups to roll
   * @param modifiers - Array of modifiers to apply
   * @param mode - Roll mode (normal, advantage, disadvantage)
   * @returns Object with final total, roll details, and advantage details if applicable
   */
  rollWithMode(
    diceGroups: DiceGroup[],
    modifiers: RollModifier[],
    mode: RollMode = RollMode.NORMAL
  ): {
    rolls: DiceRollGroup[];
    total: number;
    advantageDetails?: AdvantageDetails;
  } {
    if (mode === RollMode.NORMAL) {
      // Normal roll - roll once
      const rolls = diceGroups.map((group) => this.rollDiceGroup(group));
      const baseTotal = rolls.reduce((sum, roll) => sum + roll.total, 0);
      const total = this.applyModifiers(baseTotal, modifiers);
      return { rolls, total };
    }

    // Advantage or Disadvantage - roll twice
    const firstRolls = diceGroups.map((group) => this.rollDiceGroup(group));
    const secondRolls = diceGroups.map((group) => this.rollDiceGroup(group));

    const firstTotal = firstRolls.reduce((sum, roll) => sum + roll.total, 0);
    const secondTotal = secondRolls.reduce((sum, roll) => sum + roll.total, 0);

    let selectedRolls: DiceRollGroup[];
    let selectedBaseTotal: number;
    let advantageDetails: AdvantageDetails;

    if (mode === RollMode.ADVANTAGE) {
      if (firstTotal >= secondTotal) {
        selectedRolls = firstRolls;
        selectedBaseTotal = firstTotal;
      } else {
        selectedRolls = secondRolls;
        selectedBaseTotal = secondTotal;
      }

      advantageDetails = {
        firstRoll: firstTotal,
        secondRoll: secondTotal,
        selected: 'higher',
        reason:
          firstTotal === secondTotal
            ? 'Both rolls were equal'
            : `Selected higher roll (${Math.max(firstTotal, secondTotal)})`,
      };
    } else {
      // Disadvantage
      if (firstTotal <= secondTotal) {
        selectedRolls = firstRolls;
        selectedBaseTotal = firstTotal;
      } else {
        selectedRolls = secondRolls;
        selectedBaseTotal = secondTotal;
      }

      advantageDetails = {
        firstRoll: firstTotal,
        secondRoll: secondTotal,
        selected: 'lower',
        reason:
          firstTotal === secondTotal
            ? 'Both rolls were equal'
            : `Selected lower roll (${Math.min(firstTotal, secondTotal)})`,
      };
    }

    const total = this.applyModifiers(selectedBaseTotal, modifiers);

    return {
      rolls: selectedRolls,
      total,
      advantageDetails,
    };
  }
}
