import pool from "../db/config.js";

/**
 * Ambil semua ID org di bawah suatu unit (rekursif)
 * @param {number} orgId
 * @returns {Promise<number[]>}
 */
export async function getAllSubOrgIds(orgId) {
  const [rows] = await pool.query("SELECT id, parent_id FROM org_units");
  const result = [];

  function findChildren(parent) {
    rows
      .filter(r => Number(r.parent_id) === Number(parent))
      .forEach(child => {
        result.push(child.id);
        findChildren(child.id);
      });
  }

  findChildren(orgId);
  return result;
}

/**
 * Ambil semua ID org dari unit sampai parent (rekursif)
 * @param {number} orgId
 * @returns {Promise<number[]>}
 */
export async function getAllParentOrgIds(orgId) {
  const [rows] = await pool.query("SELECT id, parent_id FROM org_units");
  const result = [Number(orgId)];

  let current = Number(orgId);
  while (true) {
    const parent = rows.find(r => Number(r.id) === current)?.parent_id;
    if (!parent) break;
    result.push(Number(parent));
    current = parent;
  }

  return result;
}
