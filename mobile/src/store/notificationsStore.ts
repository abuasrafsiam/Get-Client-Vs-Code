import { create } from "zustand";
import { NotificationService } from "../services/notificationService";

interface Notification {
  id: string;
  type: string;
  title: string;
  description?: string;
  is_read: boolean;
  created_at: string;
}

interface NotificationsStore {
  notifications: Notification[];
  unreadCount: number;
  loading: boolean;
  error: string | null;

  // Actions
  loadNotifications: (page?: number, limit?: number) => Promise<void>;
  getUnreadCount: () => Promise<void>;
  markAsRead: (notificationId: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  addNotification: (notification: Notification) => void;
  clearError: () => void;
}

export const useNotificationsStore = create<NotificationsStore>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  loading: false,
  error: null,

  loadNotifications: async (page = 1, limit = 20) => {
    try {
      set({ loading: true, error: null });
      const response = await NotificationService.getNotifications(page, limit);
      set({
        notifications: page === 1 ? response.data : [...get().notifications, ...response.data],
        loading: false,
      });
    } catch (error: any) {
      set({
        error: error.message,
        loading: false,
      });
    }
  },

  getUnreadCount: async () => {
    try {
      const count = await NotificationService.getUnreadCount();
      set({ unreadCount: count });
    } catch (error: any) {
      set({ error: error.message });
    }
  },

  markAsRead: async (notificationId: string) => {
    try {
      await NotificationService.markAsRead(notificationId);
      set({
        notifications: get().notifications.map((n) =>
          n.id === notificationId ? { ...n, is_read: true } : n
        ),
        unreadCount: Math.max(0, get().unreadCount - 1),
      });
    } catch (error: any) {
      set({ error: error.message });
    }
  },

  markAllAsRead: async () => {
    try {
      await NotificationService.markAllAsRead();
      set({
        notifications: get().notifications.map((n) => ({ ...n, is_read: true })),
        unreadCount: 0,
      });
    } catch (error: any) {
      set({ error: error.message });
    }
  },

  addNotification: (notification: Notification) => {
    set({
      notifications: [notification, ...get().notifications],
      unreadCount: get().unreadCount + 1,
    });
  },

  clearError: () => set({ error: null }),
}));
