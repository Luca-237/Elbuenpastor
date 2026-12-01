const cloudinary = require('cloudinary').v2;

cloudinary.config({
  // Las credenciales se leen SOLO del .env (nunca escribirlas en el código)
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

module.exports = cloudinary;
