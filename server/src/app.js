import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import routes from './routes/index.js';
import { UPLOAD_DIR, UPLOAD_URL_PATH } from './config/uploads.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

// Builds the Express app without starting a server, so tests can import it
const app = express();

// Security headers
app.use(helmet());

// Allow the React app to call the API and send cookies
app.use(
  cors({
    origin: process.env.CLIENT_URL,
    credentials: true,
  })
);

// Parse JSON and form bodies (capped to avoid huge payloads)
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Read cookies into req.cookies (used for the auth token)
app.use(cookieParser());

// Log requests in development only
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// API routes
app.use('/api', routes);

// Uploaded images (server/uploads/). Only files the upload endpoint saved
// live there, with random names and checked image types.
app.use(
  UPLOAD_URL_PATH,
  express.static(UPLOAD_DIR, {
    index: false,
    dotfiles: 'ignore',
    // The names never change content, so browsers may cache them for long
    immutable: true,
    maxAge: '30d',
    setHeaders: (res) => {
      // helmet's default (same-origin) would stop the React app on another
      // origin from showing these images
      res.set('Cross-Origin-Resource-Policy', 'cross-origin');
    },
  })
);

// Must come after all routes
app.use(notFound);
app.use(errorHandler);

export default app;
