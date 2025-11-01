import pool from "../db/config.js";
if (!global._forceTimers) global._forceTimers = new Map();

export const getSchedules = async (req, res) => {
  try {
    const { role, org_unit_id } = req.user;

    const [rows] = await pool.query(
      `
      SELECT s.*, c.title AS content_title, c.type, o.name AS org_name, u.full_name AS creator_name
      FROM schedule s
      JOIN contents c ON c.id = s.content_id
      JOIN org_units o ON o.id = s.target_org_unit_id
      LEFT JOIN users u ON u.id = s.created_by
      ${role === "pusat" ? "" : "WHERE s.target_org_unit_id = ?"}
      ORDER BY s.start_date ASC
      `,
      role === "pusat" ? [] : [org_unit_id]
    );

    res.json(rows);
  } catch (err) {
    console.error("Gagal ambil jadwal:", err);
    res.status(500).json({ error: "Gagal mengambil jadwal" });
  }
};


export const addSchedule = async (req, res) => {
  try {
    const { content_id, target_org_unit_id, start_date, duration_value, duration_unit } = req.body;
    const { id: created_by } = req.user; // 👈 ambil ID user login

    if (!content_id || !target_org_unit_id || !start_date || !duration_value || !duration_unit) {
      return res.status(400).json({ error: "Semua field wajib diisi." });
    }

    const start = new Date(start_date);
    if (isNaN(start.getTime())) {
      return res.status(400).json({ error: "Format tanggal tidak valid." });
    }

    let durationInSeconds;
    switch (duration_unit) {
      case "minutes":
        durationInSeconds = duration_value * 60;
        break;
      case "hours":
        durationInSeconds = duration_value * 3600;
        break;
      case "days":
        durationInSeconds = duration_value * 86400;
        break;
      default:
        durationInSeconds = duration_value;
    }

    const end = new Date(start.getTime() + durationInSeconds * 1000);

    const toMySQLDateTime = (date) => {
      const pad = (n) => String(n).padStart(2, "0");
      return (
        date.getFullYear() +
        "-" +
        pad(date.getMonth() + 1) +
        "-" +
        pad(date.getDate()) +
        " " +
        pad(date.getHours()) +
        ":" +
        pad(date.getMinutes()) +
        ":" +
        pad(date.getSeconds())
      );
    };

    const mysqlStart = toMySQLDateTime(start);
    const mysqlEnd = toMySQLDateTime(end);

    console.log("🕒 Jadwal baru:", {
      content_id,
      target_org_unit_id,
      mysqlStart,
      mysqlEnd,
      duration_value: durationInSeconds,
      duration_unit: "seconds",
      created_by, 
    });

    
    const [result] = await pool.query(
      `INSERT INTO schedule 
       (content_id, target_org_unit_id, start_time, end_time, duration_value, duration_unit, created_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [content_id, target_org_unit_id, mysqlStart, mysqlEnd, durationInSeconds, "seconds", created_by]
    );

    res.status(201).json({
      message: "✅ Jadwal berhasil ditambahkan.",
      schedule_id: result.insertId,
      start_time: mysqlStart,
      end_time: mysqlEnd,
    });
  } catch (error) {
    console.error("❌ Gagal tambah jadwal:", error);
    res.status(500).json({ error: "Gagal menambahkan jadwal." });
  }
};



export const deleteSchedule = async (req, res) => {
  try {
    const { id: userId, role } = req.user;
    const query =
      role === "pusat"
        ? "DELETE FROM schedule WHERE id = ?"
        : "DELETE FROM schedule WHERE id = ? AND created_by = ?";
    const params = role === "pusat" ? [req.params.id] : [req.params.id, userId];

    await pool.query(query, params);
    res.json({ message: "Jadwal dihapus" });
  } catch (err) {
    console.error("Gagal hapus jadwal:", err);
    res.status(500).json({ error: "Gagal menghapus jadwal" });
  }
};


export const getActiveSchedules = async (req, res) => {
  try {
    const { role, org_unit_id } = req.user;
    const now = new Date();

    const query = `
      SELECT 
        s.id AS schedule_id,
        s.start_time,
        s.end_time,
        c.id AS content_id,
        c.title,
        c.type,
        c.duration,
        c.file_url,
        c.external_url,
        c.play_once,
        c.is_played,
        o.name AS org_name
      FROM schedules s
      JOIN contents c ON s.content_id = c.id
      JOIN org_units o ON s.target_org_unit_id = o.id
      WHERE s.target_org_unit_id = ?
        AND ? BETWEEN s.start_time AND s.end_time
        AND (c.play_once = 0 OR c.is_played = 0)
      ORDER BY s.start_time ASC
    `;

    const [rows] = await pool.query(query, [org_unit_id, now]);

    res.json(rows);
  } catch (err) {
    console.error("Gagal getActiveSchedules:", err);
    res.status(500).json({ error: "Gagal mengambil jadwal aktif" });
  }
};


if (!global._forceTimers) global._forceTimers = new Map();

export const startForceShare = async (req, res) => {
  try {
    const {
      content_id,
      target_org_unit_id,
      duration_value = 10, // default 10 menit
      duration_unit = "minutes",
    } = req.body;

    const [rows] = await pool.query(
      `SELECT id, title, type, file_url, external_url FROM contents WHERE id = ?`,
      [content_id]
    );

    if (rows.length === 0)
      return res.status(404).json({ error: "Konten tidak ditemukan" });

    const content = rows[0];


    const val = Number(duration_value);
    if (isNaN(val) || val <= 0) {
      return res.status(400).json({ error: "Durasi tidak valid" });
    }

    let durationMs = 0;
    switch (duration_unit) {
      case "seconds":
        durationMs = val * 1000;
        break;
      case "minutes":
        durationMs = val * 60 * 1000;
        break;
      case "hours":
        durationMs = val * 60 * 60 * 1000;
        break;
      case "days":
        durationMs = val * 24 * 60 * 60 * 1000;
        break;
      default:
        durationMs = val * 1000; 
    }


    console.log("🕒 Durasi force-share (ms):", durationMs);
    console.log("🕒 Dalam jam:", durationMs / (60 * 60 * 1000));



    const now = new Date();
    const endTime = new Date(now.getTime() + durationMs).toISOString();

    
    const payload = {
      target_org_unit_id,
      content: {
        id: content.id,
        title: content.title,
        type: content.type,
        url: content.file_url || content.external_url,
      },
      end_time: endTime,
    };

   
    global._io.emit("forceShare", payload);

 
    const timerKey = `${target_org_unit_id || "all"}:${content_id}`;
    if (global._forceTimers.has(timerKey)) {
      clearTimeout(global._forceTimers.get(timerKey));
    }

    const timer = setTimeout(() => {
      console.log("⏰ Force share otomatis dihentikan:", timerKey);
      global._io.emit("endForceShare", { target_org_unit_id, content_id });
      global._forceTimers.delete(timerKey);
    }, durationMs);

    global._forceTimers.set(timerKey, timer);

    res.json({
      message: "✅ Force share dimulai",
      content,
      end_time: endTime,
    });
  } catch (err) {
    console.error("Gagal start force share:", err);
    res.status(500).json({ error: "Gagal memulai force share" });
  }
};

export const stopForceShare = async (req, res) => {
  try {
    
    if (global._forceTimers) {
      for (const t of global._forceTimers.values()) clearTimeout(t);
      global._forceTimers.clear();
    }

    global._io.emit("endForceShare");
    res.json({ message: "🛑 Force share dihentikan." });
  } catch (err) {
    console.error("Gagal stop force share:", err);
    res.status(500).json({ error: "Gagal menghentikan force share" });
  }
};

export const updateSchedule = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      content_id,
      target_org_unit_id,
      start_date,
      duration_value,
      duration_unit,
      recurrence_type,
      recurrence_rule,
    } = req.body;

    const start = new Date(start_date);
    const end = new Date(start);
    if (duration_unit === "seconds") end.setSeconds(end.getSeconds() + parseInt(duration_value));
    if (duration_unit === "minutes") end.setMinutes(end.getMinutes() + parseInt(duration_value));
    if (duration_unit === "hours") end.setHours(end.getHours() + parseInt(duration_value));
    if (duration_unit === "days") end.setDate(end.getDate() + parseInt(duration_value));


    await pool.query(
      `
      UPDATE schedule
      SET content_id=?, target_org_unit_id=?, start_date=?, start_time=?, end_time=?,
          duration_value=?, duration_unit=?, recurrence_type=?, recurrence_rule=?
      WHERE id=?
      `,
      [
        content_id,
        target_org_unit_id,
        start,
        start,
        end,
        duration_value,
        duration_unit,
        recurrence_type,
        recurrence_rule,
        id,
      ]
    );

    global._io?.emit("scheduleUpdate");
    res.json({ message: "✅ Jadwal berhasil diperbarui" });
  } catch (err) {
    console.error("Gagal update jadwal:", err);
    res.status(500).json({ error: "Gagal update jadwal" });
  }
};
