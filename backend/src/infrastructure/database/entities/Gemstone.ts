import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
} from "typeorm";
import { WeightUnit } from "../../../domain/enums";


@Entity("gemstones")
export class Gemstone {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ unique: true, name: "gemstone_code" })
  gemstoneCode!: string;

  @Column({ name: "owner_id" })
  ownerId!: string;

  // ----- Stone Information -----
  @Column({ name: "stone_reference_number" })
  stoneReferenceNumber!: string;

  /** Placeholder only — filename captured from the file picker, no bytes stored (Phase 1) */
  @Column({ name: "image_file_name", nullable: true })
  imageFileName?: string;

  @Column({ type: "decimal", precision: 10, scale: 2 })
  weight!: number;

  @Column({ type: "enum", enum: WeightUnit, name: "weight_unit", default: WeightUnit.CT })
  weightUnit!: WeightUnit;

  @Column()
  shape!: string;

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  height?: number;

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  length?: number;

  @Column({ type: "decimal", precision: 10, scale: 2, nullable: true })
  width?: number;

  @Column()
  colour!: string;

  @Column({ name: "gem_species" })
  gemSpecies!: string;

  @Column({ nullable: true })
  transparency?: string;

  @Column({ name: "name_of_mine", nullable: true })
  nameOfMine?: string;

  @Column({ name: "location_of_mine", nullable: true })
  locationOfMine?: string;

  @Column({ name: "mining_organization", nullable: true })
  miningOrganization?: string;

  @Column({ nullable: true })
  treatment?: string;

  @Column({ type: "text", nullable: true })
  description?: string;

  // ----- Lab Information (optional) -----
  @Column({ name: "lab_report_file_name", nullable: true })
  labReportFileName?: string;

  @Column({ name: "lab_report_id", nullable: true })
  labReportId?: string;

  @Column({ name: "lab_gem_species", nullable: true })
  labGemSpecies?: string;

  @Column({ name: "lab_surface_condition", nullable: true })
  labSurfaceCondition?: string;

  @Column({ name: "lab_colours", nullable: true })
  labColours?: string;

  @Column({ name: "lab_condition", nullable: true })
  labCondition?: string;

  @Column({ name: "lab_treatment_identified", nullable: true })
  labTreatmentIdentified?: string;

  @Column({ name: "lab_comments", type: "text", nullable: true })
  labComments?: string;

  @Column({ name: "lab_origin_country", nullable: true })
  labOriginCountry?: string;

  @Column({ name: "lab_microscopic_description", type: "text", nullable: true })
  labMicroscopicDescription?: string;

  // ----- Additional Information (optional) -----
  @Column({ name: "csr_file_name", nullable: true })
  csrFileName?: string;

  @Column({ name: "partner_organization", nullable: true })
  partnerOrganization?: string;

  @Column({ type: "text", nullable: true })
  story?: string;

  @Column({ name: "organization_information", type: "text", nullable: true })
  organizationInformation?: string;

  @Column({ name: "organization_url", nullable: true })
  organizationUrl?: string;

  @Column({ name: "other_url", nullable: true })
  otherUrl?: string;

  @Column({ nullable: true })
  certification?: string;

  // ----- Tracer Information (optional) -----
  @Column({ name: "tracer_used", default: false })
  tracerUsed!: boolean;

  @Column({ name: "tracer_type", nullable: true })
  tracerType?: string;

  @Column({ name: "tracer_reference_number", nullable: true })
  tracerReferenceNumber?: string;

  @Column({ name: "mining_period", nullable: true })
  miningPeriod?: string;

  // ----- Marketplace Listing Information -----
  @Column({ name: "is_listed", default: false })
  isListed!: boolean;

  @Column({ type: "decimal", precision: 12, scale: 2, name: "price_amount", nullable: true })
  priceAmount?: number;

  @Column({ name: "price_currency", default: "USD", nullable: true })
  priceCurrency?: string;

  @Column({ name: "listed_at", type: "timestamp", nullable: true })
  listedAt?: Date;

  // ----- Transfer Information -----
  @Column({ name: "pending_transfer_email", nullable: true })
  pendingTransferEmail?: string;

  @Column({ name: "transfer_status", default: "NONE", nullable: true })
  transferStatus?: string;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;


}
