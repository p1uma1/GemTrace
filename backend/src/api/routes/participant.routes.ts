import { Router, Request, Response, NextFunction } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { ParticipantService } from "../../application/services/ParticipantService";
import { RegisterProfileDto, UpdateProfileDto } from "../../application/dtos";

const router = Router();
const service = new ParticipantService();

router.post("/register-profile", authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = RegisterProfileDto.parse(req.body);
    const participant = await service.registerProfile(req.user!.sub, data);
    res.status(201).json(participant);
  } catch (e) { next(e); }
});

router.get("/me", authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const participant = await service.getMyProfile(req.user!.sub);
    res.json(participant);
  } catch (e) { next(e); }
});

router.put("/me", authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const data = UpdateProfileDto.parse(req.body);
    const participant = await service.updateProfile(req.user!.sub, data);
    res.json(participant);
  } catch (e) { next(e); }
});

router.post("/me/submit-for-review", authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const participant = await service.submitForReview(req.user!.sub);
    res.json(participant);
  } catch (e) { next(e); }
});

router.post("/me/wallet", authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { walletAddress } = req.body;
    if (!walletAddress || typeof walletAddress !== "string") {
      res.status(400).json({ message: "walletAddress is required" });
      return;
    }
    const result = await service.attachWalletAddress(req.user!.sub, walletAddress);
    res.json(result);
  } catch (e) { next(e); }
});

export default router;
