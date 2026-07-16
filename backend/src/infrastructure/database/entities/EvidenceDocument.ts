import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from "typeorm";
import { DocumentType, VerificationStatus } from "../../../domain/enums";

@Entity("evidence_documents")
export class EvidenceDocument {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  /** 'participant' or 'organization' */
  @Column({ name: "owner_type" })
  ownerType!: string;

  @Column({ name: "owner_id" })
  ownerId!: string;

  @Column({ type: "enum", enum: DocumentType, name: "document_type" })
  documentType!: DocumentType;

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
