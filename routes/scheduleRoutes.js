import express from "express";
import {
  getSchedules,
  addSchedule,
  deleteSchedule,
  startForceShare,
  stopForceShare,
  getActiveSchedules,
  updateSchedule,
} from "../controllers/scheduleController.js";
import { authMiddleware } from "../auth/authMiddleware.js";

const router = express.Router();

router.get("/", authMiddleware, getSchedules);
router.post("/", authMiddleware, addSchedule);
router.delete("/:id", authMiddleware, deleteSchedule);
router.get("/active", getActiveSchedules);


router.post("/force/start", authMiddleware, startForceShare);
router.post("/force/stop", authMiddleware, stopForceShare);
router.put("/:id", authMiddleware, updateSchedule);

export default router;
 