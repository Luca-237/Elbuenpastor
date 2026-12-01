const express = require('express');
const router = express.Router();
const {
  getProductos,
  updateProducto,
  bulkUpdatePrices,
} = require('../controllers/productoController');
const { requireAdmin } = require('../middleware/auth');

router.get('/', getProductos);
router.put('/:id', requireAdmin, updateProducto);
router.patch('/precios-masivos', requireAdmin, bulkUpdatePrices);

module.exports = router;
