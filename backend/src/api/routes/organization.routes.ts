import { Router, Request, Response, NextFunction } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { OrganizationService } from "../../application/services/OrganizationService";
import { CreateOrganizationDto, AddMemberDto } from "../../application/dtos";

const router = Router();
const service = new OrganizationService();

router.post("/", authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = CreateOrganizationDto.parse(req.body);
    const org = await service.createOrganization(req.user!.sub, data);
    res.status(201).json(org);
  } catch (e) { next(e); }
});

router.get("/:id", authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const org = await service.getOrganization(req.params.id);
    res.json(org);
  } catch (e) { next(e); }
});

router.post("/:id/members", authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = AddMemberDto.parse(req.body);
    const member = await service.addMember(req.params.id, data);
    res.status(201).json(member);
  } catch (e) { next(e); }
});

export default router;
