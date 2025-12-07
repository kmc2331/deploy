var express = require("express");
var router = express.Router();
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

router.post("/", async (req, res) => {
  const keyword = req.body.keyword;
    //フォームから送られた検索キーワードを受け取っています。
    //POST リクエストで送られてくるので req.body.keyword で取り出せます。

  const posts = await prisma.post.findMany({
    where: {
      OR: [
        { title: { contains: keyword } },
        { content: { contains: keyword } }
      ]
    }
  });

  res.render("search", { posts, keyword });
});

module.exports = router;
