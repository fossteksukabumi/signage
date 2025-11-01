import express from "express";
import { getSettings, updateSettings } from "../controllers/settingController.js";
const router = express.Router();
router.get("/:org_unit_id", getSettings);
router.post("/", updateSettings);
export default router;