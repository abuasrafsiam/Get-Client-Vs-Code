import { getApiClient } from "../lib/api";
import { supabase } from "../lib/supabase";

export class NotificationService {
  /**
   * Get notifications
   */
  static async getNotifications(page: number = 1, limit: number = 20, unreadOnly: boolean = false) {
    const client = await getApiClient();
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      unreadOnly: unreadOnly.toString(),
    });

    const response = await client.get(`/notifications?${params.toString()}`);
    return response.data;
  }

  /**
   * Get unread notification count
   */
  static async getUnreadCount() {
    const client = await getApiClient();
    const response = await client.get("/notifications/unread-count/get");
    return response.data.unreadCount;
  }

  /**
   * Mark notification as read
   */
  static async markAsRead(notificationId: string) {
    const client = await getApiClient();
    const response = await client.put(`/notifications/${notificationId}/read`, {});
    return response.data;
  }

  /**
   * Mark all as read
   */
  static async markAllAsRead() {
    const client = await getApiClient();
    const response = await client.put("/notifications/mark-all/read", {});
    return response.data;
  }

  /**
   * Subscribe to real-time notifications
   */
  static subscribeToNotifications(userId: string, callback: (notification: any) => void) {
    return supabase
      .channel(`user_notifications_${userId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          callback(payload.new);
        }
      )
      .subscribe();
  }
}
