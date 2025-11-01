import express from "express";
import db from "../db/config.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const [content] = await db.query(
      "SELECT COUNT(*) AS total FROM contents WHERE is_active = 1"
    );
    const [device] = await db.query(
      "SELECT COUNT(*) AS total FROM device_status WHERE status = 'online'"
    );
    const [schedule] = await db.query(
      "SELECT COUNT(*) AS total FROM schedule WHERE recurrence_type = 'daily'"
    );
    const [user] = await db.query(
      "SELECT COUNT(*) AS total FROM users WHERE is_active = 1"
    );

    res.json({
      contents: content[0].total,
      devices: device[0].total,
      schedules: schedule[0].total,
      users: user[0].total,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Gagal mengambil data dashboard" });
  }
});

export default router;
