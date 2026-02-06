import { Request, Response, Router } from 'express';

/**
 * Controller for health check endpoint
 */
export class HealthController {
  public readonly router: Router;

  constructor() {
    this.router = Router();
    this.setupRoutes();
  }

  /**
   * Setup controller routes
   */
  private setupRoutes(): void {
    this.router.get('/health', this.getHealth.bind(this));
  }

  /**
   * GET /api/health - Health check endpoint
   * @param _req - Express request (unused)
   * @param res - Express response
   */
  private getHealth(_req: Request, res: Response): void {
    res.status(200).json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      version: '1.0.0',
    });
  }
}
