/**
 * @swagger
 * tags:
 *   name: Modules
 *   description: API untuk manajemen modul pembelajaran
 */

/**
 * @swagger
 * /api/modules:
 *   get:
 *     summary: Mendapatkan semua modul
 *     tags: [Modules]
 *     responses:
 *       200:
 *         description: Daftar modul berhasil diambil
 *   post:
 *     summary: Membuat modul baru
 *     tags: [Modules]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - description
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       201:
 *         description: Modul berhasil dibuat
 */
const express = require('express');
const router = express.Router();

const moduleController = require('../controllers/moduleController');
const { authenticateToken } = require('../middleware/authMiddleware');

// Semua rute modul akan diproteksi oleh middleware ini
router.use(authenticateToken);

router.route('/')
    .get(moduleController.getAllModules)
    .post(moduleController.createModule);

/**
 * @swagger
 * /api/modules/{id}:
 *   get:
 *     summary: Mendapatkan detail modul berdasarkan ID
 *     tags: [Modules]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID modul
 *     responses:
 *       200:
 *         description: Detail modul berhasil diambil
 *       404:
 *         description: Modul tidak ditemukan
 *   put:
 *     summary: Memperbarui modul berdasarkan ID
 *     tags: [Modules]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID modul
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *     responses:
 *       200:
 *         description: Modul berhasil diperbarui
 *       404:
 *         description: Modul tidak ditemukan
 *   delete:
 *     summary: Menghapus modul berdasarkan ID
 *     tags: [Modules]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID modul
 *     responses:
 *       200:
 *         description: Modul berhasil dihapus
 *       404:
 *         description: Modul tidak ditemukan
 */
router.route('/:id')
    .get(moduleController.getModuleById)
    .put(moduleController.updateModule)
    .delete(moduleController.deleteModule);

module.exports = router;