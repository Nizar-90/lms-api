const pool = require('../config/database'); 
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const register = async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
        return res.status(400).json({ message: "Nama, email, dan password tidak boleh kosong." });
    }

    let conn;
    try {
        conn = await pool.getConnection(); 

        const [rows] = await conn.query('SELECT * FROM users WHERE email = ?', [email]);
        if (rows.length > 0) {
            return res.status(409).json({ message: "Email sudah terdaftar." });
        }

        const salt = await bcrypt.genSalt(10); 
        const hashedPassword = await bcrypt.hash(password, salt);

        await conn.query(
            'INSERT INTO users (name, email, password) VALUES (?, ?, ?)', 
            [name, email, hashedPassword]
        );

        res.status(201).json({ message: "User berhasil didaftarkan." });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Terjadi kesalahan pada server." });
    } finally {
        if (conn) conn.release();
    }
};

// Fungsi login masih sama untuk saat ini
const login = async (req, res) => {
    // 1. Ambil data dari request body
    const { email, password } = req.body;

    if (!email || !password) {
        return res.status(400).json({ message: "Email dan password tidak boleh kosong." });
    }

    let conn;
    try {
        conn = await pool.getConnection();

        // 2. Cari user berdasarkan email
        const [rows] = await conn.query('SELECT * FROM users WHERE email = ?', [email]);
        if (rows.length === 0) {
            // JANGAN beri tahu emailnya tidak ada, demi keamanan
            return res.status(401).json({ message: "Email atau password salah." });
        }
        
        const user = rows[0];

        // 3. Bandingkan password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            // JANGAN beri tahu passwordnya yang salah, demi keamanan
            return res.status(401).json({ message: "Email atau password salah." });
        }

        // 4. Buat JWT Payload
        const payload = {
            userId: user.id,
            name: user.name,
            role: user.role
        };

        // Buat dan tandatangani token
        const token = jwt.sign(
            payload, 
            process.env.JWT_SECRET, 
            { expiresIn: '8h' } // Token akan kadaluarsa dalam 8 jam
        );

        // 5. Kirim token ke user
        res.status(200).json({
            message: "Login berhasil.",
            token: token
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Terjadi kesalahan pada server." });
    } finally {
        if (conn) conn.release();
    }
};

module.exports = {
    register,
    login,
};