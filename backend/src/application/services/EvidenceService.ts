import { randomUUID } from "crypto";
import { AppDataSource } from "../../infrastructure/database/data-source";
import { EvidenceDocument } from "../../infrastructure/database/entities/EvidenceDocument";
import { Participant } from "../../infrastructure/database/entities/Participant";
import { ParticipantRoleRequest } from "../../infrastructure/database/entities/ParticipantRoleRequest";
import { AccountStatus, AccountType, IndustryRole, RoleRequestStatus } from "../../domain/enums";

export class EvidenceService {
  private repo = AppDataSource.getRepository(EvidenceDocument);
  private participantRepo = AppDataSource.getRepository(Participant);
  private roleRequestRepo = AppDataSource.getRepository(ParticipantRoleRequest);

  async uploadDocument(
    keycloakUserId: string,
    file: Express.Multer.File,
    documentType: string,
    industryRole?: string
  ) {
    let participant = await this.participantRepo.findOne({ where: { keycloakUserId } });
    if (!participant) {
      const count = await this.participantRepo.count();
      participant = this.participantRepo.create({
        keycloakUserId,
        participantCode: `PART-${String(count + 1).padStart(6, "0")}`,
        accountType: AccountType.INDIVIDUAL,
        firstName: "Pending",
        lastName: "Registration",
        email: `${keycloakUserId}@pending.local`,
        country: "Pending",
        accountStatus: AccountStatus.PROFILE_INCOMPLETE,
      });
      await this.participantRepo.save(participant);
    }

    if (industryRole && Object.values(IndustryRole).includes(industryRole as any)) {
      const existingRoleReq = await this.roleRequestRepo.findOne({
        where: { participantId: participant.id, requestedRole: industryRole as any },
      });
      if (!existingRoleReq) {
        const roleRequest = this.roleRequestRepo.create({
          participantId: participant.id,
          requestedRole: industryRole as any,
          status: RoleRequestStatus.REQUESTED,
        });
        await this.roleRequestRepo.save(roleRequest);
      }
    }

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
    if (!participant) return [];

    return this.repo.find({
      where: { ownerId: participant.id },
      order: { uploadedAt: "DESC" },
    });
  }
}
