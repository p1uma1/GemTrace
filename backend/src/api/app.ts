import "reflect-metadata";
import express from "express";
import cors from "cors";
import * as dotenv from "dotenv";
import { AppDataSource } from "../infrastructure/database/data-source";
import { errorHandler } from "./middleware/error.middleware";
import participantRoutes from "./routes/participant.routes";
import roleRequestRoutes from "./routes/roleRequest.routes";
import organizationRoutes from "./routes/organization.routes";
import adminRoutes from "./routes/admin.routes";
import gemstoneRoutes from "./routes/gemstone.routes";
import evidenceRoutes from "./routes/evidence.routes";
import messageRoutes from "./routes/message.routes";

dotenv.config();

const app = express();

app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" }));
app.use(express.json());

// Health check
app.get("/health", (_, res) => res.json({ status: "ok" }));

// Routes
app.use("/api/participants", participantRoutes);
app.use("/api/role-requests", roleRequestRoutes);
app.use("/api/organizations", organizationRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/gemstones", gemstoneRoutes);
app.use("/api/evidence", evidenceRoutes);
app.use("/api/messages", messageRoutes);

// Global error handler (must be last)
app.use(errorHandler);

export default app;
