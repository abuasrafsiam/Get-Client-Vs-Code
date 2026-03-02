import { getSupabase } from "../lib/supabase";
import { Notification, NotificationType } from "../types";

export class NotificationService {
  /**
   * Create notification (called by system)
   */
  static async createNotification(
    userId: string,
    type: NotificationType,
    title: string,
    description?: string,
    relatedData?: {
      jobId?: string;
      proposalId?: string;
      contractId?: string;
    }
  ): Promise<Notification> {
    const supabase = getSupabase();

    const { data: notification, error } = await supabase
      .from("notifications")
      .insert({
        user_id: userId,
        type,
        title,
        description,
        related_job_id: relatedData?.jobId,
        related_proposal_id: relatedData?.proposalId,
        related_contract_id: relatedData?.contractId,
      })
      .select()
      .single();

    if (error) throw error;
    return notification;
  }

  /**
   * Get notifications for user
   */
  static async getUserNotifications(
    userId: string,
    limit: number,
    offset: number,
    unreadOnly: boolean = false
  ) {
    const supabase = getSupabase();

    let query = supabase
      .from("notifications")
      .select("*", { count: "exact" })
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (unreadOnly) {
      query = query.eq("is_read", false);
    }

    const { data, error, count } = await query;

    if (error) throw error;

    return {
      notifications: data,
      total: count || 0,
    };
  }

  /**
   * Mark notification as read
   */
  static async markAsRead(notificationId: string): Promise<void> {
    const supabase = getSupabase();

    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq("id", notificationId);

    if (error) throw error;
  }

  /**
   * Mark all notifications as read
   */
  static async markAllAsRead(userId: string): Promise<void> {
    const supabase = getSupabase();

    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq("user_id", userId)
      .eq("is_read", false);

    if (error) throw error;
  }

  /**
   * Get unread count
   */
  static async getUnreadCount(userId: string): Promise<number> {
    const supabase = getSupabase();

    const { count, error } = await supabase
      .from("notifications")
      .select("id", { count: "exact" })
      .eq("user_id", userId)
      .eq("is_read", false);

    if (error) throw error;

    return count || 0;
  }

  /**
   * Subscribe to real-time notifications
   */
  static subscribeToNotifications(
    userId: string,
    callback: (notification: Notification) => void
  ) {
    const supabase = getSupabase();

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
          callback(payload.new as Notification);
        }
      )
      .subscribe();
  }

  /**
   * Delete old notifications (cleanup)
   */
  static async deleteOldNotifications(daysOld: number = 30): Promise<void> {
    const supabase = getSupabase();

    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const { error } = await supabase
      .from("notifications")
      .delete()
      .lt("created_at", cutoffDate.toISOString())
      .eq("is_read", true);

    if (error) throw error;
  }
}
