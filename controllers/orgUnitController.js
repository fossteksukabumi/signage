import pool from "../db/config.js";
import { getAllSubOrgIds } from "../helpers/orgHierarchy.js";

export const getOrgUnits = async (req, res) => {
  try {
    const { org_unit_id, role } = req.user;
    console.log("👤 User:", req.user);

    let query = "SELECT * FROM org_units";
    let params = [];

    if (role !== "pusat") {
      const subOrgIds = await getAllSubOrgIds(Number(org_unit_id));
      console.log("📂 SubOrgIds:", subOrgIds);

      const allowedIds = [Number(org_unit_id), ...subOrgIds];
      query += ` WHERE id IN (${allowedIds.map(() => "?").join(",")})`;
      params = allowedIds;
    }

    const [rows] = await pool.query(query, params);
    console.log("✅ Rows fetched:", rows.length);
    res.json(rows);
  } catch (err) {
    console.error("❌ Error getOrgUnits:", err);
    res.status(500).json({ message: "Gagal mengambil data" });
  }
};

export const addOrgUnit = async (req, res) => {
  try {
    const { name, code, parent_id } = req.body;
    const { org_unit_id, role } = req.user;

    if (!name) return res.status(400).json({ message: "Nama cabang wajib diisi." });

    if (role !== "pusat") {
      const subOrgIds = await getAllSubOrgIds(Number(org_unit_id));
      const allowedIds = [org_unit_id, ...subOrgIds];

      if (parent_id && !allowedIds.includes(Number(parent_id))) {
        return res.status(403).json({ message: "Tidak boleh menambah cabang di luar hirarki sendiri." });
      }
    }

    const [result] = await pool.query(
      "INSERT INTO org_units (name, code, parent_id) VALUES (?, ?, ?)",
      [name, code || null, parent_id || null]
    );

    res.json({ message: "Cabang / unit ditambahkan", id: result.insertId });
  } catch (err) {
    console.error("❌ Error addOrgUnit:", err);
    res.status(500).json({ message: "Gagal menambah cabang" });
  }
};

export const deleteOrgUnit = async (req, res) => {
  const { id } = req.params;
  const { org_unit_id: userOrgId, role } = req.user;

  try {
    const [target] = await pool.query(
      "SELECT id, parent_id FROM org_units WHERE id = ?",
      [id]
    );
    if (target.length === 0)
      return res.status(404).json({ message: "Cabang tidak ditemukan." });

    if (role !== "pusat") {
      const subOrgIds = await getAllSubOrgIds(Number(userOrgId));
      const allowedIds = [Number(userOrgId), ...subOrgIds];
      if (!allowedIds.includes(Number(id))) {
        return res.status(403).json({
          message: "Tidak boleh menghapus cabang di luar hirarki sendiri.",
        });
      }
    }

    // 🔹 Cek user
    const [userCheck] = await pool.query(
      "SELECT COUNT(*) AS total FROM users WHERE org_unit_id = ?",
      [id]
    );
    if (userCheck[0].total > 0) {
      return res.status(400).json({
        message: "Cabang ini masih memiliki user. Hapus user terlebih dahulu.",
      });
    }

    // 🔹 Cek device
    const [deviceCheck] = await pool.query(
      "SELECT COUNT(*) AS total FROM device_status WHERE org_unit_id = ?",
      [id]
    );
    if (deviceCheck[0].total > 0) {
      return res.status(400).json({
        message: "Cabang ini masih memiliki perangkat. Hapus perangkat terlebih dahulu.",
      });
    }

    // 🔹 Cek child cabang
    const [childCheck] = await pool.query(
      "SELECT COUNT(*) AS total FROM org_units WHERE parent_id = ?",
      [id]
    );
    if (childCheck[0].total > 0) {
      return res.status(400).json({
        message: "Cabang ini masih memiliki cabang anak. Hapus cabang anak terlebih dahulu.",
      });
    }

    // 🔹 Hapus cabang
    await pool.query("DELETE FROM org_units WHERE id = ?", [id]);
    res.json({ message: "Cabang berhasil dihapus." });

  } catch (err) {
    console.error("❌ Error deleteOrgUnit:", err);
    res.status(500).json({ message: "Gagal menghapus cabang." });
  }
};




// 🌍 Tambahan endpoint publik untuk frontend viewer (tanpa token)
export const getAllOrgUnitsPublic = async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT id, name FROM org_units ORDER BY name ASC");
    res.json(rows);
  } catch (err) {
    console.error("❌ Error getAllOrgUnitsPublic:", err);
    res.status(500).json({ message: "Gagal mengambil daftar cabang publik" });
  }
};
