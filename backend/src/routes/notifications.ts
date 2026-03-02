import { Router, Request, Response } from "express";
import { authMiddleware } from "../middleware/auth";
import { paginationMiddleware, sendPaginated } from "../middleware/pagination";
import { NotificationService } from "../services/notificationService";

const router = Router();

/**
 * GET /notifications
 * Get notifications for current user
 */
router.get(
  "/",
  authMiddleware,
  paginationMiddleware,
  async (req: Request, res: Response) => {
    try {
      const userId = req.user!.id;
      const { limit, offset } = req.pagination!;
      const unreadOnly = req.query.unreadOnly === "true";

      const { notifications, total } = await NotificationService.getUserNotifications(
        userId,
        limit,
        offset,
        unreadOnly
      );

      sendPaginated(req, res, notifications, total);
    } catch (error: any) {
      console.error("Get notifications error:", error);
      res.status(500).json({ error: error.message });
    }
  }
);

/**
 * GET /notifications/unread-count
 * Get unread notification count
 */
router.get(
  "/unread-count/get",
  authMiddleware,
  async (req: Request, res: Response) => {
    try {
      const userId = req.user!.id;
      const count = await NotificationService.getUnreadCount(userId);

      res.json({ unreadCount: count });
    } catch (error: any) {
      console.error("Get unread count error:", error);
      res.status(500).json({ error: error.message });
    }
  }
);

/**
 * PUT /notifications/:id/read
 * Mark notification as read
 */
router.put(
  "/:id/read",
  authMiddleware,
  async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      await NotificationService.markAsRead(id);

      res.json({ message: "Notification marked as read" });
    } catch (error: any) {
      console.error("Mark as read error:", error);
      res.status(500).json({ error: error.message });
    }
  }
);

/**
 * PUT /notifications/mark-all-read
 * Mark all notifications as read
 */
router.put(
  "/mark-all/read",
  authMiddleware,
  async (req: Request, res: Response) => {
    try {
      const userId = req.user!.id;

      await NotificationService.markAllAsRead(userId);

      res.json({ message: "All notifications marked as read" });
    } catch (error: any) {
      console.error("Mark all as read error:", error);
      res.status(500).json({ error: error.message });
    }
  }
);

export default router;
