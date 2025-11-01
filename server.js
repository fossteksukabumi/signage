// server.js
import app from "./app.js";
import dotenv from "dotenv";
import pool from "./db/config.js";
import { createServer } from "http";
import { Server } from "socket.io";

dotenv.config();

const PORT = process.env.PORT || 5000;

// Buat HTTP server manual
const server = createServer(app);

// Buat Socket.IO server
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// Simpan io secara global biar bisa dipanggil di controller
global._io = io;

// Event koneksi client
io.on("connection", (socket) => {
  console.log("🟢 Client connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("🔴 Client disconnected:", socket.id);
  });
});

// ✅ Fungsi broadcast realtime
export const broadcastForceShare = (data) => {
  console.log("🚀 Broadcast Force Share:", data);
  io.emit("forceShareStart", data);
};

export const broadcastEndForceShare = (data) => {
  console.log("🛑 Broadcast End Force Share:", data);
  io.emit("forceShareEnd", data);
};

server.listen(PORT, async () => {
  console.log(`✅ Server running on port ${PORT}`);
  try {
    const [rows] = await pool.query("SELECT 1");
    console.log("✅ Database connected successfully");
  } catch (err) {
    console.error("❌ Database connection failed:", err.message);
  }
});

// 🕐 AUTO OFFLINE CHECK (setiap 1 menit)
setInterval(async () => {
  try {
    const [result] = await pool.query(`
      UPDATE device_status
      SET status = 'offline'
      WHERE last_seen < (NOW() - INTERVAL 1 MINUTE)
      AND status != 'offline'
    `);

    if (result.affectedRows > 0) {
      console.log(`🔄 ${result.affectedRows} device otomatis diset offline`);
      if (global._io) global._io.emit("deviceStatusUpdate");
    }
  } catch (err) {
    console.error("❌ Gagal auto-offline:", err.message);
  }
}, 60000);
