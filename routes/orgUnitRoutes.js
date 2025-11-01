import express from "express";
import {
  getOrgUnits,
  addOrgUnit,
  deleteOrgUnit,
  getAllOrgUnitsPublic,
} from "../controllers/orgUnitController.js";
import { authMiddleware } from "../auth/authMiddleware.js";

const router = express.Router();

// 🔒 Route yang butuh login
router.get("/", authMiddleware, getOrgUnits);
router.post("/", authMiddleware, addOrgUnit);
router.delete("/:id", authMiddleware, deleteOrgUnit);

// 🌍 Route publik untuk viewer (tanpa login)
router.get("/public", getAllOrgUnitsPublic);

export default router;
