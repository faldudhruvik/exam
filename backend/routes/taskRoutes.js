const express = require('express');

const router = express.Router();

router.get('/', (req, res) => {
  res.status(501).json({ message: 'Get tasks endpoint not yet implemented' });
});

router.post('/', (req, res) => {
  res.status(501).json({ message: 'Create task endpoint not yet implemented' });
});

router.put('/:id', (req, res) => {
  res.status(501).json({ message: 'Update task endpoint not yet implemented' });
});

router.delete('/:id', (req, res) => {
  res.status(501).json({ message: 'Delete task endpoint not yet implemented' });
});

module.exports = router;
