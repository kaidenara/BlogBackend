import express from "express";
import {
  getAllBlogs,
  getBlogById,
  createBlog,
  updateBlog,
  deleteBlog,
} from "../controllers/blogController";
import { verifyToken, AuthRequest } from "../auth";

const router = express.Router();

// ✅ Public routes
router.get("/", getAllBlogs);
router.get("/:id", getBlogById);

// ✅ Admin routes
router.post("/", verifyToken, createBlog);
router.put("/:id", verifyToken, updateBlog);
router.delete("/:id", verifyToken, deleteBlog);

module.exports = router;
