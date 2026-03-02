import { getSupabase } from "../lib/supabase";
import { Message, SendMessageRequest } from "../types";

export class MessageService {
  /**
   * Send a message in a contract
   */
  static async sendMessage(
    contractId: string,
    senderId: string,
    receiverId: string,
    data: SendMessageRequest
  ): Promise<Message> {
    const supabase = getSupabase();

    // Verify sender is part of contract
    const { data: contract, error: contractError } = await supabase
      .from("contracts")
      .select("id")
      .eq("id", contractId)
      .or(`client_id.eq.${senderId},freelancer_id.eq.${senderId}`)
      .single();

    if (contractError || !contract) {
      throw new Error("Unauthorized: Not part of this contract");
    }

    const { data: message, error } = await supabase
      .from("messages")
      .insert({
        contract_id: contractId,
        sender_id: senderId,
        receiver_id: receiverId,
        content: data.content,
      })
      .select()
      .single();

    if (error) throw error;

    // Create notification for receiver
    await supabase.from("notifications").insert({
      user_id: receiverId,
      type: "new_message",
      title: "New message",
      description: "You have a new message from a contractor",
      related_contract_id: contractId,
    });

    return message;
  }

  /**
   * Get messages for a contract
   */
  static async getContractMessages(
    contractId: string,
    userId: string,
    limit: number,
    offset: number
  ) {
    const supabase = getSupabase();

    // Verify user is part of contract
    const { data: contract, error: contractError } = await supabase
      .from("contracts")
      .select("id")
      .eq("id", contractId)
      .or(`client_id.eq.${userId},freelancer_id.eq.${userId}`)
      .single();

    if (contractError || !contract) {
      throw new Error("Unauthorized: Not part of this contract");
    }

    // Get messages
    const { data: messages, error, count } = await supabase
      .from("messages")
      .select("*", { count: "exact" })
      .eq("contract_id", contractId)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    // Mark as read for current user
    await supabase
      .from("messages")
      .update({ is_read: true, read_at: new Date().toISOString() })
      .eq("contract_id", contractId)
      .eq("receiver_id", userId)
      .eq("is_read", false);

    return {
      messages: messages.reverse(), // Reverse to get chronological order
      total: count || 0,
    };
  }

  /**
   * Get chat conversations list for user
   */
  static async getChatList(userId: string, limit: number, offset: number) {
    const supabase = getSupabase();

    const { data, error, count } = await supabase
      .from("contracts")
      .select(
        `
        id,
        job_id,
        status,
        created_at,
        client_id,
        freelancer_id,
        jobs(title),
        client:client_id(username, avatar_url),
        freelancer:freelancer_id(username, avatar_url)
      `,
        { count: "exact" }
      )
      .or(`client_id.eq.${userId},freelancer_id.eq.${userId}`)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) throw error;

    return {
      chats: data,
      total: count || 0,
    };
  }

  /**
   * Get unread message count for user
   */
  static async getUnreadCount(userId: string): Promise<number> {
    const supabase = getSupabase();

    const { count, error } = await supabase
      .from("messages")
      .select("id", { count: "exact" })
      .eq("receiver_id", userId)
      .eq("is_read", false);

    if (error) throw error;

    return count || 0;
  }

  /**
   * Subscribe to real-time messages in a contract
   */
  static subscribeToMessages(contractId: string, callback: (message: Message) => void) {
    const supabase = getSupabase();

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
          callback(payload.new as Message);
        }
      )
      .subscribe();
  }
}
