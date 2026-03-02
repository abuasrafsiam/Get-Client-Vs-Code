import { Router, Request, Response } from "express";
import { authMiddleware } from "../middleware/auth";
import { paginationMiddleware } from "../middleware/pagination";
import { ProfileService } from "../services/profileService";
import { UpdateProfileRequest } from "../types";

const router = Router();

/**
 * GET /profiles/:id
 * Get public profile information
 */
router.get("/:userId", async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const profile = await ProfileService.getProfile(userId);

    if (!profile) {
      return res.status(404).json({ error: "Profile not found" });
    }

    res.json({ data: profile });
  } catch (error: any) {
    console.error("Get profile error:", error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * PUT /profiles/me
 * Update own profile
 */
router.put("/me/update", authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const data: UpdateProfileRequest = req.body;

    const profile = await ProfileService.updateProfile(userId, data);

    res.json({
      data: profile,
      message: "Profile updated successfully",
    });
  } catch (error: any) {
    console.error("Update profile error:", error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /profiles/me/skills
 * Get current user's skills
 */
router.get(
  "/me/skills",
  authMiddleware,
  paginationMiddleware,
  async (req: Request, res: Response) => {
    try {
      const userId = req.user!.id;
      const skills = await ProfileService.getUserSkills(userId);

      res.json({
        data: skills,
        total: skills.length,
      });
    } catch (error: any) {
      console.error("Get skills error:", error);
      res.status(500).json({ error: error.message });
    }
  }
);

/**
 * POST /profiles/me/skills
 * Add skill to freelancer profile
 */
router.post("/me/skills", authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const { skillName } = req.body;

    if (!skillName) {
      return res.status(400).json({ error: "skillName is required" });
    }

    await ProfileService.addSkill(userId, skillName);

    res.status(201).json({ message: "Skill added successfully" });
  } catch (error: any) {
    console.error("Add skill error:", error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * DELETE /profiles/me/skills/:skillId
 * Remove skill
 */
router.delete(
  "/me/skills/:skillId",
  authMiddleware,
  async (req: Request, res: Response) => {
    try {
      const userId = req.user!.id;
      const { skillId } = req.params;

      await ProfileService.removeSkill(userId, parseInt(skillId));

      res.json({ message: "Skill removed successfully" });
    } catch (error: any) {
      console.error("Remove skill error:", error);
      res.status(500).json({ error: error.message });
    }
  }
);

export default router;
