const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const helmet = require('helmet');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const rateLimit = require('express-rate-limit');
const expressWinston = require('express-winston');
const logger = require('./logger');
require('dotenv').config();

const app = express();

// Trust proxy - required when running behind a reverse proxy (like Railway)
app.set('trust proxy', 1);

// Initialize Redis client for caching (optional - improves listing performance)
let redisClient = null;
const USE_REDIS = (process.env.USE_REDIS === 'true');
if (USE_REDIS) {
  try {
    const { createClient } = require('redis');
    redisClient = createClient({ url: process.env.REDIS_URL || 'redis://localhost:6379' });
    redisClient.connect().then(() => console.log('✅ Connected to Redis')).catch(e => console.warn('Redis connect warning', e.message));
  } catch (e) {
    console.warn('Redis not available:', e && e.message ? e.message : e);
  }
}

// Import routes
const authRoutes = require('./routes/auth');
const productRoutes = require('./routes/products');
const cartRoutes = require('./routes/cart');
const favoriteRoutes = require('./routes/favorites');

// Security middleware
app.use(helmet());
app.use(compression());

// CORS - restrict to configured origin. Allow configurable list via CORS_ORIGIN (comma-separated)
// CORS - configurable via CORS_ORIGIN environment variable.
// If CORS_ORIGIN="*" then allow all origins. Otherwise set a comma-separated list of allowed origins.
// You can also provide a single FRONTEND_URL or VERCEL_URL env var to explicitly allow a deployed frontend.
let corsEnv = (process.env.CORS_ORIGIN || '*').trim();
// If a specific frontend URL is provided (e.g. Vercel deployment), append it to allowed origins.
const extraFrontend = (process.env.FRONTEND_URL || process.env.VERCEL_URL || '').trim();
if (extraFrontend) {
  if (corsEnv === '*') {
    // if wildcard was set, prefer explicit frontend to tighten policy
    corsEnv = extraFrontend;
  } else {
    const parts = corsEnv.split(',').map(s => s.trim()).filter(Boolean);
    if (!parts.includes(extraFrontend)) parts.push(extraFrontend);
    corsEnv = parts.join(',');
  }
}

const corsOptionsCommon = {
  credentials: true,
  optionsSuccessStatus: 200,
  allowedHeaders: ['Content-Type', 'Authorization', 'x-csrf-token', 'X-CSRF-Token'],
  exposedHeaders: ['WWW-Authenticate', 'Server-Authorization', 'Set-Cookie']
};

// Development mode - allow all origins
if (process.env.NODE_ENV !== 'production') {
  app.use(cors({ 
    origin: true, // reflect request origin
    ...corsOptionsCommon 
  }));
} 
// Production mode - check against allowed origins
else if (corsEnv === '*') {
  app.use(cors({ 
    origin: true, // reflect request origin when using credentials
    ...corsOptionsCommon 
  }));
} else {
  const allowedOrigins = corsEnv.split(',').map(s => s.trim()).filter(Boolean);
  app.use(cors({
    ...corsOptionsCommon,
    origin: function(origin, callback) {
      // allow requests with no origin (like mobile apps, curl, or REST tools)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) return callback(null, true);
      // always allow localhost in any environment
      if (/^https?:\/\/localhost(?::\d+)?$/.test(origin)) return callback(null, true);
      console.log('⚠️ CORS blocked origin:', origin);
      return callback(new Error('CORS policy: Origin not allowed'));
    }
  }));
}

// parse cookies
app.use(cookieParser());

// request logging
app.use(expressWinston.logger({
  winstonInstance: logger,
  meta: true,
  msg: '{{req.method}} {{req.url}} {{res.statusCode}} {{res.responseTime}}ms'
}));

// sanitize against NoSQL injection
app.use(mongoSanitize());

// global rate limiter (mild)
const globalLimiter = rateLimit({ windowMs: 60*1000, max: 300 });
app.use(globalLimiter);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
// CSRF protection (requires cookie-parser)
const csurf = require('csurf');
// Allow disabling CSRF for integration tests or specific CI runs by setting DISABLE_CSRF=true
const csrfEnabled = process.env.DISABLE_CSRF !== 'true';
if (csrfEnabled) {
  // Use cookie-based CSRF tokens with cookie settings that allow cross-site requests
  const csrfCookieOptions = {
    httpOnly: true,
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/'
  };
  
  // Debug middleware to log CSRF-related headers
  app.use((req, res, next) => {
    if (req.method !== 'GET') {
      console.log('📝 Request details:', {
        method: req.method,
        path: req.path,
        origin: req.headers.origin,
        csrf: req.headers['x-csrf-token'] || req.headers['X-CSRF-Token'],
        cookie: req.headers.cookie
      });
    }
    next();
  });

  // Custom CSRF error handler - MUST come before csurf middleware
  app.use((err, req, res, next) => {
    if (err.code === 'EBADCSRFTOKEN') {
      console.warn('⚠️ CSRF validation failed:', {
        method: req.method,
        url: req.url,
        origin: req.headers.origin,
        token: req.headers['x-csrf-token'] || req.headers['X-CSRF-Token']
      });
      return res.status(403).json({
        error: 'CSRF token validation failed',
        message: 'Form validation failed. Please refresh and try again.'
      });
    }
    next(err);
  });

  // Initialize CSRF protection
  app.use(csurf({ 
    cookie: csrfCookieOptions,
    ignoreMethods: ['GET', 'HEAD', 'OPTIONS']
  }));
  
  console.log('✅ CSRF protection enabled with cookie options:', csrfCookieOptions);
} else {
  console.log('⚠️ CSRF protection is disabled (DISABLE_CSRF=true)');
}

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/favorites', favoriteRoutes);
// CSRF token route (returns token when CSRF is enabled) - only mount when csrfEnabled
if (csrfEnabled) {
  const csrfRoutes = require('./routes/csrf');
  app.use('/api/csrf', csrfRoutes);
}

