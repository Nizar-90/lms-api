// src/middleware/uploadMiddleware.js
const multer = require('multer');
const path = require('path');

// Tentukan di mana file akan disimpan
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    // 'cb' adalah callback
    cb(null, 'public/uploads/');
  },
  filename: function (req, file, cb) {
    // Buat nama file unik untuk menghindari konflik
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// Filter untuk memastikan hanya file gambar yang diupload
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif/;
  const mimetype = allowedTypes.test(file.mimetype);
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());

  if (mimetype && extname) {
    return cb(null, true);
  }
  cb(new Error('Error: Hanya file gambar (jpeg, jpg, png, gif) yang diizinkan!'));
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 1024 * 1024 * 5 // Batas ukuran file 5MB
  },
  fileFilter: fileFilter
});

module.exports = upload;