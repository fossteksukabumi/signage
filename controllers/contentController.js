import pool from "../db/config.js"
import fs from "fs"
import path from "path"

const UPLOAD_DIR = path.resolve("uploads")
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR)

export const getContents = async (req, res) => {
  try {
    const { role, org_unit_id } = req.user
    const [rows] = await pool.query(
      `
      SELECT c.*, u.full_name AS uploader_name, o.name AS org_name
      FROM contents c
      JOIN users u ON u.id = c.uploader_id
      JOIN org_units o ON o.id = c.org_unit_id
      ${role === "pusat" ? "" : "WHERE c.org_unit_id = ?"}
      ORDER BY c.created_at DESC
      `,
      role === "pusat" ? [] : [org_unit_id]
    )
    res.json(rows)
  } catch (err) {
    console.error("Gagal ambil data konten:", err)
    res.status(500).json({ error: "Gagal mengambil data konten" })
  }
}

export const addContent = async (req, res) => {
  try {
    const { title, type, duration, url, org_unit_id, play_once } = req.body
    const { id: uploader_id, org_unit_id: user_org_unit_id, role } = req.user

    let target_org_unit_id = user_org_unit_id
    if (role === "pusat" && org_unit_id) {
      target_org_unit_id = parseInt(org_unit_id, 10)
    }

    const [[exists]] = await pool.query(
      "SELECT id FROM org_units WHERE id = ?",
      [target_org_unit_id]
    )
    if (!exists) {
      return res.status(400).json({ error: "Org Unit tidak valid" })
    }

    let file_url = null
    if (req.file) {
      const filename = Date.now() + "_" + req.file.originalname
      const filepath = path.join(UPLOAD_DIR, filename)
      fs.writeFileSync(filepath, req.file.buffer)
      file_url = `/uploads/${filename}`
    }

    const playOnceValue = play_once === "1" || play_once === 1 ? 1 : 0

    await pool.query(
      `
      INSERT INTO contents (
        title, type, duration, org_unit_id, uploader_id, file_url, external_url, play_once
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        title,
        type,
        duration || 10,
        target_org_unit_id,
        uploader_id,
        file_url,
        url || null,
        playOnceValue
      ]
    )

    res.status(201).json({ message: "Konten berhasil diunggah" })
  } catch (err) {
    console.error("Gagal tambah konten:", err)
    res.status(500).json({ error: "Gagal menambah konten" })
  }
}

export const deleteContent = async (req, res) => {
  try {
    const { role, id: userId } = req.user
    const [rows] = await pool.query(
      `SELECT file_url, uploader_id FROM contents WHERE id = ?`,
      [req.params.id]
    )
    if (!rows.length) return res.status(404).json({ error: "Konten tidak ditemukan" })

    if (role !== "pusat" && rows[0].uploader_id !== userId)
      return res.status(403).json({ error: "Tidak diizinkan hapus konten ini" })

    if (rows[0].file_url) {
      const filePath = path.resolve("." + rows[0].file_url)
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath)
    }

    await pool.query("DELETE FROM contents WHERE id = ?", [req.params.id])
    res.json({ message: "Konten dihapus" })
  } catch (err) {
    console.error("Gagal hapus konten:", err)
    res.status(500).json({ error: "Gagal menghapus konten" })
  }
}

export const markContentPlayed = async (req, res) => {
  try {
    const { schedule_id, device_id } = req.body
    if (!schedule_id || !device_id) {
      return res.status(400).json({ message: "schedule_id dan device_id dibutuhkan" })
    }

    await pool.query(
      `INSERT INTO schedule_play_log (schedule_id, device_id) VALUES (?, ?)`,
      [schedule_id, device_id]
    )

    res.json({ success: true, message: "Konten berhasil ditandai sudah diputar" })
  } catch (err) {
    console.error("Gagal mark konten:", err)
    res.status(500).json({ message: "Gagal mark konten" })
  }
}

// Tambahkan function ini di contentController.js

export const updateContent = async (req, res) => {
  try {
    const { id } = req.params
    const { title, type, duration, url, org_unit_id, play_once } = req.body
    const { id: userId, org_unit_id: user_org_unit_id, role } = req.user

    // Cek apakah konten ada
    const [[content]] = await pool.query(
      `SELECT * FROM contents WHERE id = ?`,
      [id]
    )
    if (!content) {
      return res.status(404).json({ error: "Konten tidak ditemukan" })
    }

    // Cek permission
    if (role !== "pusat" && content.uploader_id !== userId) {
      return res.status(403).json({ error: "Tidak diizinkan edit konten ini" })
    }

    let target_org_unit_id = content.org_unit_id
    if (role === "pusat" && org_unit_id) {
      target_org_unit_id = parseInt(org_unit_id, 10)
    }

    let file_url = content.file_url
    
    // Jika ada file baru di-upload
    if (req.file) {
      // Hapus file lama jika ada
      if (content.file_url) {
        const oldFilePath = path.resolve("." + content.file_url)
        if (fs.existsSync(oldFilePath)) {
          fs.unlinkSync(oldFilePath)
        }
      }
      
      // Simpan file baru
      const filename = Date.now() + "_" + req.file.originalname
      const filepath = path.join(UPLOAD_DIR, filename)
      fs.writeFileSync(filepath, req.file.buffer)
      file_url = `/uploads/${filename}`
    }

    const playOnceValue = play_once === "1" || play_once === 1 ? 1 : 0

    await pool.query(
      `
      UPDATE contents 
      SET title = ?, 
          type = ?, 
          duration = ?, 
          org_unit_id = ?, 
          file_url = ?, 
          external_url = ?, 
          play_once = ?,
          updated_at = NOW()
      WHERE id = ?
      `,
      [
        title,
        type,
        duration || 10,
        target_org_unit_id,
        file_url,
        url || null,
        playOnceValue,
        id
      ]
    )

    res.json({ message: "Konten berhasil diperbarui" })
  } catch (err) {
    console.error("Gagal update konten:", err)
    res.status(500).json({ error: "Gagal memperbarui konten" })
  }
}