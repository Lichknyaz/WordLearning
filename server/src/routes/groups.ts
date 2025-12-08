import express, { Response } from "express";
import { body, validationResult } from "express-validator";
import { prisma } from "../utils/prisma.js";
import { AuthRequest } from "../middleware/auth.js";

const router = express.Router();

// Получить все группы пользователя
router.get("/", async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;

    const groups = await prisma.group.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: {
        _count: {
          select: { cards: true },
        },
      },
    });

    res.json(
      groups.map((group) => ({
        id: group.id,
        name: group.name,
        cardCount: group._count.cards,
      }))
    );
  } catch (error: any) {
    console.error("Get groups error:", error);
    res.status(500).json({ error: "Failed to fetch groups" });
  }
});

// Получить группу по ID
router.get("/:groupId", async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { groupId } = req.params;

    const group = await prisma.group.findFirst({
      where: {
        id: groupId,
        userId,
      },
      include: {
        _count: {
          select: { cards: true },
        },
      },
    });

    if (!group) {
      return res.status(404).json({ error: "Group not found" });
    }

    res.json({
      id: group.id,
      name: group.name,
      cardCount: group._count.cards,
    });
  } catch (error: any) {
    console.error("Get group error:", error);
    res.status(500).json({ error: "Failed to fetch group" });
  }
});

// Создать новую группу
router.post(
  "/",
  [body("name").trim().notEmpty().withMessage("Group name is required")],
  async (req: AuthRequest, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const userId = req.userId!;
      const { name } = req.body;

      // Проверяем, не существует ли уже группа с таким именем у пользователя
      const existingGroup = await prisma.group.findFirst({
        where: {
          userId,
          name,
        },
      });

      if (existingGroup) {
        return res
          .status(400)
          .json({ error: "Group with this name already exists" });
      }

      const group = await prisma.group.create({
        data: {
          userId,
          name: name.trim(),
        },
      });

      res.status(201).json({
        id: group.id,
        name: group.name,
        cardCount: 0,
      });
    } catch (error: any) {
      console.error("Create group error:", error);
      res.status(500).json({ error: "Failed to create group" });
    }
  }
);

// Обновить группу
router.put(
  "/:groupId",
  [body("name").trim().notEmpty().withMessage("Group name is required")],
  async (req: AuthRequest, res: Response) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const userId = req.userId!;
      const { groupId } = req.params;
      const { name } = req.body;

      const group = await prisma.group.findFirst({
        where: {
          id: groupId,
          userId,
        },
      });

      if (!group) {
        return res.status(404).json({ error: "Group not found" });
      }

      // Проверяем, не существует ли уже группа с таким именем
      const existingGroup = await prisma.group.findFirst({
        where: {
          userId,
          name,
          NOT: { id: groupId },
        },
      });

      if (existingGroup) {
        return res
          .status(400)
          .json({ error: "Group with this name already exists" });
      }

      const updatedGroup = await prisma.group.update({
        where: { id: groupId },
        data: { name: name.trim() },
      });

      res.json({
        id: updatedGroup.id,
        name: updatedGroup.name,
      });
    } catch (error: any) {
      console.error("Update group error:", error);
      res.status(500).json({ error: "Failed to update group" });
    }
  }
);

// Удалить группу
router.delete("/:groupId", async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.userId!;
    const { groupId } = req.params;

    const group = await prisma.group.findFirst({
      where: {
        id: groupId,
        userId,
      },
    });

    if (!group) {
      return res.status(404).json({ error: "Group not found" });
    }

    // Проверяем, не является ли это группой Favorites
    if (group.name === "Favorites") {
      return res.status(400).json({ error: "Cannot delete Favorites group" });
    }

    await prisma.group.delete({
      where: { id: groupId },
    });

    res.json({ message: "Group deleted successfully" });
  } catch (error: any) {
    console.error("Delete group error:", error);
    res.status(500).json({ error: "Failed to delete group" });
  }
});

export default router;
