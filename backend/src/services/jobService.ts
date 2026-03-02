import { getSupabase } from "../lib/supabase";
import { Job, CreateJobRequest, UpdateJobRequest, JobStatus } from "../types";

export class JobService {
  /**
   * Create a new job (Draft status)
   */
  static async createJob(clientId: string, data: CreateJobRequest): Promise<Job> {
    const supabase = getSupabase();

    const { data: job, error } = await supabase
      .from("jobs")
      .insert({
        client_id: clientId,
        status: "draft",
        ...data,
      })
      .select()
      .single();

    if (error) throw error;
    return job;
  }

  /**
   * Publish a job (Draft -> Published)
   */
  static async publishJob(jobId: string, clientId: string): Promise<Job> {
    const supabase = getSupabase();

    const { data: job, error } = await supabase
      .rpc("publish_job", { p_job_id: jobId })
      .select();

    if (error) throw error;
    if (!job || job.length === 0) {
      throw new Error("Failed to publish job or unauthorized");
    }

    return this.getJob(jobId)!;
  }

  /**
   * Get job by ID
   */
  static async getJob(jobId: string): Promise<Job | null> {
    const supabase = getSupabase();

    const { data: job, error } = await supabase
      .from("jobs")
      .select("*")
      .eq("id", jobId)
      .single();

    if (error && error.code !== "PGRST116") {
      throw error;
    }

    return job || null;
  }

  /**
   * Get published jobs (marketplace feed) with pagination
   */
  static async getPublishedJobs(
    limit: number,
    offset: number,
    filters?: {
      category?: string;
      minBudget?: number;
      maxBudget?: number;
      search?: string;
    }
  ) {
    const supabase = getSupabase();

    let query = supabase
      .from("jobs")
      .select("*, profiles(username, avatar_url, rating)", { count: "exact" })
      .eq("status", "published")
      .order("published_at", { ascending: false })
      .range(offset, offset + limit - 1);

    // Apply filters
    if (filters?.category) {
      query = query.eq("category", filters.category);
    }

    if (filters?.minBudget) {
      query = query.gte("budget_max", filters.minBudget);
    }

    if (filters?.maxBudget) {
      query = query.lte("budget_min", filters.maxBudget);
    }

    if (filters?.search) {
      query = query.or(
        `title.ilike.%${filters.search}%,description.ilike.%${filters.search}%`
      );
    }

    const { data, error, count } = await query;

    if (error) throw error;

    return {
      jobs: data,
      total: count || 0,
    };
  }

  /**
   * Get jobs by client (for client dashboard)
   */
  static async getClientJobs(
    clientId: string,
    limit: number,
    offset: number,
    status?: JobStatus
  ) {
    const supabase = getSupabase();

    let query = supabase
      .from("jobs")
      .select("*", { count: "exact" })
      .eq("client_id", clientId)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (status) {
      query = query.eq("status", status);
    }

    const { data, error, count } = await query;

    if (error) throw error;

    return {
      jobs: data,
      total: count || 0,
    };
  }

  /**
   * Update job
   */
  static async updateJob(
    jobId: string,
    clientId: string,
    data: UpdateJobRequest
  ): Promise<Job> {
    const supabase = getSupabase();

    // Verify ownership and status
    const job = await this.getJob(jobId);
    if (!job || job.client_id !== clientId) {
      throw new Error("Unauthorized or job not found");
    }

    if (job.has_proposals) {
      throw new Error("Cannot edit job after proposals are submitted");
    }

    const { data: updatedJob, error } = await supabase
      .from("jobs")
      .update(data)
      .eq("id", jobId)
      .select()
      .single();

    if (error) throw error;
    return updatedJob;
  }

  /**
   * Cancel job
   */
  static async cancelJob(jobId: string, clientId: string): Promise<Job> {
    const supabase = getSupabase();

    const job = await this.getJob(jobId);
    if (!job || job.client_id !== clientId) {
      throw new Error("Unauthorized or job not found");
    }

    const { data: updatedJob, error } = await supabase
      .from("jobs")
      .update({ status: "cancelled" })
      .eq("id", jobId)
      .select()
      .single();

    if (error) throw error;
    return updatedJob;
  }

  /**
   * Increment view count
   */
  static async incrementViewCount(jobId: string): Promise<void> {
    const supabase = getSupabase();

    await supabase.rpc("increment_job_view_count", {
      job_id: jobId,
    });
  }

  /**
   * Search jobs with relevance
   */
  static async searchJobs(
    query: string,
    limit: number,
    offset: number,
    filters?: {
      category?: string;
      minBudget?: number;
      maxBudget?: number;
    }
  ) {
    const supabase = getSupabase();

    let dbQuery = supabase
      .from("jobs")
      .select("*", { count: "exact" })
      .eq("status", "published")
      .or(`title.ilike.%${query}%,description.ilike.%${query}%`)
      .order("published_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (filters?.category) {
      dbQuery = dbQuery.eq("category", filters.category);
    }

    if (filters?.minBudget) {
      dbQuery = dbQuery.gte("budget_max", filters.minBudget);
    }

    if (filters?.maxBudget) {
      dbQuery = dbQuery.lte("budget_min", filters.maxBudget);
    }

    const { data, error, count } = await dbQuery;

    if (error) throw error;

    return {
      jobs: data,
      total: count || 0,
    };
  }
}
