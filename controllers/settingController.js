import pool from "../db/config.js";

export const getSettings = async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM settings WHERE org_unit_id = ?", [req.params.org_unit_id]);
  res.json(rows[0] || {});
};

export const updateSettings = async (req, res) => {
  const { org_unit_id, auto_slide, transition_time, theme_color, volume_level } = req.body;
  await pool.query(
    `INSERT INTO settings (org_unit_id, auto_slide, transition_time, theme_color, volume_level)
     VALUES (?, ?, ?, ?, ?)
     ON DUPLICATE KEY UPDATE auto_slide=VALUES(auto_slide),
                             transition_time=VALUES(transition_time),
                             theme_color=VALUES(theme_color),
                             volume_level=VALUES(volume_level)`
    , [org_unit_id, auto_slide, transition_time, theme_color, volume_level]
  );
  res.json({ message: "Pengaturan diperbarui" });
};
