import "reflect-metadata";
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from "typeorm";
import { AccountStatus, AccountType } from "../../../domain/enums";
import { OrganizationMember } from "./OrganizationMember";
import { ParticipantRoleRequest } from "./ParticipantRoleRequest";
import { BlockchainIdentity } from "./BlockchainIdentity";
import { EvidenceDocument } from "./EvidenceDocument";


@Entity("participants")
export class Participant {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ unique: true, name: "keycloak_user_id" })
  keycloakUserId!: string;

  @Column({ unique: true, name: "participant_code" })
  participantCode!: string;

  @Column({ type: "enum", enum: AccountType, name: "account_type" })
  accountType!: AccountType;

  @Column({ name: "first_name" })
  firstName!: string;

  @Column({ name: "last_name" })
  lastName!: string;

  @Column({ unique: true })
  email!: string;

  @Column({ nullable: true })
  phone?: string;

  @Column({ nullable: true })
  country?: string;

  @Column({
    type: "enum",
    enum: AccountStatus,
    name: "account_status",
    default: AccountStatus.EMAIL_VERIFICATION_PENDING,
  })
  accountStatus!: AccountStatus;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;

  @OneToMany(() => OrganizationMember, (m) => m.participant)
  memberships?: OrganizationMember[];

  @OneToMany(() => ParticipantRoleRequest, (r) => r.participant)
  roleRequests?: ParticipantRoleRequest[];

  @OneToMany(() => BlockchainIdentity, (b) => b.participant)
  blockchainIdentities?: BlockchainIdentity[];

  @OneToMany(() => EvidenceDocument, (d) => d.uploadedBy)
  documents?: EvidenceDocument[];

}
