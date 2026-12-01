const express = require('express');
const router = express.Router();
const {
  getPedidos,
  getPedidoById,
  createPedido,
  updatePedidoEstado,
  deletePedido,
} = require('../controllers/pedidoController');
const { requireAdmin } = require('../middleware/auth');

// Crear un pedido es público (lo hace el cliente desde la web).
// Listar, ver, cambiar estado y borrar es solo para el administrador.
router.get('/', requireAdmin, getPedidos);
router.get('/:id', requireAdmin, getPedidoById);
router.post('/', createPedido);
router.patch('/:id/estado', requireAdmin, updatePedidoEstado);
router.delete('/:id', requireAdmin, deletePedido);

module.exports = router;
