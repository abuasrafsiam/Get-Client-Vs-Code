import { getSupabase } from "../lib/supabase";
import { Proposal, SubmitProposalRequest } from "../types";

export class ProposalService {
  /**
   * Submit a proposal for a job
   */
  static async submitProposal(
    jobId: string,
    freelancerId: string,
    data: SubmitProposalRequest
  ): Promise<string> {
    // This will be called through the stored procedure
    // which handles duplicate prevention and notification creation
    const supabase = getSupabase();

    const { data: proposalId, error } = await supabase.rpc("submit_proposal", {
      p_job_id: jobId,
      p_price: data.price,
      p_duration_days: data.duration_days,
      p_description: data.description,
    });

    if (error) {
      if (error.message.includes("already submitted")) {
        throw new Error("DUPLICATE_PROPOSAL");
      }
      throw error;
    }

    return proposalId;
  }

  /**
   * Get proposal by ID
   */
  static async getProposal(proposalId: string): Promise<Proposal | null> {
    const supabase = getSupabase();

    const { data: proposal, error } = await supabase
      .from("proposals")
      .select("*")
      .eq("id", proposalId)
      .single();

    if (error && error.code !== "PGRST116") {
      throw error;
    }

    return proposal || null;
  }

  /**
   * Get proposals for a job (for client review)
   */
  static async getJobProposals(
    jobId: string,
    limit: number,
    offset: number,
    status?: string
  ) {
    const supabase = getSupabase();

    let query = supabase
      .from("proposals")
      .select(
        `
        *,
        profiles:freelancer_id(id, username, avatar_url, rating, total_jobs_completed)
      `,
        { count: "exact" }
      )
      .eq("job_id", jobId)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (status) {
      query = query.eq("status", status);
    }

    const { data, error, count } = await query;

    if (error) throw error;

    return {
      proposals: data,
      total: count || 0,
    };
  }

  /**
   * Get proposals by freelancer
   */
  static async getFreelancerProposals(
    freelancerId: string,
    limit: number,
    offset: number,
    status?: string
  ) {
    const supabase = getSupabase();

    let query = supabase
      .from("proposals")
      .select(
        `
        *,
        jobs(id, title, budget_min, budget_max, deadline_date)
      `,
        { count: "exact" }
      )
      .eq("freelancer_id", freelancerId)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (status) {
      query = query.eq("status", status);
    }

    const { data, error, count } = await query;

    if (error) throw error;

    return {
      proposals: data,
      total: count || 0,
    };
  }

  /**
   * Accept a proposal and create contract
   */
  static async acceptProposal(proposalId: string): Promise<string> {
    const supabase = getSupabase();

    const { data: contractId, error } = await supabase.rpc(
      "accept_proposal",
      { p_proposal_id: proposalId }
    );

    if (error) throw error;

    return contractId;
  }

  /**
   * Reject a proposal
   */
  static async rejectProposal(proposalId: string): Promise<void> {
    const supabase = getSupabase();

    const { error } = await supabase.rpc("reject_proposal", {
      p_proposal_id: proposalId,
    });

    if (error) throw error;
  }

  /**
   * Withdraw a proposal (freelancer only)
   */
  static async withdrawProposal(
    proposalId: string,
    freelancerId: string
  ): Promise<void> {
    const supabase = getSupabase();

    const proposal = await this.getProposal(proposalId);
    if (!proposal || proposal.freelancer_id !== freelancerId) {
      throw new Error("Unauthorized or proposal not found");
    }

    const { error } = await supabase
      .from("proposals")
      .update({ status: "withdrawn" })
      .eq("id", proposalId)
      .eq("status", "pending");

    if (error) throw error;
  }
}
