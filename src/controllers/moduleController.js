const pool = require('../config/database');

const getAllModules = async (req, res) => {
    let conn;
    try {
        conn = await pool.getConnection();

        // Ambil semua data dari tabel modules
        const [rows] = await conn.query('SELECT id, name, description FROM modules ORDER BY name ASC');

        // Kirim hasilnya
        res.status(200).json(rows);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Terjadi kesalahan pada server." });
    } finally {
        if (conn) conn.release();
    }
};

// Dapatkan satu modul berdasarkan ID
const getModuleById = async (req, res) => {
    // Ambil ID dari parameter URL
    const { id } = req.params;

    let conn;
    try {
        conn = await pool.getConnection();

        // Cari modul di database berdasarkan ID
        const [rows] = await conn.query('SELECT * FROM modules WHERE id = ?', [id]);

        // Jika tidak ditemukan, kirim error 404
        if (rows.length === 0) {
            return res.status(404).json({ message: "Modul tidak ditemukan." });
        }

        // Jika ditemukan, kirim datanya
        res.status(200).json(rows[0]);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Terjadi kesalahan pada server." });
    } finally {
        if (conn) conn.release();
    }
};

// Buat modul baru
const createModule = async (req, res) => {
    // 1. Ambil data dari body request
    const { name, description } = req.body;

    // 2. Validasi input
    if (!name) {
        return res.status(400).json({ message: "Nama modul tidak boleh kosong." });
    }

    let conn;
    try {
        conn = await pool.getConnection();

        // 3. Simpan modul baru ke database
        const [result] = await conn.query(
            'INSERT INTO modules (name, description) VALUES (?, ?)',
            [name, description || null] // Jika description tidak ada, kirim null
        );

        // 4. Kirim respon berhasil
        res.status(201).json({
            message: "Modul berhasil dibuat.",
            moduleId: result.insertId
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Terjadi kesalahan pada server." });
    } finally {
        if (conn) conn.release();
    }
};

// Update modul
const updateModule = async (req, res) => {
    // Ambil data yang dibutuhkan
    const { id } = req.params;
    const { name, description } = req.body;

    // Validasi
    if (!name) {
        return res.status(400).json({ message: "Nama modul tidak boleh kosong." });
    }
    
    // Otorisasi: Idealnya, hanya admin atau instructor yang bisa melakukan ini.
    // const { role } = req.user;
    // if (role !== 'admin' && role !== 'instructor') {
    //     return res.status(403).json({ message: "Akses ditolak." });
    // }

    let conn;
    try {
        conn = await pool.getConnection();

        // Jalankan query update
        const [result] = await conn.query(
            'UPDATE modules SET name = ?, description = ? WHERE id = ?',
            [name, description || null, id]
        );
        
        // Cek apakah ada baris yang terpengaruh (berhasil diupdate)
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Modul tidak ditemukan." });
        }

        res.status(200).json({ message: "Modul berhasil diperbarui." });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Terjadi kesalahan pada server." });
    } finally {
        if (conn) conn.release();
    }
};

// Hapus modul
const deleteModule = async (req, res) => {
    const { id } = req.params;

    // Otorisasi: Idealnya, hanya admin atau instructor yang bisa melakukan ini.
    // const { role } = req.user;
    // if (role !== 'admin' && role !== 'instructor') {
    //     return res.status(403).json({ message: "Akses ditolak." });
    // }

    let conn;
    try {
        conn = await pool.getConnection();

        // Jalankan query delete
        const [result] = await conn.query('DELETE FROM modules WHERE id = ?', [id]);

        // Cek apakah ada baris yang terpengaruh (berhasil dihapus)
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Modul tidak ditemukan." });
        }

        res.status(200).json({ message: "Modul berhasil dihapus." });

    } catch (error) {
        // Cek jika ada error foreign key constraint
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({ message: "Modul tidak bisa dihapus karena masih memiliki materi di dalamnya." });
        }
        console.error(error);
        res.status(500).json({ message: "Terjadi kesalahan pada server." });
    } finally {
        if (conn) conn.release();
    }
};

module.exports = {
    getAllModules,
    getModuleById,
    createModule,
    updateModule,
    deleteModule,
};