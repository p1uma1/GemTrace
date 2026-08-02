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

router.get("/", authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const gemstones = await service.getAllGemstones();
    res.json(gemstones);
  } catch (e) { next(e); }
});

router.get("/:id", authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const gemstone = await service.getGemstoneById(req.params.id);
    res.json(gemstone);
  } catch (e) { next(e); }
});

router.patch("/:id/list", authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { priceAmount, priceCurrency } = req.body;
    if (!priceAmount || isNaN(Number(priceAmount))) {
      return res.status(400).json({ error: "priceAmount must be a valid number" });
    }
    const gemstone = await service.listGemstoneForSale(
      req.params.id,
      req.user!.sub,
      Number(priceAmount),
      priceCurrency || "USD"
    );
    res.json(gemstone);
  } catch (e) { next(e); }
});

router.post("/:id/transfer-initiate", authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { traderEmail } = req.body;
    if (!traderEmail || typeof traderEmail !== "string") {
      return res.status(400).json({ error: "traderEmail is required" });
    }
    const gemstone = await service.initiateTransfer(
      req.params.id,
      req.user!.sub,
      traderEmail
    );
    res.json(gemstone);
  } catch (e) { next(e); }
});

router.post("/:id/transfer-cancel", authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const gemstone = await service.cancelTransfer(
      req.params.id,
      req.user!.sub
    );
    res.json(gemstone);
  } catch (e) { next(e); }
});

router.post("/:id/transfer-confirm", authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userEmail = req.user!.email;
    if (!userEmail) {
      return res.status(400).json({ error: "User email not found in auth token" });
    }
    const gemstone = await service.confirmTransfer(
      req.params.id,
      req.user!.sub,
      userEmail
    );
    res.json(gemstone);
  } catch (e) { next(e); }
});

export default router;
