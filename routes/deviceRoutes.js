import express from "express";
import {
  getDevices,
  deleteDevice,
  addDevice,
  getActiveContentForDevice,
  pingDevice,
} from "../controllers/deviceController.js";
import { authMiddleware } from "../auth/authMiddleware.js";

const router = express.Router();

router.get("/", authMiddleware, getDevices);
router.post("/", authMiddleware, addDevice);
router.delete("/:id", authMiddleware, deleteDevice);

router.get("/:device_id/content", getActiveContentForDevice);
router.post("/ping", pingDevice);

export default router;
