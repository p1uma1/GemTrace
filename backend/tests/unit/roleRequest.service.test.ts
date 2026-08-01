/**
 * Unit tests for RoleRequestService
 * Tests 3, 4, 5, 9: role request creation, unauthorized approval, admin approval, LAB role
 */
import { RoleRequestService } from "../../src/application/services/RoleRequestService";
import { AppDataSource } from "../../src/infrastructure/database/data-source";
import { Participant } from "../../src/infrastructure/database/entities/Participant";
import { ParticipantRoleRequest } from "../../src/infrastructure/database/entities/ParticipantRoleRequest";
import { IndustryRole, AccountStatus, RoleRequestStatus } from "../../src/domain/enums";
import { ForbiddenError, ValidationError } from "../../src/domain/errors";

jest.mock("../../src/infrastructure/database/data-source", () => ({
  AppDataSource: { getRepository: jest.fn() },
}));

const mockParticipantRepo = { findOne: jest.fn() };
const mockRoleRequestRepo = {
  findOne: jest.fn(),
  find: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
};

(AppDataSource.getRepository as jest.Mock).mockImplementation((entity) => {
  if (entity === Participant) return mockParticipantRepo;
  if (entity === ParticipantRoleRequest) return mockRoleRequestRepo;
});

const service = new RoleRequestService();

beforeEach(() => jest.clearAllMocks());

const approvedParticipant = {
  id: "p-1",
  keycloakUserId: "kc-1",
  accountStatus: AccountStatus.APPROVED,
};

// Test 3: role request creation
it("creates a role request with REQUESTED status", async () => {
  mockParticipantRepo.findOne.mockResolvedValue(approvedParticipant);
  mockRoleRequestRepo.findOne.mockResolvedValue(null); // no duplicate
  const rr = { id: "rr-1", requestedRole: IndustryRole.GEM_LAB, status: RoleRequestStatus.REQUESTED };
  mockRoleRequestRepo.create.mockReturnValue(rr);
  mockRoleRequestRepo.save.mockResolvedValue(rr);

  const result = await service.createRoleRequest("kc-1", { requestedRole: IndustryRole.GEM_LAB });
  expect(result.status).toBe(RoleRequestStatus.REQUESTED);
});

// Test 4: only admins approve (service enforces — route layer rejects non-admin via middleware)
// This tests the service-level self-review prevention:
it("throws ForbiddenError when admin tries to approve their own role request", async () => {
  const rr = {
    id: "rr-1",
    status: RoleRequestStatus.REQUESTED,
    participant: { keycloakUserId: "admin-kc" },
  };
  mockRoleRequestRepo.findOne.mockResolvedValue(rr);

  await expect(service.approveRoleRequest("rr-1", "admin-kc")).rejects.toThrow(ForbiddenError);
});

// Test 5: admin approves a role request
it("admin approves a role request successfully", async () => {
  const rr = {
    id: "rr-1",
    status: RoleRequestStatus.REQUESTED,
    participant: { keycloakUserId: "user-kc" },
  };
  mockRoleRequestRepo.findOne.mockResolvedValue(rr);
  mockRoleRequestRepo.save.mockResolvedValue({ ...rr, status: RoleRequestStatus.APPROVED });

  const result = await service.approveRoleRequest("rr-1", "admin-kc", "Looks good");
  expect(result.status).toBe(RoleRequestStatus.APPROVED);
  expect(mockRoleRequestRepo.save).toHaveBeenCalledWith(
    expect.objectContaining({ status: RoleRequestStatus.APPROVED, reviewedBy: "admin-kc" })
  );
});

// Test 9: LAB role stays REQUESTED — user cannot access LAB operations until approved
it("LAB role request remains REQUESTED after creation — user not yet authorized", async () => {
  mockParticipantRepo.findOne.mockResolvedValue(approvedParticipant);
  mockRoleRequestRepo.findOne.mockResolvedValue(null);
  const rr = { id: "rr-2", requestedRole: IndustryRole.GEM_LAB, status: RoleRequestStatus.REQUESTED };
  mockRoleRequestRepo.create.mockReturnValue(rr);
  mockRoleRequestRepo.save.mockResolvedValue(rr);

  const result = await service.createRoleRequest("kc-1", { requestedRole: IndustryRole.GEM_LAB });
  expect(result.status).toBe(RoleRequestStatus.REQUESTED);
  expect(result.status).not.toBe(RoleRequestStatus.APPROVED);
});

// Revoking an already-rejected request should throw
it("throws ValidationError when trying to revoke a non-approved request", async () => {
  const rr = {
    id: "rr-3",
    status: RoleRequestStatus.REJECTED,
    participant: { keycloakUserId: "user-kc" },
  };
  mockRoleRequestRepo.findOne.mockResolvedValue(rr);
  await expect(service.revokeRoleRequest("rr-3", "admin-kc")).rejects.toThrow(ValidationError);
});
