import pool from "../db/config.js";
import { hashPassword } from "../auth/hash.js";
import { getAllSubOrgIds } from "../helpers/orgHierarchy.js";
import bcrypt from "bcryptjs";


export const getAllUsers = async (req, res) => {
  try {
    const { org_unit_id, role } = req.user;

    let query = `
      SELECT u.*, o.name AS org_name
      FROM users u
      JOIN org_units o ON o.id = u.org_unit_id
    `;
    let params = [];

    if (role !== "pusat") {
      const subOrgIds = await getAllSubOrgIds(org_unit_id);
      const allowedIds = [org_unit_id, ...subOrgIds];
      query += ` WHERE u.org_unit_id IN (${allowedIds.map(() => "?").join(",")})`;
      params = allowedIds;
    }

    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error("❌ Error getAllUsers:", err);
    res.status(500).json({ message: "Gagal ambil data user" });
  }
};


export const addUser = async (req, res) => {
  const { username, password, email, full_name, role, org_unit_id } = req.body;
  const { org_unit_id: userOrgId, role: userRole } = req.user;

  try {
    if (!org_unit_id || isNaN(org_unit_id)) {
      return res.status(400).json({ message: "Unit organisasi tidak valid" });
    }

    if (userRole !== "pusat") {
      const subOrgIds = await getAllSubOrgIds(userOrgId);
      const allowedIds = [userOrgId, ...subOrgIds];
      if (!allowedIds.includes(Number(org_unit_id))) {
        return res.status(403).json({ message: "Tidak boleh menambah user di luar cabang sendiri." });
      }
    }

    const [existing] = await pool.query("SELECT id FROM users WHERE username = ?", [username]);
    if (existing.length > 0) {
      return res.status(400).json({ message: "Username sudah digunakan" });
    }

    const hashed = await hashPassword(password);
    const [result] = await pool.query(
      "INSERT INTO users (username, password, email, full_name, role, org_unit_id) VALUES (?,?,?,?,?,?)",
      [username, hashed, email, full_name, role, org_unit_id]
    );

    res.json({ message: "User berhasil ditambahkan", id: result.insertId });
  } catch (err) {
    console.error("❌ Error addUser:", err);
    res.status(500).json({ message: "Gagal menambah user" });
  }
};


export const deleteUser = async (req, res) => {
  const { org_unit_id, role } = req.user;
  const userId = req.params.id;

  try {
    const [target] = await pool.query("SELECT org_unit_id FROM users WHERE id = ?", [userId]);
    if (target.length === 0) return res.status(404).json({ message: "User tidak ditemukan" });

    const targetOrg = target[0].org_unit_id;

    if (role !== "pusat") {
      const subOrgIds = await getAllSubOrgIds(org_unit_id);
      const allowedIds = [org_unit_id, ...subOrgIds];
      if (!allowedIds.includes(targetOrg)) {
        return res.status(403).json({ message: "Tidak boleh menghapus user di luar cabang sendiri." });
      }
    }

    await pool.query("DELETE FROM users WHERE id = ?", [userId]);
    res.json({ message: "User dihapus" });
  } catch (err) {
    console.error("❌ Error deleteUser:", err);
    res.status(500).json({ message: "Gagal menghapus user" });
  }
};

export const updateUserSelf = async (req, res) => {
  try {
    const userId = req.user.id;
    const { full_name, email, password } = req.body;

    const [existing] = await pool.query("SELECT * FROM users WHERE id = ?", [userId]);
    if (existing.length === 0) return res.status(404).json({ message: "User tidak ditemukan" });

    const updateFields = [];
    const params = [];

    if (full_name) {
      updateFields.push("full_name = ?");
      params.push(full_name);
    }

    if (email) {
      updateFields.push("email = ?");
      params.push(email);
    }

    if (password) {
      const hashed = await bcrypt.hash(password, 10);
      updateFields.push("password = ?");
      params.push(hashed);
    }

    if (updateFields.length === 0) {
      return res.status(400).json({ message: "Tidak ada data yang diubah" });
    }

    params.push(userId);
    const sql = `UPDATE users SET ${updateFields.join(", ")} WHERE id = ?`;

    await pool.query(sql, params);
    res.json({ message: "Profil berhasil diperbarui" });
  } catch (err) {
    console.error("❌ Error updateUserSelf:", err);
    res.status(500).json({ message: "Gagal memperbarui profil" });
  }
};

export const getCurrentUser = async (req, res) => {
  try {
    const userId = req.user.id;
    const [rows] = await pool.query(
      "SELECT id, username, email, full_name, role, org_unit_id FROM users WHERE id = ?",
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error("❌ Error getCurrentUser:", err);
    res.status(500).json({ message: "Gagal mengambil data user" });
  }
};

export const getRoles = async (req, res) => {
  try {
    const [rows] = await pool.query("SHOW COLUMNS FROM users LIKE 'role'");
    const enumValues = rows[0].Type.match(/enum\((.*)\)/)[1]
      .replace(/'/g, "")
      .split(",");
    res.json(enumValues);
  } catch (err) {
    console.error("❌ Error getRoles:", err);
    res.status(500).json({ message: "Gagal ambil daftar role" });
  }
};

export const getUserById = async (req, res) => {
  try {
    const userId = req.params.id;

    const [rows] = await pool.query(
      `SELECT u.id, u.username, u.email, u.full_name, u.role, u.org_unit_id, o.name AS org_name
       FROM users u
       JOIN org_units o ON o.id = u.org_unit_id
       WHERE u.id = ?`,
      [userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error("❌ Error getUserById:", err);
    res.status(500).json({ message: "Gagal mengambil data user" });
  }
};
