const jwt = require('jsonwebtoken');

const authenticateToken = (req, res, next) => {
    // 1. Dapatkan token dari header Authorization
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    // 2. Jika tidak ada token, tolak akses
    if (token == null) {
        return res.sendStatus(401); // Unauthorized
    }

    // 3. Verifikasi token
    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
        if (err) {
            // Jika token tidak valid (misal: sudah expired), tolak akses
            return res.sendStatus(403); // Forbidden
        }

        // 4. Jika token valid, simpan data user di request
        //    agar bisa diakses oleh endpoint selanjutnya
        req.user = user;

        // Lanjutkan ke proses selanjutnya (ke controller)
        next();
    });
};

module.exports = {
    authenticateToken,
};