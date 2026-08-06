import "dotenv/config";
import "reflect-metadata";
import { DataSource } from "typeorm";

import { Participant } from "./entities/Participant";
import { Organization } from "./entities/Organization";
import { OrganizationMember } from "./entities/OrganizationMember";
import { ParticipantRoleRequest } from "./entities/ParticipantRoleRequest";
import { EvidenceDocument } from "./entities/EvidenceDocument";
import { BlockchainIdentity } from "./entities/BlockchainIdentity";
import { Gemstone } from "./entities/Gemstone";
import { Message } from "./entities/Message";

 console.log({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USERNAME,
  passwordLoaded: Boolean(process.env.DB_PASSWORD),
});

export const AppDataSource = new DataSource({
  type: "postgres",
  host: process.env.DB_HOST ?? "localhost",
  port: Number(process.env.DB_PORT ?? 5432),
  database: process.env.DB_NAME ?? "gemtrace",
  username: process.env.DB_USERNAME ?? "gemtrace",
  password: process.env.DB_PASSWORD ?? "gemtrace_secret",

  synchronize: false,
  logging: process.env.NODE_ENV === "development",

  entities: [
    Participant,
    Organization,
    OrganizationMember,
    ParticipantRoleRequest,
    EvidenceDocument,
    BlockchainIdentity,
    Gemstone,
    Message,
  ],
 

  migrations: ["src/infrastructure/database/migrations/*.ts"],
});