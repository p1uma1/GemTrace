import { Router, Request, Response, NextFunction } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { MessageService } from "../../application/services/MessageService";

const router = Router();
const service = new MessageService();

router.post("/", authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { gemstoneId, receiverEmail, receiverRole, senderRole, content, offerAmount, offerCurrency } = req.body;
    if (!content || typeof content !== "string") {
      return res.status(400).json({ error: "Content is required" });
    }

    const message = await service.sendMessage({
      gemstoneId,
      receiverEmail,
      receiverRole,
      senderId: req.user!.sub,
      senderEmail: req.user!.email,
      senderName: req.user!.email || req.user!.sub,
      senderRole,
      content,
      offerAmount: offerAmount ? Number(offerAmount) : undefined,
      offerCurrency,
    });

    res.status(201).json(message);
  } catch (e) {
    next(e);
  }
});

router.get("/", authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const messages = await service.getMessagesForUser(req.user!.sub, req.user!.email);
    res.json(messages);
  } catch (e) {
    next(e);
  }
});

router.patch("/:id/read", authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const message = await service.markAsRead(req.params.id, req.user!.sub);
    res.json(message);
  } catch (e) {
    next(e);
  }
});

router.post("/:id/accept-offer", authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const message = await service.acceptOffer(req.params.id, req.user!.sub);
    res.json(message);
  } catch (e) {
    next(e);
  }
});

router.post("/:id/decline-offer", authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const message = await service.declineOffer(req.params.id, req.user!.sub);
    res.json(message);
  } catch (e) {
    next(e);
  }
});

export default router;
