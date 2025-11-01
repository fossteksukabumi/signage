import pool from "../db/config.js";
import { getAllSubOrgIds, getAllParentOrgIds } from "../helpers/orgHierarchy.js";



export const getDevices = async (req, res) => {
  try {
    const { org_unit_id, role } = req.user;
    let query = `
      SELECT d.*, o.name AS org_name, c.title AS current_content
      FROM device_status d
      JOIN org_units o ON o.id = d.org_unit_id
      LEFT JOIN contents c ON c.id = d.current_content_id
    `;
    let params = [];

    if (role !== "pusat") {
      const subOrgIds = await getAllSubOrgIds(org_unit_id);
      const allowedIds = [org_unit_id, ...subOrgIds];
      query += ` WHERE d.org_unit_id IN (${allowedIds.map(() => "?").join(",")})`;
      params = allowedIds;
    }

    const [rows] = await pool.query(query, params);
    res.json(rows);
  } catch (err) {
    console.error("Gagal ambil data device:", err);
    res.status(500).json({ error: "Gagal mengambil data device" });
  }
};


export const addDevice = async (req, res) => {
  try {
    const { device_name, org_unit_id } = req.body;
    const { id: userId, role, org_unit_id: userOrgId } = req.user;

    if (!device_name || !org_unit_id) {
      return res.status(400).json({ error: "Nama device dan cabang wajib diisi." });
    }

    
    const [orgCheck] = await pool.query("SELECT * FROM org_units WHERE id = ?", [org_unit_id]);
    if (orgCheck.length === 0) {
      return res.status(404).json({ error: "Cabang / unit tidak ditemukan." });
    }

    
    if (role !== "pusat") {
      const subOrgIds = await getAllSubOrgIds(userOrgId);
      const allowedIds = [userOrgId, ...subOrgIds];
      if (!allowedIds.includes(Number(org_unit_id))) {
        return res.status(403).json({ error: "Tidak boleh menambah device di luar cabang sendiri." });
      }
    }

    
    const [existing] = await pool.query(
      "SELECT id, device_id FROM device_status WHERE org_unit_id = ?",
      [org_unit_id]
    );

    if (existing.length > 0) {
      return res.status(400).json({
        error: `Cabang ini sudah memiliki device dengan ID ${existing[0].device_id}. Hapus dulu jika ingin mengganti.`,
      });
    }

    
    const device_id = `${org_unit_id}`;

   
    await pool.query(
      `
      INSERT INTO device_status (device_id, device_name, org_unit_id, created_by, status, last_seen)
      VALUES (?, ?, ?, ?, 'offline', NOW())
      `,
      [device_id, device_name, org_unit_id, userId]
    );

    if (global._io) global._io.emit("deviceStatusUpdate");

    res.status(201).json({
      message: "✅ Device berhasil ditambahkan",
      device_id,
    });
  } catch (err) {
    console.error("❌ Gagal tambah device:", err);
    res.status(500).json({ error: "Gagal menambah device" });
  }
};


export const deleteDevice = async (req, res) => {
  try {
    const { id: userId, role, org_unit_id } = req.user;
    const deviceId = req.params.id;

    const [rows] = await pool.query(
      "SELECT org_unit_id FROM device_status WHERE id = ?",
      [deviceId]
    );
    if (rows.length === 0) return res.status(404).json({ error: "Device tidak ditemukan" });

    const deviceOrgId = rows[0].org_unit_id;

    if (role !== "pusat") {
      const subOrgIds = await getAllSubOrgIds(org_unit_id);
      const allowedIds = [org_unit_id, ...subOrgIds];
      if (!allowedIds.includes(deviceOrgId)) {
        return res.status(403).json({ error: "Tidak boleh menghapus device di luar cabang sendiri." });
      }
    }

    await pool.query("DELETE FROM device_status WHERE id = ?", [deviceId]);
    res.json({ message: "Device dihapus" });
  } catch (err) {
    console.error("Gagal hapus device:", err);
    res.status(500).json({ error: "Gagal menghapus device" });
  }
};


export const getActiveContentForDevice = async (req, res) => {
  const { device_id } = req.params;

  try {
    const [deviceRows] = await pool.query(
      "SELECT id, org_unit_id FROM device_status WHERE device_id = ?",
      [device_id]
    );
    if (deviceRows.length === 0)
      return res.status(404).json({ message: "Device tidak ditemukan" });

    const org_unit_id = deviceRows[0].org_unit_id;

    const orgIds = await getAllParentOrgIds(org_unit_id);

    const [scheduleRows] = await pool.query(
      `
      SELECT s.id AS schedule_id, s.content_id, c.title, c.type, c.file_url, c.external_url, 
             c.play_once, c.duration,
             IFNULL(log_count.count, 0) AS already_played
      FROM schedule s
      JOIN contents c ON c.id = s.content_id
      LEFT JOIN (
        SELECT schedule_id, COUNT(*) AS count
        FROM schedule_play_log
        WHERE device_id = ? OR device_id IS NULL
        GROUP BY schedule_id
      ) AS log_count ON log_count.schedule_id = s.id
      WHERE s.target_org_unit_id IN (${orgIds.map(() => "?").join(",")})
        AND NOW() BETWEEN s.start_time AND s.end_time
        AND (c.play_once = 0 OR IFNULL(log_count.count,0) = 0)
      ORDER BY s.force_flag DESC, s.start_time ASC
      `,
      [device_id, ...orgIds]
    );

    if (scheduleRows.length === 0) {
      await pool.query(
        `UPDATE device_status SET status = 'idle', current_content_id = NULL, last_seen = NOW() WHERE device_id = ?`,
        [device_id]
      );
      global._io?.emit("deviceStatusUpdate");
      return res.json({ message: "Tidak ada konten aktif saat ini" });
    }

    const activeContents = scheduleRows.map((row) => ({
      schedule_id: row.schedule_id,
      id: row.content_id,
      title: row.title,
      type: row.type,
      url: row.file_url || row.external_url,
      play_once: row.play_once,
      duration: row.duration || 10,
    }));

    await pool.query(
      `UPDATE device_status SET status = 'online', current_content_id = ?, last_seen = NOW() WHERE device_id = ?`,
      [activeContents[0].id, device_id]
    );

    global._io?.emit("deviceStatusUpdate");

    res.json({ device_id, content: activeContents });
  } catch (err) {
    console.error("Gagal ambil konten aktif:", err);
    res.status(500).json({ error: "Gagal ambil konten aktif untuk device" });
  }
};


export const pingDevice = async (req, res) => {
  try {
    const { device_id, current_content_id } = req.body;
    if (!device_id) return res.status(400).json({ error: "device_id wajib dikirim" });

    await pool.query(
      `
      UPDATE device_status
      SET status = 'online',
          last_seen = NOW(),
          current_content_id = ?
      WHERE device_id = ?
      `,
      [current_content_id || null, device_id]
    );

    if (global._io) global._io.emit("deviceStatusUpdate");
    res.json({ message: "Device ping diterima" });
  } catch (err) {
    console.error("Gagal update status device:", err);
    res.status(500).json({ error: "Gagal update status device" });
  }
};
