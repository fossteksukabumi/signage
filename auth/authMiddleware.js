import { verifyToken } from "../auth/token.js";

export const authMiddleware = (req, res, next) => {
  try {
    const header = req.headers.authorization;
    if (!header) return res.status(401).json({ message: "Token tidak ditemukan" });

    const token = header.split(" ")[1];
    const decoded = verifyToken(token);
    if (!decoded) return res.status(403).json({ message: "Token tidak valid" });

    req.user = decoded;
    next();
  } catch (err) {
    console.error("❌ Error di authMiddleware:", err);
    res.status(403).json({ message: "Autentikasi gagal", error: err.message });
  }
};
