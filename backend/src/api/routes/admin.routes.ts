import { Router, Request, Response, NextFunction } from "express";
import { authenticate, requireAdmin } from "../middleware/auth.middleware";
import { ParticipantService } from "../../application/services/ParticipantService";
import { RoleRequestService } from "../../application/services/RoleRequestService";
import { AdminReviewDto } from "../../application/dtos";

const router = Router();
const participantService = new ParticipantService();
const roleRequestService = new RoleRequestService();

// All admin routes require authentication + ADMIN role
router.use(authenticate, requireAdmin);

// Participants
router.get("/participants/pending", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const participants = await participantService.getPendingParticipants();
    res.json(participants);
  } catch (e) { next(e); }
});

router.get("/participants/all", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const participants = await participantService.getAllParticipants();
    res.json(participants);
  } catch (e) { next(e); }
});

router.get("/participants/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const participant = await participantService.getParticipantById(req.params.id);
    res.json(participant);
  } catch (e) { next(e); }
});

router.post("/participants/:id/approve", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { comment } = AdminReviewDto.parse(req.body);
    const participant = await participantService.approveParticipant(req.params.id, req.user!.sub, comment);
    res.json(participant);
  } catch (e) { next(e); }
});

router.post("/participants/:id/reject", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { comment } = AdminReviewDto.parse(req.body);
    const participant = await participantService.rejectParticipant(req.params.id, comment);
    res.json(participant);
  } catch (e) { next(e); }
});

router.post("/participants/:id/request-information", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { comment } = AdminReviewDto.parse(req.body);
    const participant = await participantService.requestMoreInformation(req.params.id, comment);
    res.json(participant);
  } catch (e) { next(e); }
});

router.post("/participants/:id/suspend", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { comment } = AdminReviewDto.parse(req.body);
    const participant = await participantService.suspendParticipant(req.params.id, comment);
    res.json(participant);
  } catch (e) { next(e); }
});

router.post("/participants/:id/fund-gas", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const result = await participantService.fundParticipantGas(req.params.id);
    res.json(result);
  } catch (e) { next(e); }
});

// Role requests
router.get("/role-requests/pending", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const requests = await roleRequestService.getPendingRoleRequests();
    res.json(requests);
  } catch (e) { next(e); }
});

router.post("/role-requests/:id/approve", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { comment } = AdminReviewDto.parse(req.body);
    const request = await roleRequestService.approveRoleRequest(req.params.id, req.user!.sub, comment);
    res.json(request);
  } catch (e) { next(e); }
});

router.post("/role-requests/:id/reject", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { comment } = AdminReviewDto.parse(req.body);
    const request = await roleRequestService.rejectRoleRequest(req.params.id, req.user!.sub, comment);
    res.json(request);
  } catch (e) { next(e); }
});

router.post("/role-requests/:id/revoke", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { comment } = AdminReviewDto.parse(req.body);
    const request = await roleRequestService.revokeRoleRequest(req.params.id, req.user!.sub, comment);
    res.json(request);
  } catch (e) { next(e); }
});

export default router;
