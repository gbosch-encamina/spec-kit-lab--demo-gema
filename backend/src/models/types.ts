/**
 * RollMode enum defines roll execution modes for advantage/disadvantage mechanics
 */
export enum RollMode {
  /**
   * Standard roll - single execution
   */
  NORMAL = 'normal',

  /**
   * D&D 5e Advantage - roll twice, take higher result
   */
  ADVANTAGE = 'advantage',

  /**
   * D&D 5e Disadvantage - roll twice, take lower result
   */
  DISADVANTAGE = 'disadvantage',
}
