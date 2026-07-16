import { AppDataSource } from "../../infrastructure/database/data-source";
import { Organization } from "../../infrastructure/database/entities/Organization";
import { OrganizationMember } from "../../infrastructure/database/entities/OrganizationMember";
import { Participant } from "../../infrastructure/database/entities/Participant";
import { ConflictError, NotFoundError } from "../../domain/errors";
import { CreateOrganizationInput, AddMemberInput } from "../dtos";

function generateOrgCode(seq: number): string {
  return `ORG-${String(seq).padStart(6, "0")}`;
}

export class OrganizationService {
  private orgRepo = AppDataSource.getRepository(Organization);
  private memberRepo = AppDataSource.getRepository(OrganizationMember);
  private participantRepo = AppDataSource.getRepository(Participant);

  async createOrganization(keycloakUserId: string, data: CreateOrganizationInput) {
    const founder = await this.participantRepo.findOne({ where: { keycloakUserId } });
    if (!founder) throw new NotFoundError("Participant profile not found");

    if (data.registrationNumber) {
      const existing = await this.orgRepo.findOne({
        where: { registrationNumber: data.registrationNumber },
      });
      if (existing) throw new ConflictError("Registration number already registered");
    }

    const count = await this.orgRepo.count();
    const org = this.orgRepo.create({
      organizationCode: generateOrgCode(count + 1),
      name: data.name,
      registrationNumber: data.registrationNumber,
      country: data.country,
      organizationType: data.organizationType,
    });
    await this.orgRepo.save(org);

    // Auto-add founder as representative
    const member = this.memberRepo.create({
      organizationId: org.id,
      participantId: founder.id,
      membershipRole: "REPRESENTATIVE",
    });
    await this.memberRepo.save(member);

    return org;
  }

  async getOrganization(id: string) {
    const org = await this.orgRepo.findOne({
      where: { id },
      relations: ["members", "members.participant"],
    });
    if (!org) throw new NotFoundError("Organization not found");
    return org;
  }

  async addMember(organizationId: string, data: AddMemberInput) {
    const org = await this.orgRepo.findOne({ where: { id: organizationId } });
    if (!org) throw new NotFoundError("Organization not found");

    const participant = await this.participantRepo.findOne({
      where: { id: data.participantId },
    });
    if (!participant) throw new NotFoundError("Participant not found");

    const existing = await this.memberRepo.findOne({
      where: { organizationId, participantId: data.participantId },
    });
    if (existing) throw new ConflictError("Participant is already a member");

    const member = this.memberRepo.create({
      organizationId,
      participantId: data.participantId,
      membershipRole: data.membershipRole,
    });
    return this.memberRepo.save(member);
  }
}
