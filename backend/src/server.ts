import express from 'express';
import http from 'http';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { Server as SocketIOServer } from 'socket.io';
import swaggerUi from 'swagger-ui-express';
import swaggerJsdoc from 'swagger-jsdoc';
import { CONFIG } from './config';
import { logger } from './utils/logger';
import { errorHandler } from './middleware/error.middleware';
import { apiLimiter } from './middleware/rateLimiter';
import { initSocketServer } from './sockets/socketHandler';
import apiRouter from './routes';

const app = express();
const server = http.createServer(app);

// Initialize Socket.IO with CORS
const io = new SocketIOServer(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true,
  },
});

initSocketServer(io);

// Security and middleware
app.use(helmet({ crossOriginResourcePolicy: false }));
app.use(
  cors({
    origin: true,
    credentials: true,
  })
);
app.use(express.json({ limit: '25mb' }));
app.use(express.urlencoded({ extended: true, limit: '25mb' }));
app.use(morgan(CONFIG.NODE_ENV === 'development' ? 'dev' : 'combined'));

// Rate limiting on API routes
app.use('/api', apiLimiter);

// Swagger Documentation Definition
const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'KumbhSetu REST API',
      version: '1.0.0',
      description:
        'Smart Kumbh Mela Digital Identity, Family Safety & Assistance Platform API Documentation (Nashik-Trimbakeshwar Target)',
    },
    servers: [
      {
        url: `http://localhost:${CONFIG.PORT}`,
        description: 'Local Development Server',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/routes/*.ts'],
};

const swaggerDocs = swaggerJsdoc(swaggerOptions);
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerDocs));

// Mount main API router
app.use('/api', apiRouter);

// Central error handler
app.use(errorHandler);

// Start server
if (process.env.NODE_ENV !== 'test') {
  server.listen(CONFIG.PORT, () => {
    logger.info(`========================================================`);
    logger.info(`🕉️  KumbhSetu Backend Server running on port ${CONFIG.PORT}`);
    logger.info(`🌐  API Endpoint: http://localhost:${CONFIG.PORT}/api`);
    logger.info(`📚  Swagger Docs: http://localhost:${CONFIG.PORT}/api/docs`);
    logger.info(`📱  SMS Provider: ${CONFIG.SMS_PROVIDER} (Dev Mode: ${!CONFIG.MSG91_AUTH_KEY})`);
    logger.info(`========================================================`);
  });
}

export { app, server, io };
