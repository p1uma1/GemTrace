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
import { participantApi } from "./endpoints";
import {
  signTransactionWithPasskey,
  getSavedWalletPasskey,
  registerWalletPasskey,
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
 * Direct WebAuthn Passkey SIWE authentication to GemChain:
 * Prompts user for Touch ID / Face ID / Windows Hello biometric verification.
 */
export async function siweLoginWithPasskey(): Promise<{ walletAddress: string }> {
  const walletAddress = await getParticipantWalletAddress();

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

  // Step 2 — Request biometric passkey authorization from user
  const passkeyRes = await signTransactionWithPasskey(
    walletAddress,
    message
  );

  if (!passkeyRes.authorized) {
    throw new Error("Passkey biometric verification was cancelled or failed.");
  }

  // Step 3 — Send passkey assertion signature to GemChain for verification
  // GemChain sets the `gemchain_session` cookie directly on browser
  const verifyRes = await gemchain.post<{ walletAddress: string }>("/auth/verify", {
    walletAddress,
    nonce,
    issuedAt,
    signature: passkeyRes.signature,
  });

  return verifyRes.data;
}

/**
 * Ensures browser has a active session cookie on GemChain.
 */
export async function ensureGemChainSession(): Promise<void> {
  try {
    await gemchain.get("/auth/me");
  } catch (err: any) {
    if (err?.response?.status === 401 || err?.response?.status === 403) {
      await siweLoginWithPasskey();
    } else {
      await siweLoginWithPasskey();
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

export default gemchain;
