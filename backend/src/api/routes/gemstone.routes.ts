import { Router, Request, Response, NextFunction } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { GemstoneService } from "../../application/services/GemstoneService";
import { CreateGemstoneDto } from "../../application/dtos";

const router = Router();
const service = new GemstoneService();

router.post("/", authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = CreateGemstoneDto.parse(req.body);
    const gemstone = await service.createGemstone(req.user!.sub, data);
    res.status(201).json(gemstone);
  } catch (e) { next(e); }
});

router.get("/me", authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const gemstones = await service.getMyGemstones(req.user!.sub);
    res.json(gemstones);
  } catch (e) { next(e); }
});

router.get("/:id", authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const gemstone = await service.getGemstoneById(req.params.id, req.user!.sub);
    res.json(gemstone);
  } catch (e) { next(e); }
});

export default router;
