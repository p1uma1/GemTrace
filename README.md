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

## Seeded admin account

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
