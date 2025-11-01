import express from "express";
import { register, login, verify } from "../controllers/authController.js";
import { authMiddleware } from "../auth/authMiddleware.js";

const router = express.Router();

// Register admin pusat (sementara)
router.post("/register", register);

// Login user
router.post("/login", login);

// Cek token login aktif
router.get("/verify", authMiddleware, verify);

export default router;
