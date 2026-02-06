import { Request, Response, Router } from 'express';
import { z } from 'zod';
import { DiceService } from '../services/dice.service';
import { validateRequest } from '../middleware/validator';
import { RollMode } from '../models/types';

/**
 * Request body schema for POST /api/rolls
 */
const rollRequestSchema = z.object({
  expression: z.string().min(1, 'Expression cannot be empty'),
  mode: z.enum(['normal', 'advantage', 'disadvantage']).optional().default('normal'),
});

/**
 * Controller for dice rolling endpoints
 */
export class DiceController {
  private readonly diceService: DiceService;
  public readonly router: Router;

  constructor() {
    this.diceService = new DiceService();
    this.router = Router();
    this.setupRoutes();
  }

  /**
   * Setup controller routes
   */
  private setupRoutes(): void {
    this.router.post('/rolls', validateRequest(rollRequestSchema), this.postRoll.bind(this));
  }

  /**
   * POST /api/rolls - Execute a dice roll
   * @param req - Express request
   * @param res - Express response
   */
  private postRoll(req: Request, res: Response): void {
    try {
      const { expression, mode } = req.body;

      // Convert string mode to RollMode enum
      const rollMode = mode ? (mode as RollMode) : RollMode.NORMAL;

      // Execute roll with mode
      const result = this.diceService.executeRoll(expression, rollMode);

      res.status(201).json(result);
    } catch (error) {
      // Re-throw to be handled by error middleware
      throw error;
    }
  }
}
