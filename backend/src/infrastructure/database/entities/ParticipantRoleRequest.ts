import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from "typeorm";
import { IndustryRole, RoleRequestStatus } from "../../../domain/enums";
import { Participant } from "./Participant";
import { Organization } from "./Organization";

@Entity("participant_role_requests")
export class ParticipantRoleRequest {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "participant_id" })
  participantId!: string;

  @Column({ name: "organization_id", nullable: true })
  organizationId?: string;

  @Column({ type: "enum", enum: IndustryRole, name: "requested_role" })
  requestedRole!: IndustryRole;

  @Column({
    type: "enum",
    enum: RoleRequestStatus,
    default: RoleRequestStatus.REQUESTED,
  })
  status!: RoleRequestStatus;

  @CreateDateColumn({ name: "requested_at" })
  requestedAt!: Date;

  @Column({ name: "reviewed_at", nullable: true, type: "timestamp" })
  reviewedAt?: Date;

  @Column({ name: "reviewed_by", nullable: true })
  reviewedBy?: string;

  @Column({ name: "review_comment", nullable: true, type: "text" })
  reviewComment?: string;

  @ManyToOne(() => Participant, (p) => p.roleRequests)
  @JoinColumn({ name: "participant_id" })
  participant!: Participant;

  @ManyToOne(() => Organization, (o) => o.roleRequests, { nullable: true })
  @JoinColumn({ name: "organization_id" })
  organization?: Organization;
}
