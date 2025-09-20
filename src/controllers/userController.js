// src/controllers/userController.js
const pool = require('../config/database');

exports.uploadPhoto = async (req, res) => {
  // Multer sudah menyimpan filenya. Info file ada di 'req.file'
  if (!req.file) {
    return res.status(400).json({ message: 'Tidak ada file yang diupload.' });
  }

  const { userId } = req.user; // Ambil userId dari token
  const photoUrl = `/uploads/${req.file.filename}`;

  let conn;
  try {
    conn = await pool.getConnection();
    await conn.query('UPDATE users SET photo_url = ? WHERE id = ?', [photoUrl, userId]);

    res.status(200).json({
      message: 'Foto berhasil diupload.',
      photo_url: photoUrl
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  } finally {
    if (conn) conn.release();
  }
};

exports.getMe = async (req, res) => {
  const { userId } = req.user; // Ambil userId dari token
  let conn;
  try {
    conn = await pool.getConnection();
    const [rows] = await conn.query('SELECT id, name, email, role, photo_url FROM users WHERE id = ?', [userId]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'User tidak ditemukan.' });
    }

    res.status(200).json(rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Terjadi kesalahan pada server.' });
  } finally {
    if (conn) conn.release();
  }
};