const express = require("express");
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { requireLogin } = require("./middleware");

// 一覧＋サマリー＋フィルタ
router.get("/", requireLogin, async (req, res) => {
  const userId = req.session.userId;
  const { type, start, end } = req.query;

  let where = { userId };

  if (type === "income") where.type = "income";
  if (type === "expense") where.type = "expense";

  if (start && end) {
    where.createdAt = {
      gte: new Date(start),
      lte: new Date(end),
    };
  }

  const items = await prisma.item.findMany({
    where,
    orderBy: { createdAt: "desc" }
  });

  const totalIncome = items
    .filter(i => i.type === "income")
    .reduce((a, b) => a + b.amount, 0);

  const totalExpense = items
    .filter(i => i.type === "expense")
    .reduce((a, b) => a + b.amount, 0);

  const balance = totalIncome - totalExpense;

  res.render("items", {
    items,
    totalIncome,
    totalExpense,
    balance,
  });
});

// 新規作成ページ
router.get("/new", requireLogin, (req, res) => {
  res.render("newItem");
});

router.post("/new", requireLogin, async (req, res) => {
  const { event, amount, type, memo } = req.body;

  await prisma.item.create({
    data: {
      event,
      amount: parseInt(amount),
      type,
      memo,
      userId: req.session.userId,
    }
  });

  res.redirect("/items");
});

// 編集
router.get("/:id/edit", requireLogin, async (req, res) => {
  const item = await prisma.item.findUnique({
    where: { id: Number(req.params.id) }
  });
  res.render("editItem", { item });
});

router.post("/:id/edit", requireLogin, async (req, res) => {
  const { event, amount, type, memo } = req.body;

  await prisma.item.update({
    where: { id: Number(req.params.id) },
    data: {
      event,
      amount: parseInt(amount),
      type,
      memo,
    }
  });

  res.redirect("/items");
});

// 削除
router.post("/:id/delete", requireLogin, async (req, res) => {
  await prisma.item.delete({
    where: { id: Number(req.params.id) }
  });
  res.redirect("/items");
});

// 詳細ページ
router.get("/:id/detail", requireLogin, async (req, res) => {
  const item = await prisma.item.findUnique({
    where: { id: Number(req.params.id) }
  });
  res.render("detail", { item });
});

module.exports = router;
