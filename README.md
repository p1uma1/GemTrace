# GemTrace — Gemstone Traceability Platform

GemTrace is a decentralized supply chain traceability platform that provides verifiable origin, certification, and ownership tracking for precious gemstones from mine to market.

---

## 🚀 Quick Start

### 1. Start Infrastructure (Keycloak & Postgres)

```bash
docker compose up -d
```
- **Keycloak Admin**: [http://localhost:8080](http://localhost:8080) (`admin` / `admin`)
- **PostgreSQL**: `localhost:5432`

### 2. Start Backend API

```bash
cd backend
npm install
npm run migration:run
npm run dev
```
- **API Server**: [http://localhost:4000](http://localhost:4000)

### 3. Start Frontend App

```bash
cd frontend
npm install
npm run dev
```
- **Web App**: [http://localhost:5173](http://localhost:5173)

---

## 🏛️ System Architecture

### Modular Feature Architecture (`frontend/src/features/`)

The application is structured into domain-driven modular subfolders, allowing developers to build individual role dashboards independently without affecting shared files:

```
src/features/
├── shared-dashboard/    # Shared layout, components & hooks
├── miner/               # Miner — Origin & Registration Hub
├── gem-lab/             # Gem Lab — Scientific Certification Queue
├── trader/              # Trader — Custody & Gem Store Marketplace
├── jeweller/            # Jeweller — Jewellery Piece Assembly
├── cutter/              # Cutter — Cutting, Polishing & Stone Splits
├── retailer/            # Retailer — Consumer QR Code Storytelling
├── treater/             # Treater — Enhancement & Treatment Disclosures
├── watchmaker/          # Watchmaker — Timepiece Component Assembly
└── no-role/             # Pending Role Approval Hub
```

---

## 🔑 Initial Admin Account

| Email | Password | Role |
| :--- | :--- | :--- |
| `admin@gemtrace.io` | `Admin@1234` | **ADMIN** |

---

## ✉️ Email Setup (Keycloak SMTP)

To configure Keycloak verification emails, set your Gmail App Password in `.env` and run:

```powershell
# Copy backend env template
cp backend/.env.example .env

# Run Keycloak SMTP initialization script
.\scripts\init-keycloak.ps1
```