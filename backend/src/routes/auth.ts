import { Router, Request, Response } from "express";
import { authMiddleware } from "../middleware/auth";
import { ProfileService } from "../services/profileService";
import { CreateProfileRequest, UpdateProfileRequest } from "../types";

const router = Router();

/**
 * POST /auth/profile
 * Create user profile after signup
 */
router.post("/profile", authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
    const data: CreateProfileRequest = req.body;

    // Validate required fields
    if (!data.username || !data.display_name || !data.role) {
      return res.status(400).json({
        error: "Missing required fields: username, display_name, role",
      });
    }

    // Check username uniqueness
    const existing = await ProfileService.getProfileByUsername(data.username);
    if (existing) {
      return res.status(409).json({ error: "Username already taken" });
    }

    const profile = await ProfileService.createProfile(userId, data);

    res.status(201).json({
      data: profile,
      message: "Profile created successfully",
    });
  } catch (error: any) {
    console.error("Create profile error:", error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /auth/profile
 * Get current user's profile
 */
router.get("/profile", authMiddleware, async (req: Request, res: Response) => {
  try {
    const userId = req.user!.id;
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

export default router;
