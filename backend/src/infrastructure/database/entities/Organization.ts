import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from "typeorm";
import { OrganizationStatus, VerificationStatus } from "../../../domain/enums";
import { OrganizationMember } from "./OrganizationMember";
import { ParticipantRoleRequest } from "./ParticipantRoleRequest";
import { BlockchainIdentity } from "./BlockchainIdentity";

@Entity("organizations")
export class Organization {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ unique: true, name: "organization_code" })
  organizationCode!: string;

  @Column()
  name!: string;

  @Column({ unique: true, name: "registration_number", nullable: true })
  registrationNumber?: string;

  @Column({ nullable: true })
  country?: string;

  @Column({ name: "organization_type", nullable: true })
  organizationType?: string;

  @Column({
    type: "enum",
    enum: VerificationStatus,
    name: "verification_status",
    default: VerificationStatus.UNVERIFIED,
  })
  verificationStatus!: VerificationStatus;

  @Column({
    type: "enum",
    enum: OrganizationStatus,
    name: "status",
    default: OrganizationStatus.ACTIVE,
  })
  status!: OrganizationStatus;

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;

  @UpdateDateColumn({ name: "updated_at" })
  updatedAt!: Date;

  @OneToMany(() => OrganizationMember, (m) => m.organization)
  members?: OrganizationMember[];

  @OneToMany(() => ParticipantRoleRequest, (r) => r.organization)
  roleRequests?: ParticipantRoleRequest[];

  @OneToMany(() => BlockchainIdentity, (b) => b.organization)
  blockchainIdentities?: BlockchainIdentity[];
}
