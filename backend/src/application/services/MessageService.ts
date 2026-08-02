import { AppDataSource } from "../../infrastructure/database/data-source";
import { Message } from "../../infrastructure/database/entities/Message";
import { Gemstone } from "../../infrastructure/database/entities/Gemstone";
import { Participant } from "../../infrastructure/database/entities/Participant";
import { NotFoundError, ForbiddenError } from "../../domain/errors";

export class MessageService {
  private repo = AppDataSource.getRepository(Message);
  private stoneRepo = AppDataSource.getRepository(Gemstone);
  private participantRepo = AppDataSource.getRepository(Participant);

  async sendMessage(params: {
    gemstoneId?: string;
    receiverEmail?: string;
    receiverRole?: string;
    senderId: string;
    senderEmail?: string;
    senderName?: string;
    senderRole?: string;
    content: string;
    offerAmount?: number;
    offerCurrency?: string;
  }) {
    let receiverId = "";
    let receiverEmail = params.receiverEmail ? params.receiverEmail.trim().toLowerCase() : "";

    // 1. If explicit receiverEmail is provided (e.g. replying in active chat tab)
    if (receiverEmail) {
      const participant = await this.participantRepo.findOne({
        where: { email: receiverEmail },
      });
      if (participant) {
        receiverId = participant.keycloakUserId;
      } else {
        // Fallback receiverId to receiverEmail if participant record not created yet
        receiverId = receiverEmail;
      }
    }

    // 2. If no receiverEmail, resolve from target gemstone owner
    if (!receiverId && params.gemstoneId) {
      const stone = await this.stoneRepo.findOne({ where: { id: params.gemstoneId } });
      if (stone) {
        receiverId = stone.ownerId;
        const ownerParticipant = await this.participantRepo.findOne({
          where: { keycloakUserId: stone.ownerId },
        });
        if (ownerParticipant) {
          receiverEmail = ownerParticipant.email.toLowerCase();
        }
      }
    }

    if (!receiverId && !receiverEmail) {
      throw new NotFoundError("Target message recipient not found");
    }

    const message = this.repo.create({
      gemstoneId: params.gemstoneId,
      senderId: params.senderId,
      senderEmail: params.senderEmail ? params.senderEmail.trim().toLowerCase() : undefined,
      senderName: params.senderName,
      senderRole: params.senderRole || undefined,
      receiverId,
      receiverEmail: receiverEmail || undefined,
      receiverRole: params.receiverRole || undefined,
      content: params.content,
      status: "UNREAD",
      offerAmount: params.offerAmount,
      offerCurrency: params.offerCurrency || "USD",
      offerStatus: params.offerAmount ? "PENDING" : "NONE",
    });

    return this.repo.save(message);
  }

  async getMessagesForUser(userId: string, userEmail?: string) {
    const email = userEmail ? userEmail.trim().toLowerCase() : "";
    const whereConditions: any[] = [
      { receiverId: userId },
      { senderId: userId },
    ];
    if (email) {
      whereConditions.push({ receiverEmail: email });
      whereConditions.push({ senderEmail: email });
    }

    return this.repo.find({
      where: whereConditions,
      relations: ["gemstone"],
      order: { createdAt: "DESC" },
    });
  }

  async markAsRead(id: string, userId: string) {
    const message = await this.repo.findOne({ where: { id } });
    if (!message) throw new NotFoundError("Message not found");
    if (message.receiverId === userId || message.receiverEmail === userId) {
      message.status = "READ";
      await this.repo.save(message);
    }
    return message;
  }

  async acceptOffer(id: string, userId: string) {
    const message = await this.repo.findOne({ where: { id }, relations: ["gemstone"] });
    if (!message) throw new NotFoundError("Offer message not found");
    if (message.receiverId !== userId && message.receiverEmail !== userId) {
      throw new ForbiddenError("Only the recipient can accept this offer");
    }

    message.offerStatus = "ACCEPTED";
    await this.repo.save(message);

    // Transfer gemstone to buyer (senderId)
    if (message.gemstoneId) {
      const stone = await this.stoneRepo.findOne({ where: { id: message.gemstoneId } });
      if (stone) {
        stone.ownerId = message.senderId;
        stone.isListed = false;
        await this.stoneRepo.save(stone);
      }
    }

    return message;
  }

  async declineOffer(id: string, userId: string) {
    const message = await this.repo.findOne({ where: { id } });
    if (!message) throw new NotFoundError("Offer message not found");
    if (message.receiverId !== userId && message.receiverEmail !== userId) {
      throw new ForbiddenError("Only the recipient can decline this offer");
    }

    message.offerStatus = "DECLINED";
    return this.repo.save(message);
  }
}
