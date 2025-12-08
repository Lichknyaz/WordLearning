import express, { Response } from "express";
import { body, validationResult } from "express-validator";
import { prisma } from "../utils/prisma.js";
import { AuthRequest } from "../middleware/auth.js";

const router = express.Router();

// Получить все карточки группы
router.get("/group/:groupId", async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { groupId } = req.params;

    // Проверяем, что группа принадлежит пользователю
    const group = await prisma.group.findFirst({
      where: {
        id: groupId,
        userId,
      },
    });

    if (!group) {
      return res.status(404).json({ error: "Group not found" });
    }

    const cards = await prisma.card.findMany({
      where: { groupId },
      orderBy: { createdAt: "desc" },
    });

    res.json(cards);
  } catch (error: any) {
    console.error("Get cards error:", error);
    res.status(500).json({ error: "Failed to fetch cards" });
  }
});

// Создать карточку
router.post(
  "/",
  [
    body("groupId").notEmpty().withMessage("Group ID is required"),
    body("frontLang")
      .trim()
      .notEmpty()
      .withMessage("Front language is required"),
    body("backLang").trim().notEmpty().withMessage("Back language is required"),
    body("frontText").trim().notEmpty().withMessage("Front text is required"),
    body("backText").trim().notEmpty().withMessage("Back text is required"),
  ],
  async (req: AuthRequest, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const userId = req.userId!;
      const { groupId, frontLang, backLang, frontText, backText } = req.body;

      // Проверяем, что группа принадлежит пользователю
      const group = await prisma.group.findFirst({
        where: {
          id: groupId,
          userId,
        },
      });

      if (!group) {
        return res.status(404).json({ error: "Group not found" });
      }

      const card = await prisma.card.create({
        data: {
          groupId,
          frontLang,
          backLang,
          frontText,
          backText,
        },
      });

      res.status(201).json(card);
    } catch (error: any) {
      console.error("Create card error:", error);
      res.status(500).json({ error: "Failed to create card" });
    }
  }
);

// Создать карточки массово
router.post(
  "/bulk",
  [
    body("groupId").notEmpty().withMessage("Group ID is required"),
    body("frontLang")
      .trim()
      .notEmpty()
      .withMessage("Front language is required"),
    body("backLang").trim().notEmpty().withMessage("Back language is required"),
    body("cards").isArray().withMessage("Cards must be an array"),
  ],
  async (req: AuthRequest, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const userId = req.userId!;
      const { groupId, frontLang, backLang, cards } = req.body;

      // Проверяем, что группа принадлежит пользователю
      const group = await prisma.group.findFirst({
        where: {
          id: groupId,
          userId,
        },
      });

      if (!group) {
        return res.status(404).json({ error: "Group not found" });
      }

      // Валидируем и создаем карточки
      const validCards = cards
        .map((card: any) => {
          const [frontText, backText] = (card.line || card)
            .split(";")
            .map((s: string) => s.trim());
          if (frontText && backText) {
            return {
              groupId,
              frontLang,
              backLang,
              frontText,
              backText,
            };
          }
          return null;
        })
        .filter((card: any) => card !== null);

      if (validCards.length === 0) {
        return res.status(400).json({ error: "No valid cards to create" });
      }

      const createdCards = await prisma.card.createMany({
        data: validCards,
      });

      // Получаем созданные карточки
      const newCards = await prisma.card.findMany({
        where: {
          groupId,
          frontLang,
          backLang,
          frontText: { in: validCards.map((c: any) => c.frontText) },
        },
        orderBy: { createdAt: "desc" },
        take: createdCards.count,
      });

      res.status(201).json(newCards);
    } catch (error: any) {
      console.error("Bulk create cards error:", error);
      res.status(500).json({ error: "Failed to create cards" });
    }
  }
);

// Обновить карточку
router.put(
  "/:cardId",
  [
    body("frontLang").optional().trim().notEmpty(),
    body("backLang").optional().trim().notEmpty(),
    body("frontText").optional().trim().notEmpty(),
    body("backText").optional().trim().notEmpty(),
  ],
  async (req: AuthRequest, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const userId = req.userId!;
      const { cardId } = req.params;
      const updates: any = {};

      if (req.body.frontLang) updates.frontLang = req.body.frontLang;
      if (req.body.backLang) updates.backLang = req.body.backLang;
      if (req.body.frontText) updates.frontText = req.body.frontText;
      if (req.body.backText) updates.backText = req.body.backText;

      // Проверяем, что карточка принадлежит пользователю
      const card = await prisma.card.findUnique({
        where: { id: cardId },
        include: {
          group: true,
        },
      });

      if (!card || card.group.userId !== userId) {
        return res.status(404).json({ error: "Card not found" });
      }

      const updatedCard = await prisma.card.update({
        where: { id: cardId },
        data: updates,
      });

      res.json(updatedCard);
    } catch (error: any) {
      console.error("Update card error:", error);
      res.status(500).json({ error: "Failed to update card" });
    }
  }
);

// Удалить карточку
router.delete("/:cardId", async (req: AuthRequest, res) => {
  try {
    const userId = req.userId!;
    const { cardId } = req.params;

    // Проверяем, что карточка принадлежит пользователю
    const card = await prisma.card.findUnique({
      where: { id: cardId },
      include: {
        group: true,
      },
    });

    if (!card || card.group.userId !== userId) {
      return res.status(404).json({ error: "Card not found" });
    }

    await prisma.card.delete({
      where: { id: cardId },
    });

    res.json({ message: "Card deleted successfully" });
  } catch (error: any) {
    console.error("Delete card error:", error);
    res.status(500).json({ error: "Failed to delete card" });
  }
});

export default router;
