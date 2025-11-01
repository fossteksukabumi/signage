import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import orgRoutes from "./routes/orgUnitRoutes.js";
import contentRoutes from "./routes/contentRoutes.js";
import scheduleRoutes from "./routes/scheduleRoutes.js";
import deviceRoutes from "./routes/deviceRoutes.js";
import settingRoutes from "./routes/settingRoutes.js";
import auditRoutes from "./routes/auditRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";

const app = express();


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors());
app.use(express.json());


app.use("/uploads", express.static(path.join(__dirname, "uploads")));


app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/org-units", orgRoutes);
app.use("/api/contents", contentRoutes);
app.use("/api/schedules", scheduleRoutes);
app.use("/api/devices", deviceRoutes);
app.use("/api/settings", settingRoutes);
app.use("/api/audit", auditRoutes);
app.use("/api/dashboard", dashboardRoutes);

export default app;
