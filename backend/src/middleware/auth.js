const crypto = require('crypto');

/**
 * Autenticación del administrador con un token firmado (HMAC-SHA256).
 * Formato: base64url(payload JSON) + "." + base64url(firma)
 * La firma usa JWT_SECRET del .env; sin esa variable el login queda deshabilitado.
 */

const TOKEN_TTL_MS = 8 * 60 * 60 * 1000; // 8 horas

const getSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) return null;
  return secret;
};

const sign = (data, secret) =>
  crypto.createHmac('sha256', secret).update(data).digest('base64url');

const createAdminToken = () => {
  const secret = getSecret();
  if (!secret) throw new Error('JWT_SECRET no configurado (mínimo 32 caracteres).');
  const payload = Buffer.from(
    JSON.stringify({ rol: 'admin', exp: Date.now() + TOKEN_TTL_MS })
  ).toString('base64url');
  return `${payload}.${sign(payload, secret)}`;
};

const verifyAdminToken = (token) => {
  const secret = getSecret();
  if (!secret || typeof token !== 'string') return null;
  const [payload, firma] = token.split('.');
  if (!payload || !firma) return null;

  const esperada = Buffer.from(sign(payload, secret));
  const recibida = Buffer.from(firma);
  if (esperada.length !== recibida.length || !crypto.timingSafeEqual(esperada, recibida)) {
    return null;
  }

  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (data.rol !== 'admin' || typeof data.exp !== 'number' || data.exp < Date.now()) return null;
    return data;
  } catch {
    return null;
  }
};

/** Comparación de contraseñas en tiempo constante */
const safeEqual = (a, b) => {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
};

/** Middleware: exige "Authorization: Bearer <token>" válido */
const requireAdmin = (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  const data = verifyAdminToken(token);
  if (!data) {
    return res.status(401).json({ success: false, message: 'Sesión de administrador inválida o vencida.' });
  }
  req.admin = data;
  return next();
};

/** Límite simple de intentos de login por IP (en memoria) */
const intentos = new Map();
const MAX_INTENTOS = 5;
const VENTANA_MS = 10 * 60 * 1000;

const loginRateLimit = (req, res, next) => {
  const ip = req.ip || 'desconocida';
  const ahora = Date.now();
  const registro = intentos.get(ip);
  if (registro && ahora - registro.desde < VENTANA_MS && registro.cantidad >= MAX_INTENTOS) {
    return res.status(429).json({
      success: false,
      message: 'Demasiados intentos. Esperá unos minutos y volvé a probar.',
    });
  }
  return next();
};

const registrarIntentoFallido = (ip) => {
  const ahora = Date.now();
  const registro = intentos.get(ip);
  if (!registro || ahora - registro.desde >= VENTANA_MS) {
    intentos.set(ip, { desde: ahora, cantidad: 1 });
  } else {
    registro.cantidad += 1;
  }
};

const limpiarIntentos = (ip) => intentos.delete(ip);

module.exports = {
  createAdminToken,
  verifyAdminToken,
  requireAdmin,
  safeEqual,
  loginRateLimit,
  registrarIntentoFallido,
  limpiarIntentos,
};
