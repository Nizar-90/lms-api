// src/routes/authRoutes.js

const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

/**
 * @swagger
 * tags:
 * - name: Authentication
 * description: API untuk registrasi dan login pengguna
 */

/**
 * @swagger
 * /api/auth/register:
 * post:
 * summary: Registrasi pengguna baru
 * tags: [Authentication]
 * requestBody:
 * required: true
 * content:
 *   application/json:
 *     schema:
 *       type: object
 *       required:
 *         - name
 *         - email
 *         - password
 *       properties:
 *         name:
 *           type: string
 *           example: Budi Sanjaya
 *         email:
 *           type: string
 *           format: email
 *           example: budi@example.com
 *         password:
 *           type: string
 *           format: password
 *           example: password123
 * responses:
 *   '201':
 *     description: User berhasil didaftarkan.
 *   '409':
 *     description: Email sudah terdaftar.
 */
router.post('/register', authController.register);

/**
 * @swagger
 * /api/auth/login:
 * post:
 * summary: Login pengguna
 * tags: [Authentication]
 * requestBody:
 * required: true
 * content:
 *   application/json:
 *     schema:
 *       type: object
 *       required:
 *         - email
 *         - password
 *       properties:
 *         email:
 *           type: string
 *           format: email
 *           example: budi@example.com
 *         password:
 *           type: string
 *           format: password
 *           example: password123
 * responses:
 *   '200':
 *     description: Login berhasil, mengembalikan token.
 *     content:
 *       application/json:
 *         schema:
 *           type: object
 *           properties:
 *             message:
 *               type: string
 *             token:
 *               type: string
 *   '401':
 *     description: Email atau password salah.
 */
router.post('/login', authController.login);

module.exports = router;