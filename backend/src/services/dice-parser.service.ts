import { DiceExpression, DiceGroup, RollModifier } from '../models/dice-expression';
import { ValidationError, ParsingError } from '../models/errors';

/**
 * Service for parsing dice notation expressions
 * Supports: simple rolls (2d6), modifiers (1d20+5), complex expressions (2d6+1d4+3)
 */
export class DiceParserService {
  // Regex patterns for dice expression parsing
  private static readonly DICE_GROUP_PATTERN = /(\d+)d(\d+)/gi;
  private static readonly MODIFIER_PATTERN = /([+\-])(\d+)/g;

  /**
   * Parse a dice expression string into a DiceExpression object
   * @param expression - Dice notation string (e.g., "2d6", "1d20+5", "3d8-2")
   * @returns Parsed DiceExpression object
   * @throws {ValidationError} if expression format is invalid
   * @throws {ParsingError} if parsing fails
   */
  parse(expression: string): DiceExpression {
    // Normalize: trim whitespace and convert to lowercase
    const normalized = expression.trim().toLowerCase().replace(/\s+/g, '');

    // Validate non-empty
    if (normalized.length === 0) {
      throw new ValidationError('Expression cannot be empty');
    }

    // Validate basic format
    if (!this.validateFormat(normalized)) {
      throw new ValidationError('Invalid dice expression format');
    }

    // Extract components
    const diceGroups = this.extractDiceGroups(normalized);
    const modifiers = this.extractModifiers(normalized);

    // Validate dice groups
    this.validateDiceGroups(diceGroups);

    // Create and return DiceExpression (validation happens in constructor)
    return new DiceExpression(normalized, diceGroups, modifiers);
  }

  /**
   * Validate expression format using regex
   * @param expression - Normalized expression
   * @returns true if format is valid
   */
  private validateFormat(expression: string): boolean {
    // Must start with dice notation (XdY)
    if (!/^\d+d\d+/.test(expression)) {
      return false;
    }

    // Must not have invalid characters
    if (!/^[\dd+\-]+$/.test(expression)) {
      return false;
    }

    // Must not have consecutive operators
    if (/[+\-]{2,}/.test(expression)) {
      return false;
    }

    // Must not end with operator
    if (/[+\-]$/.test(expression)) {
      return false;
    }

    return true;
  }

  /**
   * Extract dice groups from expression
   * @param expression - Normalized expression
   * @returns Array of dice groups
   */
  private extractDiceGroups(expression: string): DiceGroup[] {
    const groups: DiceGroup[] = [];
    const regex = new RegExp(DiceParserService.DICE_GROUP_PATTERN);
    let match: RegExpExecArray | null;

    while ((match = regex.exec(expression)) !== null) {
      const count = parseInt(match[1], 10);
      const sides = parseInt(match[2], 10);
      groups.push({ count, sides });
    }

    if (groups.length === 0) {
      throw new ParsingError('No dice groups found in expression');
    }

    return groups;
  }

  /**
   * Extract modifiers from expression
   * @param expression - Normalized expression
   * @returns Array of modifiers
   */
  private extractModifiers(expression: string): RollModifier[] {
    const modifiers: RollModifier[] = [];
    const regex = new RegExp(DiceParserService.MODIFIER_PATTERN);
    let match: RegExpExecArray | null;

    while ((match = regex.exec(expression)) !== null) {
      const operator = match[1] as '+' | '-';
      const value = parseInt(match[2], 10);

      // Only add if it's not part of a dice group (e.g., "2d6+3" not "2d6+1d4")
      const fullMatch = match[0];
      const nextChar = expression[match.index + fullMatch.length];
      if (nextChar !== 'd') {
        modifiers.push({ operator, value });
      }
    }

    return modifiers;
  }

  /**
   * Validate dice groups meet requirements
   * @param groups - Array of dice groups to validate
   * @throws {ValidationError} if validation fails
   */
  private validateDiceGroups(groups: DiceGroup[]): void {
    for (const group of groups) {
      if (group.count === 0) {
        throw new ValidationError('Dice count must be greater than 0');
      }
      if (group.sides === 0) {
        throw new ValidationError('Dice sides must be greater than 0');
      }
      if (group.count > 1000) {
        throw new ValidationError('Cannot roll more than 1000 dice');
      }
    }

    // Check total dice count
    const totalDice = groups.reduce((sum, group) => sum + group.count, 0);
    if (totalDice > 1000) {
      throw new ValidationError('Cannot roll more than 1000 dice in total');
    }
  }
}
