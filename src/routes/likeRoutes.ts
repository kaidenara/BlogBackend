import express from "express";
import { verifyToken } from "../auth";
const prisma = require("../prisma");

const router = express.Router();

// Like a blog
router.post("/blogs/:id/like", verifyToken, async (req, res) => {
  const userId = (req as any).user.id;
  const blogId = Number(req.params.id);

  try {
    const existing = await prisma.like.findFirst({
      where: { userId, blogId },
    });

    if (existing) {
      await prisma.like.delete({ where: { id: existing.id } });
      return res.json({ liked: false });
    }

    await prisma.like.create({
      data: { userId, blogId },
    });
    res.json({ liked: true });
  } catch (err) {
    res.status(500).json({ message: "Failed to toggle like" });
  }
});

// Get blog like count + check if user liked
router.get("/blogs/:id/likes", verifyToken, async (req, res) => {
  const blogId = Number(req.params.id);
  const userId = (req as any).user?.id;

  try {
    const count = await prisma.like.count({ where: { blogId } });

    let likedByUser = false;
    if (userId) {
      const existing = await prisma.like.findFirst({
        where: { blogId, userId },
      });
      likedByUser = !!existing;
    }

    res.json({ count, likedByUser });
  } catch {
    res.status(500).json({ message: "Failed to fetch like info" });
  }
});

export default router;