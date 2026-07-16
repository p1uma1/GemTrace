/**
 * Unit tests for ParticipantService
 * Tests 1, 2, 8: profile creation, duplicate prevention, invalid status transition
 */
import { ParticipantService } from "../../src/application/services/ParticipantService";
import { AppDataSource } from "../../src/infrastructure/database/data-source";
import { Participant } from "../../src/infrastructure/database/entities/Participant";
import { ParticipantRoleRequest } from "../../src/infrastructure/database/entities/ParticipantRoleRequest";
import { AccountType, IndustryRole, AccountStatus } from "../../src/domain/enums";
import { ConflictError, ValidationError } from "../../src/domain/errors";

// Mock DataSource entirely — no real DB required for unit tests
jest.mock("../../src/infrastructure/database/data-source", () => ({
  AppDataSource: { getRepository: jest.fn() },
}));

const mockParticipantRepo = {
  findOne: jest.fn(),
  create: jest.fn(),
  save: jest.fn(),
  count: jest.fn(),
};
const mockRoleRequestRepo = {
  create: jest.fn(),
  save: jest.fn(),
  findOne: jest.fn(),
  find: jest.fn(),
};

(AppDataSource.getRepository as jest.Mock).mockImplementation((entity) => {
  if (entity === Participant) return mockParticipantRepo;
  if (entity === ParticipantRoleRequest) return mockRoleRequestRepo;
});

const service = new ParticipantService();

beforeEach(() => jest.clearAllMocks());

const validInput = {
  firstName: "Alice",
  lastName: "Mine",
  email: "alice@example.com",
  country: "Sri Lanka",
  accountType: AccountType.INDIVIDUAL,
  requestedRole: IndustryRole.MINER,
};

// Test 1: successful profile creation
it("creates a participant profile successfully", async () => {
  mockParticipantRepo.findOne.mockResolvedValue(null); // no existing user
  mockParticipantRepo.count.mockResolvedValue(0);
  const savedParticipant = { id: "uuid-1", ...validInput };
  mockParticipantRepo.create.mockReturnValue(savedParticipant);
  mockParticipantRepo.save.mockResolvedValue(savedParticipant);
  mockRoleRequestRepo.create.mockReturnValue({ id: "rr-1" });
  mockRoleRequestRepo.save.mockResolvedValue({ id: "rr-1" });

  const result = await service.registerProfile("kc-user-1", validInput);
  expect(result).toMatchObject({ email: "alice@example.com" });
  expect(mockParticipantRepo.save).toHaveBeenCalledTimes(1);
  expect(mockRoleRequestRepo.save).toHaveBeenCalledTimes(1);
});

// Test 2: duplicate Keycloak ID prevention
it("throws ConflictError when profile already exists for Keycloak user", async () => {
  mockParticipantRepo.findOne.mockResolvedValueOnce({ id: "existing" });
  await expect(service.registerProfile("kc-user-1", validInput)).rejects.toThrow(ConflictError);
});

// Test 8: invalid status transition
it("throws ValidationError for invalid status transition", async () => {
  const participant = {
    id: "uuid-1",
    keycloakUserId: "kc-1",
    accountStatus: AccountStatus.APPROVED, // already approved
  } as Participant;
  mockParticipantRepo.findOne.mockResolvedValue(participant);

  // Cannot submit for review when already APPROVED
  await expect(service.submitForReview("kc-1")).rejects.toThrow(ValidationError);
});
