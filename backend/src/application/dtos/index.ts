import { z } from "zod";
import { AccountType, IndustryRole } from "../../domain/enums";

export const RegisterProfileDto = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  country: z.string().min(1),
  accountType: z.nativeEnum(AccountType),
  requestedRole: z.nativeEnum(IndustryRole),
  phone: z.string().optional(),
});

export const UpdateProfileDto = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  phone: z.string().optional(),
  country: z.string().optional(),
});

export const CreateOrganizationDto = z.object({
  name: z.string().min(1),
  registrationNumber: z.string().optional(),
  country: z.string().min(1),
  organizationType: z.string().optional(),
});

export const AddMemberDto = z.object({
  participantId: z.string().uuid(),
  membershipRole: z.string().optional(),
});

export const CreateRoleRequestDto = z.object({
  requestedRole: z.nativeEnum(IndustryRole),
  organizationId: z.string().uuid().optional(),
});

export const AdminReviewDto = z.object({
  comment: z.string().optional(),
});

export type RegisterProfileInput = z.infer<typeof RegisterProfileDto>;
export type UpdateProfileInput = z.infer<typeof UpdateProfileDto>;
export type CreateOrganizationInput = z.infer<typeof CreateOrganizationDto>;
export type AddMemberInput = z.infer<typeof AddMemberDto>;
export type CreateRoleRequestInput = z.infer<typeof CreateRoleRequestDto>;
export type AdminReviewInput = z.infer<typeof AdminReviewDto>;
