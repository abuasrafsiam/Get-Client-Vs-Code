import { getSupabase } from "../lib/supabase";
import { UserProfile, CreateProfileRequest, UpdateProfileRequest } from "../types";

export class ProfileService {
  /**
   * Create a new user profile
   */
  static async createProfile(
    userId: string,
    data: CreateProfileRequest
  ): Promise<UserProfile> {
    const supabase = getSupabase();

    const { data: profile, error } = await supabase
      .from("profiles")
      .insert({
        id: userId,
        ...data,
      })
      .select()
      .single();

    if (error) throw error;
    return profile;
  }

  /**
   * Get profile by ID
   */
  static async getProfile(userId: string): Promise<UserProfile | null> {
    const supabase = getSupabase();

    const { data: profile, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (error && error.code !== "PGRST116") {
      // PGRST116 = no rows
      throw error;
    }

    return profile || null;
  }

  /**
   * Get profile by username
   */
  static async getProfileByUsername(username: string): Promise<UserProfile | null> {
    const supabase = getSupabase();

    const { data: profile, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("username", username)
      .single();

    if (error && error.code !== "PGRST116") {
      throw error;
    }

    return profile || null;
  }

  /**
   * Update profile
   */
  static async updateProfile(
    userId: string,
    data: UpdateProfileRequest
  ): Promise<UserProfile> {
    const supabase = getSupabase();

    const { data: profile, error } = await supabase
      .from("profiles")
      .update(data)
      .eq("id", userId)
      .select()
      .single();

    if (error) throw error;
    return profile;
  }

  /**
   * Get freelancer details with skills
   */
  static async getFreelancerProfile(userId: string) {
    const supabase = getSupabase();

    const { data, error } = await supabase.rpc("get_freelancer_details", {
      p_user_id: userId,
    });

    if (error) throw error;
    return data;
  }

  /**
   * Add skill to freelancer
   */
  static async addSkill(userId: string, skillName: string): Promise<void> {
    const supabase = getSupabase();

    // First, get or create skill
    let { data: skill, error: skillError } = await supabase
      .from("skills")
      .select("id")
      .eq("name", skillName)
      .single();

    if (skillError && skillError.code === "PGRST116") {
      // Skill doesn't exist, create it
      const { data: newSkill, error: createError } = await supabase
        .from("skills")
        .insert({ name: skillName })
        .select()
        .single();

      if (createError) throw createError;
      skill = newSkill;
    } else if (skillError) {
      throw skillError;
    }

    // Add skill to user
    const { error: userSkillError } = await supabase
      .from("user_skills")
      .insert({
        user_id: userId,
        skill_id: skill.id,
      });

    if (userSkillError && userSkillError.code !== "23505") {
      // 23505 = unique constraint (skill already added)
      throw userSkillError;
    }
  }

  /**
   * Remove skill from freelancer
   */
  static async removeSkill(userId: string, skillId: number): Promise<void> {
    const supabase = getSupabase();

    const { error } = await supabase
      .from("user_skills")
      .delete()
      .eq("user_id", userId)
      .eq("skill_id", skillId);

    if (error) throw error;
  }

  /**
   * Get user skills
   */
  static async getUserSkills(userId: string) {
    const supabase = getSupabase();

    const { data, error } = await supabase
      .from("user_skills")
      .select("id, skill_id, endorsements, skills(id, name, category)")
      .eq("user_id", userId);

    if (error) throw error;
    return data;
  }
}
