import pool from "../db/config.js";

export const getAuditLogs = async (req, res) => {
  const [rows] = await pool.query(`
    SELECT a.*, u.username FROM audit_log a
    JOIN users u ON u.id = a.user_id
    ORDER BY a.created_at DESC
    LIMIT 100
  `);
  res.json(rows);
};
