require('dotenv').config();
// Credenciales de prueba versionadas: solo completan lo que el .env no define
// (los valores del .env siempre tienen prioridad). Ver backend/credenciales-test.env
require('dotenv').config({ path: require('path').join(__dirname, '..', 'credenciales-test.env'), override: false, quiet: true });
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/database');
const whatsappRoutes = require('./routes/whatsappRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const pedidoRoutes = require('./routes/pedidoRoutes');
const adminRoutes = require('./routes/adminRoutes');
const productoRoutes = require('./routes/productoRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
// CORS: solo los orígenes permitidos (CORS_ORIGIN en el .env, separados por coma)
const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:5173,http://localhost:5188')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);
app.use(
  cors({
    origin(origin, callback) {
      // Sin origin = llamadas servidor a servidor (Meta, curl): se permiten
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
      return callback(null, false);
    },
  })
);

app.disable('x-powered-by');
app.set('trust proxy', 1);

// Se guarda el body crudo para poder validar la firma del webhook de WhatsApp
app.use(
  express.json({
    limit: '15mb',
    verify: (req, res, buf) => {
      req.rawBody = buf;
    },
  })
);
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Conectar Base de Datos MongoDB
connectDB();

// Rutas API
app.use('/api/whatsapp', whatsappRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/pedidos', pedidoRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/productos', productoRoutes);

// Health Check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'online',
    app: 'El Buen Pastor Backend API',
    time: new Date().toISOString(),
  });
});

// Iniciar Servidor
const server = app.listen(PORT, () => {
  console.log(`🕊️ Servidor litúrgico El Buen Pastor activo en http://localhost:${PORT}`);
  console.log(`📱 WhatsApp Webhook listo en: http://localhost:${PORT}/api/whatsapp/webhook`);
});

module.exports = { app, server };
