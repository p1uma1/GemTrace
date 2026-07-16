import { Router, Request, Response, NextFunction } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { RoleRequestService } from "../../application/services/RoleRequestService";
import { CreateRoleRequestDto } from "../../application/dtos";

const router = Router();
const service = new RoleRequestService();

router.post("/", authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = CreateRoleRequestDto.parse(req.body);
    const request = await service.createRoleRequest(req.user!.sub, data);
    res.status(201).json(request);
  } catch (e) { next(e); }
});

router.get("/me", authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const requests = await service.getMyRoleRequests(req.user!.sub);
    res.json(requests);
  } catch (e) { next(e); }
});

export default router;
