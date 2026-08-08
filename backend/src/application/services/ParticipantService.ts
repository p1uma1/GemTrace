import { In } from "typeorm";
import { Wallet } from "ethers";
import { AppDataSource } from "../../infrastructure/database/data-source";
import { Participant } from "../../infrastructure/database/entities/Participant";
import { ParticipantRoleRequest } from "../../infrastructure/database/entities/ParticipantRoleRequest";
import { EvidenceDocument } from "../../infrastructure/database/entities/EvidenceDocument";
import { BlockchainIdentity } from "../../infrastructure/database/entities/BlockchainIdentity";
import { AccountStatus, AccountType, IndustryRole, RoleRequestStatus, BlockchainType } from "../../domain/enums";
import { ConflictError, NotFoundError, ValidationError, ForbiddenError } from "../../domain/errors";
import { RegisterProfileInput, UpdateProfileInput } from "../dtos";
import { EmailService } from "./EmailService";
import { SepoliaRelayerService } from "./SepoliaRelayerService";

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
      const isEditable = [
        AccountStatus.PROFILE_INCOMPLETE,
        AccountStatus.MORE_INFORMATION_REQUIRED,
      ].includes(participant.accountStatus);
      if (!isEditable) {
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

    // Process requested roles (array sent in Step 3 of onboarding or single requestedRole)
    const rolesToRequest: IndustryRole[] = [];
    if (data.requestedRoles && data.requestedRoles.length > 0) {
      rolesToRequest.push(...data.requestedRoles);
    } else if (data.requestedRole) {
      rolesToRequest.push(data.requestedRole);
    }

    for (const role of rolesToRequest) {
      const existingRoleReq = await this.roleRequestRepo.findOne({
        where: { participantId: participant.id, requestedRole: role },
      });
      if (!existingRoleReq) {
        const roleRequest = this.roleRequestRepo.create({
          participantId: participant.id,
          requestedRole: role,
          status: RoleRequestStatus.REQUESTED,
        });
        await this.roleRequestRepo.save(roleRequest);
      }
    }

    return participant;
  }

  async getMyProfile(keycloakUserId: string) {
    const participant = await this.repo.findOne({
      where: { keycloakUserId },
      relations: ["roleRequests", "blockchainIdentities"],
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
      relations: ["roleRequests", "blockchainIdentities"],
      order: { createdAt: "ASC" },
    });
  }

  async getAllParticipants() {
    return this.repo.find({
      relations: ["roleRequests", "blockchainIdentities"],
      order: { createdAt: "DESC" },
    });
  }

  async getParticipantById(id: string) {
    if (!id || id === "all" || id === "pending") {
      throw new NotFoundError("Invalid participant ID");
    }
    const p = await this.repo.findOne({
      where: { id },
      relations: ["roleRequests", "memberships", "blockchainIdentities"],
    });
    if (!p) throw new NotFoundError("Participant not found");
    const evidenceDocuments = await AppDataSource.getRepository(EvidenceDocument).find({
      where: { ownerId: id },
      order: { uploadedAt: "DESC" },
    });
    return { ...p, evidenceDocuments };
  }

  private emailService = new EmailService();
  private sepoliaRelayerService = new SepoliaRelayerService();

  async approveParticipant(participantId: string, adminKeycloakId: string, comment?: string) {
    const participant = await this.repo.findOne({ where: { id: participantId } });
    if (!participant) throw new NotFoundError("Participant not found");
    if (participant.id === adminKeycloakId || participant.keycloakUserId === adminKeycloakId) {
      throw new ForbiddenError("Cannot review your own application");
    }
    this.transition(participant, AccountStatus.APPROVED);
    const updated = await this.repo.save(participant);

    // Automatically approve all requested roles when account is approved
    const roleRequests = await this.roleRequestRepo.find({
      where: { participantId: participant.id },
    });
    for (const req of roleRequests) {
      if (req.status === RoleRequestStatus.REQUESTED) {
        req.status = RoleRequestStatus.APPROVED;
        req.reviewedBy = adminKeycloakId;
        req.reviewedAt = new Date();
        req.reviewComment = comment || "Automatically approved upon account approval";
        await this.roleRequestRepo.save(req);
      }
    }

    // Create/ensure Ethereum public wallet identity for participant
    const blockchainRepo = AppDataSource.getRepository(BlockchainIdentity);
    let ethIdentity = await blockchainRepo.findOne({
      where: { participantId: participant.id, blockchainType: BlockchainType.ETHEREUM },
    });

    if (!ethIdentity) {
      const wallet = Wallet.createRandom();
      ethIdentity = blockchainRepo.create({
        participantId: participant.id,
        blockchainType: BlockchainType.ETHEREUM,
        walletAddress: wallet.address,
        status: "ACTIVE",
      });
      await blockchainRepo.save(ethIdentity);
    } else if (ethIdentity.status !== "ACTIVE" || !ethIdentity.walletAddress) {
      if (!ethIdentity.walletAddress) {
        const wallet = Wallet.createRandom();
        ethIdentity.walletAddress = wallet.address;
      }
      ethIdentity.status = "ACTIVE";
      await blockchainRepo.save(ethIdentity);
    }

    // Automatically fund the newly approved participant with Sepolia Test ETH
    if (ethIdentity && ethIdentity.walletAddress) {
      this.sepoliaRelayerService.fundParticipantWallet(ethIdentity.walletAddress).catch((err) => {
        console.error(`[ParticipantService] Background gas funding error for ${ethIdentity.walletAddress}:`, err);
      });
    }

    await this.emailService.sendApplicationApprovedEmail(
      participant.email,
      `${participant.firstName} ${participant.lastName}`,
      participant.participantCode,
      comment
    );

    return updated;
  }

  async fundParticipantGas(participantId: string) {
    const participant = await this.repo.findOne({ where: { id: participantId } });
    if (!participant) throw new NotFoundError("Participant not found");

    const blockchainRepo = AppDataSource.getRepository(BlockchainIdentity);
    const ethIdentity = await blockchainRepo.findOne({
      where: { participantId: participant.id, blockchainType: BlockchainType.ETHEREUM },
    });

    if (!ethIdentity || !ethIdentity.walletAddress) {
      throw new ValidationError("Participant does not have an active Ethereum wallet address.");
    }

    const result = await this.sepoliaRelayerService.fundParticipantWallet(ethIdentity.walletAddress);
    if (!result.success) {
      throw new ValidationError(result.error || "Failed to transfer Sepolia ETH from admin relayer.");
    }

    return {
      message: "Successfully funded participant wallet with Sepolia ETH",
      walletAddress: ethIdentity.walletAddress,
      txHash: result.txHash,
      amountFormatted: result.amountFormatted,
    };
  }

  async rejectParticipant(participantId: string, comment?: string) {
    const participant = await this.repo.findOne({ where: { id: participantId } });
    if (!participant) throw new NotFoundError("Participant not found");
    this.transition(participant, AccountStatus.REJECTED);
    const updated = await this.repo.save(participant);

    // Automatically reject pending role requests when account is rejected
    const roleRequests = await this.roleRequestRepo.find({
      where: { participantId: participant.id },
    });
    for (const req of roleRequests) {
      if (req.status === RoleRequestStatus.REQUESTED) {
        req.status = RoleRequestStatus.REJECTED;
        req.reviewedAt = new Date();
        req.reviewComment = comment || "Automatically rejected upon account rejection";
        await this.roleRequestRepo.save(req);
      }
    }

    await this.emailService.sendApplicationRejectedEmail(
      participant.email,
      `${participant.firstName} ${participant.lastName}`,
      comment
    );

    return updated;
  }

  async requestMoreInformation(participantId: string, comment?: string) {
    const participant = await this.repo.findOne({ where: { id: participantId } });
    if (!participant) throw new NotFoundError("Participant not found");
    this.transition(participant, AccountStatus.MORE_INFORMATION_REQUIRED);
    const updated = await this.repo.save(participant);

    await this.emailService.sendApplicationMoreInfoEmail(
      participant.email,
      `${participant.firstName} ${participant.lastName}`,
      comment
    );

    return updated;
  }

  async suspendParticipant(participantId: string, comment?: string) {
    const participant = await this.repo.findOne({ where: { id: participantId } });
    if (!participant) throw new NotFoundError("Participant not found");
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
