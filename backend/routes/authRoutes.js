const express = require('express');

const router = express.Router();

router.post('/register', (req, res) => {
  res.status(501).json({ message: 'Register endpoint not yet implemented' });
});

router.post('/login', (req, res) => {
  res.status(501).json({ message: 'Login endpoint not yet implemented' });
});

router.get('/me', (req, res) => {
  res.status(501).json({ message: 'Current user endpoint not yet implemented' });
});

module.exports = router;
