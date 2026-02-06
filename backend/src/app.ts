import express, { Application } from 'express';
import { errorHandler } from './middleware/error-handler';
import { DiceController } from './controllers/dice.controller';
import { HealthController } from './controllers/health.controller';

/**
 * Create and configure Express application
 * @returns Configured Express app instance
 */
export function createApp(): Application {
  const app = express();

  // Body parsing middleware
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // CORS middleware - allow all origins for development
  app.use((_req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    next();
  });

  // Request logging middleware (simple console log)
  app.use((req, _res, next) => {
    console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
    next();
  });

  // Routes
  const diceController = new DiceController();
  const healthController = new HealthController();
  app.use('/api', diceController.router);
  app.use('/api', healthController.router);

  // Error handler must be last
  app.use(errorHandler);

  return app;
}
