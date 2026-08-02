import { AppDataSource } from "../../infrastructure/database/data-source";
import { Gemstone } from "../../infrastructure/database/entities/Gemstone";
import { NotFoundError, ForbiddenError, ValidationError } from "../../domain/errors";
import { CreateGemstoneInput } from "../dtos";

function generateGemstoneCode(seq: number): string {
  return `GEM-${String(seq).padStart(6, "0")}`;
}

export class GemstoneService {
  private repo = AppDataSource.getRepository(Gemstone);

  async createGemstone(keycloakUserId: string, data: CreateGemstoneInput) {
    const count = await this.repo.count();
    const gemstone = this.repo.create({
      ...data,
      gemstoneCode: generateGemstoneCode(count + 1),
      ownerId: keycloakUserId,
    });
    return this.repo.save(gemstone);
  }

  /** Returns every gemstone in the system, visible to any authenticated user. */
  async getAllGemstones() {
    return this.repo.find({
      order: { createdAt: "DESC" },
    });
  }

  /** Any authenticated user may view any gemstone's detail — ownerId is provenance, not an access boundary. */
  async getGemstoneById(id: string) {
    const gemstone = await this.repo.findOne({ where: { id } });
    if (!gemstone) throw new NotFoundError("Gemstone not found");
    return gemstone;
  }

  /** List a gemstone for sale on the Gem Store Marketplace */
  async listGemstoneForSale(
    id: string,
    ownerId: string,
    priceAmount: number,
    priceCurrency: string = "USD"
  ) {
    const gemstone = await this.getGemstoneById(id);
    if (gemstone.ownerId !== ownerId) {
      throw new ForbiddenError("Only the stone owner can list it for sale");
    }
    gemstone.isListed = true;
    gemstone.priceAmount = priceAmount;
    gemstone.priceCurrency = priceCurrency;
    gemstone.listedAt = new Date();
    return this.repo.save(gemstone);
  }

  /** Miner initiates a transfer to a trader by email */
  async initiateTransfer(id: string, ownerId: string, traderEmail: string) {
    const gemstone = await this.getGemstoneById(id);
    if (gemstone.ownerId !== ownerId) {
      throw new ForbiddenError("Only the stone owner can transfer this stone");
    }
    gemstone.pendingTransferEmail = traderEmail.trim().toLowerCase();
    gemstone.transferStatus = "PENDING_TRADER_ACCEPTANCE";
    return this.repo.save(gemstone);
  }

  /** Miner cancels a pending transfer before trader confirmation */
  async cancelTransfer(id: string, ownerId: string) {
    const gemstone = await this.getGemstoneById(id);
    if (gemstone.ownerId !== ownerId) {
      throw new ForbiddenError("Only the stone owner can cancel this transfer");
    }
    if (gemstone.transferStatus !== "PENDING_TRADER_ACCEPTANCE") {
      throw new ValidationError("No pending transfer to cancel");
    }
    gemstone.pendingTransferEmail = undefined;
    gemstone.transferStatus = "NONE";
    return this.repo.save(gemstone);
  }

  /** Trader confirms and completes the transfer */
  async confirmTransfer(id: string, traderUserId: string, traderEmail: string) {
    const gemstone = await this.getGemstoneById(id);
    const normalizedTraderEmail = traderEmail.trim().toLowerCase();
    if (
      !gemstone.pendingTransferEmail ||
      gemstone.pendingTransferEmail.toLowerCase() !== normalizedTraderEmail
    ) {
      throw new ForbiddenError("You are not the designated recipient of this transfer");
    }
    gemstone.ownerId = traderUserId;
    gemstone.pendingTransferEmail = undefined;
    gemstone.transferStatus = "TRANSFERRED";
    gemstone.isListed = false;
    return this.repo.save(gemstone);
  }
}