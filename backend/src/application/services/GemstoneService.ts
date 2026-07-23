import { AppDataSource } from "../../infrastructure/database/data-source";
import { Gemstone } from "../../infrastructure/database/entities/Gemstone";
import { NotFoundError, ForbiddenError } from "../../domain/errors";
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

  async getMyGemstones(keycloakUserId: string) {
    return this.repo.find({
      where: { ownerId: keycloakUserId },
      order: { createdAt: "DESC" },
    });
  }

  async getGemstoneById(id: string, keycloakUserId: string) {
    const gemstone = await this.repo.findOne({ where: { id } });
    if (!gemstone) throw new NotFoundError("Gemstone not found");
    if (gemstone.ownerId !== keycloakUserId) {
      throw new ForbiddenError("You do not have access to this gemstone");
    }
    return gemstone;
  }
}