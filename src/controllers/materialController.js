const pool = require('../config/database');

// Dapatkan semua materi (dengan search & paginate)
const getAllMaterials = async (req, res) => {
    // 1. Ambil parameter query, beri nilai default jika tidak ada
    const { page = 1, limit = 10, search = '', moduleId = '' } = req.query;

    // 2. Hitung offset untuk query database
    const offset = (page - 1) * limit;

    let conn;
    try {
        conn = await pool.getConnection();

        // 3. Bangun query dinamis berdasarkan pencarian
        let queryParams = [];
        let countQueryParams = [];

        let baseQuery = 'FROM materials';
        let whereClauses = [];
        if (search) {
            baseQuery += ' WHERE title LIKE ?';
            const searchTerm = `%${search}%`;
            queryParams.push(searchTerm);
            countQueryParams.push(searchTerm);
        }
        if (moduleId) { // <-- Tambahkan kondisi ini
            whereClauses.push('module_id = ?');
            queryParams.push(moduleId);
            countQueryParams.push(moduleId);
        }
        if (whereClauses.length > 0) {
            baseQuery += ' WHERE ' + whereClauses.join(' AND ');
        }

        // 4. Query untuk mendapatkan total data (untuk pagination)
        const countQuery = 'SELECT COUNT(*) as total ' + baseQuery;
        const [countRows] = await conn.query(countQuery, countQueryParams);
        const totalItems = countRows[0].total;
        const totalPages = Math.ceil(totalItems / limit);

        // 5. Query untuk mendapatkan data materi dengan limit dan offset
        queryParams.push(parseInt(limit));
        queryParams.push(parseInt(offset));
        
        const dataQuery = 'SELECT id, title, module_id, created_at ' + baseQuery + ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
        const [rows] = await conn.query(dataQuery, queryParams);

        // 6. Kirim respon yang terstruktur
        res.status(200).json({
            data: rows,
            pagination: {
                currentPage: parseInt(page),
                totalPages: totalPages,
                totalItems: totalItems,
                itemsPerPage: parseInt(limit)
            }
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Terjadi kesalahan pada server." });
    } finally {
        if (conn) conn.release();
    }
};

const getMaterialById = async (req, res) => {
    // 1. Ambil ID dari parameter URL
    const { id } = req.params;

    let conn;
    try {
        conn = await pool.getConnection();

        // 2. Cari materi di database berdasarkan ID
        const [rows] = await conn.query('SELECT * FROM materials WHERE id = ?', [id]);

        // 3. Jika materi tidak ditemukan, kirim error 404
        if (rows.length === 0) {
            return res.status(404).json({ message: "Materi tidak ditemukan." });
        }

        // 4. Jika ditemukan, kirim datanya
        res.status(200).json(rows[0]);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Terjadi kesalahan pada server." });
    } finally {
        if (conn) conn.release();
    }
};

const createMaterial = async (req, res) => {
    // 1. Ambil data materi dari body
    const { title, content, module_id } = req.body;

    // 2. Ambil ID user yang sedang login dari req.user (hasil dari middleware)
    const { userId } = req.user;

    // 3. Validasi input
    if (!title || !content || !module_id) {
        return res.status(400).json({ message: "Judul, konten, dan module_id tidak boleh kosong." });
    }

    let conn;
    try {
        conn = await pool.getConnection();

        // 4. Simpan materi baru ke database
        const [result] = await conn.query(
            'INSERT INTO materials (title, content, module_id, user_id) VALUES (?, ?, ?, ?)',
            [title, content, module_id, userId]
        );

        // 5. Kirim respon berhasil
        res.status(201).json({ 
            message: "Materi berhasil dibuat.",
            materialId: result.insertId // Kirim ID dari materi yang baru dibuat
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Terjadi kesalahan pada server." });
    } finally {
        if (conn) conn.release(); // Selalu lepaskan koneksi
    }
};

const updateMaterial = async (req, res) => {
    // 1. Ambil semua data yang dibutuhkan
    const { id } = req.params; // ID materi dari URL
    const { title, content, module_id } = req.body; // Data baru dari body
    const { userId } = req.user; // ID user yang sedang login dari token

    // Validasi input
    if (!title || !content || !module_id) {
        return res.status(400).json({ message: "Semua field harus diisi." });
    }

    let conn;
    try {
        conn = await pool.getConnection();

        // 2. Cek dulu materi ada atau tidak, dan siapa pemiliknya
        const [rows] = await conn.query('SELECT user_id FROM materials WHERE id = ?', [id]);

        if (rows.length === 0) {
            return res.status(404).json({ message: "Materi tidak ditemukan." });
        }

        const material = rows[0];

        // 3. Otorisasi: Pastikan user_id materi sama dengan ID user yang login
        if (material.user_id !== userId) {
            return res.status(403).json({ message: "Akses ditolak. Anda bukan pemilik materi ini." });
        }

        // 4. Jika user adalah pemilik, lakukan update
        await conn.query(
            'UPDATE materials SET title = ?, content = ?, module_id = ? WHERE id = ?',
            [title, content, module_id, id]
        );

        // 5. Kirim respon berhasil
        res.status(200).json({ message: "Materi berhasil diperbarui." });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Terjadi kesalahan pada server." });
    } finally {
        if (conn) conn.release();
    }
};

const deleteMaterial = async (req, res) => {
    // 1. Ambil ID materi dan ID user
    const { id } = req.params;
    const { userId } = req.user;

    let conn;
    try {
        conn = await pool.getConnection();

        // 2. Cek keberadaan dan kepemilikan materi
        const [rows] = await conn.query('SELECT user_id FROM materials WHERE id = ?', [id]);

        if (rows.length === 0) {
            return res.status(404).json({ message: "Materi tidak ditemukan." });
        }

        const material = rows[0];

        // 3. Otorisasi: Pastikan user adalah pemilik materi
        if (material.user_id !== userId) {
            return res.status(403).json({ message: "Akses ditolak. Anda bukan pemilik materi ini." });
        }

        // 4. Jika semua aman, hapus materi
        await conn.query('DELETE FROM materials WHERE id = ?', [id]);

        // 5. Kirim respon berhasil
        res.status(200).json({ message: "Materi berhasil dihapus." });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Terjadi kesalahan pada server." });
    } finally {
        if (conn) conn.release();
    }
};

module.exports = {
    getAllMaterials,
    getMaterialById,
    createMaterial,
    updateMaterial,
    deleteMaterial,
};