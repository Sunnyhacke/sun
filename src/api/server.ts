import express from 'express';
import cors from 'cors';
import { config } from '../core/config';
import { logger } from '../core/logger';
import { router } from './routes';

export function createServer() {
  const app = express();

  // Middleware
  app.use(cors());
  app.use(express.json({ limit: '10mb' }));

  // Request logging
  app.use((req, _res, next) => {
    logger.info('API Request', { method: req.method, path: req.path });
    next();
  });

  // API routes
  app.use('/api/v1', router);

  // 404 handler
  app.use((_req, res) => {
    res.status(404).json({
      success: false,
      error: 'Endpoint not found',
      timestamp: new Date().toISOString(),
    });
  });

  // Error handler
  app.use((err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    logger.error('Unhandled error', { error: err.message, stack: err.stack });
    res.status(500).json({
      success: false,
      error: 'Internal server error',
      timestamp: new Date().toISOString(),
    });
  });

  return app;
}

export function startServer() {
  const app = createServer();
  const port = config.server.port;

  app.listen(port, () => {
    logger.info(`AI Influencer Agent API running on port ${port}`, {
      env: config.server.env,
      docs: `http://localhost:${port}/api/v1/health`,
    });
  });

  return app;
}
