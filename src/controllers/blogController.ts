import { Request, Response } from "express";
const prisma = require ("../prisma"); // or wherever your Prisma client is
import { AuthRequest } from "../auth";

export const getAllBlogs = async (req: Request, res: Response) => {
  try {
    const blogs = await prisma.blog.findMany({
      include: { author: true },
      orderBy: { createdAt: "desc" },
    });
    res.json(blogs);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch blogs" });
  }
};

export const getBlogById = async (req: Request, res: Response) => {
  try {

    const blog = await prisma.blog.findUnique({
      where: { id: Number(req.params.id) },
      include: { author: true },
      // include: { author: true, comments: { include: { user: true } } },
    });
    if (!blog) return res.status(404).json({ message: "Blog not found" });

    res.json(blog);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch blog" });
  }
};

export const createBlog = async (req: AuthRequest, res: Response) => {
  try {
    const { title, content } = req.body;
    const newBlog = await prisma.blog.create({
      data: {
        title,
        content,
        authorId: req.user!.id,
      },
    });
    res.status(201).json(newBlog);
  } catch (err) {
    res.status(500).json({ message: "Failed to create blog" });
  }
};

export const updateBlog = async (req: AuthRequest, res: Response) => {
  try {
    const { title, content } = req.body;
    const updated = await prisma.blog.update({
      where: { id: Number(req.params.id) },
      data: { title, content },
    });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: "Failed to update blog" });
  }
};

export const deleteBlog = async (req: AuthRequest, res: Response) => {
  try {
    await prisma.blog.delete({ where: { id: Number(req.params.id) } });
    res.json({ message: "Blog deleted successfully" });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete blog" });
  }
};