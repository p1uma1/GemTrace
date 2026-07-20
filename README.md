# GemTrace — Phase 1

Gemstone traceability platform — authentication and participant management foundation.

## Quick Start

### 1. Start infrastructure

```bash
docker compose up -d
```

Keycloak → http://localhost:8080 (admin / admin)
PostgreSQL → localhost:5432

### 2. Backend

```bash
cd backend
cp .env.example .env
npm install
npm run migration:run
npm run dev
```

API → http://localhost:4000

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

UI → http://localhost:5173

### 4. Run tests

```bash
cd backend
npm test
```

---

## Email Setup (Required — once per machine)

Keycloak sends verification emails on registration. You need a Gmail App Password.

### 1. Create a root `.env` file

```bash
# In the project root (same folder as docker-compose.yml)
cp backend/.env.example .env
```

Fill in your Gmail credentials in the root `.env`:

```env
SMTP_FROM=your.gmail@gmail.com
SMTP_USERNAME=your.gmail@gmail.com
SMTP_PASSWORD=your_16_char_app_password   # No spaces
```

> **How to get a Gmail App Password:**
> 1. Enable 2-Step Verification: https://myaccount.google.com/security
> 2. Generate App Password: https://myaccount.google.com/apppasswords

### 2. Start infrastructure then run the SMTP setup script

```powershell
docker compose up -d

# Wait ~30s for Keycloak to be ready, then:
.\scripts\init-keycloak.ps1
```

This injects the SMTP credentials into Keycloak via the Admin API.
**Run this once on every new machine.** Safe to re-run.

---



| Field    | Value                  |
|----------|------------------------|
| Email    | admin@gemtrace.io      |
| Password | Admin@1234             |
| Role     | ADMIN                  |

---

## Key design decisions

| Decision | Rationale |
|----------|-----------|
| Keycloak owns passwords | Backend never stores or sees credentials |
| JWT validated via JWKS | RS256 public key fetched from Keycloak, cached |
| Industry roles in PostgreSQL | Not in Keycloak JWT — never trusted from frontend |
| AccountStatus state machine | Invalid transitions throw ValidationError |
| ParticipantCode `PART-000001` | Human-readable, sequential, unique |
| BlockchainIdentity entity | Placeholder for Ethereum/Cardano/Aptos in Phase 2 |

---

## Page map

| Route | Description | Guard |
|-------|-------------|-------|
| `/login` | Delegates to Keycloak | Public |
| `/register` | Keycloak registration redirect | Public |
| `/complete-profile` | Create domain profile | Authenticated |
| `/application-status` | View status + role requests | Authenticated |
| `/dashboard` | Participant dashboard | Authenticated |
| `/admin/participants` | Pending participants list | ADMIN |
| `/admin/participants/:id` | Review + approve/reject | ADMIN |
| `/admin/role-requests` | Pending role requests | ADMIN |
| `/access-denied` | 403 page | Public |

---

## What is NOT implemented (Phase 2+)

- Ethereum NFT gemstone passports
- Cardano credentials / revocation
- Aptos lifecycle events
- File upload storage (EvidenceDocument has placeholder `storageKey`)
- Keycloak role sync after admin approval (documented in realm-export.json comments)
