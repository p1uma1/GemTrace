import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from "typeorm";
import { VerificationStatus } from "../../../domain/enums";

@Entity("evidence_documents")
export class EvidenceDocument {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  /** 'participant' or 'organization' */
  @Column({ name: "owner_type" })
  ownerType!: string;

  @Column({ name: "owner_id" })
  ownerId!: string;

  /** Free text — the frontend offers a broader set of document types than a fixed enum can track */
  @Column({ name: "document_type" })
  documentType!: string;

  /** Which industry role (Miner, Trader, etc.) this document supports, if any */
  @Column({ name: "industry_role", nullable: true })
  industryRole?: string;

  @Column({ name: "original_file_name" })
  originalFileName!: string;

  /** Placeholder storage key — file storage to be implemented later */
  @Column({ name: "storage_key" })
  storageKey!: string;

  @Column({ name: "file_hash", nullable: true })
  fileHash?: string;

  @Column({
    type: "enum",
    enum: VerificationStatus,
    name: "verification_status",
    default: VerificationStatus.UNVERIFIED,
  })
  verificationStatus!: VerificationStatus;

  @Column({ name: "uploaded_by" })
  uploadedBy!: string;

  @CreateDateColumn({ name: "uploaded_at" })
  uploadedAt!: Date;
}
