// src/server.ts


const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const prisma = require("./prisma");
const authRoutes = require("./routes/auth");
const blogRoutes = require("./routes/blogRoutes");
import commentRoutes from "./routes/commentRoutes";
import likeRoutes from "./routes/likeRoutes";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/blogs", blogRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/likes", likeRoutes);

// Simple health check + DB test
app.get("/", async (req:any, res:any) => {
  res.send("Backend server (MySQL + Prisma + CommonJS) is running 🚀");
});

// GET /api/blogs/:id
app.get("/:id", async (req:any, res:any) => {
  try {
    const blog = await prisma.blog.findUnique({
      where: { id: Number(req.params.id) },
      include: { author: { select: { name: true } } },
    });
    if (!blog) return res.status(404).json({ message: "Blog not found" });
    res.json(blog);
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
});


app.get("/health", async (req:any, res:any) => {
  try {
    const usersCount = await prisma.user.count();
    res.json({ status: "ok", users: usersCount });
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: "error", error: String(error) });
  }
});

const PORT = Number(process.env.PORT) || 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});