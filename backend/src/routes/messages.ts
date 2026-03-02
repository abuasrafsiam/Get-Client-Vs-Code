import { Router, Request, Response } from "express";
import { authMiddleware } from "../middleware/auth";
import { paginationMiddleware, sendPaginated } from "../middleware/pagination";
import { MessageService } from "../services/messageService";
import { SendMessageRequest } from "../types";

const router = Router();

/**
 * GET /messages/contracts/:contractId
 * Get messages for a contract
 */
router.get(
  "/contracts/:contractId",
  authMiddleware,
  paginationMiddleware,
  async (req: Request, res: Response) => {
    try {
      const userId = req.user!.id;
      const { contractId } = req.params;
      const { limit, offset } = req.pagination!;

      const { messages, total } = await MessageService.getContractMessages(
        contractId,
        userId,
        limit,
        offset
      );

      sendPaginated(req, res, messages, total);
    } catch (error: any) {
      console.error("Get messages error:", error);

      if (error.message.includes("Unauthorized")) {
        return res.status(403).json({ error: error.message });
      }

      res.status(500).json({ error: error.message });
    }
  }
);

/**
 * GET /messages/chat-list
 * Get list of chat conversations
 */
router.get(
  "/chat-list/get",
  authMiddleware,
  paginationMiddleware,
  async (req: Request, res: Response) => {
    try {
      const userId = req.user!.id;
      const { limit, offset } = req.pagination!;

      const { chats, total } = await MessageService.getChatList(userId, limit, offset);

      sendPaginated(req, res, chats, total);
    } catch (error: any) {
      console.error("Get chat list error:", error);
      res.status(500).json({ error: error.message });
    }
  }
);

/**
 * GET /messages/unread-count
 * Get unread message count
 */
router.get(
  "/unread-count/get",
  authMiddleware,
  async (req: Request, res: Response) => {
    try {
      const userId = req.user!.id;
      const count = await MessageService.getUnreadCount(userId);

      res.json({ unreadCount: count });
    } catch (error: any) {
      console.error("Get unread count error:", error);
      res.status(500).json({ error: error.message });
    }
  }
);

/**
 * POST /messages/contracts/:contractId
 * Send message in a contract
 */
router.post(
  "/contracts/:contractId",
  authMiddleware,
  async (req: Request, res: Response) => {
    try {
      const userId = req.user!.id;
      const { contractId } = req.params;
      const { receiverId } = req.query;
      const data: SendMessageRequest = req.body;

      if (!receiverId) {
        return res.status(400).json({ error: "receiverId is required" });
      }

      if (!data.content || data.content.trim().length === 0) {
        return res.status(400).json({ error: "Message content cannot be empty" });
      }

      const message = await MessageService.sendMessage(
        contractId,
        userId,
        receiverId as string,
        data
      );

      res.status(201).json({
        data: message,
        message: "Message sent successfully",
      });
    } catch (error: any) {
      console.error("Send message error:", error);

      if (error.message.includes("Unauthorized")) {
        return res.status(403).json({ error: error.message });
      }

      res.status(500).json({ error: error.message });
    }
  }
);

export default router;
