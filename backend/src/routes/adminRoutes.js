const express = require('express');
const router = express.Router();
const { loginAdmin, getMetricasAdmin } = require('../controllers/adminController');
const { requireAdmin, loginRateLimit } = require('../middleware/auth');

router.post('/login', loginRateLimit, loginAdmin);
router.get('/metricas', requireAdmin, getMetricasAdmin);

module.exports = router;
