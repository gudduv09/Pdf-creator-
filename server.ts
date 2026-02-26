import express from "express";
import { createServer as createViteServer } from "vite";
import db from "./src/db.ts";
import { v4 as uuidv4 } from "uuid";
import * as gemini from "./src/services/geminiService.ts";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- API Routes ---

  // User Auth (Mock for demo)
  app.post("/api/auth/login", (req, res) => {
    const { email, name } = req.body;
    let user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);
    if (!user) {
      const id = uuidv4();
      db.prepare("INSERT INTO users (id, email, name) VALUES (?, ?, ?)").run(id, email, name);
      user = db.prepare("SELECT * FROM users WHERE id = ?").get(id);
    }
    res.json(user);
  });

  // Books
  app.get("/api/books", (req, res) => {
    const userId = req.query.userId as string;
    const books = db.prepare("SELECT * FROM books WHERE user_id = ? ORDER BY updated_at DESC").all(userId);
    res.json(books);
  });

  app.post("/api/books", (req, res) => {
    const { userId, title, author } = req.body;
    const id = uuidv4();
    db.prepare("INSERT INTO books (id, user_id, title, author) VALUES (?, ?, ?, ?)").run(id, userId, title, author);
    res.json({ id });
  });

  app.get("/api/books/:id", (req, res) => {
    const book = db.prepare("SELECT * FROM books WHERE id = ?").get(req.params.id);
    const pages = db.prepare("SELECT * FROM pages WHERE book_id = ? ORDER BY order_index ASC").all(req.params.id);
    res.json({ ...book, pages });
  });

  // Pages
  app.post("/api/pages", (req, res) => {
    const { book_id, title, content, order_index } = req.body;
    const id = uuidv4();
    db.prepare("INSERT INTO pages (id, book_id, title, content, order_index) VALUES (?, ?, ?, ?, ?)").run(id, book_id, title, content, order_index);
    res.json({ id });
  });

  app.put("/api/pages/:id", (req, res) => {
    const { title, content } = req.body;
    db.prepare("UPDATE pages SET title = ?, content = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?").run(title, content, req.params.id);
    res.json({ success: true });
  });

  // AI Routes
  app.post("/api/ai/outline", async (req, res) => {
    try {
      const { title, niche } = req.body;
      const outline = await gemini.generateBookOutline(title, niche);
      res.json(outline);
    } catch (error) {
      res.status(500).json({ error: "AI Outline generation failed" });
    }
  });

  app.post("/api/ai/chapter", async (req, res) => {
    try {
      const { bookTitle, chapterTitle, context } = req.body;
      const content = await gemini.generateChapterContent(bookTitle, chapterTitle, context);
      res.json({ content });
    } catch (error) {
      res.status(500).json({ error: "AI Chapter generation failed" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
