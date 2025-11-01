import express from "express";
import {
  getAllUsers,
  getUserById,      
  addUser,
  deleteUser,
  updateUserSelf,
  getCurrentUser,
  getRoles,
} from "../controllers/userController.js";
import { authMiddleware } from "../auth/authMiddleware.js";

const router = express.Router();


router.get("/me", authMiddleware, getCurrentUser);
router.put("/me", authMiddleware, updateUserSelf);


router.get("/roles", authMiddleware, getRoles);

router.get("/", authMiddleware, getAllUsers);
router.get("/:id", authMiddleware, getUserById);
router.post("/", authMiddleware, addUser);
router.delete("/:id", authMiddleware, deleteUser);

export default router;
