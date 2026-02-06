/**
 * Represents the result of rolling a group of dice
 */
export interface DiceRollGroup {
  /** Dice type notation (e.g., "2d6") */
  diceType: string;

  /** Individual die values */
  values: number[];

  /** Sum of all die values in this group */
  total: number;
}

/**
 * Represents advantage/disadvantage roll details
 */
export interface AdvantageDetails {
  /** First roll total */
  firstRoll: number;

  /** Second roll total */
  secondRoll: number;

  /** Which roll was selected ("higher" or "lower") */
  selected: 'higher' | 'lower';

  /** Reason for selection */
  reason: string;
}

/**
 * Represents the complete result of a dice roll
 */
export interface RollResult {
  /** Original expression */
  expression: string;

  /** Final total after all rolls and modifiers */
  total: number;

  /** Detailed breakdown of each dice group rolled */
  rolls: DiceRollGroup[];

  /** Modifiers applied to the roll */
  modifiers: Array<{ operator: '+' | '-'; value: number }>;

  /** Advantage/disadvantage details (if applicable) */
  advantageDetails?: AdvantageDetails;
}
