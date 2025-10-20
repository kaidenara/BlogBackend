import express from "express";
import prisma from "../prisma";
import { verifyToken, AuthRequest } from "../auth";

const router = express.Router();

router.get("/:blogId", async (req, res) => {
  const { blogId } = req.params;

  try {
    const comments = await prisma.comment.findMany({
      where: { blogId: Number(blogId) },
      include: { author: { select: { id:true, name: true } } },
      orderBy: { createdAt: "desc" }, // newest first
    });

    res.json(comments);
  } catch (err) {
    console.error("Error fetching comments:", err);
    res.status(500).json({ message: "Failed to load comments" });
  }
});

router.post("/:blogId", verifyToken, async (req: AuthRequest, res) => {
  const { blogId } = req.params;
  const { content } = req.body;

  if (!content.trim()) {
    return res.status(400).json({ message: "Content cannot be empty" });
  }

  try {
    const comment = await prisma.comment.create({
      data: {
        content,
        blog: { connect: { id: Number(blogId) } },
        author: { connect: { id: req.user!.id } },
      },
      include: { author: { select: { name: true } } },
    });

    res.status(201).json(comment);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to post comment" });
  }
});

// 📝 Edit a comment
router.put("/:id", verifyToken, async (req: AuthRequest, res) => {
  const { id } = req.params;
  const { content } = req.body;

  if (!content || !content.trim()) {
    return res.status(400).json({ message: "Content cannot be empty" });
  }

  try {
    const comment = await prisma.comment.findUnique({
      where: { id: Number(id) },
    });

    if (!comment) return res.status(404).json({ message: "Comment not found" });

    // Only admin or comment author can edit
    if (req.user!.role !== "ADMIN" && req.user!.id !== comment.authorId) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    const updated = await prisma.comment.update({
      where: { id: Number(id) },
      data: { content },
      include: { author: { select: { name: true } } },
    });

    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to update comment" });
  }
});

// 🗑 Delete a comment
router.delete("/:id", verifyToken, async (req: AuthRequest, res) => {
  const { id } = req.params;

  try {
    const comment = await prisma.comment.findUnique({
      where: { id: Number(id) },
    });

    if (!comment) return res.status(404).json({ message: "Comment not found" });

    // Only admin or comment author can delete
    if (req.user!.role !== "ADMIN" && req.user!.id !== comment.authorId) {
      return res.status(403).json({ message: "Unauthorized" });
    }

    await prisma.comment.delete({ where: { id: Number(id) } });

    res.json({ message: "Comment deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to delete comment" });
  }
});

export default router;