import express from "express";
import multer from "multer";
import {
  getContents,
  addContent,
  deleteContent,
  markContentPlayed,
  updateContent, 
} from "../controllers/contentController.js";
import { authMiddleware } from "../auth/authMiddleware.js";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() });


router.get("/", authMiddleware, getContents);


router.post("/mark-played", markContentPlayed);


router.post("/", authMiddleware, upload.single("file"), addContent);


router.put("/:id", authMiddleware, upload.single("file"), updateContent); 


router.delete("/:id", authMiddleware, deleteContent);

export default router;
