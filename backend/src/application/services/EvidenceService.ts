import { randomUUID } from "crypto";
import { AppDataSource } from "../../infrastructure/database/data-source";
import { EvidenceDocument } from "../../infrastructure/database/entities/EvidenceDocument";
import { Participant } from "../../infrastructure/database/entities/Participant";
import { NotFoundError } from "../../domain/errors";

export class EvidenceService {
  private repo = AppDataSource.getRepository(EvidenceDocument);
  private participantRepo = AppDataSource.getRepository(Participant);

  async uploadDocument(
    keycloakUserId: string,
    file: Express.Multer.File,
    documentType: string,
    industryRole?: string
  ) {
    const participant = await this.participantRepo.findOne({ where: { keycloakUserId } });
    if (!participant) throw new NotFoundError("Participant profile not found");

    const doc = this.repo.create({
      ownerType: "participant",
      ownerId: participant.id,
      documentType,
      industryRole,
      originalFileName: file.originalname,
      // Placeholder only — no file bytes are persisted in Phase 1
      storageKey: `placeholder://${randomUUID()}-${file.originalname}`,
      uploadedBy: participant.id,
    });

    return this.repo.save(doc);
  }

  async getMyDocuments(keycloakUserId: string) {
    const participant = await this.participantRepo.findOne({ where: { keycloakUserId } });
    if (!participant) throw new NotFoundError("Participant profile not found");

    return this.repo.find({
      where: { ownerId: participant.id },
      order: { uploadedAt: "DESC" },
    });
  }
}
