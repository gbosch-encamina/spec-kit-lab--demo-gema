import { DiceParserService } from './dice-parser.service';
import { DiceRollerService } from './dice-roller.service';
import { RollResult } from '../models/roll-result';
import { RandomGenerator } from '../utils/crypto-random';
import { RollMode } from '../models/types';

/**
 * Orchestrator service that coordinates parsing and rolling of dice expressions
 */
export class DiceService {
  private readonly parser: DiceParserService;
  private readonly roller: DiceRollerService;

  constructor(randomGenerator?: RandomGenerator) {
    this.parser = new DiceParserService();
    this.roller = new DiceRollerService(randomGenerator);
  }

  /**
   * Execute a complete dice roll from expression to result
   * @param mode - Roll mode (normal, advantage, disadvantage)
   * @returns Complete roll result with breakdown
   */
  executeRoll(expression: string, mode: RollMode = RollMode.NORMAL): RollResult {
    // Parse expression
    const diceExpression = this.parser.parse(expression);

    // Roll with mode
    const rollResult = this.roller.rollWithMode(
      diceExpression.diceGroups,
      diceExpression.modifiers,
      mode
    );

    // Build result
    const result: RollResult = {
      expression: diceExpression.expression,
      total: rollResult.total,
      rolls: rollResult.rolls,
      modifiers: diceExpression.modifiers,
    };

    // Add advantage details if present
    if (rollResult.advantageDetails) {
      result.advantageDetails = rollResult.advantageDetails;
    }

    return result;
  }
}
