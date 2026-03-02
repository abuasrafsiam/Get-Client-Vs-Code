import { getApiClient } from "../lib/api";
import { supabase } from "../lib/supabase";

export class MessageService {
  /**
   * Get messages for a contract
   */
  static async getMessages(contractId: string, page: number = 1, limit: number = 30) {
    const client = await getApiClient();
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });

    const response = await client.get(`/messages/contracts/${contractId}?${params.toString()}`);
    return response.data;
  }

  /**
   * Send message
   */
  static async sendMessage(contractId: string, receiverId: string, content: string) {
    const client = await getApiClient();
    const response = await client.post(`/messages/contracts/${contractId}?receiverId=${receiverId}`, {
      content,
    });
    return response.data.data;
  }

  /**
   * Get chat list
   */
  static async getChatList(page: number = 1, limit: number = 20) {
    const client = await getApiClient();
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });

    const response = await client.get(`/messages/chat-list/get?${params.toString()}`);
    return response.data;
  }

  /**
   * Get unread message count
   */
  static async getUnreadCount() {
    const client = await getApiClient();
    const response = await client.get("/messages/unread-count/get");
    return response.data.unreadCount;
  }

  /**
   * Subscribe to real-time messages
   */
  static subscribeToMessages(contractId: string, callback: (message: any) => void) {
    return supabase
      .channel(`contract_${contractId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `contract_id=eq.${contractId}`,
        },
        (payload) => {
          callback(payload.new);
        }
      )
      .subscribe();
  }
}
