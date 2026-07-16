import { AppDataSource } from "../../infrastructure/database/data-source";
import { ParticipantRoleRequest } from "../../infrastructure/database/entities/ParticipantRoleRequest";
import { Participant } from "../../infrastructure/database/entities/Participant";
import { RoleRequestStatus, AccountStatus } from "../../domain/enums";
import { ConflictError, NotFoundError, ForbiddenError, ValidationError } from "../../domain/errors";
import { CreateRoleRequestInput } from "../dtos";

export class RoleRequestService {
  private repo = AppDataSource.getRepository(ParticipantRoleRequest);
  private participantRepo = AppDataSource.getRepository(Participant);

  async createRoleRequest(keycloakUserId: string, data: CreateRoleRequestInput) {
    const participant = await this.participantRepo.findOne({ where: { keycloakUserId } });
    if (!participant) throw new NotFoundError("Participant profile not found");

    if (participant.accountStatus === AccountStatus.SUSPENDED) {
      throw new ForbiddenError("Suspended accounts cannot request roles");
    }

    // Prevent duplicate active requests for same role
    const existing = await this.repo.findOne({
      where: {
        participantId: participant.id,
        requestedRole: data.requestedRole,
        status: RoleRequestStatus.REQUESTED,
      },
    });
    if (existing) throw new ConflictError("A pending request for this role already exists");

    const request = this.repo.create({
      participantId: participant.id,
      organizationId: data.organizationId,
      requestedRole: data.requestedRole,
      status: RoleRequestStatus.REQUESTED,
    });
    return this.repo.save(request);
  }

  async getMyRoleRequests(keycloakUserId: string) {
    const participant = await this.participantRepo.findOne({ where: { keycloakUserId } });
    if (!participant) throw new NotFoundError("Participant profile not found");
    return this.repo.find({ where: { participantId: participant.id }, order: { requestedAt: "DESC" } });
  }

  async getPendingRoleRequests() {
    return this.repo.find({
      where: { status: RoleRequestStatus.REQUESTED },
      relations: ["participant"],
      order: { requestedAt: "ASC" },
    });
  }

  async approveRoleRequest(requestId: string, adminKeycloakId: string, comment?: string) {
    const request = await this.findOrFail(requestId);
    if (request.participant?.keycloakUserId === adminKeycloakId) {
      throw new ForbiddenError("Cannot approve your own role request");
    }
    if (request.status !== RoleRequestStatus.REQUESTED) {
      throw new ValidationError("Only REQUESTED role requests can be approved");
    }
    request.status = RoleRequestStatus.APPROVED;
    request.reviewedAt = new Date();
    request.reviewedBy = adminKeycloakId;
    request.reviewComment = comment;
    return this.repo.save(request);
  }

  async rejectRoleRequest(requestId: string, adminKeycloakId: string, comment?: string) {
    const request = await this.findOrFail(requestId);
    if (request.status !== RoleRequestStatus.REQUESTED) {
      throw new ValidationError("Only REQUESTED role requests can be rejected");
    }
    request.status = RoleRequestStatus.REJECTED;
    request.reviewedAt = new Date();
    request.reviewedBy = adminKeycloakId;
    request.reviewComment = comment;
    return this.repo.save(request);
  }

  async revokeRoleRequest(requestId: string, adminKeycloakId: string, comment?: string) {
    const request = await this.findOrFail(requestId);
    if (request.status !== RoleRequestStatus.APPROVED) {
      throw new ValidationError("Only APPROVED role requests can be revoked");
    }
    request.status = RoleRequestStatus.REVOKED;
    request.reviewedAt = new Date();
    request.reviewedBy = adminKeycloakId;
    request.reviewComment = comment;
    return this.repo.save(request);
  }

  private async findOrFail(id: string) {
    const request = await this.repo.findOne({
      where: { id },
      relations: ["participant"],
    });
    if (!request) throw new NotFoundError("Role request not found");
    return request;
  }
}
