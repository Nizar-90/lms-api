/**
 * @swagger
 * tags:
 *   name: Users
 *   description: API untuk manajemen pengguna dan profil
 */

/**
 * @swagger
 * /api/users/upload-photo:
 *   post:
 *     summary: Upload foto profil pengguna
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               photo:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: Foto berhasil diupload
 *       400:
 *         description: Gagal upload foto
 */

/**
 * @swagger
 * /api/users/me:
 *   get:
 *     summary: Mendapatkan data profil pengguna yang sedang login
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Data profil pengguna berhasil diambil
 *       401:
 *         description: Tidak terautentikasi
 */
// src/routes/userRoutes.js
const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

const { authenticateToken } = require('../middleware/authMiddleware');

const upload = require('../middleware/uploadMiddleware');

// Rute untuk upload foto. Perhatikan urutan middleware-nya.
router.post('/upload-photo', authenticateToken, upload.single('photo'), userController.uploadPhoto);
router.get('/me', authenticateToken, userController.getMe);

module.exports = router;