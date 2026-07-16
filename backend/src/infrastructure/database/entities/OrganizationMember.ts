import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from "typeorm";
import { MembershipStatus } from "../../../domain/enums";
import { Organization } from "./Organization";
import { Participant } from "./Participant";

@Entity("organization_members")
export class OrganizationMember {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "organization_id" })
  organizationId!: string;

  @Column({ name: "participant_id" })
  participantId!: string;

  @Column({ name: "membership_role", nullable: true })
  membershipRole?: string;

  @Column({
    type: "enum",
    enum: MembershipStatus,
    default: MembershipStatus.ACTIVE,
  })
  status!: MembershipStatus;

  @CreateDateColumn({ name: "joined_at" })
  joinedAt!: Date;

  @ManyToOne(() => Organization, (o) => o.members)
  @JoinColumn({ name: "organization_id" })
  organization!: Organization;

  @ManyToOne(() => Participant, (p) => p.memberships)
  @JoinColumn({ name: "participant_id" })
  participant!: Participant;
}
