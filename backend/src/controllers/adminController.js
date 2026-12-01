const { Pedido, Cliente } = require('../models');
const {
  createAdminToken,
  safeEqual,
  registrarIntentoFallido,
  limpiarIntentos,
} = require('../middleware/auth');

/**
 * Autenticación de Administrador
 * POST /api/admin/login
 */
const loginAdmin = async (req, res) => {
  try {
    const { password } = req.body || {};
    const expectedPassword = process.env.ADMIN_PASSWORD;

    // Sin contraseña configurada en el .env no se permite ningún acceso
    if (!expectedPassword || expectedPassword.length < 8 || !process.env.JWT_SECRET) {
      console.error('Login admin deshabilitado: faltan ADMIN_PASSWORD (mín. 8) o JWT_SECRET en el .env');
      return res.status(503).json({
        success: false,
        message: 'El acceso de administrador no está configurado en el servidor.',
      });
    }

    const isValid = typeof password === 'string' && safeEqual(password, expectedPassword);

    if (!isValid) {
      registrarIntentoFallido(req.ip || 'desconocida');
      return res.status(401).json({
        success: false,
        message: 'Clave de administrador incorrecta.',
      });
    }

    limpiarIntentos(req.ip || 'desconocida');

    return res.status(200).json({
      success: true,
      message: 'Acceso de superusuario concedido.',
      token: createAdminToken(),
      admin: {
        rol: 'superusuario',
        nombre: 'Maestro Artesano / Administrador',
      },
    });
  } catch (error) {
    console.error('Error en login de administrador:', error);
    return res.status(500).json({
      success: false,
      message: 'Error interno en la autenticación.',
    });
  }
};

/**
 * Métricas globales del taller y pedidos
 * GET /api/admin/metricas
 */
const getMetricasAdmin = async (req, res) => {
  try {
    const [
      totalPedidos,
      pedidosRecibidos,
      pedidosEnCamino,
      pedidosEntregados,
      totalClientes,
    ] = await Promise.all([
      Pedido.countDocuments(),
      Pedido.countDocuments({ estado: { $in: ['recibido', 'pendiente', 'confirmado'] } }),
      Pedido.countDocuments({ estado: { $in: ['en_camino', 'en_preparacion', 'listo', 'enviado'] } }),
      Pedido.countDocuments({ estado: 'entregado' }),
      Cliente.countDocuments(),
    ]);

    // Calcular facturación acumulada
    const facturacionAgg = await Pedido.aggregate([
      {
        $match: {
          estado: { $nin: ['cancelado', 'borrador'] },
        },
      },
      {
        $group: {
          _id: null,
          totalFacturado: { $sum: '$total' },
        },
      },
    ]);

    const totalFacturado = facturacionAgg.length > 0 ? facturacionAgg[0].totalFacturado : 0;

    return res.status(200).json({
      success: true,
      metricas: {
        totalPedidos,
        pedidosRecibidos,
        pedidosEnCamino,
        pedidosEntregados,
        // Compatibilidad con clientes antiguos si consultan nombres previos
        pedidosPendientes: pedidosRecibidos,
        pedidosEnPreparacion: pedidosEnCamino,
        totalClientes,
        totalFacturado,
      },
    });
  } catch (error) {
    console.error('Error al obtener métricas de administrador:', error);
    return res.status(500).json({
      success: false,
      message: 'Error al calcular las métricas.',
      error: error.message,
    });
  }
};

module.exports = {
  loginAdmin,
  getMetricasAdmin,
};
