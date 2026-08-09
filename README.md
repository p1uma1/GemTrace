# GemTrace — Gemstone Traceability Platform

GemTrace is a decentralized supply chain traceability platform that provides verifiable origin, certification, and ownership tracking for precious gemstones from mine to market.

---

## 🚀 Quick Start

### 1. Environment & Infrastructure
```powershell
# Copy environment template
cp backend/.env.example .env

# Start Keycloak & PostgreSQL
docker compose up -d

# Initialize Keycloak SMTP & WebAuthn policies
.\scripts\init-keycloak.ps1
```
- **Keycloak Admin**: [http://localhost:8080](http://localhost:8080) (`admin` / `admin`)
- **PostgreSQL**: `localhost:5433`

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

## 🛡️ Security & Blockchain Integration

* **Keycloak Identity**: Standard Email & Password authentication and email verification.
* **WebAuthn Passkeys**: Touch ID / Face ID / Windows Hello biometric protection for signing on-chain gemstone certificates.
* **Sepolia Gas Relayer**: Automated gas token (`0.05 Sepolia ETH`) funding upon admin account approval, plus manual admin funding buttons.

---

## 🏛️ System Architecture

### Modular Feature Architecture (`frontend/src/features/`)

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