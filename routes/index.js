var express = require("express");
var router = express.Router();
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// メインページ（一覧表示）
router.get("/", async (req, res) => {
  const posts = await prisma.post.findMany({
    orderBy: { id: "desc" }
  });
  res.render("index", { posts });
});

// 新規投稿 (POST)
router.post("/", async (req, res) => {
  const { title, content, date } = req.body;

  await prisma.post.create({
    data: {
      title,
      content,
      date: new Date(date)
    }
  });

  res.redirect("/");
});

module.exports = router;
