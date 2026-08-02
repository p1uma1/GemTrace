import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from "typeorm";
import { Gemstone } from "./Gemstone";

@Entity("messages")
export class Message {
  @PrimaryGeneratedColumn("uuid")
  id!: string;

  @Column({ name: "gemstone_id", nullable: true })
  gemstoneId?: string;

  @ManyToOne(() => Gemstone, { onDelete: "SET NULL", nullable: true })
  @JoinColumn({ name: "gemstone_id" })
  gemstone?: Gemstone;

  @Column({ name: "sender_id" })
  senderId!: string;

  @Column({ name: "sender_email", nullable: true })
  senderEmail?: string;

  @Column({ name: "sender_name", nullable: true })
  senderName?: string;

  @Column({ name: "sender_role", nullable: true })
  senderRole?: string;

  @Column({ name: "receiver_id" })
  receiverId!: string;

  @Column({ name: "receiver_email", nullable: true })
  receiverEmail?: string;

  @Column({ name: "receiver_role", nullable: true })
  receiverRole?: string;

  @Column({ type: "text" })
  content!: string;

  @Column({ default: "UNREAD" })
  status!: string; // 'UNREAD' | 'READ'

  // ----- Trade Offer Fields -----
  @Column({ type: "decimal", precision: 12, scale: 2, name: "offer_amount", nullable: true })
  offerAmount?: number;

  @Column({ name: "offer_currency", default: "USD", nullable: true })
  offerCurrency?: string;

  @Column({ name: "offer_status", default: "NONE", nullable: true })
  offerStatus?: string; // 'NONE' | 'PENDING' | 'ACCEPTED' | 'DECLINED'

  @CreateDateColumn({ name: "created_at" })
  createdAt!: Date;
}
