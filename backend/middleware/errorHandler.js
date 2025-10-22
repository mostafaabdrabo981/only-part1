const logger = require('../logger');
module.exports = (err, req, res, next) => {
  logger.error('Unhandled error: %o', err);
  const status = err.status || 500;
  res.status(status).json({
    success: false,
    message: status === 500 ? 'Internal server error' : err.message
  });
};




