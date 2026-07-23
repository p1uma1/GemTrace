import { Router, Request, Response, NextFunction } from "express";
import { authenticate } from "../middleware/auth.middleware";
import { uploadSingleFile } from "../middleware/upload.middleware";
import { EvidenceService } from "../../application/services/EvidenceService";

const router = Router();
const service = new EvidenceService();

router.post("/", authenticate, uploadSingleFile, async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "No file was uploaded" } });
    }
    const { documentType, role } = req.body;
    if (!documentType) {
      return res.status(400).json({ error: { code: "VALIDATION_ERROR", message: "documentType is required" } });
    }

    const doc = await service.uploadDocument(req.user!.sub, req.file, documentType, role);
    res.status(201).json(doc);
  } catch (e) { next(e); }
});

router.get("/me", authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const docs = await service.getMyDocuments(req.user!.sub);
    res.json(docs);
  } catch (e) { next(e); }
});

export default router;
