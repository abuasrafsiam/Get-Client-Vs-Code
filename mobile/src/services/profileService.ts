import { getApiClient } from "../lib/api";

export class ProfileService {
  /**
   * Create profile after signup
   */
  static async createProfile(data: {
    username: string;
    display_name: string;
    role: "client" | "freelancer";
    bio?: string;
  }) {
    const client = await getApiClient();
    const response = await client.post("/auth/profile", data);
    return response.data.data;
  }

  /**
   * Get current user's profile
   */
  static async getCurrentProfile() {
    const client = await getApiClient();
    const response = await client.get("/auth/profile");
    return response.data.data;
  }

  /**
   * Get profile by user ID
   */
  static async getProfile(userId: string) {
    const client = await getApiClient();
    const response = await client.get(`/profiles/${userId}`);
    return response.data.data;
  }

  /**
   * Update own profile
   */
  static async updateProfile(data: {
    display_name?: string;
    bio?: string;
    avatar_url?: string;
    location?: string;
  }) {
    const client = await getApiClient();
    const response = await client.put("/profiles/me/update", data);
    return response.data.data;
  }

  /**
   * Get user skills
   */
  static async getSkills() {
    const client = await getApiClient();
    const response = await client.get("/profiles/me/skills");
    return response.data.data;
  }

  /**
   * Add skill
   */
  static async addSkill(skillName: string) {
    const client = await getApiClient();
    const response = await client.post("/profiles/me/skills", { skillName });
    return response.data;
  }

  /**
   * Remove skill
   */
  static async removeSkill(skillId: number) {
    const client = await getApiClient();
    const response = await client.delete(`/profiles/me/skills/${skillId}`);
    return response.data;
  }
}
