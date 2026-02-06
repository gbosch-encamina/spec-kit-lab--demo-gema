import { createApp } from './app';

const PORT = process.env.PORT || 3000;

/**
 * Start the server
 */
function startServer(): void {
  const app = createApp();

  app.listen(PORT, () => {
    console.log(`Dice Rolling Engine API server running on port ${PORT}`);
    console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  });
}

// Start server if this file is executed directly
if (require.main === module) {
  startServer();
}

export { startServer };
