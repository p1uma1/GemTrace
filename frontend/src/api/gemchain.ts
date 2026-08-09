/**
 * Direct client for the external GemChain API (http://127.0.0.1:3100).
 *
 * Uses WebAuthn / Passkeys (Touch ID, Face ID, Windows Hello) via `sepoliaPasskeyWallet`:
 *   1. Fetches participant's registered wallet address from GemTrace (`/api/participants/me`)
 *   2. Requests SIWE challenge from GemChain (`POST http://127.0.0.1:3100/auth/nonce`)
 *   3. Authorizes the challenge using WebAuthn Passkey (`signTransactionWithPasskey`)
 *   4. Verifies signature at GemChain (`POST http://127.0.0.1:3100/auth/verify`) to get session cookie
 *   5. Submits gem registration directly to GemChain (`POST http://127.0.0.1:3100/registration-requests`)
 */

import axios from "axios";
import toast from "react-hot-toast";
import { participantApi } from "./endpoints";
import {
  getSavedWalletPasskey,
  registerWalletPasskey,
  signMessageWithWalletAndPasskey,
} from "../lib/sepoliaPasskeyWallet";

export const GEMCHAIN_BASE_URL =
  import.meta.env.VITE_GEMCHAIN_API_URL ?? "http://127.0.0.1:3100";

// Direct Axios instance targeting GemChain API
const gemchain = axios.create({
  baseURL: GEMCHAIN_BASE_URL,
  withCredentials: true, // Attaches & receives GemChain session cookies directly
});

/**
 * Gets the current participant's wallet address from GemTrace's DB.
 */
export async function getParticipantWalletAddress(): Promise<string> {
  const res = await participantApi.getMe();
  const participant = res.data;
  const ethIdentity = participant?.blockchainIdentities?.find(
    (b: any) => b.blockchainType === "ETHEREUM" || b.blockchainType === 0
  );

  const walletAddress = ethIdentity?.walletAddress;
  if (!walletAddress) {
    throw new Error(
      "Your participant profile does not have an active Ethereum wallet address assigned yet. Please wait for admin approval."
    );
  }
  return walletAddress;
}

/**
 * Protocol numeric role code mapping for external GemChain API:
 * 1 = Miner (miner)
 * 2 = Cutter (cutter)
 * 3 = Lab (lab)
 * 4 = Trader (trader)
 * 5 = Retailer (retailer)
 * 6 = Treater (treater)
 * 7 = Auditor (auditor)
 */
export const INDUSTRY_ROLE_TO_PROTOCOL_CODE: Record<string, number> = {
  MINER: 1,
  CUTTER: 2,
  GEM_LAB: 3,
  TRADER: 4,
  RETAILER: 5,
  JEWELLER: 5,
  TREATER: 6,
  AUDITOR: 7,
};

/**
 * Direct WebAuthn Passkey SIWE authentication to GemChain:
 * Prompts user for Touch ID / Face ID / Windows Hello biometric verification,
 * then signs the SIWE challenge with the wallet's key for external API verification.
 */
export async function siweLoginWithPasskey(targetWalletAddress?: string): Promise<{ walletAddress: string }> {
  const walletAddress = targetWalletAddress || (await getParticipantWalletAddress());

  // Ensure passkey credential is saved on device (register if first time)
  let passkeyData = getSavedWalletPasskey(walletAddress);
  if (!passkeyData) {
    const res = await participantApi.getMe();
    const email = res.data?.email || "user@gemtrace.org";
    passkeyData = await registerWalletPasskey(walletAddress, email);
  }

  // Step 1 — Get challenge message from GemChain
  const nonceRes = await gemchain.post<{
    walletAddress: string;
    nonce: string;
    issuedAt: string;
    message: string;
  }>("/auth/nonce", { walletAddress });

  const { nonce, issuedAt, message } = nonceRes.data;

  // Step 2 — Prompt biometric Passkey authorization & sign SIWE message
  const signRes = await signMessageWithWalletAndPasskey(
    walletAddress,
    message
  );

  if (!signRes.authorized) {
    throw new Error("Passkey biometric verification was cancelled or failed.");
  }

  // Step 3 — Send SIWE signature to GemChain for verification
  // GemChain sets the `gemchain_session` cookie directly on browser
  const verifyRes = await gemchain.post<{ walletAddress: string }>("/auth/verify", {
    walletAddress,
    nonce,
    issuedAt,
    signature: signRes.signature,
  });

  return verifyRes.data;
}

/**
 * Ensures browser has an active session cookie on GemChain.
 */
export async function ensureGemChainSession(walletAddress?: string): Promise<void> {
  try {
    await gemchain.get("/auth/me");
  } catch (err: any) {
    toast("GemChain session required. Please authenticate with Touch ID / Face ID...", {
      icon: "🔑",
    });
    await siweLoginWithPasskey(walletAddress);
  }
}

/**
 * Submits a role application directly to GemChain's `/roles/applications` endpoint.
 */
export async function submitRoleApplicationToGemChain(requestedRole: number): Promise<any> {
  const res = await gemchain.post("/roles/applications", {
    requestedRole,
    notes: "Approved participant role from GemTrace Platform",
  });
  return res.data;
}

