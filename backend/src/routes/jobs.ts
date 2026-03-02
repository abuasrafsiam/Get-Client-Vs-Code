import { Router, Request, Response } from "express";
import { authMiddleware, optionalAuthMiddleware } from "../middleware/auth";
import { paginationMiddleware, sendPaginated } from "../middleware/pagination";
import { JobService } from "../services/jobService";
import { CreateJobRequest, UpdateJobRequest } from "../types";

const router = Router();

/**
 * GET /jobs
 * Get published jobs (marketplace feed)
 */
router.get(
  "/",
  optionalAuthMiddleware,
  paginationMiddleware,
  async (req: Request, res: Response) => {
    try {
      const { limit, offset } = req.pagination!;

      // Parse filters
      const filters = {
        category: req.query.category as string,
        minBudget: req.query.minBudget ? parseInt(req.query.minBudget as string) : undefined,
        maxBudget: req.query.maxBudget ? parseInt(req.query.maxBudget as string) : undefined,
        search: req.query.search as string,
      };

      const { jobs, total } = await JobService.getPublishedJobs(limit, offset, filters);

      sendPaginated(req, res, jobs, total);
    } catch (error: any) {
      console.error("Get jobs error:", error);
      res.status(500).json({ error: error.message });
    }
  }
);

/**
 * GET /jobs/search
 * Search jobs with relevance
 */
router.get(
  "/search",
  optionalAuthMiddleware,
  paginationMiddleware,
  async (req: Request, res: Response) => {
    try {
      const { q } = req.query;
      if (!q) {
        return res.status(400).json({ error: "Search query required" });
      }

      const { limit, offset } = req.pagination!;
      const filters = {
        category: req.query.category as string,
        minBudget: req.query.minBudget ? parseInt(req.query.minBudget as string) : undefined,
        maxBudget: req.query.maxBudget ? parseInt(req.query.maxBudget as string) : undefined,
      };

      const { jobs, total } = await JobService.searchJobs(
        q as string,
        limit,
        offset,
        filters
      );

      sendPaginated(req, res, jobs, total);
    } catch (error: any) {
      console.error("Search jobs error:", error);
      res.status(500).json({ error: error.message });
    }
  }
);

/**
 * GET /jobs/:id
 * Get job details
 */
router.get(
  "/:id",
  optionalAuthMiddleware,
  async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const job = await JobService.getJob(id);

      if (!job) {
        return res.status(404).json({ error: "Job not found" });
      }

      // Increment view count
      if (job.status === "published") {
        await JobService.incrementViewCount(id);
      }

      res.json({ data: job });
    } catch (error: any) {
      console.error("Get job error:", error);
      res.status(500).json({ error: error.message });
    }
  }
);

/**
 * POST /jobs
 * Create new job (draft)
 */
router.post("/", authMiddleware, async (req: Request, res: Response) => {
  try {
    const clientId = req.user!.id;
    const data: CreateJobRequest = req.body;

    // Validate required fields
    if (
      !data.title ||
      !data.description ||
      data.budget_min === undefined ||
      data.budget_max === undefined ||
      !data.deadline_date
    ) {
      return res.status(400).json({
        error: "Missing required fields",
      });
    }

    if (data.budget_min < 0 || data.budget_max < data.budget_min) {
      return res.status(400).json({ error: "Invalid budget range" });
    }

    const job = await JobService.createJob(clientId, data);

    res.status(201).json({
      data: job,
      message: "Job created as draft",
    });
  } catch (error: any) {
    console.error("Create job error:", error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * PUT /jobs/:id
 * Update job (only draft jobs without proposals)
 */
router.put("/:id", authMiddleware, async (req: Request, res: Response) => {
  try {
    const clientId = req.user!.id;
    const { id } = req.params;
    const data: UpdateJobRequest = req.body;

    const job = await JobService.updateJob(id, clientId, data);

    res.json({
      data: job,
      message: "Job updated successfully",
    });
  } catch (error: any) {
    console.error("Update job error:", error);

    if (error.message.includes("Cannot edit")) {
      return res.status(409).json({ error: error.message });
    }

    if (error.message.includes("Unauthorized")) {
      return res.status(403).json({ error: error.message });
    }

    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /jobs/:id/publish
 * Publish job (draft -> published)
 */
router.post("/:id/publish", authMiddleware, async (req: Request, res: Response) => {
  try {
    const clientId = req.user!.id;
    const { id } = req.params;

    const job = await JobService.publishJob(id, clientId);

    res.json({
      data: job,
      message: "Job published successfully",
    });
  } catch (error: any) {
    console.error("Publish job error:", error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /jobs/:id/cancel
 * Cancel job
 */
router.post("/:id/cancel", authMiddleware, async (req: Request, res: Response) => {
  try {
    const clientId = req.user!.id;
    const { id } = req.params;

    const job = await JobService.cancelJob(id, clientId);

    res.json({
      data: job,
      message: "Job cancelled successfully",
    });
  } catch (error: any) {
    console.error("Cancel job error:", error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * GET /jobs/my-jobs
 * Get current client's jobs
 */
router.get(
  "/my-jobs/list",
  authMiddleware,
  paginationMiddleware,
  async (req: Request, res: Response) => {
    try {
      const clientId = req.user!.id;
      const { limit, offset } = req.pagination!;
      const status = req.query.status as string;

      const { jobs, total } = await JobService.getClientJobs(
        clientId,
        limit,
        offset,
        status as any
      );

      sendPaginated(req, res, jobs, total);
    } catch (error: any) {
      console.error("Get client jobs error:", error);
      res.status(500).json({ error: error.message });
    }
  }
);

export default router;
