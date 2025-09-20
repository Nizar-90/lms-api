/**
 * @swagger
 * tags:
 *   name: Materials
 *   description: API untuk manajemen materi pembelajaran
 */

/**
 * @swagger
 * /api/materials:
 *   get:
 *     summary: Mendapatkan semua materi
 *     tags: [Materials]
 *     responses:
 *       200:
 *         description: Daftar materi berhasil diambil
 *   post:
 *     summary: Membuat materi baru
 *     tags: [Materials]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - content
 *             properties:
 *               title:
 *                 type: string
 *               content:
 *                 type: string
 *     responses:
 *       201:
 *         description: Materi berhasil dibuat
 */
const express = require('express');
const router = express.Router();

const materialController = require('../controllers/materialController');

const { authenticateToken } = require('../middleware/authMiddleware');

router.use(authenticateToken);

router.route('/')
    .get(materialController.getAllMaterials)
    .post(materialController.createMaterial);

/**
 * @swagger
 * /api/materials/{id}:
 *   get:
 *     summary: Mendapatkan detail materi berdasarkan ID
 *     tags: [Materials]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID materi
 *     responses:
 *       200:
 *         description: Detail materi berhasil diambil
 *       404:
 *         description: Materi tidak ditemukan
 *   put:
 *     summary: Memperbarui materi berdasarkan ID
 *     tags: [Materials]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID materi
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               content:
 *                 type: string
 *     responses:
 *       200:
 *         description: Materi berhasil diperbarui
 *       404:
 *         description: Materi tidak ditemukan
 *   delete:
 *     summary: Menghapus materi berdasarkan ID
 *     tags: [Materials]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: ID materi
 *     responses:
 *       200:
 *         description: Materi berhasil dihapus
 *       404:
 *         description: Materi tidak ditemukan
 */
router.route('/:id')
    .get(materialController.getMaterialById)
    .put(materialController.updateMaterial)
    .delete(materialController.deleteMaterial);

module.exports = router;