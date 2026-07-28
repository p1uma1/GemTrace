import { z } from "zod";
import { AccountType, IndustryRole, WeightUnit } from "../../domain/enums";

export const RegisterProfileDto = z.object({
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  email: z.string().email(),
  country: z.string().min(1),
  accountType: z.nativeEnum(AccountType).optional(),
  requestedRole: z.nativeEnum(IndustryRole).optional(),
  requestedRoles: z.array(z.nativeEnum(IndustryRole)).optional(),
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

export const CreateGemstoneDto = z.object({
  // Stone Information
  stoneReferenceNumber: z.string().min(1, "Stone reference number is required"),
  imageFileName: z.string().optional(),
  weight: z.number().positive("Weight must be greater than 0"),
  weightUnit: z.nativeEnum(WeightUnit),
  shape: z.string().min(1, "Shape is required"),
  height: z.number().positive("Height must be greater than 0"),
  length: z.number().positive("Length must be greater than 0"),
  width: z.number().positive("Width must be greater than 0"),
  colour: z.string().min(1, "Colour is required"),
  gemSpecies: z.string().min(1, "Gem species is required"),
  transparency: z.string().min(1, "Transparency/Clarity is required"),
  nameOfMine: z.string().min(1, "Name of the mine is required"),
  locationOfMine: z.string().min(1, "Location of mine is required"),
  miningOrganization: z.string().min(1, "Mining organization is required"),
  treatment: z.string().optional(),
  description: z.string().optional(),

  // Lab Information (optional)
  labReportFileName: z.string().optional(),
  labReportId: z.string().optional(),
  labGemSpecies: z.string().optional(),
  labSurfaceCondition: z.string().optional(),
  labColours: z.string().optional(),
  labCondition: z.string().optional(),
  labTreatmentIdentified: z.string().optional(),
  labComments: z.string().optional(),
  labOriginCountry: z.string().optional(),
  labMicroscopicDescription: z.string().optional(),

  // Additional Information (optional)
  csrFileName: z.string().optional(),
  partnerOrganization: z.string().optional(),
  story: z.string().optional(),
  organizationInformation: z.string().optional(),
  organizationUrl: z.string().optional(),
  otherUrl: z.string().optional(),
  certification: z.string().optional(),

  // Tracer Information (optional)
  tracerUsed: z.boolean().optional(),
  tracerType: z.string().optional(),
  tracerReferenceNumber: z.string().optional(),
  miningPeriod: z.string().optional(),
});

export type RegisterProfileInput = z.infer<typeof RegisterProfileDto>;
export type UpdateProfileInput = z.infer<typeof UpdateProfileDto>;
export type CreateOrganizationInput = z.infer<typeof CreateOrganizationDto>;
export type AddMemberInput = z.infer<typeof AddMemberDto>;
export type CreateRoleRequestInput = z.infer<typeof CreateRoleRequestDto>;
export type AdminReviewInput = z.infer<typeof AdminReviewDto>;
export type CreateGemstoneInput = z.infer<typeof CreateGemstoneDto>;
