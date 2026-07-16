/**
 * Unit test for OrganizationService
 * Test 7: organization creation
 */
import { OrganizationService } from "../../src/application/services/OrganizationService";
import { AppDataSource } from "../../src/infrastructure/database/data-source";
import { Organization } from "../../src/infrastructure/database/entities/Organization";
import { OrganizationMember } from "../../src/infrastructure/database/entities/OrganizationMember";
import { Participant } from "../../src/infrastructure/database/entities/Participant";
import { NotFoundError } from "../../src/domain/errors";

jest.mock("../../src/infrastructure/database/data-source", () => ({
  AppDataSource: { getRepository: jest.fn() },
}));

const mockOrgRepo = { findOne: jest.fn(), create: jest.fn(), save: jest.fn(), count: jest.fn() };
const mockMemberRepo = { create: jest.fn(), save: jest.fn() };
const mockParticipantRepo = { findOne: jest.fn() };

(AppDataSource.getRepository as jest.Mock).mockImplementation((entity) => {
  if (entity === Organization) return mockOrgRepo;
  if (entity === OrganizationMember) return mockMemberRepo;
  if (entity === Participant) return mockParticipantRepo;
});

const service = new OrganizationService();

beforeEach(() => jest.clearAllMocks());

// Test 7: organization creation
it("creates an organization and adds the founder as REPRESENTATIVE", async () => {
  const participant = { id: "p-1", keycloakUserId: "kc-1" };
  mockParticipantRepo.findOne.mockResolvedValue(participant);
  mockOrgRepo.findOne.mockResolvedValue(null); // no duplicate reg number
  mockOrgRepo.count.mockResolvedValue(0);

  const org = { id: "org-1", name: "Diamond Corp", organizationCode: "ORG-000001" };
  mockOrgRepo.create.mockReturnValue(org);
  mockOrgRepo.save.mockResolvedValue(org);

  const member = { id: "m-1", organizationId: "org-1", participantId: "p-1", membershipRole: "REPRESENTATIVE" };
  mockMemberRepo.create.mockReturnValue(member);
  mockMemberRepo.save.mockResolvedValue(member);

  const result = await service.createOrganization("kc-1", {
    name: "Diamond Corp",
    country: "South Africa",
  });

  expect(result.name).toBe("Diamond Corp");
  expect(mockMemberRepo.save).toHaveBeenCalledWith(
    expect.objectContaining({ membershipRole: "REPRESENTATIVE" })
  );
});

it("throws NotFoundError when participant does not exist", async () => {
  mockParticipantRepo.findOne.mockResolvedValue(null);
  await expect(
    service.createOrganization("unknown-kc", { name: "Org", country: "SL" })
  ).rejects.toThrow(NotFoundError);
});
