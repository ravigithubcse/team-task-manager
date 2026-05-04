const express = require('express');
const router = express.Router();
const { authenticate } = require('../middleware/auth');
const { getDashboard } = require('../controllers/taskController');

router.get('/', authenticate, getDashboard);

module.exports = router;
