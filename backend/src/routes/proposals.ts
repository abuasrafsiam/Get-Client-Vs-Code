import { Router, Request, Response } from "express";
import { authMiddleware } from "../middleware/auth";
import { paginationMiddleware, sendPaginated } from "../middleware/pagination";
import { ProposalService } from "../services/proposalService";
import { SubmitProposalRequest } from "../types";

const router = Router();

/**
 * GET /proposals/job/:jobId
 * Get all proposals for a job (client only)
 */
router.get(
  "/job/:jobId",
  authMiddleware,
  paginationMiddleware,
  async (req: Request, res: Response) => {
    try {
      const { jobId } = req.params;
      const { limit, offset } = req.pagination!;
      const status = req.query.status as string;

      const { proposals, total } = await ProposalService.getJobProposals(
        jobId,
        limit,
        offset,
        status
      );

      sendPaginated(req, res, proposals, total);
    } catch (error: any) {
      console.error("Get job proposals error:", error);
      res.status(500).json({ error: error.message });
    }
  }
);

/**
 * GET /proposals/my-proposals
 * Get freelancer's proposals
 */
router.get(
  "/my-proposals/list",
  authMiddleware,
  paginationMiddleware,
  async (req: Request, res: Response) => {
    try {
      const freelancerId = req.user!.id;
      const { limit, offset } = req.pagination!;
      const status = req.query.status as string;

      const { proposals, total } = await ProposalService.getFreelancerProposals(
        freelancerId,
        limit,
        offset,
        status
      );

      sendPaginated(req, res, proposals, total);
    } catch (error: any) {
      console.error("Get freelancer proposals error:", error);
      res.status(500).json({ error: error.message });
    }
  }
);

/**
 * GET /proposals/:id
 * Get proposal details
 */
router.get("/:id", authMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const proposal = await ProposalService.getProposal(id);

    if (!proposal) {
      return res.status(404).json({ error: "Proposal not found" });
    }

    res.json({ data: proposal });
  } catch (error: any) {
    console.error("Get proposal error:", error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /proposals/job/:jobId
 * Submit proposal for a job
 */
router.post("/:jobId", authMiddleware, async (req: Request, res: Response) => {
  try {
    const freelancerId = req.user!.id;
    const { jobId } = req.params;
    const data: SubmitProposalRequest = req.body;

    // Validate required fields
    if (data.price === undefined || !data.duration_days || !data.description) {
      return res.status(400).json({
        error: "Missing required fields: price, duration_days, description",
      });
    }

    if (data.price <= 0 || data.duration_days <= 0) {
      return res.status(400).json({ error: "Invalid price or duration" });
    }

    const proposalId = await ProposalService.submitProposal(
      jobId,
      freelancerId,
      data
    );

    res.status(201).json({
      data: { id: proposalId },
      message: "Proposal submitted successfully",
    });
  } catch (error: any) {
    console.error("Submit proposal error:", error);

    if (error.message === "DUPLICATE_PROPOSAL") {
      return res
        .status(409)
        .json({ error: "You have already submitted a proposal for this job" });
    }

    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /proposals/:id/accept
 * Accept proposal (create contract)
 */
router.post("/:id/accept", authMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const contractId = await ProposalService.acceptProposal(id);

    res.status(201).json({
      data: { contractId },
      message: "Proposal accepted and contract created",
    });
  } catch (error: any) {
    console.error("Accept proposal error:", error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /proposals/:id/reject
 * Reject proposal
 */
router.post("/:id/reject", authMiddleware, async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    await ProposalService.rejectProposal(id);

    res.json({ message: "Proposal rejected successfully" });
  } catch (error: any) {
    console.error("Reject proposal error:", error);
    res.status(500).json({ error: error.message });
  }
});

/**
 * POST /proposals/:id/withdraw
 * Withdraw proposal (freelancer only)
 */
router.post(
  "/:id/withdraw",
  authMiddleware,
  async (req: Request, res: Response) => {
    try {
      const freelancerId = req.user!.id;
      const { id } = req.params;

      await ProposalService.withdrawProposal(id, freelancerId);

      res.json({ message: "Proposal withdrawn successfully" });
    } catch (error: any) {
      console.error("Withdraw proposal error:", error);

      if (error.message.includes("Unauthorized")) {
        return res.status(403).json({ error: error.message });
      }

      res.status(500).json({ error: error.message });
    }
  }
);

export default router;