/**
 * Registers all approved roles for the participant on GemChain external API.
 */
export async function registerApprovedRolesOnGemChain(approvedRoles: string[], walletAddress?: string): Promise<void> {
  await ensureGemChainSession(walletAddress);

  for (const roleStr of approvedRoles) {
    const code = INDUSTRY_ROLE_TO_PROTOCOL_CODE[roleStr];
    if (code !== undefined) {
      try {
        await submitRoleApplicationToGemChain(code);
      } catch (err: any) {
        console.warn(`Role ${roleStr} (code ${code}) application submit issue:`, err?.response?.data || err.message);
      }
    }
  }
}

// -------------------------------------------------------- registration --

export interface GemRegistrationInput {
  gemstoneType: string;
  originDescription: string;
  weightCarats?: string;
  notes?: string;
  mineName?: string;
  mineLocation?: string;
  mineCountry?: string;
  miningPeriod?: string;
  miningOrganization?: string;
  shape?: string;
  lengthMm?: string;
  widthMm?: string;
  heightMm?: string;
  color?: string;
  transparency?: string;
}

export interface GemRegistrationResult {
  id: string;
  requesterAddress: string;
  gemstoneType: string;
  originDescription: string;
  weightCarats: string | null;
  notes: string | null;
  status: 0 | 1 | 2;
  mintedGemId: string | null;
  createdAt: string;
  requestCode?: string;
  mineName?: string | null;
  mineLocation?: string | null;
  mineCountry?: string | null;
  miningPeriod?: string | null;
  miningOrganization?: string | null;
  shape?: string | null;
  lengthMm?: string | null;
  widthMm?: string | null;
  heightMm?: string | null;
  color?: string | null;
  transparency?: string | null;
}

export interface PassportData {
  gemId: string;
  tokenId: string;
  owner: string;
  custodian: string;
  state: number; // 0 = Rough, 1 = Split, 2 = Cut, 3 = Polished
  mintedAt: string;
  ethTxHash?: string;
}

export interface OnChainPassportResult {
  passport: PassportData | null;
  certificates: any[];
  children: any[];
}

/**
 * Submits gem registration directly to GemChain's /registration-requests endpoint.
 */
export async function submitGemRegistration(
  input: GemRegistrationInput
): Promise<GemRegistrationResult> {
  await ensureGemChainSession();
  const res = await gemchain.post<GemRegistrationResult>(
    "/registration-requests",
    input
  );
  return res.data;
}

/**
 * Fetches a single Gem Registration Request by UUID from GemChain (Auth required).
 * Check `mintedGemId`:
 *   - null: Pending / Unminted in database
 *   - "0x...": Minted On-Chain on Sepolia Ethereum
 */
export async function getRegistrationRequestDetail(id: string): Promise<GemRegistrationResult> {
  await ensureGemChainSession();
  const res = await gemchain.get<GemRegistrationResult>(`/registration-requests/${id}`);
  return res.data;
}

/**
 * Fetches full on-chain passport details by 32-byte gemId (Public endpoint, no auth required).
 * Returns owner, custodian, state, mintedAt timestamp, and ethTxHash.
 */
export async function getOnChainPassport(gemId: string): Promise<OnChainPassportResult> {
  const res = await gemchain.get<OnChainPassportResult>(`/passports/${gemId}`);
  return res.data;
}

/**
 * Helper to convert a File object to a Base64 string.
 */
export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      // Strip data URL prefix e.g. "data:application/pdf;base64,"
      const base64 = result.includes(",") ? result.split(",")[1] : result;
      resolve(base64);
    };
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}

export interface UploadFileResult {
  id: string;
  ownerAddress: string;
  category: "csr" | "kyc" | "lab-report";
  originalName: string;
  storedName: string;
  mimeType: string;
  sizeBytes: number;
  createdAt: string;
}

/**
 * Uploads a document/file to GemChain (POST /uploads).
 */
export async function uploadFileToGemChain(
  file: File,
  category: "csr" | "kyc" | "lab-report" = "csr"
): Promise<UploadFileResult> {
  await ensureGemChainSession();
  const dataBase64 = await fileToBase64(file);
  const res = await gemchain.post<UploadFileResult>("/uploads", {
    category,
    fileName: file.name,
    mimeType: file.type || "application/octet-stream",
    dataBase64,
  });
  return res.data;
}

/**
 * Attaches an uploaded file to a registration request (POST /registration-requests/:id/documents).
 */
export async function attachDocumentToRegistrationRequest(
  registrationId: string,
  fileId: string
): Promise<{ id: string; registrationId: string; fileId: string; createdAt: string }> {
  await ensureGemChainSession();
  const res = await gemchain.post(`/registration-requests/${registrationId}/documents`, {
    fileId,
  });
  return res.data;
}

/**
 * Fetches all Gem Registration Requests submitted by the current authenticated user's wallet address.
 * Endpoint: GET /registration-requests/mine (Auth cookie required)
 */
export async function getMyRegistrationRequests(): Promise<GemRegistrationResult[]> {
  await ensureGemChainSession();
  const res = await gemchain.get<GemRegistrationResult[]>("/registration-requests/mine");
  return res.data;
}

export default gemchain;
