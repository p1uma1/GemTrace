import { AppDataSource } from "../../infrastructure/database/data-source";
import { Gemstone } from "../../infrastructure/database/entities/Gemstone";
import { NotFoundError } from "../../domain/errors";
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
}