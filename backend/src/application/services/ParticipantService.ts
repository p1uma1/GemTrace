import { In } from "typeorm";
import { AppDataSource } from "../../infrastructure/database/data-source";
import { Participant } from "../../infrastructure/database/entities/Participant";
import { ParticipantRoleRequest } from "../../infrastructure/database/entities/ParticipantRoleRequest";
import { EvidenceDocument } from "../../infrastructure/database/entities/EvidenceDocument";
import { AccountStatus, AccountType, RoleRequestStatus } from "../../domain/enums";
import { ConflictError, NotFoundError, ValidationError, ForbiddenError } from "../../domain/errors";
import { RegisterProfileInput, UpdateProfileInput } from "../dtos";

const VALID_TRANSITIONS: Record<AccountStatus, AccountStatus[]> = {
  [AccountStatus.EMAIL_VERIFICATION_PENDING]: [AccountStatus.PROFILE_INCOMPLETE],
  [AccountStatus.PROFILE_INCOMPLETE]: [AccountStatus.REVIEW_PENDING],
  [AccountStatus.REVIEW_PENDING]: [
    AccountStatus.APPROVED,
    AccountStatus.REJECTED,
    AccountStatus.MORE_INFORMATION_REQUIRED,
  ],
  [AccountStatus.MORE_INFORMATION_REQUIRED]: [
    AccountStatus.APPROVED,
    AccountStatus.REJECTED,
    AccountStatus.REVIEW_PENDING,
  ],
  [AccountStatus.APPROVED]: [AccountStatus.SUSPENDED, AccountStatus.REVOKED],
  [AccountStatus.REJECTED]: [],
  [AccountStatus.SUSPENDED]: [AccountStatus.APPROVED, AccountStatus.REVOKED],
  [AccountStatus.REVOKED]: [],
};

function generateParticipantCode(seq: number): string {
  return `PART-${String(seq).padStart(6, "0")}`;
}

export class ParticipantService {
  private repo = AppDataSource.getRepository(Participant);
  private roleRequestRepo = AppDataSource.getRepository(ParticipantRoleRequest);

  async registerProfile(keycloakUserId: string, data: RegisterProfileInput) {
    let participant = await this.repo.findOne({ where: { keycloakUserId } });

    if (participant) {
      if (participant.accountStatus !== AccountStatus.PROFILE_INCOMPLETE) {
        throw new ConflictError("Profile already exists for this user");
      }
    }

    const emailExists = await this.repo.findOne({ where: { email: data.email } });
    if (emailExists && (!participant || emailExists.id !== participant.id)) {
      throw new ConflictError("Email is already registered");
    }

    if (participant) {
      participant.accountType = data.accountType || participant.accountType || AccountType.INDIVIDUAL;
      participant.firstName = data.firstName;
      participant.lastName = data.lastName;
      participant.email = data.email;
      participant.country = data.country;
      participant.phone = data.phone;
    } else {
      const count = await this.repo.count();
      participant = this.repo.create({
        keycloakUserId,
        participantCode: generateParticipantCode(count + 1),
        accountType: data.accountType || AccountType.INDIVIDUAL,
        firstName: data.firstName,
        lastName: data.lastName,
        email: data.email,
        country: data.country,
        phone: data.phone,
        accountStatus: AccountStatus.PROFILE_INCOMPLETE,
      });
    }

    await this.repo.save(participant);

    // Role selection now happens later (Step 3 of onboarding) via the dedicated
    // role-request endpoint — only create one here if the caller explicitly asked.
    if (data.requestedRole) {
      const roleRequest = this.roleRequestRepo.create({
        participantId: participant.id,
        requestedRole: data.requestedRole,
        status: RoleRequestStatus.REQUESTED,
      });
      await this.roleRequestRepo.save(roleRequest);
    }

    return participant;
  }

  async getMyProfile(keycloakUserId: string) {
    const participant = await this.repo.findOne({
      where: { keycloakUserId },
      relations: ["roleRequests"],
    });
    if (!participant) throw new NotFoundError("Participant profile not found");
    return participant;
  }

  async updateProfile(keycloakUserId: string, data: UpdateProfileInput) {
    const participant = await this.repo.findOne({ where: { keycloakUserId } });
    if (!participant) throw new NotFoundError("Participant profile not found");
    Object.assign(participant, data);
    return this.repo.save(participant);
  }

  async submitForReview(keycloakUserId: string) {
    const participant = await this.repo.findOne({ where: { keycloakUserId } });
    if (!participant) throw new NotFoundError("Participant profile not found");
    this.transition(participant, AccountStatus.REVIEW_PENDING);
    return this.repo.save(participant);
  }

  async getPendingParticipants() {
    return this.repo.find({
      where: { accountStatus: In([AccountStatus.REVIEW_PENDING, AccountStatus.MORE_INFORMATION_REQUIRED]) },
      relations: ["roleRequests"],
      order: { createdAt: "ASC" },
    });
  }

  async getParticipantById(id: string) {
    const p = await this.repo.findOne({
      where: { id },
      relations: ["roleRequests", "memberships"],
    });
    if (!p) throw new NotFoundError("Participant not found");
    const evidenceDocuments = await AppDataSource.getRepository(EvidenceDocument).find({
      where: { ownerId: id },
      order: { uploadedAt: "DESC" },
    });
    return { ...p, evidenceDocuments };
  }

  async approveParticipant(participantId: string, adminKeycloakId: string, comment?: string) {
    if (participantId === adminKeycloakId) {
      throw new ForbiddenError("Cannot review your own application");
    }
    const participant = await this.getParticipantById(participantId);
    this.transition(participant, AccountStatus.APPROVED);
    return this.repo.save(participant);
  }

  async rejectParticipant(participantId: string, comment?: string) {
    const participant = await this.getParticipantById(participantId);
    this.transition(participant, AccountStatus.REJECTED);
    return this.repo.save(participant);
  }

  async requestMoreInformation(participantId: string, comment?: string) {
    const participant = await this.getParticipantById(participantId);
    this.transition(participant, AccountStatus.MORE_INFORMATION_REQUIRED);
    return this.repo.save(participant);
  }

  async suspendParticipant(participantId: string, comment?: string) {
    const participant = await this.getParticipantById(participantId);
    this.transition(participant, AccountStatus.SUSPENDED);
    return this.repo.save(participant);
  }

  private transition(participant: Participant, to: AccountStatus) {
    const allowed = VALID_TRANSITIONS[participant.accountStatus];
    if (!allowed.includes(to)) {
      throw new ValidationError(
        `Cannot transition from ${participant.accountStatus} to ${to}`
      );
    }
    participant.accountStatus = to;
  }
}
