const express = require('express');
const router = express.Router();

router.get('/token', (req, res) => {
  const token = req.csrfToken();
  console.log('🔑 Generated CSRF token for:', req.headers.origin);
  res.json({ 
    csrfToken: token,
    message: 'Use this token in the X-CSRF-Token header for POST/PUT/DELETE requests'
  });
});

module.exports = router;




