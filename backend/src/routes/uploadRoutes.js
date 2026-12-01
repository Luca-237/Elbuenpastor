const express = require('express');
const router = express.Router();
const {
  uploadSingleImageMiddleware,
  uploadImageToCloudinary,
} = require('../controllers/uploadController');
const { requireAdmin } = require('../middleware/auth');

// POST /api/upload - Subir imagen a Cloudinary (solo administrador)
router.post('/', requireAdmin, uploadSingleImageMiddleware, uploadImageToCloudinary);

module.exports = router;
