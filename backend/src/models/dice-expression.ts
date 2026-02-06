import { ValidationError } from './errors';

/**
 * Represents a group of dice to roll (e.g., "2d6" = 2 dice with 6 sides)
 */
export interface DiceGroup {
  /** Number of dice to roll */
  count: number;

  /** Number of sides on each die */
  sides: number;
}

/**
 * Represents a modifier applied to the roll result (e.g., "+5" or "-2")
 */
export interface RollModifier {
  /** Operator: '+' for addition, '-' for subtraction */
  operator: '+' | '-';

  /** Value to add or subtract */
  value: number;
}

/**
 * Represents a parsed dice expression
 */
export class DiceExpression {
  /** Original expression string */
  readonly expression: string;

  /** Array of dice groups to roll */
  readonly diceGroups: DiceGroup[];

  /** Array of modifiers to apply */
  readonly modifiers: RollModifier[];

  constructor(expression: string, diceGroups: DiceGroup[], modifiers: RollModifier[]) {
    this.expression = expression;
    this.diceGroups = diceGroups;
    this.modifiers = modifiers;

    this.validate();
  }

  /**
   * Validate the dice expression
   * @throws {ValidationError} if validation fails
   */
  private validate(): void {
    if (this.diceGroups.length === 0) {
      throw new ValidationError('Expression must contain at least one dice group');
    }

    for (const group of this.diceGroups) {
      if (group.count <= 0) {
        throw new ValidationError('Dice count must be greater than 0');
      }
      if (group.sides <= 0) {
        throw new ValidationError('Dice sides must be greater than 0');
      }
      if (group.count > 1000) {
        throw new ValidationError('Cannot roll more than 1000 dice in a single group');
      }
    }

    // Calculate total dice count across all groups
    const totalDice = this.diceGroups.reduce((sum, group) => sum + group.count, 0);
    if (totalDice > 1000) {
      throw new ValidationError('Cannot roll more than 1000 dice in total');
    }
  }
}
