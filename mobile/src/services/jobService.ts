import { getApiClient } from "../lib/api";

export class JobService {
  /**
   * Get published jobs (marketplace feed)
   */
  static async getPublishedJobs(page: number = 1, limit: number = 20, filters?: any) {
    const client = await getApiClient();
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...(filters?.category && { category: filters.category }),
      ...(filters?.minBudget && { minBudget: filters.minBudget.toString() }),
      ...(filters?.maxBudget && { maxBudget: filters.maxBudget.toString() }),
      ...(filters?.search && { search: filters.search }),
    });

    const response = await client.get(`/jobs?${params.toString()}`);
    return response.data;
  }

  /**
   * Search jobs
   */
  static async searchJobs(query: string, page: number = 1, limit: number = 20) {
    const client = await getApiClient();
    const params = new URLSearchParams({
      q: query,
      page: page.toString(),
      limit: limit.toString(),
    });

    const response = await client.get(`/jobs/search?${params.toString()}`);
    return response.data;
  }

  /**
   * Get job details
   */
  static async getJob(jobId: string) {
    const client = await getApiClient();
    const response = await client.get(`/jobs/${jobId}`);
    return response.data.data;
  }

  /**
   * Create job (draft)
   */
  static async createJob(data: {
    title: string;
    description: string;
    budget_min: number;
    budget_max: number;
    deadline_date: string;
    category?: string;
    required_skills?: string[];
  }) {
    const client = await getApiClient();
    const response = await client.post("/jobs", data);
    return response.data.data;
  }

  /**
   * Update job
   */
  static async updateJob(jobId: string, data: any) {
    const client = await getApiClient();
    const response = await client.put(`/jobs/${jobId}`, data);
    return response.data.data;
  }

  /**
   * Publish job
   */
  static async publishJob(jobId: string) {
    const client = await getApiClient();
    const response = await client.post(`/jobs/${jobId}/publish`, {});
    return response.data.data;
  }

  /**
   * Cancel job
   */
  static async cancelJob(jobId: string) {
    const client = await getApiClient();
    const response = await client.post(`/jobs/${jobId}/cancel`, {});
    return response.data.data;
  }

  /**
   * Get my jobs
   */
  static async getMyJobs(page: number = 1, limit: number = 20, status?: string) {
    const client = await getApiClient();
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...(status && { status }),
    });

    const response = await client.get(`/jobs/my-jobs/list?${params.toString()}`);
    return response.data;
  }
}
