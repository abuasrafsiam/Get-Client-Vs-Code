import { getApiClient } from "../lib/api";

export class ProposalService {
  /**
   * Get job proposals (client only)
   */
  static async getJobProposals(jobId: string, page: number = 1, limit: number = 20) {
    const client = await getApiClient();
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
    });

    const response = await client.get(`/proposals/job/${jobId}?${params.toString()}`);
    return response.data;
  }

  /**
   * Get my proposals
   */
  static async getMyProposals(page: number = 1, limit: number = 20, status?: string) {
    const client = await getApiClient();
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...(status && { status }),
    });

    const response = await client.get(`/proposals/my-proposals/list?${params.toString()}`);
    return response.data;
  }

  /**
   * Get proposal details
   */
  static async getProposal(proposalId: string) {
    const client = await getApiClient();
    const response = await client.get(`/proposals/${proposalId}`);
    return response.data.data;
  }

  /**
   * Submit proposal
   */
  static async submitProposal(jobId: string, data: {
    price: number;
    duration_days: number;
    description: string;
  }) {
    const client = await getApiClient();
    const response = await client.post(`/proposals/${jobId}`, data);
    return response.data.data;
  }

  /**
   * Accept proposal
   */
  static async acceptProposal(proposalId: string) {
    const client = await getApiClient();
    const response = await client.post(`/proposals/${proposalId}/accept`, {});
    return response.data.data;
  }

  /**
   * Reject proposal
   */
  static async rejectProposal(proposalId: string) {
    const client = await getApiClient();
    const response = await client.post(`/proposals/${proposalId}/reject`, {});
    return response.data;
  }

  /**
   * Withdraw proposal
   */
  static async withdrawProposal(proposalId: string) {
    const client = await getApiClient();
    const response = await client.post(`/proposals/${proposalId}/withdraw`, {});
    return response.data;
  }
}
