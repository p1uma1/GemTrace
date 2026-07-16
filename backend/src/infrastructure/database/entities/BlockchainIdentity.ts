import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from "typeorm";
import { BlockchainType } from "../../../domain/enums";
import { Participant } from "./Participant";
import { Organization } from "./Organization";

/**
 * Placeholder entity for future blockchain wallet mappings.
 * No blockchain functionality is implemented in Phase 1.
 */
@Entity("blockchain_identities")
export class BlockchainIdentity {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "participant_id", nullable: true })
  participantId?: string;

  @Column({ name: "organization_id", nullable: true })
  organizationId?: string;

  @Column({ type: "enum", enum: BlockchainType, name: "blockchain_type" })
  blockchainType!: BlockchainType;

  @Column({ name: "wallet_address", nullable: true })
  walletAddress?: string;

  @Column({ default: "PENDING" })
  status!: string;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @ManyToOne(() => Participant, (p) => p.blockchainIdentities, { nullable: true })
  @JoinColumn({ name: "participant_id" })
  participant?: Participant;

  @ManyToOne(() => Organization, (o) => o.blockchainIdentities, { nullable: true })
  @JoinColumn({ name: "organization_id" })
  organization?: Organization;
}