// Trader requests (convert to trader)
const traderRequests = require('./routes/traderRequests');
app.use('/api/trader-requests', traderRequests);

// Seller routes
try {
  const sellerRoutes = require('./routes/sellers');
  app.use('/api/sellers', sellerRoutes);
} catch (e) {
  console.warn('Seller routes not mounted:', e && e.message ? e.message : e);
}

// Admin routes (protected)
const adminRoutes = require('./routes/admin');
app.use('/api/admin', adminRoutes);

// Placeholder info routes for Account page (orders/payments/addresses/support)
const infoRoutes = require('./routes/info');
app.use('/api', infoRoutes);

// Health check
app.get('/health', (req, res) => {
  res.json({ 
  status: 'OK',
  timestamp: new Date().toISOString(),
  database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
  dbReadyState: mongoose.connection.readyState,
  dbName: (mongoose.connection.db && mongoose.connection.db.databaseName) || null
  });
});

// Root route for platform health check (Railway/Render expects a simple root response)
app.get('/', (req, res) => {
  res.send('Server is running');
});

// Test route
app.get('/test', (req, res) => {
  res.json({ 
    message: 'Backend is working! 🚀',
    timestamp: new Date().toISOString()
  });
});

// Global error handler: always return JSON (prevents HTML/text errors reaching client)
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err && err.stack ? err.stack : err);
  if (res.headersSent) return next(err);

  // Map common Mongo/network errors to a 503 Service Unavailable to avoid leaking internal 500s
  const msg = err && err.message ? err.message : '';
  const name = err && err.name ? err.name : '';
  if (name.includes('Mongo') || name.includes('MongoNetworkError') || /ECONNREFUSED|MongoServerSelectionError/i.test(msg)) {
    return res.status(503).json({ success: false, message: 'Service temporarily unavailable (database connection).' });
  }

  const status = err && err.status ? err.status : 500;
  res.status(status).json({ success: false, message: err && err.message ? err.message : 'Server error' });
});

// Database connection
// connect with a short serverSelectionTimeoutMS so the app doesn't hang indefinitely
const MONGODB_URI = process.env.MONGODB_URI;
async function connectWithTimeout() {
  if (!MONGODB_URI) {
    console.warn('⚠️  No MONGODB_URI provided; skipping DB connection.');
    return;
  }
  try {
    await mongoose.connect(MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      serverSelectionTimeoutMS: 5000 // fail fast if cannot reach Atlas
    });
    console.log('✅ Connected to MongoDB successfully');
    try {
      console.log('📊 DB name:', (mongoose.connection.db && mongoose.connection.db.databaseName) || mongoose.connection.name || 'unknown');
    } catch (e) {
      console.log('📊 DB name: unknown');
    }
    console.log('🔁 mongoose readyState:', mongoose.connection.readyState);
  } catch (err) {
    console.error('❌ MongoDB connection error:', err && err.message ? err.message : err);
    console.warn('⚠️  DB connection failed (server keeps running so health checks can respond).');
    // do not process.exit - keep server running for platform health checks
  }
}
connectWithTimeout();

mongoose.connection.on('connected', () => console.log('🔌 mongoose event: connected'));
mongoose.connection.on('disconnected', () => console.log('🔌 mongoose event: disconnected'));
mongoose.connection.on('error', err => console.error('🔌 mongoose event error:', err));

// Start server with error handling (prevents unhandled exceptions like EADDRINUSE)
const PORT = process.env.PORT || 8080;
const server = app.listen(PORT, () => {
  console.log(`🚀 Server listening on port ${PORT} (process.env.PORT || 8080)`);
  console.log(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🏥 Health check: http://localhost:${PORT}/health`);
  console.log(`📭 Root check: http://localhost:${PORT}/`);
  console.log(`🧪 Test endpoint: http://localhost:${PORT}/test`);
});

server.on('error', (err) => {
  if (err && err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use. Kill the process using that port or set a different PORT.`);
  } else {
    console.error('❌ Server error:', err);
  }
});

// Export app and redis client for reuse in controllers/tests
module.exports = app;
module.exports.redisClient = redisClient;
