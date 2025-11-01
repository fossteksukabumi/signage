import pool from "../db/config.js";
import { hashPassword, comparePassword } from "../auth/hash.js";
import { generateToken } from "../auth/token.js";

/**
 * @desc Register user baru (biasanya admin pusat)
 */
export const register = async (req, res) => {
  try {
    const { username, password, email, full_name, role, org_unit_id } = req.body;
    if (!username || !password)
      return res.status(400).json({ message: "Username dan password wajib diisi" });

    const [existing] = await pool.query("SELECT id FROM users WHERE username = ?", [username]);
    if (existing.length > 0)
      return res.status(400).json({ message: "Username sudah digunakan" });

    const hashed = await hashPassword(password);

    const [result] = await pool.query(
      "INSERT INTO users (username, password, email, full_name, role, org_unit_id) VALUES (?,?,?,?,?,?)",
      [username, hashed, email, full_name, role || "viewer", org_unit_id || 1]
    );

    res.json({ message: "User berhasil dibuat", userId: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Gagal membuat user", error: err.message });
  }
};

/**
 * @desc Login user
 */
export const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    console.log("🟢 Login request:", username, password);

    const [users] = await pool.query("SELECT * FROM users WHERE username = ?", [username]);
    if (users.length === 0) {
      console.log("❌ User tidak ditemukan:", username);
      return res.status(404).json({ message: "User tidak ditemukan" });
    }

    const user = users[0];
    const valid = await comparePassword(password, user.password);

    console.log("User ditemukan:", user.username);
    console.log("Password input:", password);
    console.log("Hash dari DB:", user.password);
    console.log("Password cocok:", valid);

    if (!valid) return res.status(401).json({ message: "Password salah" });

    const token = generateToken(user);
    await pool.query("UPDATE users SET last_login = NOW() WHERE id = ?", [user.id]);

    return res.json({
      message: "Login berhasil",
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        org_unit_id: user.org_unit_id,
      },
    });
  } catch (err) {
    console.error("🔥 Login error:", err);
    return res.status(500).json({ message: "Gagal login", error: err.message });
  }
};


/**
 * @desc Verifikasi token JWT (cek login aktif)
 */
export const verify = async (req, res) => {
  try {
    const user = req.user;
    res.json({ valid: true, user });
  } catch {
    res.status(403).json({ valid: false });
  }
};
